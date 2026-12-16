import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Star, Clock, Car, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  specialization: 'CAR',
  licenseNumber: '',
  experienceYears: 5,
  availabilityStatus: 'AVAILABLE',
  workingDays: 'Mon - Sat',
  workingHoursStart: '08:00',
  workingHoursEnd: '18:00',
  vehicleAssigned: '',
  bio: '',
};

export default function InstructorsPage() {
  const { addToast } = useToast();
  const [instructors, setInstructors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [specFilter, setSpecFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (specFilter) params.specialization = specFilter;
      const { data } = await api.get('/instructors', { params });
      setInstructors(data);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, specFilter, addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (ins) => {
    setEditing(ins);
    setForm({
      fullName: ins.fullName || '',
      email: ins.email || '',
      password: '',
      phone: ins.phone || '',
      specialization: ins.specialization || 'CAR',
      licenseNumber: ins.licenseNumber || '',
      experienceYears: ins.experienceYears ?? 1,
      availabilityStatus: ins.availabilityStatus || 'AVAILABLE',
      workingDays: ins.workingDays || 'Mon - Sat',
      workingHoursStart: ins.workingHoursStart?.slice(0, 5) || '08:00',
      workingHoursEnd: ins.workingHoursEnd?.slice(0, 5) || '18:00',
      vehicleAssigned: ins.vehicleAssigned || '',
      bio: ins.bio || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        experienceYears: Number(form.experienceYears),
      };
      if (editing) {
        await api.put(`/instructors/${editing.id}`, payload);
        addToast('Instructor profile updated.');
      } else {
        await api.post('/instructors', payload);
        addToast('Instructor added successfully.');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickAvailability = async (id, availabilityStatus) => {
    try {
      await api.patch(`/instructors/${id}/availability`, { availabilityStatus });
      addToast(`Availability updated to ${availabilityStatus.replace('_', ' ')}.`);
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (ins) => {
    if (!window.confirm(`Remove instructor "${ins.fullName}"?`)) return;
    try {
      await api.delete(`/instructors/${ins.id}`);
      addToast('Instructor deleted.');
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Instructor Management</h1>
          <p className="text-sm text-slate-500">
            Manage certified driving coaches, availability windows, experience, and vehicle assignments.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Instructor
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, license #, or vehicle..."
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-auto min-w-[160px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Availability</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_DUTY">On Duty</option>
          <option value="ON_LEAVE">On Leave</option>
        </select>
        <select
          className="input-field w-auto min-w-[170px]"
          value={specFilter}
          onChange={(e) => setSpecFilter(e.target.value)}
        >
          <option value="">All Specializations</option>
          <option value="CAR">Car</option>
          <option value="TWO_WHEELER">Two-Wheeler</option>
          <option value="BOTH">Both</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card h-64 animate-pulse bg-slate-200/70" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {instructors.map((ins) => (
            <div key={ins.id} className="card p-6 flex flex-col justify-between hover:border-orange-300">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-navy-900 text-white font-bold flex items-center justify-center text-base">
                      {ins.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900">{ins.fullName}</h3>
                      <p className="text-xs text-slate-500">
                        {ins.experienceYears} yrs exp · {ins.licenseNumber}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {ins.rating}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <StatusBadge value={ins.specialization} />
                  <StatusBadge value={ins.availabilityStatus} />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4">{ins.bio || 'Certified DriveEase instructor.'}</p>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Car className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span className="truncate font-medium text-navy-900">{ins.vehicleAssigned}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {ins.workingDays} ({ins.workingHoursStart?.slice(0, 5)} - {ins.workingHoursEnd?.slice(0, 5)})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {ins.assignedLearnersCount} learners · {ins.upcomingLessonsCount} upcoming lessons
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <select
                  value={ins.availabilityStatus}
                  onChange={(e) => quickAvailability(ins.id, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 focus:border-orange-500 focus:outline-none"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="ON_DUTY">On Duty</option>
                  <option value="ON_LEAVE">On Leave</option>
                </select>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(ins)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(ins)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Instructor Profile' : 'Add Driving Instructor'}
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

          <div className="grid sm:grid-cols-3 gap-4">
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
              <label className="label-text">License # *</label>
              <input
                type="text"
                className="input-field"
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Experience (Years) *</label>
              <input
                type="number"
                min="0"
                max="50"
                className="input-field"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Specialization *</label>
              <select
                className="input-field"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              >
                <option value="CAR">Car</option>
                <option value="TWO_WHEELER">Two-Wheeler</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
            <div>
              <label className="label-text">Availability</label>
              <select
                className="input-field"
                value={form.availabilityStatus}
                onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
              >
                <option value="AVAILABLE">Available</option>
                <option value="ON_DUTY">On Duty</option>
                <option value="ON_LEAVE">On Leave</option>
              </select>
            </div>
            <div>
              <label className="label-text">Working Days</label>
              <input
                type="text"
                className="input-field"
                value={form.workingDays}
                onChange={(e) => setForm({ ...form, workingDays: e.target.value })}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Shift Start</label>
              <input
                type="time"
                className="input-field"
                value={form.workingHoursStart}
                onChange={(e) => setForm({ ...form, workingHoursStart: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Shift End</label>
              <input
                type="time"
                className="input-field"
                value={form.workingHoursEnd}
                onChange={(e) => setForm({ ...form, workingHoursEnd: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">{editing ? 'New Password (optional)' : 'Initial Password'}</label>
              <input
                type="password"
                className="input-field"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Default: Password123!"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Assigned Vehicle *</label>
            <input
              type="text"
              className="input-field"
              value={form.vehicleAssigned}
              onChange={(e) => setForm({ ...form, vehicleAssigned: e.target.value })}
              placeholder="e.g., 2025 Honda Civic Dual-Control"
              required
            />
          </div>

          <div>
            <label className="label-text">Bio / Coaching Focus</label>
            <textarea
              rows={2}
              className="input-field"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Instructor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
