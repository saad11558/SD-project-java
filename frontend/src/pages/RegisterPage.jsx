import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    preferredVehicleType: 'CAR',
    enrolledCourseId: '',
    address: '',
    licensePermitNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/courses').then((res) => setCourses(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        enrolledCourseId: form.enrolledCourseId ? Number(form.enrolledCourseId) : null,
      };
      await register(payload);
      addToast('Registration complete! Welcome to DriveEase.');
      navigate('/learner-portal', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Registration failed.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-xl w-full mx-auto space-y-6 animate-fadeUp">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-md shadow-orange-500/25">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-extrabold text-navy-900">
              Drive<span className="text-orange-500">Ease</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-navy-900">Learner Registration</h1>
          <p className="text-sm text-slate-500 mt-1">
            Already enrolled?{' '}
            <Link to="/login" className="font-semibold text-orange-600 hover:text-orange-700">
              Sign in here
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Full Name *</label>
              <input
                type="text"
                className="input-field"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Jordan Taylor"
                required
              />
            </div>
            <div>
              <label className="label-text">Phone Number *</label>
              <input
                type="text"
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Email Address *</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jordan@example.com"
                required
              />
            </div>
            <div>
              <label className="label-text">Password *</label>
              <input
                type="password"
                className="input-field"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 characters"
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Preferred Vehicle</label>
              <select
                className="input-field"
                value={form.preferredVehicleType}
                onChange={(e) => setForm({ ...form, preferredVehicleType: e.target.value })}
              >
                <option value="CAR">Car (4-Wheeler)</option>
                <option value="TWO_WHEELER">Two-Wheeler</option>
              </select>
            </div>
            <div>
              <label className="label-text">Select Course (Optional)</label>
              <select
                className="input-field"
                value={form.enrolledCourseId}
                onChange={(e) => setForm({ ...form, enrolledCourseId: e.target.value })}
              >
                <option value="">Choose later</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (${c.fee})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Learner Permit #</label>
              <input
                type="text"
                className="input-field"
                value={form.licensePermitNumber}
                onChange={(e) => setForm({ ...form, licensePermitNumber: e.target.value })}
                placeholder="LP-2026-XXXX"
              />
            </div>
            <div>
              <label className="label-text">Address</label>
              <input
                type="text"
                className="input-field"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Oak Ave"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
            {submitting ? 'Creating Account...' : 'Create Learner Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
