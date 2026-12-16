import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Bike,
  ShieldCheck,
  CalendarCheck2,
  BarChart3,
  ArrowRight,
  Star,
  Clock,
  CheckCircle2,
  Award,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function LandingPage() {
  const { user, getHomePath } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    api.get('/courses').then((res) => setCourses(res.data.slice(0, 4))).catch(() => {});
    api.get('/instructors/public').then((res) => setInstructors(res.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Drive<span className="text-orange-400">Ease</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Platform</a>
            <a href="#courses" className="hover:text-white transition-colors">Courses</a>
            <a href="#instructors" className="hover:text-white transition-colors">Instructors</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <button onClick={() => navigate(getHomePath())} className="btn-primary">
                Go to {user.role} Portal
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Enroll Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fadeUp">
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 border border-orange-400/30 px-3.5 py-1.5 text-xs font-semibold text-orange-300">
                <Award className="w-3.5 h-3.5" />
                Modern Driving School & Fleet Management SaaS
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Master the Road with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                  Confidence & Precision
                </span>
              </h1>

              <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
                DriveEase unifies learner enrollment, conflict-free instructor scheduling,
                car & two-wheeler training tracks, fee billing, and real-time skill progress in one
                intelligent platform.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/register" className="btn-primary px-6 py-3.5 text-base">
                  Start Learning Today
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/15 transition-all"
                >
                  Portal Sign In
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold text-white">96%</p>
                  <p className="text-xs text-slate-400 mt-0.5">First-Try Pass Rate</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-orange-400">Zero</p>
                  <p className="text-xs text-slate-400 mt-0.5">Double-Booking Conflicts</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">24/7</p>
                  <p className="text-xs text-slate-400 mt-0.5">Learner & Coach Portals</p>
                </div>
              </div>
            </div>

            {/* Hero Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/10 border border-white/15 p-6 backdrop-blur-xl shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                      Live Academy Snapshot
                    </p>
                    <h3 className="text-lg font-bold text-white mt-0.5">Smart Dispatch & Progress</h3>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 text-xs font-semibold">
                    System Online
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
                    <Car className="w-5 h-5 text-orange-400 mb-2" />
                    <p className="text-sm font-bold text-white">Car Training</p>
                    <p className="text-xs text-slate-400 mt-0.5">Manual & Automatic</p>
                  </div>
                  <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
                    <Bike className="w-5 h-5 text-sky-400 mb-2" />
                    <p className="text-sm font-bold text-white">Two-Wheeler</p>
                    <p className="text-xs text-slate-400 mt-0.5">Scooter & Motorcycle</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white text-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                    <span>Conflict-Free Booking Engine</span>
                    <span className="text-orange-600">Active</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      'Role-secured Admin, Learner & Instructor Portals',
                      'Real-time instructor time-slot overlap prevention',
                      'Automated course progress & tuition invoicing',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Complete Driving School OS
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-2">
              Everything You Need to Operate & Scale
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: CalendarCheck2,
                title: 'Conflict-Free Scheduling',
                desc: 'Automatic overlap checks prevent double-booking instructors or learners and respect working hours.',
              },
              {
                icon: BarChart3,
                title: 'Revenue & Analytics',
                desc: 'Monitor tuition collections, pending balances, lesson completion rates, and course demand in real time.',
              },
              {
                icon: ShieldCheck,
                title: '3 Role-Based Portals',
                desc: 'Dedicated JWT-authenticated workspaces for Administrators, Instructors, and Learners.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-7 hover:-translate-y-1 hover:shadow-md">
                  <div className="w-12 h-12 rounded-2xl bg-navy-900 text-orange-400 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">{f.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Courses */}
      <section id="courses" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Curriculum
              </span>
              <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
                Certified Driving Courses
              </h2>
            </div>
            <Link to="/register" className="btn-navy">
              Enroll in a Course <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((c) => (
              <div key={c.id} className="card p-5 flex flex-col justify-between hover:border-orange-300">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <StatusBadge value={c.vehicleType} />
                    <StatusBadge value={c.level} />
                  </div>
                  <h3 className="font-bold text-navy-900 text-base">{c.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-orange-500" />
                    {c.totalHours}h · {c.totalSessions} lessons
                  </span>
                  <span className="text-lg font-extrabold text-navy-900">${c.fee}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instructors Highlight */}
      <section id="instructors" className="py-20 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Certified Coaches
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
              Learn from Experienced Specialists
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {instructors.map((ins) => (
              <div key={ins.id} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-navy-900 text-white font-bold flex items-center justify-center">
                      {ins.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900">{ins.fullName}</h3>
                      <p className="text-xs text-slate-500">{ins.experienceYears} yrs experience</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {ins.rating}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">{ins.bio}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <StatusBadge value={ins.specialization} />
                  <StatusBadge value={ins.availabilityStatus} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-navy-950 text-slate-400 py-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="font-semibold text-white">
            DriveEase – Driving School Management System (Project ID: 79)
          </p>
          <p>Built with React, Tailwind CSS, Java Spring Boot & MySQL</p>
        </div>
      </footer>
    </div>
  );
}
