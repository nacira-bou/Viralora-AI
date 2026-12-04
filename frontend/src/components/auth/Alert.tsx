/**
 * Alert component for displaying error and success messages.
 * Features:
 * - Multiple variants (error, success, info)
 * - Dismissible option
 * - Tailwind CSS styling
 */

import { ReactNode } from "react";

export type AlertVariant = "error" | "success" | "info";

export interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  onDismiss?: () => void;
  dismissible?: boolean;
}

export function Alert({
  variant = "info",
  children,
  onDismiss,
  dismissible = true,
}: AlertProps) {
  const styles: Record<AlertVariant, { bg: string; border: string; text: string; icon: string }> = {
    error: {
      bg: "bg-red-900/20",
      border: "border-red-800/50",
      text: "text-red-200",
      icon: "text-red-400",
    },
    success: {
      bg: "bg-green-900/20",
      border: "border-green-800/50",
      text: "text-green-200",
      icon: "text-green-400",
    },
    info: {
      bg: "bg-blue-900/20",
      border: "border-blue-800/50",
      text: "text-blue-200",
      icon: "text-blue-400",
    },
  };

  const style = styles[variant];

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg
        ${style.bg} border ${style.border}
        ${style.text}
      `}
      role="alert"
    >
      <div className="flex-1">{children}</div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="text-current hover:opacity-70 transition-opacity"
          aria-label="Dismiss alert"
        >
          ✕
        </button>
      )}
    </div>
  );
}
