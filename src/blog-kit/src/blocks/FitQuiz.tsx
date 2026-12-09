import { useState } from 'react';
import type { BuiltinBlockData } from '../types';

type Quiz = Extract<BuiltinBlockData, { type: 'quiz' }>;

/** Tick the statements that sound like you; a suggestion appears below. */
const FitQuiz: React.FC<{ quiz: Quiz }> = ({ quiz }) => {
  const [on, setOn] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });

  const picked = quiz.options.filter((_, i) => on.has(i));
  const right = picked.filter((o) => o.leans === 'right').length;
  const left = picked.length - right;
  const verdict = picked.length === 0 ? null : right > left ? 'right' : left > right ? 'left' : 'mixed';
  const text = verdict === 'right' ? quiz.rightResult : verdict === 'left' ? quiz.leftResult : verdict === 'mixed' ? quiz.mixedResult : quiz.prompt;

  return (
    <div className="blogQuiz" data-reveal>
      <div className="blogQuizOptions" role="group" aria-label={quiz.heading}>
        {quiz.options.map((o, i) => (
          <button
            key={o.text}
            type="button"
            className={`blogChip${on.has(i) ? ' blogChip--on' : ''}`}
            aria-pressed={on.has(i)}
            onClick={() => toggle(i)}
          >
            {o.text}
          </button>
        ))}
      </div>
      <p className={`blogVerdict neobrutal${verdict ? ` blogVerdict--${verdict}` : ''}`} aria-live="polite">{text}</p>
    </div>
  );
};

export default FitQuiz;
