import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { Clinic, TreatmentPrice } from '../types';
import { formatNpr, getTodayIso } from '../store';

interface ClinicWebsiteRendererProps {
  clinic: Clinic;
  previewMode?: 'desktop' | 'mobile';
  isBuilderPreview?: boolean;
  onBookAppointment?: (payload: {
    clinicId: string;
    patientName: string;
    patientPhone: string;
    doctorName: string;
    treatmentName: string;
    treatmentPriceNpr: number;
    date: string;
    time: string;
  }) => void;
}

const TIME_SLOTS = [
  '09:30 AM',
  '10:30 AM',
  '11:30 AM',
  '12:30 PM',
  '02:00 PM',
  '03:30 PM',
  '04:30 PM',
  '05:30 PM',
];

export const ClinicWebsiteRenderer: React.FC<ClinicWebsiteRendererProps> = ({
  clinic,
  previewMode = 'desktop',
  isBuilderPreview = false,
  onBookAppointment,
}) => {
  const cfg = clinic.websiteConfig;
  const isCrains = cfg.template === 'crains';
  const isMobilePreview = previewMode === 'mobile';

  const [openFaqId, setOpenFaqId] = useState<string | null>(cfg.faqs[0]?.id || null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Booking form state
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(
    cfg.doctors[0]?.name || clinic.doctorName
  );
  const [selectedTreatmentId, setSelectedTreatmentId] = useState(
    clinic.treatments[0]?.id || ''
  );
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState('11:30 AM');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    patientName: string;
    doctorName: string;
    treatmentName: string;
    date: string;
    time: string;
  } | null>(null);

  const openBookingWithTreatment = (treatment?: TreatmentPrice) => {
    if (treatment) {
      setSelectedTreatmentId(treatment.id);
    } else if (clinic.treatments[0]) {
      setSelectedTreatmentId(clinic.treatments[0].id);
    }
    setSelectedDoctor(cfg.doctors[0]?.name || clinic.doctorName);
    setConfirmed(null);
    setFormError(null);
    setBookingModalOpen(true);
  };

  const activeTreatment =
    clinic.treatments.find((t) => t.id === selectedTreatmentId) || clinic.treatments[0];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!patientName.trim() || patientPhone.trim().length < 7) {
      setFormError('Please enter your name and valid mobile number.');
      return;
    }
    if (!activeTreatment) {
      setFormError('Please select a treatment.');
      return;
    }

    if (onBookAppointment) {
      onBookAppointment({
        clinicId: clinic.id,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        doctorName: selectedDoctor || clinic.doctorName,
        treatmentName: activeTreatment.name,
        treatmentPriceNpr: activeTreatment.priceNpr,
        date,
        time,
      });
    }

    setConfirmed({
      patientName: patientName.trim(),
      doctorName: selectedDoctor || clinic.doctorName,
      treatmentName: activeTreatment.name,
      date,
      time,
    });
    setPatientName('');
    setPatientPhone('');
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`site-${clinic.id}-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const doctorsList =
    cfg.doctors.length > 0
      ? cfg.doctors
      : [
          {
            id: 'fallback-doc',
            name: clinic.doctorName,
            specialty: 'Chief Dental Surgeon',
            qualification: clinic.doctorQualification,
            photoUrl: '/src/assets/images/doctor_male_specialist_1796650350527.jpg',
          },
        ];

  return (
    <div
      className={`min-h-full ${
        isCrains ? 'bg-[#FAF7F2] text-stone-900' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* 1. Sticky Top Navbar */}
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur-md ${
          isCrains
            ? 'bg-[#FAF7F2]/95 border-stone-200'
            : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <span
              className="w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0"
              style={{ backgroundColor: cfg.primaryColor }}
            >
              <Stethoscope className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold tracking-tight truncate">
                {clinic.name}
              </p>
              {!isMobilePreview && (
                <p className="text-[11px] opacity-65 truncate hidden sm:block">
                  {clinic.city}, Nepal
                </p>
              )}
            </div>
          </button>

          {!isMobilePreview && (
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold opacity-80">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="hover:opacity-100 cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="hover:opacity-100 cursor-pointer"
              >
                Services
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('doctors')}
                className="hover:opacity-100 cursor-pointer"
              >
                Doctors
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="hover:opacity-100 cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faqs')}
                className="hover:opacity-100 cursor-pointer"
              >
                FAQs
              </button>
            </nav>
          )}

          <button
            type="button"
            onClick={() => openBookingWithTreatment()}
            className={`px-4 py-2 text-xs font-bold rounded-full shadow-sm transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
              isCrains
                ? 'text-white'
                : 'bg-[#EAB308] hover:bg-yellow-400 text-slate-950'
            }`}
            style={isCrains ? { backgroundColor: cfg.primaryColor } : undefined}
          >
            Book Appointment
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section
        id={`site-${clinic.id}-home`}
        className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 pb-8"
      >
        {isCrains ? (
          /* TEMPLATE B: Crains Editorial Luxury Dark Moody Hero */
          <div className="bg-stone-950 text-stone-50 rounded-3xl overflow-hidden shadow-lg border border-stone-800">
            <div
              className={`grid grid-cols-1 ${
                isMobilePreview ? '' : 'lg:grid-cols-12'
              } items-stretch`}
            >
              <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-amber-300 border border-white/15">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      4.9★ Rated Clinic
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-stone-200">
                      <MapPin className="w-3.5 h-3.5" />
                      {clinic.city}, Nepal
                    </span>
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                    {cfg.tagline}
                  </p>

                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-[1.12] [text-wrap:balance]">
                    {cfg.heroHeadline}
                  </h1>

                  <p className="text-sm text-stone-300 leading-relaxed max-w-xl">
                    {cfg.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openBookingWithTreatment()}
                    className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-white rounded-full shadow-md transition-opacity hover:opacity-95 cursor-pointer"
                    style={{ backgroundColor: cfg.primaryColor }}
                  >
                    <Calendar className="w-4 h-4" />
                    Book Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services')}
                    className="px-5 py-3 text-xs sm:text-sm font-semibold text-stone-200 bg-white/10 hover:bg-white/15 rounded-full cursor-pointer"
                  >
                    View NPR Price List
                  </button>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-5 text-xs text-stone-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    {clinic.timing}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    {clinic.phone}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[260px]">
                <img
                  src={cfg.heroImageUrl}
                  alt={clinic.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm text-stone-900 rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">{cfg.stats.happyPatients} Happy Patients</p>
                    <p className="text-[11px] text-stone-500">Trusted care in {clinic.city}</p>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: cfg.primaryColor }}
                  >
                    4.9 ★
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* TEMPLATE A: Oraluxe Clinical Modern Royal Blue Hero Card */
          <div
            className="rounded-3xl overflow-hidden shadow-lg text-white"
            style={{ backgroundColor: cfg.primaryColor }}
          >
            <div
              className={`grid grid-cols-1 ${
                isMobilePreview ? '' : 'lg:grid-cols-12'
              } items-stretch`}
            >
              <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-slate-900">
                      <Star className="w-3.5 h-3.5 fill-[#EAB308] text-[#EAB308]" />
                      4.9★ Rated Clinic
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white">
                      <MapPin className="w-3.5 h-3.5" />
                      {clinic.city}, Nepal
                    </span>
                  </div>

                  <p className="text-xs font-semibold tracking-wide text-blue-200">
                    {cfg.tagline}
                  </p>

                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-[1.12] [text-wrap:balance]">
                    {cfg.heroHeadline}
                  </h1>

                  <p className="text-sm text-blue-100 leading-relaxed max-w-xl">
                    {cfg.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openBookingWithTreatment()}
                    className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-slate-950 bg-[#EAB308] hover:bg-yellow-400 rounded-full shadow-md transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    Book Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services')}
                    className="px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white/25 rounded-full cursor-pointer"
                  >
                    Explore Services
                  </button>
                </div>

                <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-5 text-xs text-blue-100">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#EAB308]" />
                    {clinic.timing}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-[#EAB308]" />
                    {clinic.phone}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[260px] bg-blue-950">
                <img
                  src={cfg.heroImageUrl}
                  alt={clinic.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Key Metrics Trust Stats Strip */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pb-10">
        <div
          className={`grid grid-cols-1 ${
            isMobilePreview ? '' : 'sm:grid-cols-3'
          } gap-4`}
        >
          <div
            className={`rounded-2xl p-5 border shadow-sm flex items-center justify-between ${
              isCrains
                ? 'bg-white border-stone-200'
                : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-xs font-medium opacity-60">Years Experience</p>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {cfg.stats.yearsExperience}
              </p>
            </div>
            <ShieldCheck className="w-7 h-7 opacity-80" style={{ color: cfg.primaryColor }} />
          </div>

          <div
            className={`rounded-2xl p-5 border shadow-sm flex items-center justify-between ${
              isCrains
                ? 'bg-white border-stone-200'
                : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-xs font-medium opacity-60">Happy Patients</p>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {cfg.stats.happyPatients}
              </p>
            </div>
            <UserCheck className="w-7 h-7 opacity-80" style={{ color: cfg.primaryColor }} />
          </div>

          <div
            className={`rounded-2xl p-5 border shadow-sm flex items-center justify-between ${
              isCrains
                ? 'bg-white border-stone-200'
                : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <p className="text-xs font-medium opacity-60">Treatments Completed</p>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {cfg.stats.treatmentsCompleted}
              </p>
            </div>
            <Sparkles className="w-7 h-7 opacity-80" style={{ color: cfg.primaryColor }} />
          </div>
        </div>
      </section>

      {/* 4. Dental Services & Transparent NPR Pricing Grid */}
      <section
        id={`site-${clinic.id}-services`}
        className={`py-12 ${
          isCrains
            ? 'text-white'
            : 'bg-white border-y border-slate-200'
        }`}
        style={isCrains ? { backgroundColor: cfg.primaryColor } : undefined}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isCrains
                    ? 'bg-white/15 text-amber-100'
                    : 'bg-blue-50 text-[#1E3A8A]'
                }`}
              >
                Transparent NPR Pricing
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-3">
                Our Dental Services &amp; Treatments
              </h2>
            </div>
            <p className={`text-xs max-w-sm ${isCrains ? 'text-amber-100' : 'text-slate-500'}`}>
              Select any treatment below to reserve your appointment slot in 30 seconds.
            </p>
          </div>

          <div
            className={`grid grid-cols-1 ${
              isMobilePreview ? '' : 'md:grid-cols-2 lg:grid-cols-4'
            } gap-5`}
          >
            {clinic.treatments.map((t) => (
              <div
                key={t.id}
                className={`rounded-2xl p-5 flex flex-col justify-between transition-shadow ${
                  isCrains
                    ? 'bg-white text-stone-900 shadow-md'
                    : 'bg-slate-50 border border-slate-200 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: cfg.primaryColor }}
                    >
                      <Stethoscope className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-mono opacity-60">{t.durationMin} min</span>
                  </div>
                  <h3 className="text-base font-bold">{t.name}</h3>
                  <p className="text-xs opacity-70 mt-1.5 leading-relaxed">
                    {t.description || 'Gentle clinical care using sterilized instruments.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-bold font-mono tabular-nums"
                    style={{ color: cfg.primaryColor }}
                  >
                    {formatNpr(t.priceNpr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openBookingWithTreatment(t)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                      isCrains
                        ? 'bg-stone-900 text-white hover:bg-stone-800'
                        : 'bg-[#EAB308] text-slate-950 hover:bg-yellow-400'
                    }`}
                  >
                    Book This
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Meet Our Dental Experts */}
      <section
        id={`site-${clinic.id}-doctors`}
        className="max-w-[1160px] mx-auto px-4 sm:px-6 py-14"
      >
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: cfg.primaryColor }}>
            Specialists
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">Meet Our Dental Experts</h2>
        </div>

        <div
          className={`grid grid-cols-1 ${
            isMobilePreview ? '' : 'sm:grid-cols-2 lg:grid-cols-3'
          } gap-6`}
        >
          {doctorsList.map((doc) => (
            <div
              key={doc.id}
              className={`group rounded-2xl overflow-hidden border transition-all ${
                isCrains
                  ? 'bg-white border-stone-200 hover:border-amber-700'
                  : 'bg-white border-slate-200 hover:border-blue-400 shadow-sm'
              }`}
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={doc.photoUrl}
                  alt={doc.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform"
                />
              </div>
              <div className="p-5">
                <p
                  className="text-xs font-semibold"
                  style={{ color: cfg.primaryColor }}
                >
                  {doc.specialty}
                </p>
                <h3 className="text-base font-bold mt-1">{doc.name}</h3>
                <p className="text-xs opacity-65 mt-0.5">{doc.qualification}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Editorial About Us Story + Patient Testimonials */}
      <section
        id={`site-${clinic.id}-about`}
        className={`py-12 border-y ${
          isCrains
            ? 'bg-white border-stone-200'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-12">
          {/* About Us Story */}
          <div
            className={`grid grid-cols-1 ${
              isMobilePreview ? '' : 'lg:grid-cols-12'
            } gap-8 items-center`}
          >
            <div className="lg:col-span-5">
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: cfg.primaryColor }}
              >
                About {clinic.name}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-3 [text-wrap:balance]">
                {isCrains ? 'Transform Your Smile with Care Built on Trust' : 'Hospital-Grade Sterilization & Compassionate Care'}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-sm sm:text-base opacity-75 leading-relaxed">
                {cfg.aboutStory}
              </p>
              <p className="text-xs font-medium opacity-60 mt-4">
                {clinic.address} · {clinic.timing}
              </p>
            </div>
          </div>

          {/* Patient Testimonials */}
          {cfg.testimonials.length > 0 && (
            <div>
              <h3 className="text-lg font-bold mb-5">What Our Patients Say</h3>
              <div
                className={`grid grid-cols-1 ${
                  isMobilePreview ? '' : 'md:grid-cols-3'
                } gap-5`}
              >
                {cfg.testimonials.map((rev) => (
                  <div
                    key={rev.id}
                    className={`rounded-2xl p-5 border ${
                      isCrains
                        ? 'bg-[#FAF7F2] border-stone-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-0.5 text-amber-500 mb-2.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed opacity-85">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-200/70">
                      <p className="text-xs font-bold">{rev.patientName}</p>
                      <p className="text-[11px] opacity-60">{rev.treatment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Interactive FAQ Accordion + Embedded Booking Banner */}
      <section
        id={`site-${clinic.id}-faqs`}
        className="max-w-[1160px] mx-auto px-4 sm:px-6 py-14 space-y-12"
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
            <p className="text-xs opacity-65 mt-1">
              Quick answers about appointments, NPR pricing, and installment plans.
            </p>
          </div>

          <div className="space-y-3">
            {cfg.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border overflow-hidden ${
                    isCrains
                      ? 'bg-white border-stone-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs opacity-75 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div
          className="rounded-3xl p-8 sm:p-10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          style={{ backgroundColor: isCrains ? '#1C1917' : cfg.primaryColor }}
        >
          <div>
            <h3 className="text-xl sm:text-2xl font-bold">Ready for your dental checkup?</h3>
            <p className="text-xs sm:text-sm opacity-80 mt-1">
              Book your visit at {clinic.name} ({clinic.city}) in 30 seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openBookingWithTreatment()}
            className={`px-6 py-3 text-xs sm:text-sm font-bold rounded-full shadow-md whitespace-nowrap shrink-0 cursor-pointer ${
              isCrains
                ? 'text-white'
                : 'bg-[#EAB308] hover:bg-yellow-400 text-slate-950'
            }`}
            style={isCrains ? { backgroundColor: cfg.primaryColor } : undefined}
          >
            Book Appointment Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 py-6 text-center text-xs opacity-65">
        {clinic.name} · {clinic.address} · {clinic.phone}
      </footer>

      {/* 30-Second Appointment Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Book Appointment · {clinic.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant confirmation · Pay at clinic
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmed ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      Appointment Confirmed!
                    </h4>
                    <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                      Thank you, <span className="font-bold">{confirmed.patientName}</span>. Your{' '}
                      <span className="font-bold">{confirmed.treatmentName}</span> visit with{' '}
                      <span className="font-bold">{confirmed.doctorName}</span> is added to{' '}
                      {clinic.name}&apos;s live queue for{' '}
                      <span className="font-mono font-bold">
                        {confirmed.date} at {confirmed.time}
                      </span>
                      .
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-full cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {formError}
                  </div>
                )}

                {isBuilderPreview && (
                  <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-800">
                    Preview Mode: Submitting here will test adding a booking to your queue.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g., Suman Basnet"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Doctor
                  </label>
                  <select
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {doctorsList.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.specialty})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Treatment *
                  </label>
                  <select
                    value={activeTreatment?.id || ''}
                    onChange={(e) => setSelectedTreatmentId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {clinic.treatments.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {formatNpr(t.priceNpr)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      min={getTodayIso()}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Time Slot *
                    </label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 text-sm font-bold text-white rounded-full shadow-sm transition-opacity hover:opacity-95 cursor-pointer"
                  style={{ backgroundColor: cfg.primaryColor }}
                >
                  Confirm Appointment
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
