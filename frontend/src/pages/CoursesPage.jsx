import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Clock, BookOpen, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const EMPTY_FORM = {
  code: '',
  title: '',
  vehicleType: 'CAR',
  level: 'BEGINNER',
  description: '',
  totalHours: 16,
  totalSessions: 8,
  fee: 399,
  active: true,
};

export default function CoursesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (vehicleFilter) params.vehicleType = vehicleFilter;
      if (levelFilter) params.level = levelFilter;
      const { data } = await api.get('/courses', { params });
      setCourses(data);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, vehicleFilter, levelFilter, addToast]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code,
      title: c.title,
      vehicleType: c.vehicleType,
      level: c.level,
      description: c.description,
      totalHours: c.totalHours,
      totalSessions: c.totalSessions,
      fee: c.fee,
      active: c.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        totalHours: Number(form.totalHours),
        totalSessions: Number(form.totalSessions),
        fee: Number(form.fee),
      };
      if (editing) {
        await api.put(`/courses/${editing.id}`, payload);
        addToast('Course updated.');
      } else {
        await api.post('/courses', payload);
        addToast('Course created.');
      }
      setModalOpen(false);
      fetchCourses();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete course "${c.title}"?`)) return;
    try {
      await api.delete(`/courses/${c.id}`);
      addToast('Course deleted.');
      fetchCourses();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Course Management</h1>
          <p className="text-sm text-slate-500">
            Configure beginner & advanced driving programs for cars and two-wheelers.
          </p>
        </div>
        {isAdmin && (
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Course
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
            placeholder="Search courses by title or code..."
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-auto min-w-[160px]"
          value={vehicleFilter}
          onChange={(e) => setVehicleFilter(e.target.value)}
        >
          <option value="">All Vehicles</option>
          <option value="CAR">Car</option>
          <option value="TWO_WHEELER">Two-Wheeler</option>
        </select>
        <select
          className="input-field w-auto min-w-[150px]"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="ADVANCED">Advanced</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-56 animate-pulse bg-slate-200/70" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="card p-12 text-center text-slate-400">
          <BookOpen className="w-9 h-9 mx-auto mb-2 opacity-40" />
          No courses match the selected filters.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <div key={c.id} className="card p-6 flex flex-col justify-between hover:border-orange-300">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono font-bold text-slate-400">{c.code}</span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge value={c.vehicleType} />
                    <StatusBadge value={c.level} />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-navy-900">{c.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{c.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-500" />
                    {c.totalHours} Hours · {c.totalSessions} Sessions
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    {c.enrolledLearnersCount} enrolled
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-navy-900">${c.fee}</span>
                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        title="Edit Course"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(c)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete Course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Driving Course' : 'Create Driving Course'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Course Code *</label>
              <input
                type="text"
                className="input-field"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="CAR-BEG-103"
                required
              />
            </div>
            <div>
              <label className="label-text">Fee ($) *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                className="input-field"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">Course Title *</label>
            <input
              type="text"
              className="input-field"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="label-text">Vehicle</label>
              <select
                className="input-field"
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
              >
                <option value="CAR">Car</option>
                <option value="TWO_WHEELER">Two-Wheeler</option>
              </select>
            </div>
            <div>
              <label className="label-text">Level</label>
              <select
                className="input-field"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
            <div>
              <label className="label-text">Hours</label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={form.totalHours}
                onChange={(e) => setForm({ ...form, totalHours: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Sessions</label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={form.totalSessions}
                onChange={(e) => setForm({ ...form, totalSessions: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">Description *</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
