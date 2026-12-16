import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, DollarSign, Clock, CheckCircle2, Receipt, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function PaymentsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [payments, setPayments] = useState([]);
  const [learners, setLearners] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    learnerId: '',
    courseId: '',
    amount: '',
    totalCourseFee: '',
    paymentMethod: 'CARD',
    status: '',
    dueDate: '',
    notes: '',
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const reqs = [api.get('/payments', { params }), api.get('/courses')];
      if (isAdmin) reqs.push(api.get('/learners'));

      const res = await Promise.all(reqs);
      setPayments(res[0].data);
      setCourses(res[1].data);
      if (isAdmin && res[2]) setLearners(res[2].data);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, isAdmin, addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const totalCollected = payments
    .filter((p) => p.status === 'PAID' || p.status === 'PARTIAL')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalPending = payments
    .filter((p) => p.status === 'PENDING' || p.status === 'PARTIAL')
    .reduce((sum, p) => sum + Number(p.remainingBalance || 0), 0);

  const paidCount = payments.filter((p) => p.status === 'PAID').length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/payments', {
        learnerId: isAdmin ? Number(form.learnerId) : user.profileId,
        courseId: Number(form.courseId),
        amount: Number(form.amount),
        totalCourseFee: form.totalCourseFee ? Number(form.totalCourseFee) : null,
        paymentMethod: form.paymentMethod,
        status: form.status || null,
        dueDate: form.dueDate || null,
        notes: form.notes,
      });
      addToast('Payment recorded successfully.');
      setModalOpen(false);
      setForm({
        learnerId: '',
        courseId: '',
        amount: '',
        totalCourseFee: '',
        paymentMethod: 'CARD',
        status: '',
        dueDate: '',
        notes: '',
      });
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete payment ${p.transactionRef}?`)) return;
    try {
      await api.delete(`/payments/${p.id}`);
      addToast('Payment record deleted.');
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const visiblePayments = payments.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.learnerName.toLowerCase().includes(q) ||
      p.transactionRef.toLowerCase().includes(q) ||
      p.courseTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Payment & Fee Management</h1>
          <p className="text-sm text-slate-500">
            Track course tuition, installment payments, pending balances, and receipts.
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          {isAdmin ? 'Record Payment' : 'Make Payment'}
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Collected Revenue</p>
            <p className="text-2xl font-extrabold text-navy-900">${totalCollected.toFixed(2)}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Pending Balances</p>
            <p className="text-2xl font-extrabold text-orange-600">${totalPending.toFixed(2)}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Settled Invoices</p>
            <p className="text-2xl font-extrabold text-navy-900">{paidCount}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by learner, transaction ref, or course..."
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-auto min-w-[160px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="PAID">Paid</option>
          <option value="PARTIAL">Partial</option>
          <option value="PENDING">Pending</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Transaction Ref</th>
                <th className="px-5 py-3.5">Learner & Course</th>
                <th className="px-5 py-3.5">Paid / Fee</th>
                <th className="px-5 py-3.5">Method & Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading payments...
                  </td>
                </tr>
              ) : visiblePayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                visiblePayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-navy-900">
                      {p.transactionRef}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy-900">{p.learnerName}</p>
                      <p className="text-xs text-slate-500">{p.courseTitle}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy-900">
                        ${Number(p.amount).toFixed(2)}{' '}
                        <span className="text-xs font-normal text-slate-400">
                          / ${Number(p.totalCourseFee).toFixed(2)}
                        </span>
                      </p>
                      {Number(p.remainingBalance) > 0 && (
                        <p className="text-xs font-semibold text-orange-600">
                          Due: ${Number(p.remainingBalance).toFixed(2)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-semibold text-navy-900">{p.paymentMethod.replace('_', ' ')}</p>
                      <p>{p.paymentDate}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge value={p.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setReceipt(p)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          title="View Receipt"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(p)}
                            className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isAdmin ? 'Record Course Payment' : 'Submit Tuition Payment'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdmin && (
            <div>
              <label className="label-text">Learner *</label>
              <select
                className="input-field"
                value={form.learnerId}
                onChange={(e) => {
                  const lr = learners.find((x) => String(x.id) === e.target.value);
                  setForm({
                    ...form,
                    learnerId: e.target.value,
                    courseId: lr?.enrolledCourseId ? String(lr.enrolledCourseId) : form.courseId,
                    totalCourseFee: lr?.enrolledCourseFee ? String(lr.enrolledCourseFee) : form.totalCourseFee,
                    amount: lr?.enrolledCourseFee ? String(lr.enrolledCourseFee) : form.amount,
                  });
                }}
                required
              >
                <option value="">Select learner...</option>
                {learners.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="label-text">Course *</label>
            <select
              className="input-field"
              value={form.courseId}
              onChange={(e) => {
                const c = courses.find((x) => String(x.id) === e.target.value);
                setForm({
                  ...form,
                  courseId: e.target.value,
                  totalCourseFee: c ? String(c.fee) : form.totalCourseFee,
                  amount: c && !form.amount ? String(c.fee) : form.amount,
                });
              }}
              required
            >
              <option value="">Select course...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} (${c.fee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Amount Paid ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Course Fee ($)</label>
              <input
                type="number"
                step="0.01"
                className="input-field"
                value={form.totalCourseFee}
                onChange={(e) => setForm({ ...form, totalCourseFee: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Payment Method *</label>
              <select
                className="input-field"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                <option value="CARD">Card</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
              </select>
            </div>
          </div>

          {isAdmin && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Status (Auto if blank)</label>
                <select
                  className="input-field"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="">Auto-detect</option>
                  <option value="PAID">Paid</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
              <div>
                <label className="label-text">Due Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>
          )}

          <div>
            <label className="label-text">Notes</label>
            <input
              type="text"
              className="input-field"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Installment or payment note..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Recording...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="DriveEase Tuition Receipt"
        subtitle={receipt?.transactionRef}
      >
        {receipt && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-navy-900 text-white p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-300">Amount Recorded</p>
                <p className="text-2xl font-extrabold">${Number(receipt.amount).toFixed(2)}</p>
              </div>
              <StatusBadge value={receipt.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-400">Learner</p>
                <p className="font-bold text-navy-900">{receipt.learnerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Course</p>
                <p className="font-bold text-navy-900">{receipt.courseTitle}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Payment Method</p>
                <p className="font-semibold text-navy-900">{receipt.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Date</p>
                <p className="font-semibold text-navy-900">{receipt.paymentDate}</p>
              </div>
            </div>
            {receipt.notes && (
              <p className="text-xs text-slate-500">Notes: {receipt.notes}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
