import { cn } from '@/lib/cn';

// A label, the control, an optional hint and the error under it. The control
// passes `aria-describedby={describedBy(id, hint, error)}` to link them.
export function Field({
  id,
  label,
  hint,
  error,
  className,
  action,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  className?: string;
  // A small button on the label's line.
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-body font-bold">
          {label}
        </label>
        {action}
      </div>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-small text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-small font-bold text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, hint?: string, error?: string | null) {
  return (
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') ||
    undefined
  );
}

// The look of text inputs, selects and text areas.
export function inputClass(error?: string | null) {
  return cn(
    'w-full rounded-lg border-2 bg-card px-4 py-3 text-body',
    error ? 'border-error' : 'border-field',
  );
}
