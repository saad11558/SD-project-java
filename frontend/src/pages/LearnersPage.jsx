import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Eye, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  dateOfBirth: '',
  address: '',
  licensePermitNumber: '',
  preferredVehicleType: 'CAR',
  enrolledCourseId: '',
  assignedInstructorId: '',
  status: 'ACTIVE',
};

export default function LearnersPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [learners, setLearners] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (vehicleFilter) params.vehicleType = vehicleFilter;
      const [lrRes, cRes, iRes] = await Promise.all([
        api.get('/learners', { params }),
        api.get('/courses'),
        api.get('/instructors'),
      ]);
      setLearners(lrRes.data);
      setCourses(cRes.data);
      setInstructors(iRes.data);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, vehicleFilter, addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (l) => {
    setEditing(l);
    setForm({
      fullName: l.fullName || '',
      email: l.email || '',
      password: '',
      phone: l.phone || '',
      dateOfBirth: l.dateOfBirth || '',
      address: l.address || '',
      licensePermitNumber: l.licensePermitNumber || '',
      preferredVehicleType: l.preferredVehicleType || 'CAR',
      enrolledCourseId: l.enrolledCourseId ? String(l.enrolledCourseId) : '',
      assignedInstructorId: l.assignedInstructorId ? String(l.assignedInstructorId) : '',
      status: l.status || 'ACTIVE',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth || null,
        enrolledCourseId: form.enrolledCourseId ? Number(form.enrolledCourseId) : null,
        assignedInstructorId: form.assignedInstructorId ? Number(form.assignedInstructorId) : null,
      };
      if (editing) {
        await api.put(`/learners/${editing.id}`, payload);
        addToast('Learner profile updated successfully.');
      } else {
        await api.post('/learners', payload);
        addToast('New learner enrolled successfully.');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (learner) => {
    if (!window.confirm(`Delete learner "${learner.fullName}" and all their records?`)) return;
    try {
      await api.delete(`/learners/${learner.id}`);
      addToast('Learner deleted.');
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Learner Management</h1>
          <p className="text-sm text-slate-500">
            Manage learner profiles, course enrollments, assigned coaches, and progress.
          </p>
        </div>
        {isAdmin && (
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Learner
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or permit #..."
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-auto min-w-[150px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="PAUSED">Paused</option>
        </select>
        <select
          className="input-field w-auto min-w-[160px]"
          value={vehicleFilter}
          onChange={(e) => setVehicleFilter(e.target.value)}
        >
          <option value="">All Vehicles</option>
          <option value="CAR">Car</option>
          <option value="TWO_WHEELER">Two-Wheeler</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Learner</th>
                <th className="px-5 py-3.5">Course & Vehicle</th>
                <th className="px-5 py-3.5">Instructor</th>
                <th className="px-5 py-3.5">Progress</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading learners...
                  </td>
                </tr>
              ) : learners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No learners match your search criteria.
                  </td>
                </tr>
              ) : (
                learners.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy-900">{l.fullName}</p>
                      <p className="text-xs text-slate-500">{l.email} · {l.phone}</p>
                      {l.licensePermitNumber && (
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                          Permit: {l.licensePermitNumber}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-navy-900">
                        {l.enrolledCourseTitle || 'Not Enrolled'}
                      </p>
                      <div className="mt-1">
                        <StatusBadge value={l.preferredVehicleType} />
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {l.assignedInstructorName || <span className="text-slate-400 italic">Unassigned</span>}
                    </td>
                    <td className="px-5 py-4 min-w-[150px]">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-navy-900">{l.progressPercentage}%</span>
                        <span className="text-slate-400">{l.completedLessonsCount} done</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-orange-500 transition-all"
                          style={{ width: `${l.progressPercentage}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge value={l.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setViewing(l)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => openEdit(l)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                              title="Edit Learner"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(l)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                              title="Delete Learner"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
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

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Update Learner Profile' : 'Enroll New Learner'}
        subtitle="Complete profile, course, and instructor assignment"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Full Name *</label>
              <input
                type="text"
                className="input-field"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Email *</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Phone *</label>
              <input
                type="text"
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">
                {editing ? 'New Password (leave blank to keep)' : 'Initial Password'}
              </label>
              <input
                type="password"
                className="input-field"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editing ? '••••••••' : 'Default: Password123!'}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Date of Birth</label>
              <input
                type="date"
                className="input-field"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Permit Number</label>
              <input
                type="text"
                className="input-field"
                value={form.licensePermitNumber}
                onChange={(e) => setForm({ ...form, licensePermitNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Preferred Vehicle</label>
              <select
                className="input-field"
                value={form.preferredVehicleType}
                onChange={(e) => setForm({ ...form, preferredVehicleType: e.target.value })}
              >
                <option value="CAR">Car</option>
                <option value="TWO_WHEELER">Two-Wheeler</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Enrolled Course</label>
              <select
                className="input-field"
                value={form.enrolledCourseId}
                onChange={(e) => setForm({ ...form, enrolledCourseId: e.target.value })}
              >
                <option value="">None</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (${c.fee})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Assigned Instructor</label>
              <select
                className="input-field"
                value={form.assignedInstructorId}
                onChange={(e) => setForm({ ...form, assignedInstructorId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {instructors.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.fullName} ({i.specialization})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="PAUSED">Paused</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Address</label>
            <input
              type="text"
              className="input-field"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Enroll Learner'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.fullName || 'Learner Profile'}
        subtitle={viewing?.email}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-semibold text-navy-900">{viewing.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Permit Number</p>
                <p className="font-semibold text-navy-900">{viewing.licensePermitNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Enrolled Course</p>
                <p className="font-semibold text-navy-900">{viewing.enrolledCourseTitle || 'None'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Assigned Instructor</p>
                <p className="font-semibold text-navy-900">{viewing.assignedInstructorName || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Enrollment Date</p>
                <p className="font-semibold text-navy-900">{viewing.enrollmentDate}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Completion Progress</p>
                <p className="font-semibold text-orange-600">{viewing.progressPercentage}%</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400">Address</p>
              <p className="font-medium text-slate-700">{viewing.address || 'Not provided'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
