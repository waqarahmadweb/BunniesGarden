import { cn } from '@/lib/cn';
import { SpinnerIcon } from './icons';

// A form's send button: shows a spinner and stays disabled while the request
// runs, so it can't be sent twice. Keeps its width with the busy label.
export function SubmitButton({
  pending,
  label,
  busyLabel,
  className,
}: {
  pending: boolean;
  label: string;
  busyLabel: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white transition duration-(--duration-fast) hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-80',
        className,
      )}
    >
      {pending && <SpinnerIcon className="size-5" />}
      {pending ? busyLabel : label}
    </button>
  );
}
