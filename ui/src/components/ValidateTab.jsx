import { useState } from 'react';
import { api } from '../api';
import { Card, Field, PrimaryBtn, inputCls } from './ui';

function RatingBadge({ rating }) {
  const color = rating >= 8 ? 'bg-green-100 text-green-800'
              : rating >= 5 ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800';
  return (
    <span className={`inline-flex items-center gap-1 text-2xl font-bold px-4 py-1 rounded-full ${color}`}>
      {rating}<span className="text-base font-normal">/ 10</span>
    </span>
  );
}

export default function ValidateTab() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer]     = useState('');
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState(null);
  const [loading, setLoading]   = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.validate({ question, answer });
      if (res.ok) setResult(res.data);
      else setError(res.data?.detail || 'Something went wrong');
    } finally { setLoading(false); }
  }

  return (
    <Card title="POST /validate" subtitle="Rate your answer out of 10 and get an AI-refined version.">
      <div className="space-y-4">
        <Field label="Interview Question">
          <textarea className={`${inputCls} h-20`} placeholder="e.g. What is a REST API?"
            value={question} onChange={(e) => setQuestion(e.target.value)} />
        </Field>
        <Field label="Your Answer">
          <textarea className={`${inputCls} h-28`} placeholder="Type your answer here…"
            value={answer} onChange={(e) => setAnswer(e.target.value)} />
        </Field>
      </div>
      <PrimaryBtn onClick={submit} loading={loading}>Validate Answer</PrimaryBtn>

      {error && (
        <div className="mt-4 rounded-xl p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-gray-700">Rating:</span>
            <RatingBadge rating={result.rating} />
          </div>

          <div>
            <p className="font-semibold text-gray-700 mb-1">Question</p>
            <p className="text-gray-600 bg-gray-50 rounded-lg px-3 py-2">{result.question}</p>
          </div>

          <div>
            <p className="font-semibold text-gray-700 mb-1">Your Original Answer</p>
            <p className="text-gray-500 italic bg-gray-50 rounded-lg px-3 py-2">{result.original_answer}</p>
          </div>

          <div>
            <p className="font-semibold text-green-700 mb-1">✨ Refined Answer</p>
            <p className="text-gray-800 bg-green-50 border border-green-200 rounded-lg px-4 py-3 leading-relaxed">
              {result.refined_answer}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
