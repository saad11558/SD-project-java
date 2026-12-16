import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CalendarClock,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const PIE_COLORS = ['#1d4ed8', '#f59e0b', '#10b981', '#f43f5e'];

export default function AdminDashboard() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setData(res.data))
      .catch((err) => addToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-32 animate-pulse bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const kpis = [
    {
      label: 'Total Learners',
      value: data.totalLearners,
      sub: `${data.activeLearners} actively training`,
      icon: Users,
      accent: 'bg-navy-900 text-white',
      to: '/learners',
    },
    {
      label: 'Instructors',
      value: data.totalInstructors,
      sub: `${data.availableInstructors} currently available`,
      icon: UserCheck,
      accent: 'bg-orange-500 text-white',
      to: '/instructors',
    },
    {
      label: 'Total Lessons',
      value: data.totalLessons,
      sub: `${data.scheduledBookings} upcoming · ${data.completedLessons} done`,
      icon: CalendarClock,
      accent: 'bg-sky-600 text-white',
      to: '/lessons',
    },
    {
      label: 'Total Revenue',
      value: `$${Number(data.totalRevenue || 0).toLocaleString()}`,
      sub: `$${Number(data.pendingRevenue || 0).toLocaleString()} pending dues`,
      icon: DollarSign,
      accent: 'bg-emerald-600 text-white',
      to: '/payments',
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Admin Operations Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time overview of learners, instructors, bookings, and tuition revenue.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/lessons" className="btn-outline">
            Manage Schedule
          </Link>
          <Link to="/learners" className="btn-primary">
            + Enroll Learner
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className="card p-5 hover:border-orange-300 hover:-translate-y-0.5 group"
            >
              <div className="flex items-start justify-between">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${k.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-4">
                {k.label}
              </p>
              <p className="text-2xl font-extrabold text-navy-900 mt-1">{k.value}</p>
              <p className="text-xs text-slate-500 mt-1">{k.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" />
                Monthly Revenue vs Pending Dues
              </h2>
              <p className="text-xs text-slate-500">Tuition cashflow over recent months</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                  formatter={(v) => [`$${Number(v).toFixed(2)}`, undefined]}
                />
                <Legend />
                <Bar dataKey="collected" name="Collected ($)" fill="#0b1426" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending ($)" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-navy-900">Lessons Breakdown</h2>
            <p className="text-xs text-slate-500">Distribution across booking statuses</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.lessonsByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {data.lessonsByStatus.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Bookings & Instructor Snapshot */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Lesson Bookings</h2>
            <Link to="/lessons" className="text-xs font-semibold text-orange-600 hover:text-orange-700">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Learner</th>
                  <th className="px-5 py-3">Instructor</th>
                  <th className="px-5 py-3">Date & Time</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{b.learnerName}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[180px]">{b.topic}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{b.instructorName}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <div className="font-medium text-navy-900">{b.lessonDate}</div>
                      <div className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3" />
                        {b.startTime?.slice(0, 5)} - {b.endTime?.slice(0, 5)}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Instructor Availability</h2>
            <Link to="/instructors" className="text-xs font-semibold text-orange-600 hover:text-orange-700">
              Manage →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.instructorSnapshot.map((ins) => (
              <div key={ins.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-navy-900 truncate">{ins.fullName}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {ins.vehicleAssigned} · {ins.upcomingLessonsCount} upcoming
                  </p>
                </div>
                <StatusBadge value={ins.availabilityStatus} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Alert Banner if pending dues exist */}
      {Number(data.pendingRevenue) > 0 && (
        <div className="rounded-2xl bg-orange-50 border border-orange-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 shrink-0" />
            <p className="text-sm font-medium text-navy-900">
              There are{' '}
              <span className="font-bold text-orange-700">
                ${Number(data.pendingRevenue).toFixed(2)}
              </span>{' '}
              in pending or partial course tuition balances.
            </p>
          </div>
          <Link to="/payments" className="btn-primary text-xs px-3.5 py-2">
            Review Payments
          </Link>
        </div>
      )}
    </div>
  );
}
