"use client";

interface LoadingIndicatorProps {
  size?: "sm" | "md" | "lg";
}

export function LoadingIndicator({ size = "md" }: LoadingIndicatorProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div className="flex items-center justify-center gap-2">
      <div
        className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-[var(--muted)] border-t-[var(--primary)]`}
      />
      {size !== "sm" && (
        <span className="text-sm text-[var(--muted-foreground)]">
          Loading...
        </span>
      )}
    </div>
  );
}
