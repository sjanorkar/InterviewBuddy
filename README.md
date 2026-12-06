# 🎯 InterviewBuddy

An AI-powered interview preparation platform that generates tailored interview questions, validates candidate answers, and provides refined responses using a locally-hosted LLM.

---

## 📖 Description

InterviewBuddy is a FastAPI backend with a React + Tailwind CSS frontend that helps candidates prepare for job interviews. Given a role, company, and job description (plain text **or** a URL), it uses a local LLM to:

- Generate focused interview questions specific to the role and JD
- Rate a candidate's answer out of 10
- Rewrite the answer using clear English and modern technical buzzwords

All interview and user data is persisted to a local SQLite database.

### UI Tabs

| Tab | Endpoint | Description |
|-----|----------|-------------|
| 🩺 Health | `GET /health` | Check server liveness |
| 👤 User | `POST /user` | Create a user |
| 👤 User | `GET /user/{user_id}` | Fetch user by ID |
| 📋 Interview | `POST /interview` | Create an interview session |
| ❓ Questions | `GET /question` | Generate AI questions for a session |
| ✅ Validate | `POST /validate` | Rate and refine a candidate's answer |

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Serves the React UI |
| `GET` | `/health` | Liveness check |
| `POST` | `/user` | Create a user |
| `GET` | `/user/{user_id}` | Fetch user by ID |
| `POST` | `/interview` | Create an interview session |
| `GET` | `/question` | Generate interview questions for a session |
| `POST` | `/validate` | Rate and refine a candidate's answer |

---

## ✅ Prerequisites

- **Python 3.11+**
- **Node.js 18+** and **npm 9+**
- **[Ollama](https://ollama.com)** running locally with the `gemma3:270m` model pulled

```bash
# Install Ollama (macOS)
brew install ollama

# Pull the model
ollama pull gemma3:270m

# Start the Ollama server (runs on http://localhost:11434)
ollama serve
```

---

## 🚀 How to Run

### 1. Clone the repository

```bash
git clone <repo-url>
cd InterviewBuddy
```

### 2. Create and activate a Python virtual environment

```bash
python3 -m venv venv
source venv/bin/activate        # macOS / Linux
# venv\Scripts\activate         # Windows
```

### 3. Install Python dependencies

```bash
pip install -r src/requirements.txt
```

### 4. Start the FastAPI server

```bash
cd src
uvicorn main:app --reload
```

The API server starts at **http://localhost:8000** and serves the pre-built React UI.

### 5. Open the app

| URL | Purpose |
|-----|---------|
| http://localhost:8000 | React UI |
| http://localhost:8000/docs | Swagger / interactive API docs |
| http://localhost:8000/redoc | ReDoc API docs |

---

## 🖥 React UI Development

The React app lives in `ui/` and is built with **Vite 5** + **Tailwind CSS 3**.  
The production build is output to `src/static/` and served by FastAPI.

### Install UI dependencies

```bash
cd ui
npm install
```

### Run the dev server (hot reload)

```bash
npm run dev        # http://localhost:5173
```

> The Vite dev server proxies all API calls (`/health`, `/user`, `/interview`, `/question`, `/validate`) to FastAPI at `http://localhost:8000`, so both servers must be running during development.

### Build for production

```bash
npm run build      # outputs to src/static/
```

After building, the updated UI is served automatically by FastAPI at `http://localhost:8000`.

---

## 🛠 Technologies Used

### Backend

| Technology | Purpose |
|------------|---------|
| **[FastAPI](https://fastapi.tiangolo.com)** | REST API framework |
| **[SQLAlchemy](https://www.sqlalchemy.org)** | ORM for database access |
| **SQLite** | Lightweight local database |
| **[LangChain](https://www.langchain.com)** | LLM chain orchestration |
| **[Ollama](https://ollama.com)** | Local LLM inference server |
| **gemma3:270m** | LLM model for question generation and answer validation |
| **[Pydantic](https://docs.pydantic.dev)** | Request / response data validation |
| **[httpx](https://www.python-httpx.org)** | HTTP client for fetching JDs from URLs |
| **[BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup/)** | HTML parsing for URL-based JDs |
| **[Uvicorn](https://www.uvicorn.org)** | ASGI server |

### Frontend

| Technology | Purpose |
|------------|---------|
| **[React 18](https://react.dev)** | Component-based UI framework |
| **[Vite 5](https://vitejs.dev)** | Build tool and dev server |
| **[Tailwind CSS 3](https://tailwindcss.com)** | Utility-first CSS styling |

---

## 📁 Project Structure

```
InterviewBuddy/
├── src/                          # FastAPI backend
│   ├── main.py                   # App entry point, all endpoints
│   ├── db/
│   │   ├── setup.py              # SQLAlchemy engine, ORM models (User, Interview)
│   │   ├── interview.py          # save_interview, get_interview
│   │   └── user.py               # save_user, get_user
│   ├── llm/
│   │   └── gemma.py              # LangChain chains: question gen, JD extraction, validation
│   ├── models/
│   │   └── model.py              # Pydantic request/response models
│   ├── static/                   # React production build (auto-generated)
│   └── requirements.txt
│
└── ui/                           # React frontend
    ├── src/
    │   ├── App.jsx               # Root component with tab navigation
    │   ├── api.js                # Fetch wrappers for all API endpoints
    │   ├── index.css             # Tailwind CSS entry
    │   └── components/
    │       ├── ui.jsx            # Shared components (Card, Field, Button, ResponseBox)
    │       ├── HealthTab.jsx     # GET /health
    │       ├── UserTab.jsx       # POST /user · GET /user/{id}
    │       ├── InterviewTab.jsx  # POST /interview
    │       ├── QuestionsTab.jsx  # GET /question
    │       └── ValidateTab.jsx   # POST /validate
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    └── package.json
```
