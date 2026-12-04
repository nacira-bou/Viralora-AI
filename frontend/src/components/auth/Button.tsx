/**
 * Button component for authentication forms and general UI.
 * Features:
 * - Type-safe with TypeScript
 * - Multiple variants (primary, secondary, danger)
 * - Loading and disabled states
 * - Responsive design
 */

import { ButtonHTMLAttributes, ReactNode, forwardRef, Ref } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  children: ReactNode;
}

export const Button = forwardRef(function Button(
  {
    variant = "primary",
    isLoading = false,
    children,
    disabled,
    className = "",
    ...props
  }: ButtonProps,
  ref: Ref<HTMLButtonElement>,
) {
  const baseStyles = `
    inline-flex items-center justify-center gap-2
    px-6 py-2.5 rounded-lg font-medium
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
    transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variants: Record<ButtonVariant, string> = {
    primary: `
      bg-purple-600 text-white
      hover:bg-purple-700 active:bg-purple-800
      focus:ring-purple-500/50
    `,
    secondary: `
      bg-slate-700 text-slate-100
      hover:bg-slate-600 active:bg-slate-800
      focus:ring-slate-500/50
    `,
    danger: `
      bg-red-600/90 text-white
      hover:bg-red-700 active:bg-red-800
      focus:ring-red-500/50
    `,
  };

  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
});

Button.displayName = "Button";
