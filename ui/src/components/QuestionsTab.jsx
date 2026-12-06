import { useState } from 'react';
import { api } from '../api';
import { Card, Field, PrimaryBtn, inputCls } from './ui';

export default function QuestionsTab() {
  const [interviewId, setInterviewId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetch() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.getQuestions(interviewId);
      if (res.ok) setResult(res.data);
      else setError(res.data?.detail || 'Something went wrong');
    } finally { setLoading(false); }
  }

  return (
    <Card title="GET /question" subtitle="Generate AI interview questions for a saved interview session.">
      <div className="w-48">
        <Field label="Interview ID">
          <input className={inputCls} type="number" placeholder="1"
            value={interviewId} onChange={(e) => setInterviewId(e.target.value)} />
        </Field>
      </div>
      <PrimaryBtn onClick={fetch} loading={loading}>Generate Questions</PrimaryBtn>

      {error && (
        <div className="mt-4 rounded-xl p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {result && (
        <div className="mt-4">
          <p className="font-semibold text-gray-700 mb-3">
            Questions for <span className="text-indigo-600">{result.role}</span> at <span className="text-indigo-600">{result.company}</span>
          </p>
          <ol className="space-y-3">
            {result.questions.map((q, i) => (
              <li key={i} className="flex gap-3 bg-indigo-50 rounded-lg p-3">
                <span className="font-bold text-indigo-700 shrink-0">{i + 1}.</span>
                <span className="text-gray-800">{q}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}
