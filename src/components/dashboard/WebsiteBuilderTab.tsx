import React, { useState } from 'react';
import {
  ArrowUpRight,
  HelpCircle,
  LayoutTemplate,
  MessageSquareQuote,
  Monitor,
  Palette,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Clinic,
  ClinicDoctor,
  ClinicFaq,
  ClinicTestimonial,
  ClinicWebsiteConfig,
  TreatmentPrice,
  WebsiteTemplateId,
} from '../../types';
import {
  PRESET_DOCTOR_PHOTOS,
  PRESET_HERO_IMAGES,
} from '../../store';
import { ClinicWebsiteRenderer } from '../ClinicWebsiteRenderer';

interface WebsiteBuilderTabProps {
  clinic: Clinic;
  onSaveWebsite: (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => void;
  onPublishAndOpen: (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => void;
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

type BuilderSection = 'brand' | 'stats' | 'doctors' | 'services' | 'social';

const COLOR_SWATCHES = ['#1E3A8A', '#2563EB', '#B45309', '#0F766E', '#6D28D9'];

export const WebsiteBuilderTab: React.FC<WebsiteBuilderTabProps> = ({
  clinic,
  onSaveWebsite,
  onPublishAndOpen,
  onBookAppointment,
}) => {
  const [section, setSection] = useState<BuilderSection>('brand');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [config, setConfig] = useState<ClinicWebsiteConfig>(() =>
    JSON.parse(JSON.stringify(clinic.websiteConfig))
  );
  const [treatments, setTreatments] = useState<TreatmentPrice[]>(() =>
    JSON.parse(JSON.stringify(clinic.treatments))
  );

  // Add Doctor state
  const [newDocName, setNewDocName] = useState('');
  const [newDocSpec, setNewDocSpec] = useState('Orthodontist');
  const [newDocQual, setNewDocQual] = useState('BDS, MDS');
  const [newDocPhoto, setNewDocPhoto] = useState(PRESET_DOCTOR_PHOTOS[1].url);

  // Add Service state
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcDesc, setNewSvcDesc] = useState('');
  const [newSvcPrice, setNewSvcPrice] = useState('');

  // Add Review state
  const [newRevName, setNewRevName] = useState('');
  const [newRevTreatment, setNewRevTreatment] = useState('Root Canal Treatment');
  const [newRevQuote, setNewRevQuote] = useState('');

  // Add FAQ state
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const handleSelectTemplate = (templateId: WebsiteTemplateId) => {
    setConfig((prev) => {
      const nextColor =
        templateId === 'crains'
          ? prev.primaryColor === '#1E3A8A'
            ? '#B45309'
            : prev.primaryColor
          : prev.primaryColor === '#B45309'
          ? '#1E3A8A'
          : prev.primaryColor;

      const nextHero =
        templateId === 'crains' && prev.heroImageUrl === PRESET_HERO_IMAGES[0].url
          ? PRESET_HERO_IMAGES[1].url
          : templateId === 'oraluxe' && prev.heroImageUrl === PRESET_HERO_IMAGES[1].url
          ? PRESET_HERO_IMAGES[0].url
          : prev.heroImageUrl;

      return {
        ...prev,
        template: templateId,
        primaryColor: nextColor,
        heroImageUrl: nextHero,
      };
    });
  };

  const updateDoctor = (id: string, patch: Partial<ClinicDoctor>) => {
    setConfig((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const removeDoctor = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== id),
    }));
  };

  const addDoctor = () => {
    if (!newDocName.trim()) return;
    setConfig((prev) => ({
      ...prev,
      doctors: [
        ...prev.doctors,
        {
          id: `doc-${Date.now()}`,
          name: newDocName.trim(),
          specialty: newDocSpec.trim() || 'Dental Specialist',
          qualification: newDocQual.trim() || 'BDS',
          photoUrl: newDocPhoto,
        },
      ],
    }));
    setNewDocName('');
  };

  const updateTreatment = (id: string, patch: Partial<TreatmentPrice>) => {
    setTreatments((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const removeTreatment = (id: string) => {
    if (treatments.length <= 1) return;
    setTreatments((prev) => prev.filter((t) => t.id !== id));
  };

  const addTreatment = () => {
    if (!newSvcName.trim() || !Number(newSvcPrice)) return;
    setTreatments((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: newSvcName.trim(),
        description: newSvcDesc.trim() || 'Modern dental procedure with transparent NPR rate.',
        priceNpr: Number(newSvcPrice),
        durationMin: 30,
      },
    ]);
    setNewSvcName('');
    setNewSvcDesc('');
    setNewSvcPrice('');
  };

  const updateTestimonial = (id: string, patch: Partial<ClinicTestimonial>) => {
    setConfig((prev) => ({
      ...prev,
      testimonials: prev.testimonials.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const removeTestimonial = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((r) => r.id !== id),
    }));
  };

  const addTestimonial = () => {
    if (!newRevName.trim() || !newRevQuote.trim()) return;
    setConfig((prev) => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        {
          id: `rev-${Date.now()}`,
          patientName: newRevName.trim(),
          treatment: newRevTreatment.trim() || 'Dental Care',
          rating: 5,
          quote: newRevQuote.trim(),
        },
      ],
    }));
    setNewRevName('');
    setNewRevQuote('');
  };

  const updateFaq = (id: string, patch: Partial<ClinicFaq>) => {
    setConfig((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const removeFaq = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  const addFaq = () => {
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    setConfig((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}`,
          question: newFaqQ.trim(),
          answer: newFaqA.trim(),
        },
      ],
    }));
    setNewFaqQ('');
    setNewFaqA('');
  };

  const draftClinic: Clinic = {
    ...clinic,
    treatments,
    websiteConfig: config,
  };

  const sectionTabs: { id: BuilderSection; label: string; icon: React.ReactNode }[] = [
    { id: 'brand', label: 'Templates & Brand', icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
    { id: 'stats', label: 'Stats & Story', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'doctors', label: 'Doctors', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'services', label: 'Services (NPR)', icon: <Stethoscope className="w-3.5 h-3.5" /> },
    { id: 'social', label: 'Reviews & FAQs', icon: <MessageSquareQuote className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Builder Top Action Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Website Builder &amp; Template Customizer
          </h1>
          <p className="text-xs text-slate-500">
            Customize your public website at{' '}
            <span className="font-mono text-[#2563EB]">/clinic/{clinic.slug}</span> with live preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Desktop / Mobile Viewport Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-full">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                previewMode === 'desktop'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                previewMode === 'mobile'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSaveWebsite({ websiteConfig: config, treatments })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => onPublishAndOpen({ websiteConfig: config, treatments })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm cursor-pointer"
          >
            Publish &amp; Open Live Site
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Split-Screen Editor: Left Customizer (5 cols) + Right Live Interactive Preview (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Customization Sidebar */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Section Pills */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
            {sectionTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  section === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 space-y-5 max-h-[760px] overflow-y-auto">
            {section === 'brand' && (
              <>
                {/* Template Switcher */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Choose Website Template
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectTemplate('oraluxe')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        config.template === 'oraluxe'
                          ? 'border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#1E3A8A]" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#EAB308]" />
                      </div>
                      <p className="text-xs font-bold text-slate-900">
                        Oraluxe Clinical Modern
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Crisp white, Royal Blue hero &amp; lime-yellow CTA pills
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTemplate('crains')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        config.template === 'crains'
                          ? 'border-[#B45309] bg-amber-50/70 ring-1 ring-[#B45309]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#FAF7F2] border border-stone-300" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#B45309]" />
                      </div>
                      <p className="text-xs font-bold text-slate-900">
                        Crains Editorial Luxury
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Warm cream, dark hero banner &amp; terracotta service block
                      </p>
                    </button>
                  </div>
                </div>

                {/* Primary Accent Color Picker */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
                    <Palette className="w-3.5 h-3.5 text-[#2563EB]" />
                    Primary Accent Color
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="color"
                      value={config.primaryColor}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, primaryColor: e.target.value }))
                      }
                      className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer"
                    />
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, primaryColor: hex }))
                        }
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          config.primaryColor === hex
                            ? 'border-slate-900 scale-110'
                            : 'border-white shadow-sm'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                    <span className="text-xs font-mono text-slate-500">
                      {config.primaryColor}
                    </span>
                  </div>
                </div>

                {/* Tagline & Headlines */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Clinic Tagline
                    </label>
                    <input
                      type="text"
                      value={config.tagline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={config.heroHeadline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, heroHeadline: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Subheadline
                    </label>
                    <textarea
                      rows={3}
                      value={config.heroSubheadline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, heroSubheadline: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>

                {/* Hero Image Selector */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-slate-800">
                    Hero Photo Preset or Custom URL
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {PRESET_HERO_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, heroImageUrl: img.url }))
                        }
                        className={`rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          config.heroImageUrl === img.url
                            ? 'border-[#2563EB]'
                            : 'border-slate-200 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.label}
                          className="w-full h-14 object-cover"
                        />
                        <p className="text-[10px] font-medium p-1 truncate bg-white">
                          {img.label}
                        </p>
                      </button>
                    ))}
                  </div>
                  <input
                    type="url"
                    value={config.heroImageUrl}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                    }
                    placeholder="Or paste custom hero image URL..."
                    className="w-full px-3 py-1.5 text-[11px] font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </>
            )}

            {section === 'stats' && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-800">Trust Metrics Strip</p>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Years Exp.
                    </label>
                    <input
                      type="text"
                      value={config.stats.yearsExperience}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          stats: { ...prev.stats, yearsExperience: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Happy Patients
                    </label>
                    <input
                      type="text"
                      value={config.stats.happyPatients}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          stats: { ...prev.stats, happyPatients: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Treatments
                    </label>
                    <input
                      type="text"
                      value={config.stats.treatmentsCompleted}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          stats: { ...prev.stats, treatmentsCompleted: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    About Us Story
                  </label>
                  <textarea
                    rows={5}
                    value={config.aboutStory}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, aboutStory: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            )}

            {section === 'doctors' && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-800">
                  Doctors &amp; Specialists ({config.doctors.length})
                </p>
                <div className="space-y-3">
                  {config.doctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={doc.photoUrl}
                            alt={doc.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                          />
                          <span className="text-xs font-bold text-slate-900">{doc.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDoctor(doc.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={doc.name}
                          onChange={(e) => updateDoctor(doc.id, { name: e.target.value })}
                          placeholder="Name"
                          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={doc.specialty}
                          onChange={(e) => updateDoctor(doc.id, { specialty: e.target.value })}
                          placeholder="Specialty"
                          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={doc.qualification}
                          onChange={(e) =>
                            updateDoctor(doc.id, { qualification: e.target.value })
                          }
                          placeholder="Qualification"
                          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <select
                          value={doc.photoUrl}
                          onChange={(e) => updateDoctor(doc.id, { photoUrl: e.target.value })}
                          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        >
                          {PRESET_DOCTOR_PHOTOS.map((p) => (
                            <option key={p.url} value={p.url}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Doctor */}
                <div className="pt-3 border-t border-slate-200 space-y-2.5">
                  <p className="text-xs font-bold text-slate-700">Add Specialist</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newDocName}
                      onChange={(e) => setNewDocName(e.target.value)}
                      placeholder="Dr. Name"
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newDocSpec}
                      onChange={(e) => setNewDocSpec(e.target.value)}
                      placeholder="Specialty (e.g., Endodontist)"
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newDocQual}
                      onChange={(e) => setNewDocQual(e.target.value)}
                      placeholder="BDS, MDS"
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <select
                      value={newDocPhoto}
                      onChange={(e) => setNewDocPhoto(e.target.value)}
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    >
                      {PRESET_DOCTOR_PHOTOS.map((p) => (
                        <option key={p.url} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addDoctor}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-full cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Doctor
                  </button>
                </div>
              </div>
            )}

            {section === 'services' && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-800">
                  Services &amp; NPR Price Menu ({treatments.length})
                </p>
                <div className="space-y-3">
                  {treatments.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={t.name}
                          onChange={(e) => updateTreatment(t.id, { name: e.target.value })}
                          className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="number"
                          value={t.priceNpr}
                          onChange={(e) =>
                            updateTreatment(t.id, { priceNpr: Number(e.target.value) })
                          }
                          className="w-24 px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeTreatment(t.id)}
                          disabled={treatments.length <= 1}
                          className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={t.description || ''}
                        onChange={(e) =>
                          updateTreatment(t.id, { description: e.target.value })
                        }
                        placeholder="Short service description..."
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  ))}
                </div>

                {/* Add Service */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <p className="text-xs font-bold text-slate-700">Add New Service</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSvcName}
                      onChange={(e) => setNewSvcName(e.target.value)}
                      placeholder="Service Name"
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="number"
                      value={newSvcPrice}
                      onChange={(e) => setNewSvcPrice(e.target.value)}
                      placeholder="NPR"
                      className="w-24 px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    value={newSvcDesc}
                    onChange={(e) => setNewSvcDesc(e.target.value)}
                    placeholder="Short clinical description..."
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={addTreatment}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-full cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Service
                  </button>
                </div>
              </div>
            )}

            {section === 'social' && (
              <div className="space-y-6">
                {/* Testimonials */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-800">
                    Patient Reviews ({config.testimonials.length})
                  </p>
                  {config.testimonials.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={rev.patientName}
                          onChange={(e) =>
                            updateTestimonial(rev.id, { patientName: e.target.value })
                          }
                          className="flex-1 px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeTestimonial(rev.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={rev.quote}
                        onChange={(e) =>
                          updateTestimonial(rev.id, { quote: e.target.value })
                        }
                        className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  ))}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newRevName}
                        onChange={(e) => setNewRevName(e.target.value)}
                        placeholder="Patient Name"
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={newRevTreatment}
                        onChange={(e) => setNewRevTreatment(e.target.value)}
                        placeholder="Treatment"
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      value={newRevQuote}
                      onChange={(e) => setNewRevQuote(e.target.value)}
                      placeholder="Patient review quote..."
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={addTestimonial}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 rounded-full cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Review
                    </button>
                  </div>
                </div>

                {/* FAQs */}
                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-[#2563EB]" />
                    Interactive FAQs ({config.faqs.length})
                  </p>
                  {config.faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) =>
                            updateFaq(faq.id, { question: e.target.value })
                          }
                          className="flex-1 px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeFaq(faq.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => updateFaq(faq.id, { answer: e.target.value })}
                        className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  ))}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      value={newFaqQ}
                      onChange={(e) => setNewFaqQ(e.target.value)}
                      placeholder="FAQ Question..."
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newFaqA}
                      onChange={(e) => setNewFaqA(e.target.value)}
                      placeholder="FAQ Answer..."
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={addFaq}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 rounded-full cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add FAQ
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Live Interactive Preview */}
        <div className="xl:col-span-7 bg-slate-200/70 border border-slate-200 rounded-2xl p-3 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between px-2 text-xs text-slate-600">
            <span className="font-mono font-semibold">
              Live Preview · {config.template === 'oraluxe' ? 'Oraluxe Clinical Modern' : 'Crains Editorial Luxury'}
            </span>
            <span>{previewMode === 'desktop' ? 'Desktop Frame' : 'Mobile Frame (390px)'}</span>
          </div>

          <div className="flex justify-center">
            <div
              className={`bg-white rounded-2xl border border-slate-300 shadow-lg overflow-hidden transition-all ${
                previewMode === 'mobile' ? 'w-[390px]' : 'w-full'
              }`}
            >
              <div className="h-[720px] overflow-y-auto">
                <ClinicWebsiteRenderer
                  clinic={draftClinic}
                  previewMode={previewMode}
                  isBuilderPreview={true}
                  onBookAppointment={onBookAppointment}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
