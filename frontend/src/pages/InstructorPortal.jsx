import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Users, CheckCircle2, Clock, Car, MapPin } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function InstructorPortal() {
  const { addToast } = useToast();
  const [portal, setPortal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gradeTarget, setGradeTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [gradeForm, setGradeForm] = useState({
    status: 'COMPLETED',
    score: 90,
    progressNotes: '',
  });

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/dashboard/instructor');
      setPortal(data);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const updateAvailability = async (availabilityStatus) => {
    try {
      await api.patch(`/instructors/${portal.profile.id}/availability`, { availabilityStatus });
      addToast(`Status updated to ${availabilityStatus.replace('_', ' ')}.`);
      loadPortal();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const openGrade = (lesson) => {
    setGradeTarget(lesson);
    setGradeForm({
      status: 'COMPLETED',
      score: lesson.score ?? 90,
      progressNotes: lesson.progressNotes || '',
    });
  };

  const handleGrade = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/lessons/${gradeTarget.id}/progress`, {
        status: gradeForm.status,
        score: gradeForm.score !== '' ? Number(gradeForm.score) : null,
        progressNotes: gradeForm.progressNotes,
      });
      addToast('Lesson progress saved & learner notified!');
      setGradeTarget(null);
      loadPortal();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="card h-64 animate-pulse bg-slate-200/70" />;
  if (!portal) return null;

  const { profile, assignedLearners, schedule, todayLessonsCount, completedLessonsCount, scheduledLessonsCount } =
    portal;

  return (
    <div className="space-y-7">
      {/* Instructor Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <StatusBadge value={profile.specialization} />
            <span className="text-xs text-slate-300 font-mono">{profile.licenseNumber}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Coach {profile.fullName}</h1>
          <p className="text-sm text-slate-300 flex items-center gap-2">
            <Car className="w-4 h-4 text-orange-400" />
            {profile.vehicleAssigned} · {profile.workingDays} ({profile.workingHoursStart?.slice(0, 5)} -{' '}
            {profile.workingHoursEnd?.slice(0, 5)})
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            My Availability
          </label>
          <select
            value={profile.availabilityStatus}
            onChange={(e) => updateAvailability(e.target.value)}
            className="rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="AVAILABLE" className="text-navy-900">AVAILABLE</option>
            <option value="ON_DUTY" className="text-navy-900">ON DUTY</option>
            <option value="ON_LEAVE" className="text-navy-900">ON LEAVE</option>
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Today&apos;s Sessions</p>
          <p className="text-3xl font-extrabold text-navy-900 mt-1">{todayLessonsCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Upcoming Schedule</p>
          <p className="text-3xl font-extrabold text-orange-600 mt-1">{scheduledLessonsCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Completed Lessons</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{completedLessonsCount}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Schedule */}
        <div className="lg:col-span-7 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-orange-500" />
            <h2 className="text-base font-bold text-navy-900">My Teaching Schedule</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {schedule.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">No lessons assigned yet.</p>
            ) : (
              schedule.map((l) => (
                <div key={l.id} className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge value={l.status} />
                      <span className="text-xs font-bold text-navy-900">{l.lessonDate}</span>
                      <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {l.startTime?.slice(0, 5)} - {l.endTime?.slice(0, 5)}
                      </span>
                    </div>
                    <p className="font-bold text-navy-900">
                      {l.learnerName} — <span className="font-medium text-slate-700">{l.topic}</span>
                    </p>
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-orange-500" />
                      {l.pickupLocation}
                    </p>
                  </div>

                  {l.status !== 'COMPLETED' && l.status !== 'CANCELLED' ? (
                    <button onClick={() => openGrade(l)} className="btn-primary text-xs px-3.5 py-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Update Progress
                    </button>
                  ) : (
                    l.score != null && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                        Scored {l.score}/100
                      </span>
                    )
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Assigned Learners */}
        <div className="lg:col-span-5 card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-orange-500" />
            <h2 className="text-base font-bold text-navy-900">Assigned Learners</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {assignedLearners.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">No assigned learners yet.</p>
            ) : (
              assignedLearners.map((lr) => (
                <div key={lr.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-navy-900">{lr.fullName}</p>
                      <p className="text-xs text-slate-500">{lr.enrolledCourseTitle || 'General Training'}</p>
                    </div>
                    <span className="text-xs font-extrabold text-orange-600">{lr.progressPercentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-500"
                      style={{ width: `${lr.progressPercentage}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Grade Lesson Modal */}
      <Modal
        open={Boolean(gradeTarget)}
        onClose={() => setGradeTarget(null)}
        title="Record Lesson Progress"
        subtitle={gradeTarget ? `${gradeTarget.learnerName} · ${gradeTarget.topic}` : ''}
      >
        <form onSubmit={handleGrade} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Status</label>
              <select
                className="input-field"
                value={gradeForm.status}
                onChange={(e) => setGradeForm({ ...gradeForm, status: e.target.value })}
              >
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="label-text">Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="input-field"
                value={gradeForm.score}
                onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label-text">Coaching Feedback & Notes</label>
            <textarea
              rows={3}
              className="input-field"
              value={gradeForm.progressNotes}
              onChange={(e) => setGradeForm({ ...gradeForm, progressNotes: e.target.value })}
              placeholder="Share feedback on maneuvers, road awareness, and next focus..."
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setGradeTarget(null)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Submit Evaluation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
