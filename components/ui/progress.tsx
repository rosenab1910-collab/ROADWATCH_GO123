"use client";

type ProgressProps = {
  value?: number;
  className?: string;
};

const widthMap = [
  "w-0",
  "w-[10%]",
  "w-[20%]",
  "w-[30%]",
  "w-[40%]",
  "w-1/2",
  "w-[60%]",
  "w-[70%]",
  "w-[80%]",
  "w-[90%]",
  "w-full",
];

function getWidthClass(value = 0) {
  const index = Math.min(10, Math.max(0, Math.round(value / 10)));
  return widthMap[index];
}

function Progress({ value = 0, className = "" }: ProgressProps) {
  return (
    <div
      className={`relative h-3 overflow-hidden rounded-full border border-white/10 bg-white/5 ${className}`}
      role="progressbar"
      aria-valuenow={Math.max(0, Math.min(100, Math.round(value)))}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-sky-400 transition-all ${getWidthClass(value)}`}
      />
    </div>
  );
}

export default Progress;
export { Progress };