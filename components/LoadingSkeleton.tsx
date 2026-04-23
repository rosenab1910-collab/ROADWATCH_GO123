"use client";

type LoadingSkeletonProps = {
  variant?: "card" | "table" | "chart" | "detail" | "text";
  className?: string;
};

export default function LoadingSkeleton({
  variant = "card",
  className = "",
}: LoadingSkeletonProps) {
  if (variant === "table") {
    return (
      <div className={`glass-card animate-pulse space-y-4 p-5 ${className}`}>
        <div className="h-6 w-48 rounded-full bg-white/10" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, row) => (
            <div key={row} className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((__, col) => (
                <div key={col} className="h-4 rounded-full bg-white/10" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "chart") {
    return (
      <div className={`glass-card animate-pulse space-y-4 p-5 ${className}`}>
        <div className="h-6 w-40 rounded-full bg-white/10" />
        <div className="grid min-h-64 grid-cols-5 items-end gap-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="rounded-2xl bg-white/10" style={{}} />
          ))}
        </div>
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div className={`glass-card animate-pulse space-y-5 p-6 ${className}`}>
        <div className="h-8 w-56 rounded-full bg-white/10" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-48 rounded-2xl bg-white/10" />
          <div className="space-y-3">
            <div className="h-5 w-3/4 rounded-full bg-white/10" />
            <div className="h-5 w-1/2 rounded-full bg-white/10" />
            <div className="h-5 w-2/3 rounded-full bg-white/10" />
            <div className="h-24 rounded-2xl bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "text") {
    return (
      <div className={`animate-pulse space-y-2 ${className}`}>
        <div className="h-4 w-full rounded-full bg-white/10" />
        <div className="h-4 w-5/6 rounded-full bg-white/10" />
      </div>
    );
  }

  return (
    <div className={`glass-card animate-pulse space-y-4 p-5 ${className}`}>
      <div className="h-6 w-2/3 rounded-full bg-white/10" />
      <div className="h-4 w-1/2 rounded-full bg-white/10" />
      <div className="mt-4 h-28 rounded-2xl bg-white/10" />
      <div className="flex gap-3">
        <div className="h-10 flex-1 rounded-xl bg-white/10" />
        <div className="h-10 w-28 rounded-xl bg-white/10" />
      </div>
    </div>
  );
}