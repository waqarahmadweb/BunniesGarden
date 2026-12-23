import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { OrderStatus } from '@/lib/order';

const tone: Record<OrderStatus, string> = {
  new: 'bg-warning text-white',
  confirmed: 'bg-warning-soft text-warning',
  done: 'bg-brand text-white',
  cancelled: 'bg-chip text-muted',
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  const t = useTranslations('Admin.orders.status');
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
        tone[status],
      )}
    >
      {t(status)}
    </span>
  );
}
