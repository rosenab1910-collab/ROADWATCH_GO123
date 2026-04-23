"use client";

type SeparatorProps = {
  className?: string;
  orientation?: "horizontal" | "vertical";
};

function Separator({ className = "", orientation = "horizontal" }: SeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={
        orientation === "vertical"
          ? `h-full w-px bg-white/10 ${className}`
          : `h-px w-full bg-white/10 ${className}`
      }
    />
  );
}

export default Separator;
export { Separator };