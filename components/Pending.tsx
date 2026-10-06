import { showPlaceholders } from "@/lib/site";

/**
 * Renders a value or a graceful fallback when the value is still pending.
 * With NEXT_PUBLIC_SHOW_PLACEHOLDERS=1 the raw placeholder token is highlighted instead.
 */
export function Pending({
  value,
  label,
  fallback = "Available on request",
  className = "",
}: {
  value: string | null | undefined;
  label: string;
  fallback?: string;
  className?: string;
}) {
  if (value) return <span className={className}>{value}</span>;
  if (showPlaceholders)
    return (
      <span
        className={`rounded-sm border border-dashed border-amber/70 bg-amber/10 px-1.5 font-mono text-[0.85em] text-amber ${className}`}
        title="Pending value — set in lib/site.ts"
      >
        [{label.toUpperCase().replace(/\s+/g, "_")}]
      </span>
    );
  return <span className={`opacity-70 ${className}`}>{fallback}</span>;
}
