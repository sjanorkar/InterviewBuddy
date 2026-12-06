from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama

# ---------------------------------------------------------------------------
# LLM + chains
# ---------------------------------------------------------------------------

_llm = ChatOllama(model="gemma3:270m", base_url="http://localhost:11434")

# Chain 1 — extract structured JD from raw web page text
_EXTRACT_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            (
                "You are a job description parser. "
                "Given raw text scraped from a web page, extract ONLY the job-related content: "
                "job title, responsibilities, required skills, qualifications, and any other "
                "details relevant to the role. "
                "Remove navigation menus, ads, footers, cookie notices, and unrelated content. "
                "Return the extracted content as clean, structured plain text."
            ),
        ),
        (
            "human",
            "Raw page content:\n{raw_text}\n\nExtract the job description.",
        ),
    ]
)

_extract_chain = _EXTRACT_PROMPT | _llm | StrOutputParser()

# Chain 2 — generate interview questions from a clean JD
_QUESTION_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            (
                "You are an expert technical interviewer. "
                "Given a job role, a company name, and a job description, "
                "generate exactly 1 insightful interview questions. "
                "with no additional commentary. Do not repeat previous questions."
            ),
        ),
        (
            "human",
            (
                "Role: {role}\n"
                "Company: {company}\n"
                "Job Description:\n{jd}\n\n"
                "Generate 1 interview question."
            ),
        ),
    ]
)

_question_chain = _QUESTION_PROMPT | _llm | StrOutputParser()

# Chain 3 — validate and refine an interview answer
_VALIDATE_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            (
                "You are a senior technical interview coach. "
                "Given an interview question and a candidate's answer, do two things:\n"
                "1. Rate the answer out of 10 based on accuracy, depth, and clarity.\n"
                "2. Rewrite the answer in clear, concise English using relevant modern technical "
                "buzzwords to make it more impressive for an interviewer.\n\n"
                "Respond in EXACTLY this format and nothing else:\n"
                "refined answer shoud be in English text and not the rating or empty string \n"
                "RATING: <number>/10\n"
                "REFINED: <refined answer>"
            ),
        ),
        (
            "human",
            (
                "Question: {question}\n"
                "Answer: {answer}\n\n"
                "Rate and refine the answer."
            ),
        ),
    ]
)

_validate_chain = _VALIDATE_PROMPT | _llm | StrOutputParser()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _is_url(text: str) -> bool:
    """Return True if text looks like an http/https URL."""
    try:
        result = urlparse(text.strip())
        return result.scheme in {"http", "https"} and bool(result.netloc)
    except ValueError:
        return False


def _fetch_jd_from_url(url: str) -> str:
    """Fetch a web page and return its visible text content."""
    response = httpx.get(url.strip(), follow_redirects=True, timeout=15)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")

    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()

    text = soup.get_text(separator="\n")
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return "\n".join(lines)


def _extract_jd(raw_text: str) -> str:
    """Use the LLM to distill raw page text down to relevant JD content only."""
    # Skip the first 2000 chars (navigation/header noise) and cap at 6000 chars of content.
    truncated = raw_text[1500:6500]
    print(f"[DEBUG] _extract_jd input length: {len(raw_text)} chars (truncated to {len(truncated)})")
    print(truncated)
    result = _extract_chain.invoke({"raw_text": truncated})
    #print(f"[DEBUG] _extract_jd output length: {len(result)} | preview: {result[:300]!r}")
    return result


def _resolve_jd(jd: str) -> str:
    """Return a clean JD string — fetching and extracting from the URL if needed."""
    print(f"[DEBUG] _resolve_jd input: is_url={_is_url(jd)} | value={jd[:200]!r}")

    if _is_url(jd):
        raw_text = _fetch_jd_from_url(jd)
        print(f"[DEBUG] _fetch_jd_from_url returned {len(raw_text)} chars")

        if not raw_text.strip():
            raise ValueError(f"Fetched page at {jd!r} returned no visible text.")

        extracted = _extract_jd(raw_text)

        if not extracted.strip():
            print("[WARN] LLM returned empty extraction — falling back to truncated raw text")
            return raw_text[:6000]

        return extracted

    if not jd.strip():
        raise ValueError("jd must not be empty.")

    return jd


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def generate_questions(role: str, company: str, jd: str) -> list[str]:
    """Generate interview questions for the given role, company, and job description.

    If *jd* is a URL, the page is fetched and the LLM extracts the relevant
    job description before generating questions.
    """
    resolved_jd = _resolve_jd(jd)
    print("Resolved JD:", resolved_jd)

    raw: str = _question_chain.invoke({"role": role, "company": company, "jd": resolved_jd})

    # Parse "1. Question text" lines into a plain list.
    questions = [
        line.split(".", 1)[1].strip()
        for line in raw.splitlines()
        if line.strip() and line.strip()[0].isdigit()
    ]

    if not questions:
        # Fallback: return each non-empty line as-is if the model didn't number them.
        questions = [line.strip() for line in raw.splitlines() if line.strip()]

    return questions


def validate_answer(question: str, answer: str) -> dict:
    """Rate and refine a candidate's interview answer using the LLM.

    Returns a dict with keys:
        rating (int)   — score out of 10
        refined (str)  — polished version of the answer
    """
    raw: str = _validate_chain.invoke({"question": question, "answer": answer})

    lines = raw.splitlines()
    rating = 0
    refined = ""

    # Find the index of the REFINED: line so we can collect all continuation
    # lines after it, stopping as soon as we hit a RATING: line.
    refined_idx = next(
        (i for i, l in enumerate(lines) if l.strip().upper().startswith("REFINED:")),
        None,
    )
    rating_line = next(
        (l for l in lines if l.strip().upper().startswith("RATING:")),
        None,
    )

    if rating_line:
        try:
            rating = int(rating_line.split(":")[1].strip().split("/")[0])
        except (ValueError, IndexError):
            rating = 0

    if refined_idx is not None:
        first = lines[refined_idx].split(":", 1)[1].strip()
        continuation = [
            l.strip()
            for l in lines[refined_idx + 1:]
            if l.strip() and not l.strip().upper().startswith("RATING:")
        ]
        refined = " ".join([first] + continuation).strip()

    return {"rating": rating, "refined": refined}

