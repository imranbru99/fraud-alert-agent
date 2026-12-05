"use client";

import { createContext, useContext, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { inputClass, labelClass } from "@/lib/styles";

const FieldErrorContext = createContext<Record<string, string>>({});

export function FieldErrorProvider({ errors, children }: { errors?: Record<string, string>; children: ReactNode }) {
  return <FieldErrorContext.Provider value={errors ?? {}}>{children}</FieldErrorContext.Provider>;
}

function useFieldError(name: string) {
  return useContext(FieldErrorContext)[name];
}

export function Field({
  label,
  name,
  id,
  hint,
  error,
  ...props
}: { label: string; name: string; id?: string; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? name;
  const contextError = useFieldError(name);
  const message = error ?? contextError;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className={labelClass}>
        {label}
      </label>
      <input id={inputId} name={name} className={inputClass} aria-invalid={message ? true : undefined} {...props} />
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
      {message ? (
        <p role="alert" className="text-sm text-warn">
          {message}
        </p>
      ) : null}
    </div>
  );
}

export function TextArea({
  label,
  name,
  id,
  hint,
  error,
  ...props
}: { label: string; name: string; id?: string; hint?: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const inputId = id ?? name;
  const contextError = useFieldError(name);
  const message = error ?? contextError;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className={labelClass}>
        {label}
      </label>
      <textarea id={inputId} name={name} className={`${inputClass} min-h-32`} aria-invalid={message ? true : undefined} {...props} />
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
      {message ? (
        <p role="alert" className="text-sm text-warn">
          {message}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  name,
  id,
  hint,
  error,
  children,
  ...props
}: { label: string; name: string; id?: string; hint?: string; error?: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const inputId = id ?? name;
  const contextError = useFieldError(name);
  const message = error ?? contextError;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className={labelClass}>
        {label}
      </label>
      <select id={inputId} name={name} className={inputClass} aria-invalid={message ? true : undefined} {...props}>
        {children}
      </select>
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
      {message ? (
        <p role="alert" className="text-sm text-warn">
          {message}
        </p>
      ) : null}
    </div>
  );
}

export function CheckField({ label, name, id, defaultChecked }: { label: string; name: string; id?: string; defaultChecked?: boolean }) {
  const inputId = id ?? name;
  return (
    <label htmlFor={inputId} className="flex items-center gap-2 text-sm text-ink">
      <input id={inputId} name={name} type="checkbox" defaultChecked={defaultChecked} className="h-4 w-4 accent-[#c1121f]" />
      {label}
    </label>
  );
}
