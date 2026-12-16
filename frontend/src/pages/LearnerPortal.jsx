import { useCallback, useEffect, useState } from 'react';
import {
  CalendarPlus,
  Star,
  Clock,
  CheckCircle2,
  CreditCard,
  AlertTriangle,
  Car,
  Award,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function LearnerPortal() {
  const { addToast } = useToast();
  const [portal, setPortal] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bookOpen, setBookOpen] = useState(false);
  const [conflictError, setConflictError] = useState('');
  const [saving, setSaving] = useState(false);

  const [bookForm, setBookForm] = useState({
    instructorId: '',
    courseId: '',
    lessonDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '12:00',
    topic: '',
    pickupLocation: 'DriveEase Main Campus',
  });

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, iRes, cRes] = await Promise.all([
        api.get('/dashboard/learner'),
        api.get('/instructors'),
        api.get('/courses'),
      ]);
      setPortal(pRes.data);
      setInstructors(iRes.data);
      setCourses(cRes.data);

      const prof = pRes.data.profile;
      setBookForm((prev) => ({
        ...prev,
        instructorId: prev.instructorId || (prof.assignedInstructorId ? String(prof.assignedInstructorId) : ''),
        courseId: prev.courseId || (prof.enrolledCourseId ? String(prof.enrolledCourseId) : ''),
        pickupLocation: prof.address || prev.pickupLocation,
      }));
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const openBookWithInstructor = (instructorId) => {
    setConflictError('');
    setBookForm((f) => ({ ...f, instructorId: String(instructorId) }));
    setBookOpen(true);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setConflictError('');
    setSaving(true);
    try {
      await api.post('/lessons', {
        learnerId: portal.profile.id,
        instructorId: Number(bookForm.instructorId),
        courseId: Number(bookForm.courseId),
        lessonDate: bookForm.lessonDate,
        startTime: bookForm.startTime,
        endTime: bookForm.endTime,
        topic: bookForm.topic,
        pickupLocation: bookForm.pickupLocation,
      });
      addToast('Lesson booked successfully!');
      setBookOpen(false);
      setBookForm((f) => ({ ...f, topic: '' }));
      loadPortal();
    } catch (err) {
      const msg = getErrorMessage(err);
      setConflictError(msg);
      addToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelLesson = async (lesson) => {
    if (!window.confirm(`Cancel "${lesson.topic}" on ${lesson.lessonDate}?`)) return;
    try {
      await api.patch(`/lessons/${lesson.id}/cancel`, { reason: 'Cancelled by learner' });
      addToast('Lesson cancelled.');
      loadPortal();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return <div className="card h-64 animate-pulse bg-slate-200/70" />;
  }
  if (!portal) return null;

  const { profile, enrolledCourse, assignedInstructor, lessons, payments, totalPaid, totalDue } = portal;

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 border border-orange-400/30 px-3 py-1 text-xs font-semibold text-orange-300">
            <Award className="w-3.5 h-3.5" />
            Learner Driving Journey
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, {profile.fullName}
          </h1>
          <p className="text-sm text-slate-300">
            {enrolledCourse
              ? `Enrolled in ${enrolledCourse.title} (${enrolledCourse.code})`
              : 'Browse available driving courses and book your first lesson below.'}
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Course Progress
            </p>
            <p className="text-3xl font-extrabold text-orange-400">{profile.progressPercentage}%</p>
            <p className="text-xs text-slate-300">{profile.completedLessonsCount} sessions completed</p>
          </div>
          <button
            onClick={() => {
              setConflictError('');
              setBookOpen(true);
            }}
            className="btn-primary px-5 py-3"
          >
            <CalendarPlus className="w-4 h-4" />
            Book Lesson
          </button>
        </div>
      </div>

      {/* Progress & Summary Cards */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase text-slate-400">Learning Milestone</p>
            <StatusBadge value={profile.status} />
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all"
              style={{ width: `${profile.progressPercentage}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            Permit #: <span className="font-semibold text-navy-900">{profile.licensePermitNumber || 'Pending'}</span>
          </p>
        </div>

        <div className="card p-5 space-y-2">
          <p className="text-xs font-bold uppercase text-slate-400">Assigned Instructor</p>
          {assignedInstructor ? (
            <>
              <p className="text-lg font-bold text-navy-900">{assignedInstructor.fullName}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-orange-500" />
                {assignedInstructor.vehicleAssigned}
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-500">Pick any available instructor below when booking.</p>
          )}
        </div>

        <div className="card p-5 space-y-2">
          <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-orange-500" />
            Tuition Summary
          </p>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-emerald-600">${Number(totalPaid).toFixed(2)}</span>
            <span className="text-xs text-slate-400">paid</span>
          </div>
          <p className="text-xs font-semibold text-orange-600">
            Remaining Balance: ${Number(totalDue).toFixed(2)}
          </p>
        </div>
      </div>

      {/* My Lessons + Available Instructors */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">My Driving Sessions</h2>
            <span className="text-xs text-slate-400">{lessons.length} total</span>
          </div>
          <div className="divide-y divide-slate-100">
            {lessons.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">
                No lessons booked yet. Click &quot;Book Lesson&quot; to get started!
              </p>
            ) : (
              lessons.map((l) => (
                <div key={l.id} className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-orange-600">Session #{l.sessionNumber}</span>
                      <StatusBadge value={l.status} />
                      {l.score != null && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          Score: {l.score}/100
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-navy-900">{l.topic}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {l.lessonDate} · {l.startTime?.slice(0, 5)} - {l.endTime?.slice(0, 5)} · Coach {l.instructorName}
                    </p>
                    {l.progressNotes && (
                      <p className="text-xs text-slate-600 bg-slate-100 rounded-lg px-2.5 py-1.5 mt-1">
                        Coach note: {l.progressNotes}
                      </p>
                    )}
                  </div>
                  {(l.status === 'SCHEDULED' || l.status === 'RESCHEDULED') && (
                    <button
                      onClick={() => handleCancelLesson(l)}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Instructor Directory */}
        <div className="lg:col-span-5 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-navy-900">Certified Instructors</h2>
            <p className="text-xs text-slate-500">Choose a coach to schedule your next slot</p>
          </div>
          <div className="divide-y divide-slate-100">
            {instructors.map((ins) => (
              <div key={ins.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-navy-900 truncate">{ins.fullName}</p>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {ins.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{ins.vehicleAssigned}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <StatusBadge value={ins.specialization} />
                    <StatusBadge value={ins.availabilityStatus} />
                  </div>
                </div>
                <button
                  disabled={ins.availabilityStatus === 'ON_LEAVE'}
                  onClick={() => openBookWithInstructor(ins.id)}
                  className="btn-navy text-xs px-3 py-2 shrink-0"
                >
                  Book
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-navy-900">Payment History</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {payments.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">No invoices recorded yet.</p>
          ) : (
            payments.map((p) => (
              <div key={p.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-navy-900">{p.courseTitle}</p>
                  <p className="text-xs text-slate-500">
                    {p.transactionRef} · {p.paymentDate} · {p.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-navy-900">
                    ${Number(p.amount).toFixed(2)} / ${Number(p.totalCourseFee).toFixed(2)}
                  </span>
                  <StatusBadge value={p.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Book Lesson Modal */}
      <Modal
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        title="Book a Driving Lesson"
        subtitle="Real-time conflict protection prevents instructor double-booking"
      >
        <form onSubmit={handleBook} className="space-y-4">
          {conflictError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-xs font-medium text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{conflictError}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Course *</label>
              <select
                className="input-field"
                value={bookForm.courseId}
                onChange={(e) => setBookForm({ ...bookForm, courseId: e.target.value })}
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
                value={bookForm.instructorId}
                onChange={(e) => setBookForm({ ...bookForm, instructorId: e.target.value })}
                required
              >
                <option value="">Select coach...</option>
                {instructors.map((i) => (
                  <option key={i.id} value={i.id} disabled={i.availabilityStatus === 'ON_LEAVE'}>
                    {i.fullName} ({i.workingHoursStart?.slice(0, 5)}-{i.workingHoursEnd?.slice(0, 5)})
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
                value={bookForm.lessonDate}
                onChange={(e) => setBookForm({ ...bookForm, lessonDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Start *</label>
              <input
                type="time"
                className="input-field"
                value={bookForm.startTime}
                onChange={(e) => setBookForm({ ...bookForm, startTime: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">End *</label>
              <input
                type="time"
                className="input-field"
                value={bookForm.endTime}
                onChange={(e) => setBookForm({ ...bookForm, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">Focus Topic *</label>
            <input
              type="text"
              className="input-field"
              value={bookForm.topic}
              onChange={(e) => setBookForm({ ...bookForm, topic: e.target.value })}
              placeholder="e.g., Reverse Parking & Highway Merging"
              required
            />
          </div>

          <div>
            <label className="label-text">Pickup Location</label>
            <input
              type="text"
              className="input-field"
              value={bookForm.pickupLocation}
              onChange={(e) => setBookForm({ ...bookForm, pickupLocation: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setBookOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <CheckCircle2 className="w-4 h-4" />
              {saving ? 'Booking...' : 'Confirm Lesson'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
