"use client";

import { useMemo } from "react";

type SliderProps = {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
  className?: string;
};

function Slider({
  value = 0,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  className = "",
}: SliderProps) {
  const percent = useMemo(() => {
    if (max <= min) return 0;
    return ((value - min) / (max - min)) * 100;
  }, [max, min, value]);

  return (
    <div className={`w-full ${className}`}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onValueChange?.(Number(event.target.value))}
        className="slider-range h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
      />
      <div className="mt-2 text-right text-xs text-slate-400">{Math.round(percent)}%</div>
    </div>
  );
}

export default Slider;
export { Slider };