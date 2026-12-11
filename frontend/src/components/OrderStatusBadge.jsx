import { CheckCircle2, Clock, Truck } from 'lucide-react';

const STATUS_STYLES = {
  pending: {
    label: 'Pending',
    className: 'border-[#C27D1A]/30 bg-[#C27D1A]/10 text-[#9F722F]',
    Icon: Clock,
  },
  shipped: {
    label: 'Shipped',
    className: 'border-[#B8863B]/35 bg-[#B8863B]/12 text-[#8C611D]',
    Icon: Truck,
  },
  delivered: {
    label: 'Delivered',
    className: 'border-[#1E7E5A]/30 bg-[#1E7E5A]/10 text-[#1E7E5A]',
    Icon: CheckCircle2,
  },
};

export default function OrderStatusBadge({ status }) {
  const key = String(status || 'pending').trim().toLowerCase();
  const config = STATUS_STYLES[key] || STATUS_STYLES.pending;
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{config.label}</span>
    </span>
  );
}
