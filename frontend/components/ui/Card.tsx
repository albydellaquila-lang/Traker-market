import { ReactNode } from "react";

type Props = {
  title?: string;
  accent?: "default" | "ai";
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function Card({ title, accent = "default", action, children, className }: Props) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface p-5 shadow-sm ${className ?? ""}`}
    >
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[15px] flex items-center gap-2">
            {accent === "ai" && (
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-ai" />
            )}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
