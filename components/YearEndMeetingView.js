'use client';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle, ChevronLeft, Loader2, PartyPopper } from 'lucide-react';

const CATEGORIES = [
  { id: 'content', label: 'コンテンツ' },
  { id: 'music', label: 'ミュージック' },
  { id: 'food', label: 'フード' },
  { id: 'shopping', label: 'ショッピング' },
];

function createEmptyChoices() {
  return Object.fromEntries(CATEGORIES.map(({ id }) => [id, { best: '', worst: '' }]));
}

function loadChoices(draftKey) {
  if (typeof window === 'undefined') return createEmptyChoices();

  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) || 'null');
    if (saved && CATEGORIES.every(({ id }) => (
      typeof saved[id]?.best === 'string' && typeof saved[id]?.worst === 'string'
    ))) {
      return saved;
    }
  } catch {
    localStorage.removeItem(draftKey);
  }
  return createEmptyChoices();
}

export default function YearEndMeetingView({ onBack }) {
  const [year] = useState(() => new Date().getFullYear());
  const draftKey = `famtalk_year_end_meeting_${year}`;
  const [choices, setChoices] = useState(() => loadChoices(draftKey));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const savingRef = useRef(false);

  useEffect(() => {
    localStorage.setItem(draftKey, JSON.stringify(choices));
  }, [choices, draftKey]);

  const handleChange = (category, choice, value) => {
    setChoices((current) => ({
      ...current,
      [category]: { ...current[category], [choice]: value },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/year-end-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year, choices }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || '年末会議記録の保存に失敗しました');
      }
      setSaved(true);
    } catch (saveError) {
      console.error(saveError);
      setError(saveError.message || '年末会議記録の保存に失敗しました');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', background: '#f57c00', borderRadius: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: '32px' }}>
          <CheckCircle size={40} />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '12px' }}>年末会議を記録しました！</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '32px' }}>{year}年の年末会議記録をNotionに保存しました。</p>
        <button className="btn btn-primary" style={{ padding: '16px 32px', borderRadius: '16px' }} onClick={onBack}>
          ホームに戻る
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
        <button onClick={onBack} className="btn" style={{ padding: '10px', borderRadius: '50%', background: 'white', minWidth: '44px' }}>
          <ChevronLeft size={24} />
        </button>
        <div>
          <div style={{ color: 'var(--text-light)', fontSize: '13px', fontWeight: 700 }}>{year}年</div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-dark)' }}>年末家族会議 🎉</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {CATEGORIES.map(({ id, label }) => (
          <section key={id} className="glass-card" style={{ background: 'white', padding: '20px' }}>
            <h2 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '16px' }}>{label}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { key: 'best', title: 'ベスト', placeholder: `${label}のベスト` },
                { key: 'worst', title: 'ワースト', placeholder: `${label}のワースト` },
              ].map(({ key, title, placeholder }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--text-light)' }}>
                  {title}
                  <textarea
                    className="input"
                    rows={3}
                    maxLength={2000}
                    required
                    placeholder={placeholder}
                    value={choices[id][key]}
                    onChange={(event) => handleChange(id, key, event.target.value)}
                    style={{ resize: 'vertical', padding: '12px', fontSize: '14px', fontWeight: 400, background: 'rgba(0,0,0,0.02)' }}
                  />
                </label>
              ))}
            </div>
          </section>
        ))}

        {error && <p role="alert" style={{ color: '#c62828', fontSize: '14px', fontWeight: 600 }}>{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%', padding: '17px', fontSize: '16px', fontWeight: 800, background: 'linear-gradient(135deg, #ffb74d, #f57c00)' }}>
          {saving ? <><Loader2 className="animate-spin" size={20} /> 保存中...</> : <><PartyPopper size={20} /> 年末会議記録をNotionに保存</>}
        </button>
      </form>
    </div>
  );
}
