const VARIANT_CLASSES = {
  green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  red: 'bg-rose-100 text-rose-800 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

/**
 * Reusable status badge for displaying labels like Connected, Pending, or Role names.
 */
function StatusBadge({ children, variant = 'green' }) {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.slate;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {children}
    </span>
  );
}

export default StatusBadge;
