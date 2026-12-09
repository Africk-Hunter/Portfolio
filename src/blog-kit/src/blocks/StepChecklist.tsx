import { useState } from 'react';
import type { Step } from '../types';
import { fill, type Labels } from '../options';

const COLORS = ['leaf', 'sky', 'link', 'indigo'] as const;

/** The steps as a checklist you can tick off, with a progress bar. */
const StepChecklist: React.FC<{ steps: Step[]; labels: Labels }> = ({ steps, labels: L }) => {
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));
  const count = done.filter(Boolean).length;
  const toggle = (i: number) => setDone((d) => d.map((v, j) => (j === i ? !v : v)));

  return (
    <div data-reveal>
      <div className="blogProgress" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={count} aria-label={L.stepsDone}>
        <span className="blogProgressFill" style={{ width: `${(count / steps.length) * 100}%` }} />
      </div>
      <p className="blogProgressText" aria-live="polite">
        {count === steps.length ? L.allDone : fill(L.stepsProgress, { done: count, total: steps.length })}
      </p>
      <ol className="blogSteps">
        {steps.map((step, i) => (
          <li key={step.title} className={`blogStep neobrutal${done[i] ? ' blogStep--done' : ''}`}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done[i]}
              aria-label={`${step.title}, ${L.step} ${i + 1}`}
              className={`blogStepBox blogStepBox--${COLORS[i % COLORS.length]}`}
              onClick={() => toggle(i)}
            >
              {done[i] ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : (
                <span aria-hidden="true">{i + 1}</span>
              )}
            </button>
            <div className="blogStepText">
              <h3 className="blogStepTitle">{step.title}</h3>
              <p className="blogStepBody">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default StepChecklist;
