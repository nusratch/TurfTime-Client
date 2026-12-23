const styles = {
  Pending: "bg-surface text-muted border border-line",
  Paid: "bg-info-soft text-info",
  Approved: "bg-accent-soft text-accent-deep",
  Completed: "border border-edge text-ink",
  Cancelled: "bg-danger-soft text-danger",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}
