"use client";

import {
  InputHTMLAttributes,
  forwardRef,
  Ref,
  useId,
  useState,
} from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = forwardRef(function Input(
  { error, label, className = "", id, type, ...props }: InputProps,
  ref: Ref<HTMLInputElement>,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-slate-200">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`
            w-full rounded-lg border border-slate-600 bg-slate-700/50 px-4 py-2.5
            text-slate-100 placeholder-slate-400 outline-none transition-colors
            focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20
            disabled:cursor-not-allowed disabled:opacity-50
            ${isPassword ? "pr-16" : ""}
            ${error ? "border-red-500/70 focus:border-red-400" : ""}
            ${className}
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            disabled={props.disabled}
            className="absolute inset-y-0 right-2 px-2 text-xs font-medium text-white/55 hover:text-white disabled:opacity-40"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} role="alert" className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";
