import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  CalendarClock,
  RefreshCw,
  XCircle,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function LessonsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';
  const isInstructor = user?.role === 'INSTRUCTOR';
  const isLearner = user?.role === 'LEARNER';

  const [lessons, setLessons] = useState([]);
  const [learners, setLearners] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [progressTarget, setProgressTarget] = useState(null);
  const [conflictError, setConflictError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    learnerId: '',
    instructorId: '',
    courseId: '',
    lessonDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '12:00',
    topic: '',
    pickupLocation: 'DriveEase Main Campus',
  });

  const [rescheduleForm, setRescheduleForm] = useState({
    lessonDate: '',
    startTime: '',
    endTime: '',
    pickupLocation: '',
    progressNotes: '',
  });

  const [progressForm, setProgressForm] = useState({
    status: 'COMPLETED',
    score: 90,
    progressNotes: '',
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const requests = [
        api.get('/lessons', { params }),
        api.get('/instructors'),
        api.get('/courses'),
      ];
      if (!isLearner) {
        requests.push(api.get('/learners'));
      }
      const results = await Promise.all(requests);
      setLessons(results[0].data);
      setInstructors(results[1].data);
      setCourses(results[2].data);
      if (!isLearner && results[3]) {
        setLearners(results[3].data);
      }
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, isLearner, addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    setConflictError('');
    setSaving(true);
    try {
      await api.post('/lessons', {
        learnerId: isLearner ? user.profileId : Number(form.learnerId),
        instructorId: Number(form.instructorId),
        courseId: Number(form.courseId),
        lessonDate: form.lessonDate,
        startTime: form.startTime,
        endTime: form.endTime,
        topic: form.topic,
        pickupLocation: form.pickupLocation,
      });
      addToast('Lesson scheduled successfully!');
      setScheduleOpen(false);
      fetchAll();
    } catch (err) {
      const msg = getErrorMessage(err);
      setConflictError(msg);
      addToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openReschedule = (l) => {
    setConflictError('');
    setRescheduleTarget(l);
    setRescheduleForm({
      lessonDate: l.lessonDate,
      startTime: l.startTime?.slice(0, 5) || '10:00',
      endTime: l.endTime?.slice(0, 5) || '12:00',
      pickupLocation: l.pickupLocation || '',
      progressNotes: l.progressNotes || '',
    });
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    setConflictError('');
    setSaving(true);
    try {
      await api.put(`/lessons/${rescheduleTarget.id}/reschedule`, rescheduleForm);
      addToast('Lesson rescheduled.');
      setRescheduleTarget(null);
      fetchAll();
    } catch (err) {
      const msg = getErrorMessage(err);
      setConflictError(msg);
      addToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (l) => {
    if (!window.confirm(`Cancel lesson "${l.topic}" on ${l.lessonDate}?`)) return;
    try {
      await api.patch(`/lessons/${l.id}/cancel`, { reason: 'Cancelled via schedule manager' });
      addToast('Lesson cancelled.');
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const openProgress = (l) => {
    setProgressTarget(l);
    setProgressForm({
      status: 'COMPLETED',
      score: l.score ?? 88,
      progressNotes: l.progressNotes || '',
    });
  };

  const handleProgress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/lessons/${progressTarget.id}/progress`, {
        status: progressForm.status,
        score: progressForm.score !== '' ? Number(progressForm.score) : null,
        progressNotes: progressForm.progressNotes,
      });
      addToast('Lesson progress updated!');
      setProgressTarget(null);
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (l) => {
    if (!window.confirm(`Permanently delete lesson "${l.topic}"?`)) return;
    try {
      await api.delete(`/lessons/${l.id}`);
      addToast('Lesson removed.');
      fetchAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const visibleLessons = lessons.filter((l) => {
    if (statusFilter && l.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.learnerName.toLowerCase().includes(q) ||
      l.instructorName.toLowerCase().includes(q) ||
      l.topic.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Lesson Scheduling & Tracking</h1>
          <p className="text-sm text-slate-500">
            Book, reschedule, cancel, and evaluate sessions with automatic double-booking prevention.
          </p>
        </div>
        <button
          onClick={() => {
            setConflictError('');
            setScheduleOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Schedule Lesson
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
            placeholder="Search by learner, instructor, or topic..."
            className="input-field pl-10"
          />
        </div>
        <select
          className="input-field w-auto min-w-[160px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="RESCHEDULED">Rescheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Session & Topic</th>
                <th className="px-5 py-3.5">Learner</th>
                <th className="px-5 py-3.5">Instructor</th>
                <th className="px-5 py-3.5">Date & Slot</th>
                <th className="px-5 py-3.5">Status / Score</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading lessons...
                  </td>
                </tr>
              ) : visibleLessons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    <CalendarClock className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No lessons found.
                  </td>
                </tr>
              ) : (
                visibleLessons.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-orange-600">#{l.sessionNumber}</span>
                        <p className="font-bold text-navy-900">{l.topic}</p>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {l.courseTitle} · {l.pickupLocation}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-medium text-navy-900">{l.learnerName}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700">{l.instructorName}</p>
                      <p className="text-xs text-slate-400">{l.instructorVehicle}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-bold text-navy-900">{l.lessonDate}</p>
                      <p className="text-slate-500">
                        {l.startTime?.slice(0, 5)} - {l.endTime?.slice(0, 5)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge value={l.status} />
                        {l.score != null && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            {l.score}/100
                          </span>
                        )}
                      </div>
                      {l.progressNotes && (
                        <p className="text-xs text-slate-500 mt-1 max-w-[200px] truncate">
                          {l.progressNotes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {l.status !== 'COMPLETED' && l.status !== 'CANCELLED' && (
                          <>
                            <button
                              onClick={() => openReschedule(l)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                              title="Reschedule"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            {(isAdmin || isInstructor) && (
                              <button
                                onClick={() => openProgress(l)}
                                className="p-2 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                                title="Complete & Grade"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleCancel(l)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                              title="Cancel Lesson"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(l)}
                            className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Record"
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

      {/* Schedule Lesson Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Driving Lesson"
        subtitle="Conflicts with existing instructor or learner bookings are blocked automatically"
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          {conflictError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-xs font-medium text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{conflictError}</span>
            </div>
          )}

          {!isLearner && (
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
                    instructorId: lr?.assignedInstructorId
                      ? String(lr.assignedInstructorId)
                      : form.instructorId,
                  });
                }}
                required
              >
                <option value="">Select learner...</option>
                {learners.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.fullName} ({l.enrolledCourseTitle || 'No course'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Course *</label>
              <select
                className="input-field"
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                required
              >
                <option value="">Select course...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Instructor *</label>
              <select
                className="input-field"
                value={form.instructorId}
                onChange={(e) => setForm({ ...form, instructorId: e.target.value })}
                required
              >
                <option value="">Select instructor...</option>
                {instructors.map((i) => (
                  <option key={i.id} value={i.id} disabled={i.availabilityStatus === 'ON_LEAVE'}>
                    {i.fullName} ({i.availabilityStatus}) · {i.workingHoursStart?.slice(0, 5)}-
                    {i.workingHoursEnd?.slice(0, 5)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Date *</label>
              <input
                type="date"
                className="input-field"
                value={form.lessonDate}
                onChange={(e) => setForm({ ...form, lessonDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Start Time *</label>
              <input
                type="time"
                className="input-field"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">End Time *</label>
              <input
                type="time"
                className="input-field"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">Lesson Topic *</label>
            <input
              type="text"
              className="input-field"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g., Parallel Parking & Roundabouts"
              required
            />
          </div>

          <div>
            <label className="label-text">Pickup Location</label>
            <input
              type="text"
              className="input-field"
              value={form.pickupLocation}
              onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setScheduleOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Scheduling...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Driving Lesson"
        subtitle={rescheduleTarget ? `${rescheduleTarget.topic} · ${rescheduleTarget.instructorName}` : ''}
      >
        <form onSubmit={handleReschedule} className="space-y-4">
          {conflictError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-xs font-medium text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{conflictError}</span>
            </div>
          )}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">New Date *</label>
              <input
                type="date"
                className="input-field"
                value={rescheduleForm.lessonDate}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, lessonDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Start Time *</label>
              <input
                type="time"
                className="input-field"
                value={rescheduleForm.startTime}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, startTime: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">End Time *</label>
              <input
                type="time"
                className="input-field"
                value={rescheduleForm.endTime}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, endTime: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="label-text">Pickup Location</label>
            <input
              type="text"
              className="input-field"
              value={rescheduleForm.pickupLocation}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, pickupLocation: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">Reschedule Reason / Notes</label>
            <textarea
              rows={2}
              className="input-field"
              value={rescheduleForm.progressNotes}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, progressNotes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setRescheduleTarget(null)} className="btn-outline">
              Close
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Updating...' : 'Save New Time'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete & Grade Progress Modal */}
      <Modal
        open={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        title="Update Lesson Progress"
        subtitle={progressTarget ? `${progressTarget.learnerName} — ${progressTarget.topic}` : ''}
      >
        <form onSubmit={handleProgress} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Lesson Outcome</label>
              <select
                className="input-field"
                value={progressForm.status}
                onChange={(e) => setProgressForm({ ...progressForm, status: e.target.value })}
              >
                <option value="COMPLETED">Completed</option>
                <option value="SCHEDULED">Keep Scheduled</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="label-text">Performance Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="input-field"
                value={progressForm.score}
                onChange={(e) => setProgressForm({ ...progressForm, score: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label-text">Instructor Evaluation Notes</label>
            <textarea
              rows={3}
              className="input-field"
              value={progressForm.progressNotes}
              onChange={(e) => setProgressForm({ ...progressForm, progressNotes: e.target.value })}
              placeholder="Feedback on steering, mirrors, braking, or areas to improve..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setProgressTarget(null)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Evaluation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
