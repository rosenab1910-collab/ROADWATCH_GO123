export type ConditionTone = 'good' | 'warning' | 'critical' | 'unknown';

export type ConditionSummary = {
  score: number;
  label: string;
  tone: ConditionTone;
  accentClass: string;
  barClass: string;
  progress: number;
  description: string;
};

export default function calculateCondition(score: number | null | undefined): ConditionSummary {
  const value = typeof score === 'number' && Number.isFinite(score) ? Math.max(1, Math.min(5, Math.round(score))) : 0;

  if (value >= 4) {
    return {
      score: value,
      label: 'Good',
      tone: 'good',
      accentClass: 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10',
      barClass: 'bg-emerald-400',
      progress: (value / 5) * 100,
      description: 'Road is in healthy condition with minor upkeep needed.',
    };
  }

  if (value >= 3) {
    return {
      score: value,
      label: 'Fair',
      tone: 'warning',
      accentClass: 'text-amber-300 border-amber-400/30 bg-amber-400/10',
      barClass: 'bg-amber-400',
      progress: (value / 5) * 100,
      description: 'Road needs attention and preventive maintenance soon.',
    };
  }

  if (value > 0) {
    return {
      score: value,
      label: 'Poor',
      tone: 'critical',
      accentClass: 'text-rose-300 border-rose-400/30 bg-rose-400/10',
      barClass: 'bg-rose-400',
      progress: (value / 5) * 100,
      description: 'Road is critical and requires urgent intervention.',
    };
  }

  return {
    score: 0,
    label: 'Unknown',
    tone: 'unknown',
    accentClass: 'text-slate-300 border-slate-400/30 bg-slate-400/10',
    barClass: 'bg-slate-500',
    progress: 0,
    description: 'Condition data not available.',
  };
}