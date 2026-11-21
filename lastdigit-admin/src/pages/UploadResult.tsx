import { useState, useEffect, useCallback } from 'react';
import type { LotteryType } from '../App';
import { uploadLotteryResult, getExistingDraw } from '../api';
import type { Session, ExistingDraw } from '../api';
import './Form.css';

interface Props {
  lotteryType: LotteryType;
  onChangeLotteryType: (type: LotteryType) => void;
  onBack: () => void;
}

const SESSIONS: { value: Session; label: string }[] = [
  { value: 'morning', label: '🌅 Morning' },
  { value: 'day', label: '☀️ Day' },
  { value: 'evening', label: '🌆 Evening' },
];

const today = () => new Date().toISOString().split('T')[0];

/** Derive sub-digits from a 3-digit string */
function deriveDigits(val: string) {
  const v = val.trim();
  return {
    tripleDigit: v.length === 3 ? v : undefined,
    doubleDigit: v.length >= 2 ? v.slice(-2) : undefined,
    singleDigit: v.length >= 1 ? v.slice(-1) : undefined,
  };
}

export default function UploadResult({ lotteryType, onChangeLotteryType, onBack }: Props) {
  const [drawDate, setDrawDate] = useState(today());
  const [session, setSession] = useState<Session>('morning');
  const [digitNumber, setDigitNumber] = useState('');

  const [existingDraw, setExistingDraw] = useState<ExistingDraw | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  // Fetch existing draw for current (lottery, drawDate, session)
  const checkExisting = useCallback(async (date: string, sess: Session, signal?: AbortSignal) => {
    setIsChecking(true);
    const existing = await getExistingDraw(lotteryType, date, sess, signal);
    setExistingDraw(existing);
    // Pre-fill from existing triple digit (source of truth)
    setDigitNumber(existing?.tripleDigit || '');
    setIsChecking(false);
  }, [lotteryType]);

  useEffect(() => {
    const controller = new AbortController();
    checkExisting(drawDate, session, controller.signal);
    return () => { controller.abort(); };
  }, [drawDate, session, lotteryType, checkExisting]);

  const derived = deriveDigits(digitNumber);
  const isComplete = digitNumber.trim().length === 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawDate || !session) {
      setStatus('error');
      setMessage('Date and session are required.');
      return;
    }
    if (!isComplete) {
      setStatus('error');
      setMessage('Please enter exactly 3 digits.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const { singleDigit, doubleDigit, tripleDigit } = derived;
      const res = await uploadLotteryResult(lotteryType, {
        drawDate,
        session,
        singleDigit,
        doubleDigit,
        tripleDigit,
      });
      setStatus('success');
      setMessage(res.message || 'Result submitted successfully!');
      await checkExisting(drawDate, session);
    } catch (err: unknown) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const reset = () => {
    setStatus('idle');
    setMessage('');
    checkExisting(drawDate, session);
  };

  const isUpdate = Boolean(existingDraw);

  return (
    <div className="form-page">
      <header className="form-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          ← Back
        </button>
        <div>
          <h1 className="form-title">Upload Result</h1>
          <p className="form-subtitle">Enter 3-digit winning number</p>
        </div>
      </header>

      <form className="form-body" onSubmit={handleSubmit}>
        {/* Lottery Switcher */}
        <div className="field">
          <label className="field-label">Lottery Type</label>
          <div className="lottery-tabs">
            <button
              type="button"
              className={`lottery-tab${lotteryType === 'singapore' ? ' active' : ''}`}
              onClick={() => onChangeLotteryType('singapore')}
            >
              🇸🇬 Singapore
            </button>
            <button
              type="button"
              className={`lottery-tab${lotteryType === 'dear' ? ' active' : ''}`}
              onClick={() => onChangeLotteryType('dear')}
            >
              🎯 Dear
            </button>
          </div>
        </div>

        {/* Draw Date */}
        <div className="field">
          <label className="field-label">Draw Date</label>
          <input
            type="date"
            className="field-input"
            value={drawDate}
            onChange={e => setDrawDate(e.target.value)}
            required
          />
        </div>

        {/* Session Tabs */}
        <div className="field">
          <label className="field-label">Session</label>
          <div className="session-row">
            {SESSIONS.map(s => (
              <button
                key={s.value}
                type="button"
                className={`session-btn${session === s.value ? ' active' : ''}`}
                onClick={() => setSession(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Indicator */}
        <div className="status-indicator-wrap">
          {isChecking ? (
            <div className="status-badge checking">Checking session record…</div>
          ) : isUpdate ? (
            <div className="status-badge exists">
              <div>
                🔄 <strong>Draw exists for this session</strong> — will <strong>UPDATE</strong>.
              </div>
              <div className="existing-digits-summary">
                Current: Single: <strong>{existingDraw?.singleDigit ?? '—'}</strong> | Double: <strong>{existingDraw?.doubleDigit ?? '—'}</strong> | Triple: <strong>{existingDraw?.tripleDigit ?? '—'}</strong>
              </div>
            </div>
          ) : (
            <div className="status-badge new">
              ✨ <strong>No draw yet for this session</strong> — will <strong>CREATE</strong> new record.
            </div>
          )}
        </div>

        {/* 3-Digit Number Input */}
        <div className="field">
          <label className="field-label">Winning Number (3 Digits)</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className="field-input digit-input large-digit"
            placeholder="e.g. 457"
            maxLength={3}
            value={digitNumber}
            onChange={e => setDigitNumber(e.target.value.replace(/\D/g, ''))}
            required
          />
        </div>

        {/* Live Digit Breakdown */}
        {digitNumber.length > 0 && (
          <div className="digit-breakdown">
            <div className="digit-breakdown-title">📊 Digit Breakdown</div>
            <div className="digit-breakdown-row">
              <span className="breakdown-label">Single Digit</span>
              <span className="breakdown-value single">
                {derived.singleDigit ?? '—'}
              </span>
            </div>
            <div className="digit-breakdown-row">
              <span className="breakdown-label">Double Digit</span>
              <span className="breakdown-value double">
                {derived.doubleDigit ?? '—'}
              </span>
            </div>
            <div className="digit-breakdown-row">
              <span className="breakdown-label">Triple Digit</span>
              <span className="breakdown-value triple">
                {derived.tripleDigit ?? '—'}
              </span>
            </div>
          </div>
        )}

        {message && (
          <div className={`alert alert-${status}`}>
            {status === 'success' ? '✅ ' : status === 'error' ? '❌ ' : ''}{message}
          </div>
        )}

        {status === 'success' ? (
          <button type="button" className="submit-btn" onClick={reset}>
            Done / Add Another
          </button>
        ) : (
          <button type="submit" className="submit-btn" disabled={status === 'loading' || !isComplete}>
            {status === 'loading'
              ? (isUpdate ? 'Updating…' : 'Uploading…')
              : (isUpdate ? '🔄 Update Result' : 'Submit Result')}
          </button>
        )}
      </form>
    </div>
  );
}
