import { useState } from 'react';
import { api } from '../api';
import { Card, Field, PrimaryBtn, ResponseBox, inputCls } from './ui';

const TYPES = ['Technical', 'Behavioral', 'Screening', 'Hiring manager', 'Cultural'];

export default function InterviewTab() {
  const [form, setForm] = useState({ user_id: '', role: '', company: '', jd: '', type: 'Technical' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit() {
    setLoading(true);
    try {
      setResult(await api.createInterview({ ...form, user_id: parseInt(form.user_id) }));
    } finally { setLoading(false); }
  }

  return (
    <Card title="POST /interview" subtitle="Create an interview session and save it to the database.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="User ID">
          <input className={inputCls} type="number" placeholder="1" value={form.user_id} onChange={set('user_id')} />
        </Field>
        <Field label="Role">
          <input className={inputCls} placeholder="Backend Engineer" value={form.role} onChange={set('role')} />
        </Field>
        <Field label="Company">
          <input className={inputCls} placeholder="Acme Corp" value={form.company} onChange={set('company')} />
        </Field>
        <Field label="Interview Type">
          <select className={inputCls} value={form.type} onChange={set('type')}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Job Description (text or URL)">
            <textarea className={`${inputCls} h-28`} placeholder="Paste the JD or enter a URL…" value={form.jd} onChange={set('jd')} />
          </Field>
        </div>
      </div>
      <PrimaryBtn onClick={submit} loading={loading}>Create Interview</PrimaryBtn>
      <ResponseBox result={result} />
    </Card>
  );
}
