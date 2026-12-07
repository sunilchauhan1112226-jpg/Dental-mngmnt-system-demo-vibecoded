import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { CityOption, Clinic } from '../types';
import { generateUniqueSlug } from '../store';

interface SignUpViewProps {
  existingClinics: Clinic[];
  onSignUp: (payload: {
    clinicName: string;
    city: CityOption;
    doctorName: string;
    doctorQualification: string;
    email: string;
    password: string;
    phone: string;
  }) => string | null;
  onNavigate: (path: string) => void;
}

const RoyalBlueShowcase: React.FC<{ slugPreview?: string }> = ({ slugPreview }) => (
  <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#2563EB] via-blue-600 to-indigo-700 text-white p-10 xl:p-12 relative overflow-hidden">
    <div className="space-y-4 max-w-md relative z-10">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm">
        <span>Eastern Nepal Dental SaaS</span>
      </div>
      <h2 className="text-3xl font-bold tracking-tight leading-snug">
        Digitize your dental practice in 60 seconds
      </h2>
      <p className="text-sm text-blue-100 leading-relaxed">
        Get a live patient booking website, 32-tooth horseshoe odontogram, Braces &amp; RCT installment ledger, and automated SMS recall.
      </p>
    </div>

    <div className="relative z-10 space-y-4 max-w-md">
      {slugPreview && (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4">
          <p className="text-[11px] text-blue-100 font-medium">Instant Booking URL Preview</p>
          <p className="text-sm font-mono font-semibold text-white mt-1 break-all">
            /clinic/{slugPreview}
          </p>
        </div>
      )}

      <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800">Clinic Performance Snapshot</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
            NPR 2,000/mo
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[11px] text-slate-500">Free Trial</p>
            <p className="text-base font-bold font-mono text-slate-900 mt-0.5">14 Days</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[11px] text-slate-500">Payment Gateways</p>
            <p className="text-base font-bold text-[#2563EB] mt-0.5">eSewa · Khalti</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Strict multi-tenant data isolation per clinic</span>
        </div>
      </div>
    </div>
  </div>
);

export const SignUpView: React.FC<SignUpViewProps> = ({
  existingClinics,
  onSignUp,
  onNavigate,
}) => {
  const [clinicName, setClinicName] = useState('');
  const [city, setCity] = useState<CityOption>('Biratnagar');
  const [doctorName, setDoctorName] = useState('');
  const [doctorQualification, setDoctorQualification] = useState('BDS');
  const [phone, setPhone] = useState('+977 98');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const previewSlug = clinicName.trim()
    ? generateUniqueSlug(clinicName, existingClinics)
    : 'biratnagar-city-dental';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!clinicName.trim() || !doctorName.trim() || !email.trim() || password.length < 6) {
      setError('Please complete all required fields (password minimum 6 characters).');
      return;
    }
    const errMsg = onSignUp({
      clinicName,
      city,
      doctorName,
      doctorQualification,
      email,
      password,
      phone,
    });
    if (errMsg) setError(errMsg);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left: Clean White Sign-Up Form */}
      <div className="flex flex-col justify-between px-6 sm:px-12 py-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to DentaNepal
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            Already have an account? Log In
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#2563EB]">14-Day Free Trial</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Create Your Clinic Account
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Your public clinic website and digital dashboard launch immediately on submit.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic Name *
              </label>
              <input
                type="text"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                placeholder="e.g., Biratnagar City Dental"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as CityOption)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Itahari">Itahari</option>
                  <option value="Dharan">Dharan</option>
                  <option value="Biratnagar">Biratnagar</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Clinic Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977 980-0000000"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="Dr. Anjali Koirala"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Qualification *
                </label>
                <input
                  type="text"
                  required
                  value={doctorQualification}
                  onChange={(e) => setDoctorQualification(e.target.value)}
                  placeholder="BDS, MDS"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@biratnagardental.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Launch Clinic Website &amp; Enter Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="text-xs text-slate-400 text-center">
          No credit card required · NPR 2,000/month after 14-day trial
        </p>
      </div>

      {/* Right: Royal Blue Showcase */}
      <RoyalBlueShowcase slugPreview={previewSlug} />
    </div>
  );
};

interface LoginViewProps {
  onLogin: (email: string, password: string) => string | null;
  onNavigate: (path: string) => void;
  defaultRoleHint?: 'clinic' | 'admin';
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  onNavigate,
  defaultRoleHint = 'clinic',
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errMsg = onLogin(email, password);
    if (errMsg) setError(errMsg);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left: Clean White Login Form */}
      <div className="flex flex-col justify-between px-6 sm:px-12 py-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to DentaNepal
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/signup')}
            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            New Clinic? Start Free Trial
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#2563EB]">
              {defaultRoleHint === 'admin' ? 'Platform Super Admin' : 'Clinic Workspace'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Sign in to access your clinic dashboard, appointments, and odontogram records.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="clinic@itaharidental.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>

          {/* One-Click Demo Fill */}
          <div className="mt-7 pt-6 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-semibold text-slate-500">One-Click Demo Fill</p>

            <button
              type="button"
              onClick={() => {
                setEmail('clinic@itaharidental.com');
                setPassword('password123');
                setError(null);
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-xs bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition-colors cursor-pointer"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  Clinic Owner · Itahari Smile Dental
                </p>
                <p className="font-mono text-slate-500 mt-0.5">
                  clinic@itaharidental.com · password123
                </p>
              </div>
              <KeyRound className="w-4 h-4 text-[#2563EB] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail('admin@dentalsaas.com.np');
                setPassword('admin123');
                setError(null);
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-xs bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition-colors cursor-pointer"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  Super Admin · DentaNepal Platform
                </p>
                <p className="font-mono text-slate-500 mt-0.5">
                  admin@dentalsaas.com.np · admin123
                </p>
              </div>
              <ShieldCheck className="w-4 h-4 text-slate-700 shrink-0" />
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-400 text-center">
          DentaNepal · Multi-Tenant Dental Practice OS
        </p>
      </div>

      {/* Right: Royal Blue Showcase */}
      <RoyalBlueShowcase />
    </div>
  );
};
