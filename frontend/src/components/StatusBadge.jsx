const BADGE_MAP = {
  // Lesson Status
  SCHEDULED: 'bg-blue-50 text-blue-700 border-blue-200',
  RESCHEDULED: 'bg-amber-50 text-amber-700 border-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',

  // Payment Status
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PARTIAL: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING: 'bg-orange-50 text-orange-700 border-orange-200',
  REFUNDED: 'bg-slate-100 text-slate-600 border-slate-200',

  // Availability Status
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ON_DUTY: 'bg-blue-50 text-blue-700 border-blue-200',
  ON_LEAVE: 'bg-rose-50 text-rose-700 border-rose-200',

  // Learner Status
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAUSED: 'bg-slate-100 text-slate-600 border-slate-200',

  // Vehicle & Level
  CAR: 'bg-navy-50 text-navy-800 border-navy-200',
  TWO_WHEELER: 'bg-orange-50 text-orange-700 border-orange-200',
  BOTH: 'bg-purple-50 text-purple-700 border-purple-200',
  BEGINNER: 'bg-sky-50 text-sky-700 border-sky-200',
  ADVANCED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function StatusBadge({ value }) {
  if (!value) return null;
  const classes = BADGE_MAP[value] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = value.replaceAll('_', ' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes}`}
    >
      {label}
    </span>
  );
}
