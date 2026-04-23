"use client";

import { type HTMLAttributes } from "react";

type BaseProps = HTMLAttributes<HTMLDivElement>;

const Card = ({ className = "", ...props }: BaseProps) => (
  <div className={`glass-card ${className}`} {...props} />
);

const CardHeader = ({ className = "", ...props }: BaseProps) => (
  <div className={`flex flex-col gap-1.5 p-5 ${className}`} {...props} />
);

const CardTitle = ({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={`text-lg font-semibold text-white ${className}`} {...props} />
);

const CardDescription = ({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={`text-sm leading-6 text-slate-400 ${className}`} {...props} />
);

const CardContent = ({ className = "", ...props }: BaseProps) => (
  <div className={`p-5 pt-0 ${className}`} {...props} />
);

const CardFooter = ({ className = "", ...props }: BaseProps) => (
  <div className={`flex items-center justify-between gap-3 p-5 pt-0 ${className}`} {...props} />
);

export default Card;
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };