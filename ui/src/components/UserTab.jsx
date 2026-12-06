import { useState } from 'react';
import { api } from '../api';
import { Card, Field, PrimaryBtn, ResponseBox, inputCls } from './ui';

export default function UserTab() {
  const [form, setForm]       = useState({ name: '', company: '', designation: '' });
  const [userId, setUserId]   = useState('');
  const [createRes, setCreateRes] = useState(null);
  const [getRes, setGetRes]       = useState(null);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [loadingGet, setLoadingGet]       = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function createUser() {
    setLoadingCreate(true);
    try { setCreateRes(await api.createUser(form)); }
    finally { setLoadingCreate(false); }
  }

  async function getUser() {
    setLoadingGet(true);
    try { setGetRes(await api.getUser(userId)); }
    finally { setLoadingGet(false); }
  }

  return (
    <div className="space-y-6">
      <Card title="POST /user" subtitle="Create a new user record.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Name">
            <input className={inputCls} placeholder="Alice" value={form.name} onChange={set('name')} />
          </Field>
          <Field label="Company">
            <input className={inputCls} placeholder="Acme Corp" value={form.company} onChange={set('company')} />
          </Field>
          <Field label="Designation">
            <input className={inputCls} placeholder="Software Engineer" value={form.designation} onChange={set('designation')} />
          </Field>
        </div>
        <PrimaryBtn onClick={createUser} loading={loadingCreate}>Create User</PrimaryBtn>
        <ResponseBox result={createRes} />
      </Card>

      <Card title="GET /user/{user_id}" subtitle="Fetch user details by ID.">
        <div className="w-40">
          <Field label="User ID">
            <input className={inputCls} type="number" placeholder="1" value={userId} onChange={(e) => setUserId(e.target.value)} />
          </Field>
        </div>
        <PrimaryBtn onClick={getUser} loading={loadingGet}>Get User</PrimaryBtn>
        <ResponseBox result={getRes} />
      </Card>
    </div>
  );
}
