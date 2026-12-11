import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loadOa, saveOa } from './store';
import {
  ALL_KEYS,
  CHEAT_SHEET,
  DATASETS,
  QUESTIONS,
  SECTIONS,
  STRATEGY,
  TOTAL_MINUTES,
  isCorrect,
  type OaDataset,
  type OaProgress,
  type OaQuestion,
  type OaSection,
} from '../../oa/daa';
import './study.css';
import './oa.css';

const TABS = [
  { key: 'practice', label: 'Practice' },
  { key: 'missed', label: 'Missed' },
  { key: 'cheat', label: 'Cheat sheet' },
  { key: 'strategy', label: 'Strategy' },
] as const;
type Tab = (typeof TABS)[number]['key'];

const EMPTY: OaProgress = { correct: [], missed: [], updatedAt: 0 };
const byKey = new Map(DATASETS.map((d) => [d.key, d]));

export function OaPage() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = TABS.some((t) => t.key === params.get('tab')) ? (params.get('tab') as Tab) : 'practice';
  const section: OaSection | 'all' = SECTIONS.some((s) => s.key === params.get('s')) ? (params.get('s') as OaSection) : 'all';
  const [progress, setProgress] = useState<OaProgress | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOa()
      .then((p) => setProgress(p ?? EMPTY))
      .catch((e: unknown) => {
        setError(`Couldn't load your progress: ${String(e)}`);
        setProgress(EMPTY);
      });
  }, []);

  function record(key: string, right: boolean) {
    const cur = progress ?? EMPTY;
    const correct = new Set(cur.correct);
    const missed = new Set(cur.missed);
    (right ? correct : missed).add(key);
    (right ? missed : correct).delete(key);
    const next = { correct: ALL_KEYS.filter((k) => correct.has(k)), missed: ALL_KEYS.filter((k) => missed.has(k)), updatedAt: Date.now() };
    setProgress(next);
    setError('');
    saveOa(next).catch((e: unknown) => setError(`Couldn't save that answer: ${String(e)}`));
  }

  function reset() {
    setProgress(EMPTY);
    saveOa({ ...EMPTY, updatedAt: Date.now() }).catch((e: unknown) => setError(`Couldn't reset: ${String(e)}`));
  }

  const correct = progress?.correct.length ?? 0;
  const missedKeys = progress?.missed ?? [];
  const shown =
    tab === 'missed'
      ? QUESTIONS.filter((q) => missedKeys.includes(q.key))
      : QUESTIONS.filter((q) => section === 'all' || q.section === section);
  const status = (key: string) => (progress?.correct.includes(key) ? 'right' : progress?.missed.includes(key) ? 'wrong' : null);

  return (
    <div className="pad study oa">
      <div className="study-head">
        <h1>Data analytics OA prep</h1>
        <p className="muted">
          Practice in the style of a 70-minute data analytics assessment: read tables and charts, do business math and basic stats, and pick the right SQL or pandas.
          Answer first, then check the working.
        </p>
      </div>

      <div className="card study-next">
        <div className="study-progress">
          <span className="study-bar" aria-hidden="true">
            <span style={{ width: `${(correct / ALL_KEYS.length) * 100}%` }} />
          </span>
          <span className="small muted tabular">
            {correct} of {ALL_KEYS.length} right{missedKeys.length ? ` · ${missedKeys.length} to retry` : ''}
          </span>
        </div>
        <Timer />
        {error && <p className="error small">{error}</p>}
      </div>

      <div className="study-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'active' : ''} onClick={() => setParams({ tab: t.key })}>
            {t.label}
            {t.key === 'missed' && missedKeys.length > 0 && <span className="study-tab-count">{missedKeys.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'practice' && (
        <div className="oa-sections">
          <button className={section === 'all' ? 'active' : ''} onClick={() => setParams({ tab: 'practice' })}>
            All ({QUESTIONS.length})
          </button>
          {SECTIONS.map((s) => (
            <button key={s.key} className={section === s.key ? 'active' : ''} onClick={() => setParams({ tab: 'practice', s: s.key })}>
              {s.label} ({QUESTIONS.filter((q) => q.section === s.key).length})
            </button>
          ))}
        </div>
      )}

      {(tab === 'practice' || tab === 'missed') && (
        <>
          {tab === 'practice' && section !== 'all' && <p className="muted">{SECTIONS.find((s) => s.key === section)?.blurb}</p>}
          {tab === 'missed' && !shown.length && <p className="muted">Nothing to retry. Questions you get wrong show up here until you get them right.</p>}
          <div className="oa-list">
            {shown.map((q) => (
              <QuestionCard key={q.key} q={q} index={QUESTIONS.indexOf(q) + 1} status={status(q.key)} onAnswer={(right) => record(q.key, right)} />
            ))}
          </div>
          {tab === 'practice' && progress && (progress.correct.length > 0 || progress.missed.length > 0) && (
            <p className="small">
              <button className="link" onClick={reset}>
                Clear my progress
              </button>
            </p>
          )}
        </>
      )}

      {tab === 'cheat' && (
        <>
          {CHEAT_SHEET.map((c) => (
            <section key={c.title}>
              <h2 className="study-h2">{c.title}</h2>
              <div className="study-table">
                <table>
                  <tbody>
                    {c.rows.map(([k, v]) => (
                      <tr key={k}>
                        <td className="oa-cheat-k">
                          <strong>{k}</strong>
                        </td>
                        <td>
                          <code className="oa-inline">{v}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </>
      )}

      {tab === 'strategy' && (
        <>
          <h2 className="study-h2">On the day</h2>
          <p className="muted">Candidates describe a proctored, timed test with a mix of data reading, math and SQL/Python. Time is the hard part.</p>
          <ul className="study-cuelist">
            {STRATEGY.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h2 className="study-h2">A mock run</h2>
          <p className="muted">
            Start the {TOTAL_MINUTES}-minute timer above, open Practice → All, and go top to bottom without looking at the working. The whole set is about{' '}
            {Math.round(QUESTIONS.reduce((n, q) => n + q.minutes, 0))} minutes at target pace, so aim to finish with time to spare.
          </p>
        </>
      )}
    </div>
  );
}

function Timer() {
  const [left, setLeft] = useState(TOTAL_MINUTES * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (left === 0) setRunning(false);
  }, [left]);
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="oa-timer">
      <span className={`oa-clock tabular ${left <= 10 * 60 && left > 0 ? 'low' : ''} ${left === 0 ? 'done' : ''}`}>
        {left === 0 ? "Time's up" : `${mm}:${ss}`}
      </span>
      <button onClick={() => setRunning((r) => !r)} disabled={left === 0}>
        {running ? 'Pause' : left === TOTAL_MINUTES * 60 ? `Start ${TOTAL_MINUTES}-min timer` : 'Resume'}
      </button>
      {left !== TOTAL_MINUTES * 60 && (
        <button
          className="link"
          onClick={() => {
            setRunning(false);
            setLeft(TOTAL_MINUTES * 60);
          }}
        >
          Reset
        </button>
      )}
    </div>
  );
}

function Dataset({ d }: { d: OaDataset }) {
  if (d.chart) {
    const { label, value, unit } = d.chart;
    const max = Math.max(...d.rows.map((r) => Number(r[value])));
    return (
      <figure className="oa-data">
        <figcaption className="small">{d.title}</figcaption>
        <div className="oa-bars">
          {d.rows.map((r) => (
            <div key={String(r[label])} className="oa-bar-row">
              <span className="oa-bar-label small">{r[label]}</span>
              <span className="oa-bar-track">
                <span className="oa-bar" style={{ width: `${(Number(r[value]) / max) * 100}%` }} />
              </span>
              <span className="oa-bar-val small tabular">
                {r[value]}
                {unit}
              </span>
            </div>
          ))}
        </div>
        {d.note && <p className="small muted">{d.note}</p>}
      </figure>
    );
  }
  // Same decimals down a column, so 13 reads as 13.0 next to 12.6.
  const decimals = d.columns.map((_, i) => Math.max(0, ...d.rows.map((r) => (typeof r[i] === 'number' ? (String(r[i]).split('.')[1] ?? '').length : 0))));
  return (
    <figure className="oa-data">
      <figcaption className="small">{d.title}</figcaption>
      <div className="study-table">
        <table className="tabular">
          <thead>
            <tr>
              {d.columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={String(r[0])}>
                {r.map((v, i) => (
                  <td key={i} className={typeof v === 'number' ? 'num' : ''}>
                    {typeof v === 'number' ? v.toLocaleString('en-US', { minimumFractionDigits: decimals[i] }) : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {d.note && <p className="small muted">{d.note}</p>}
    </figure>
  );
}

function QuestionCard({ q, index, status, onAnswer }: { q: OaQuestion; index: number; status: 'right' | 'wrong' | null; onAnswer(right: boolean): void }) {
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [reveal, setReveal] = useState(false);
  const section = SECTIONS.find((s) => s.key === q.section)!;

  function check() {
    if (!input.trim()) return;
    const right = isCorrect(q, input);
    setChecked(right);
    setReveal(true);
    onAnswer(right);
  }

  const answerText = q.choices ? `${String.fromCharCode(65 + q.answer)}` : `${q.unit === '$' ? '$' : ''}${q.answer}${q.unit && q.unit !== '$' ? ` ${q.unit}` : ''}`;

  return (
    <article className="card oa-q" id={`oa-${q.key}`}>
      <header className="oa-q-head">
        <span className="study-num">{index}</span>
        <span className="small muted grow">
          {section.label} · ~{q.minutes} min
        </span>
        {status === 'right' && <span className="small ok-text">Got it</span>}
        {status === 'wrong' && <span className="small study-retry-count">Retry</span>}
      </header>

      {q.data?.map((k) => {
        const d = byKey.get(k);
        return d ? <Dataset key={k} d={d} /> : null;
      })}

      <p className="oa-prompt">{q.prompt}</p>
      {q.code && <pre className="study-code">{q.code}</pre>}

      {q.choices ? (
        <div className="oa-choices" role="radiogroup">
          {q.choices.map((c, i) => {
            const cls = reveal ? (i === q.answer ? 'right' : String(i) === input ? 'wrong' : '') : '';
            return (
              <label key={i} className={`oa-choice ${cls} ${String(i) === input ? 'picked' : ''}`}>
                <input type="radio" name={q.key} checked={String(i) === input} onChange={() => setInput(String(i))} />
                <span className="oa-letter">{String.fromCharCode(65 + i)}</span>
                {q.codeChoices ? <pre className="study-code oa-choice-code">{c}</pre> : <span>{c}</span>}
              </label>
            );
          })}
        </div>
      ) : (
        <div className="oa-num">
          <input
            inputMode="decimal"
            value={input}
            placeholder="Your answer"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') check();
            }}
          />
          {q.unit && <span className="muted">{q.unit}</span>}
        </div>
      )}

      <div className="oa-actions">
        <button className="primary" onClick={check} disabled={!input.trim()}>
          Check
        </button>
        <button className="link" onClick={() => setReveal((r) => !r)}>
          {reveal ? 'Hide working' : 'Show working'}
        </button>
        {checked !== null && <span className={checked ? 'ok-text' : 'error'}>{checked ? 'Right' : `Not quite: the answer is ${answerText}`}</span>}
      </div>

      {reveal && (
        <div className="oa-working">
          <div className="study-label">Answer: {answerText}</div>
          <ol>
            {q.working.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ol>
          {q.trap && (
            <p className="small study-tip oa-trap">
              <strong>Trap:</strong> {q.trap}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
