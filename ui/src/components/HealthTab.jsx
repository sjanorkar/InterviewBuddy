import { useState } from 'react';
import { api } from '../api';
import { Card, PrimaryBtn, ResponseBox } from './ui';

export default function HealthTab() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function check() {
    setLoading(true);
    try { setResult(await api.health()); }
    finally { setLoading(false); }
  }

  return (
    <Card title="GET /health" subtitle="Check whether the API server is running.">
      <PrimaryBtn onClick={check} loading={loading}>Check Health</PrimaryBtn>
      <ResponseBox result={result} />
    </Card>
  );
}
