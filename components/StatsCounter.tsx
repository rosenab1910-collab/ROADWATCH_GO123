'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type StatsCounterProps = {
  label: string;
  target: number;
  suffix?: string;
  prefix?: string;
};

const formatCount = (value: number) => new Intl.NumberFormat('en-IN').format(value);

export default function StatsCounter({ label, target, suffix = '', prefix = '' }: StatsCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);

  const roundedTarget = useMemo(() => Math.max(0, Math.round(target)), [target]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;

    let frame = 0;
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * roundedTarget));

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [roundedTarget, visible]);

  return (
    <div
      ref={ref}
      className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.25)] backdrop-blur-xl"
    >
      <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-400">{label}</p>
      <div className="mt-3 flex items-baseline gap-1 text-4xl font-semibold text-white">
        {prefix ? <span className="text-2xl text-cyan-300">{prefix}</span> : null}
        <span>{formatCount(count)}</span>
        {suffix ? <span className="text-2xl text-slate-300">{suffix}</span> : null}
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 transition-all duration-700"
          style={{ width: `${roundedTarget > 0 ? Math.min((count / roundedTarget) * 100, 100) : 0}%` }}
        />
      </div>
    </div>
  );
}