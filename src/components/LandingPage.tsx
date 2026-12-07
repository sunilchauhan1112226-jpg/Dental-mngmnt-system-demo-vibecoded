import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  CreditCard,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Clinic } from '../types';
import { formatNpr } from '../store';

interface LandingPageProps {
  clinics: Clinic[];
  onNavigate: (path: string) => void;
  loggedInRole?: 'clinic_owner' | 'super_admin' | null;
}

type FeatureKey = 'scheduling' | 'odontogram' | 'installments' | 'sms';

const FEATURE_DETAILS: Record<
  FeatureKey,
  {
    tabLabel: string;
    title: string;
    description: string;
    bullets: string[];
    previewTitle: string;
    previewRows: { label: string; value: string; tone: string }[];
  }
> = {
  scheduling: {
    tabLabel: 'Smart Appointment Scheduling',
    title: '30-second patient booking directly into your live chair queue',
    description:
      'Every clinic gets an instant mobile-ready booking URL (/clinic/your-name). Patients pick a treatment in NPR and reserve a slot without calling reception.',
    bullets: [
      'Instant public booking URL generated upon sign-up',
      'Live chair status pills: Waiting, In Chair, Completed, Action Required',
      'Slide-over reservation drawer with PAID / UNPAID toggle & X-ray notes',
    ],
    previewTitle: "Today's Chair Queue · Itahari Smile Dental",
    previewRows: [
      { label: 'Aarav Adhikari · Composite Filling', value: 'In Chair · 10:30 AM', tone: 'text-blue-700 bg-blue-50' },
      { label: 'Prakriti Thapa · Orthodontic Braces', value: 'Waiting · 11:30 AM', tone: 'text-amber-700 bg-amber-50' },
      { label: 'Bishal Karki · Scaling & Polishing', value: 'Completed · PAID', tone: 'text-emerald-700 bg-emerald-50' },
    ],
  },
  odontogram: {
    tabLabel: '32-Tooth Odontogram',
    title: 'Anatomical horseshoe 32-tooth SVG chart & digital prescriptions',
    description:
      'Inspect upper and lower permanent arches using FDI numbering (18–11, 21–28, 48–41, 31–38). Click any tooth to record clinical findings into a dated timeline.',
    bullets: [
      'Curved anatomical horseshoe SVG with molar, premolar, canine & incisor silhouettes',
      'Displays exact tooth name (e.g., 22 Maxillary Left Lateral Incisor)',
      'One-click printable Digital Prescription modal for every patient',
    ],
    previewTitle: 'Medical Record & Odontogram · Aarav Adhikari',
    previewRows: [
      { label: '16 Maxillary Right First Molar', value: 'Caries · Pending', tone: 'text-rose-700 bg-rose-50' },
      { label: '36 Mandibular Left First Molar', value: 'Tooth Filling · Done', tone: 'text-emerald-700 bg-emerald-50' },
      { label: '22 Maxillary Left Lateral Incisor', value: 'Healthy · Verified', tone: 'text-blue-700 bg-blue-50' },
    ],
  },
  installments: {
    tabLabel: 'Installment & Due Tracking',
    title: 'Zero-confusion NPR ledger for Braces & RCT part-payments',
    description:
      'Manage multi-month orthodontic braces (NPR 45,000) and root canal packages with instant balance calculations across Cash, eSewa, Khalti, and Fonepay QR.',
    bullets: [
      'Automatic Remaining Due balance calculation per patient',
      'Updates Today’s Revenue KPI in real time when installments are logged',
      'Complete itemized payment receipt log per treatment plan',
    ],
    previewTitle: 'Installment Ledger · Eastern Nepal',
    previewRows: [
      { label: 'Prakriti Thapa · Orthodontic Braces', value: 'Paid NPR 25,000 / 45,000', tone: 'text-amber-700 bg-amber-50' },
      { label: 'Bishal Karki · RCT + Zirconia Crown', value: 'Paid NPR 8,000 / 14,000', tone: 'text-blue-700 bg-blue-50' },
      { label: 'Suman Basnet · Scaling Package', value: 'Settled · NPR 1,500', tone: 'text-emerald-700 bg-emerald-50' },
    ],
  },
  sms: {
    tabLabel: 'Automated SMS Recall',
    title: 'Bring patients back every 6 months in Nepali & English',
    description:
      'Automatically surface patients due for 6-month scaling or monthly braces tightening and dispatch localized SMS reminders in one click.',
    bullets: [
      'Dedicated queues for 6-Month Scaling & Monthly Braces Tightening',
      'Switch seamlessly between Nepali (Romanized) & English SMS templates',
      'Full clinic-isolated SMS delivery log & Auto-SMS toggle',
    ],
    previewTitle: 'Recall Engine · Localized Templates',
    previewRows: [
      { label: 'Prakriti Thapa · Monthly Braces Tightening', value: 'Sent · Nepali SMS', tone: 'text-emerald-700 bg-emerald-50' },
      { label: 'Bishal Karki · 6-Month Scaling Due', value: 'Ready to Send', tone: 'text-amber-700 bg-amber-50' },
      { label: 'Srijana Tamang · 6-Month Scaling Due', value: 'Ready to Send', tone: 'text-amber-700 bg-amber-50' },
    ],
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({
  clinics,
  onNavigate,
  loggedInRole,
}) => {
  const [activeFeature, setActiveFeature] = useState<FeatureKey>('scheduling');
  const visibleDemoClinics = clinics.filter((c) => c.status !== 'Suspended');
  const currentFeature = FEATURE_DETAILS[activeFeature];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Soft Pastel Blue / Lavender Radial Gradient Hero + Floating Top Pill Navbar */}
      <div className="bg-[radial-gradient(ellipse_at_top,_rgba(219,234,254,0.92),_rgba(238,242,255,0.75)_45%,_#F8FAFC_85%)] border-b border-slate-200/80">
        {/* Floating Top Pill Navbar */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-5">
          <header className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-full px-4 sm:px-6 py-2.5 shadow-sm flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                <Stethoscope className="w-4 h-4" />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900 font-display">
                DentaNepal
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              <a href="#features" className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0">
                Features
              </a>
              <a href="#pricing" className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0">
                Pricing
              </a>
              <a href="#live-clinics" className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0">
                Live Clinics
              </a>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    loggedInRole === 'clinic_owner'
                      ? '/dashboard'
                      : loggedInRole === 'super_admin'
                      ? '/admin'
                      : '/login'
                  )
                }
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loggedInRole ? 'Dashboard' : 'Log In'}
              </button>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="md:hidden px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/signup')}
                className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Started Free
              </button>
            </div>
          </header>
        </div>

        {/* Hero Copy */}
        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-blue-200 text-xs font-medium text-[#2563EB] shadow-sm mb-6">
            <span>Built for Eastern Nepal · Itahari · Dharan · Biratnagar</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 leading-[1.08] max-w-3xl mx-auto [text-wrap:balance]">
            Run Your Dental Practice Smarter, Not Harder
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mt-5 leading-relaxed">
            Launch your clinic&apos;s public patient booking website, 32-tooth horseshoe odontogram, NPR installment tracker, and Nepali/English SMS recall in 60 seconds —{' '}
            <span className="font-semibold text-slate-900">NPR 2,000/month</span> with a 14-day free trial.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/signup')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Start 14-Day Free Trial
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Clinic Login (Demo Ready)
            </button>
          </div>

          {/* Interactive Dashboard Preview Card below Hero */}
          <div className="mt-12 bg-white border border-slate-200 rounded-2xl shadow-lg p-5 sm:p-7 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-[#2563EB]">
                  Live Workspace Preview · Itahari Smile Dental
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Welcome, Itahari Smile Dental!
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  14-Day Trial Active
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/clinic/itahari-smile-dental')}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  Open Live Booking Site
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Appointments Today</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">12</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                  +3 Online Bookings
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Today&apos;s Revenue</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  NPR 18,500
                </p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-[#2563EB]">
                  Cash · eSewa · Khalti
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Outstanding Dues</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  NPR 26,000
                </p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700">
                  2 Active Plans
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Active Braces/RCT</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">8</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                  SMS Recall On
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 rounded-xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pb-2 border-b border-slate-100">
                  <span>Today&apos;s Chair Queue</span>
                  <span className="text-slate-400 font-mono">Sun–Fri Schedule</span>
                </div>
                <div className="flex items-center justify-between py-1.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-blue-100 text-[#2563EB] font-bold flex items-center justify-center">
                      AA
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">Aarav Adhikari</p>
                      <p className="text-slate-500">Composite Tooth Filling · 10:30 AM</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full font-medium bg-blue-50 text-[#2563EB]">
                    In Chair
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center">
                      PT
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">Prakriti Thapa</p>
                      <p className="text-slate-500">Orthodontic Braces · 11:30 AM</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full font-medium bg-amber-50 text-amber-700">
                    Waiting
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-800">32-Tooth Horseshoe Chart</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Click any FDI tooth (#18–#48) to log Caries, Filling, RCT, or Crown.
                  </p>
                </div>
                <div className="my-3 flex items-center justify-center gap-1.5">
                  {[16, 15, 11, 21, 26].map((num) => (
                    <span
                      key={num}
                      className={`w-8 h-9 rounded-lg border text-[11px] font-mono font-semibold flex items-center justify-center ${
                        num === 16
                          ? 'bg-rose-50 border-rose-300 text-rose-700'
                          : num === 26
                          ? 'bg-blue-50 border-[#2563EB] text-[#2563EB]'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {num}
                    </span>
                  ))}
                </div>
                <span className="text-[11px] font-medium text-[#2563EB]">
                  #16 Caries · #26 RCT Verified
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Feature Switcher Tabs */}
      <section id="features" className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Everything your dental clinic needs in one place
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Explore the four core clinical and financial workflows tailored for practices across Nepal.
          </p>
        </div>

        {/* Pill Feature Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {(Object.keys(FEATURE_DETAILS) as FeatureKey[]).map((key) => {
            const active = activeFeature === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveFeature(key)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-slate-900'
                }`}
              >
                {FEATURE_DETAILS[key].tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Feature Detail Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              {currentFeature.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {currentFeature.description}
            </p>
            <ul className="space-y-2.5 pt-2">
              {currentFeature.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-700 pb-2 border-b border-slate-200">
              {currentFeature.previewTitle}
            </p>
            {currentFeature.previewRows.map((row) => (
              <div
                key={row.label}
                className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <span className="text-xs font-medium text-slate-800">{row.label}</span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${row.tone}`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demo Clinics Bar */}
      <section id="live-clinics" className="bg-white border-y border-slate-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB]">
                Live Demo Clinics
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-3">
                Test a live public clinic booking website
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Book an appointment as a patient and see it appear immediately inside that clinic&apos;s queue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/signup')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer shrink-0"
            >
              Launch your own clinic page
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDemoClinics.map((clinic) => (
              <div
                key={clinic.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-700">
                      <MapPin className="w-3 h-3 text-[#2563EB]" />
                      {clinic.city}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      /clinic/{clinic.slug}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{clinic.name}</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {clinic.doctorName} · {clinic.doctorQualification}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-200 space-y-1.5">
                    {clinic.treatments.slice(0, 3).map((t) => (
                      <div key={t.id} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{t.name}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatNpr(t.priceNpr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/clinic/${clinic.slug}`)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#2563EB] bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-full transition-colors cursor-pointer"
                >
                  Visit Booking Page
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean NPR 2,000/mo Pricing Card */}
      <section id="pricing" className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                14-Day Free Trial Included
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-3">
                All-Inclusive Clinic Plan
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Everything needed to digitize patient intake, charting, and NPR billing.
              </p>
            </div>
            <div className="shrink-0 md:text-right">
              <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                NPR 2,000
                <span className="text-sm font-sans font-normal text-slate-500"> / mo</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Pay via eSewa or Khalti</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-7 text-sm text-slate-700">
            {[
              'Instant public booking URL (/clinic/slug)',
              'Live Chair Queue & Reservation Drawer',
              '32-Tooth Horseshoe SVG Odontogram',
              'Printable Digital Prescriptions',
              'Braces & RCT NPR Installment Tracker',
              'Nepali & English Automated SMS Recall',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <CalendarCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                60-sec setup
              </span>
              <span className="inline-flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-[#2563EB]" />
                eSewa &amp; Khalti
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                SMS Recall
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/signup')}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full transition-colors cursor-pointer"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-slate-900">DentaNepal</span>
            <span aria-hidden="true">·</span>
            <span>Itahari · Dharan · Biratnagar</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Clinic Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/signup')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Start Free Trial
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-[#2563EB] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Super Admin Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
