import { ChatIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';

// Phones: the price, WhatsApp and the order button stay above the menu, so
// nobody has to scroll to find them. Wide screens have them beside the photos.
export function OrderBar({
  name,
  detail,
  href,
  label,
  ask,
  askLabel,
}: {
  name: string;
  // The price.
  detail: string;
  href: string;
  label: string;
  // The WhatsApp chat about it. Without one there is only the main button.
  ask?: string;
  askLabel: string;
}) {
  return (
    <div
      data-phone-bar
      className="bottom-tabs fixed inset-x-0 z-(--z-header) border-t border-border bg-card px-4 py-3 shadow-pop lg:hidden"
    >
      <div className="mx-auto flex max-w-(--container-page) items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-tiny text-muted">{name}</p>
          <p className="font-display text-h3 text-brand">{detail}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {ask && (
            <a
              href={ask}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={askLabel}
              className="grid size-12 place-items-center rounded-full bg-whatsapp text-white"
            >
              <ChatIcon className="size-6" />
            </a>
          )}
          <Link
            href={href}
            className="inline-flex min-h-12 items-center rounded-full bg-brand px-8 text-body font-bold text-white"
          >
            {label}
          </Link>
        </div>
      </div>
    </div>
  );
}
