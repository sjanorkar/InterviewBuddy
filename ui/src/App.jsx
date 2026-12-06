import { useState } from 'react';
import HealthTab    from './components/HealthTab';
import UserTab      from './components/UserTab';
import InterviewTab from './components/InterviewTab';
import QuestionsTab from './components/QuestionsTab';
import ValidateTab  from './components/ValidateTab';
import './index.css';

const TABS = [
  { id: 'health',    label: '🩺 Health' },
  { id: 'user',      label: '👤 User' },
  { id: 'interview', label: '📋 Interview' },
  { id: 'questions', label: '❓ Questions' },
  { id: 'validate',  label: '✅ Validate' },
];

const PANELS = {
  health:    <HealthTab />,
  user:      <UserTab />,
  interview: <InterviewTab />,
  questions: <QuestionsTab />,
  validate:  <ValidateTab />,
};

export default function App() {
  const [active, setActive] = useState('health');

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Header */}
      <header className="bg-indigo-700 text-white px-8 py-4 shadow-md">
        <h1 className="text-2xl font-bold tracking-wide">🎯 InterviewBuddy</h1>
        <p className="text-indigo-200 text-sm">AI-powered interview preparation platform</p>
      </header>

      <div className="max-w-4xl mx-auto mt-8 px-4 pb-16">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                active === id
                  ? 'bg-indigo-600 text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-indigo-50 shadow-sm'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Active panel */}
        {PANELS[active]}
      </div>
    </div>
  );
}
