import React, { useState } from 'react';
import { CreditCard, Plus, Save, Trash2 } from 'lucide-react';
import { Clinic, TreatmentPrice } from '../../types';
import { formatNpr, getTrialDaysLeft } from '../../store';

interface SettingsBillingTabProps {
  clinic: Clinic;
  onSaveSettings: (updates: Partial<Clinic>) => void;
  onOpenPaymentModal: () => void;
}

export const SettingsBillingTab: React.FC<SettingsBillingTabProps> = ({
  clinic,
  onSaveSettings,
  onOpenPaymentModal,
}) => {
  const [doctorName, setDoctorName] = useState(clinic.doctorName);
  const [doctorQualification, setDoctorQualification] = useState(clinic.doctorQualification);
  const [doctorBio, setDoctorBio] = useState(clinic.doctorBio);
  const [timing, setTiming] = useState(clinic.timing);
  const [address, setAddress] = useState(clinic.address);
  const [phone, setPhone] = useState(clinic.phone);
  const [treatments, setTreatments] = useState<TreatmentPrice[]>(clinic.treatments);

  const [newTreatmentName, setNewTreatmentName] = useState('');
  const [newTreatmentPrice, setNewTreatmentPrice] = useState('');

  const daysLeft = getTrialDaysLeft(clinic);

  const handleTreatmentPriceChange = (id: string, priceNpr: number) => {
    setTreatments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, priceNpr: Math.max(0, priceNpr) } : t))
    );
  };

  const handleTreatmentNameChange = (id: string, name: string) => {
    setTreatments((prev) => prev.map((t) => (t.id === id ? { ...t, name } : t)));
  };

  const handleRemoveTreatment = (id: string) => {
    if (treatments.length <= 1) return;
    setTreatments((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddTreatment = () => {
    if (!newTreatmentName.trim() || !Number(newTreatmentPrice)) return;
    setTreatments((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: newTreatmentName.trim(),
        priceNpr: Number(newTreatmentPrice),
        durationMin: 30,
      },
    ]);
    setNewTreatmentName('');
    setNewTreatmentPrice('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      doctorName: doctorName.trim(),
      doctorQualification: doctorQualification.trim(),
      doctorBio: doctorBio.trim(),
      timing: timing.trim(),
      address: address.trim(),
      phone: phone.trim(),
      treatments,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Website Settings &amp; Subscription</h1>
        <p className="text-xs text-slate-500 mt-1">
          Changes saved here update your live public website (`/clinic/{clinic.slug}`) immediately.
        </p>
      </div>

      {/* Subscription Card */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              clinic.status === 'Active'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {clinic.status === 'Active' ? 'Active Subscription' : '14-Day Free Trial'}
          </span>
          <div className="flex flex-wrap items-center gap-2.5 mt-2">
            <span className="text-base font-bold text-slate-900">
              {formatNpr(2000)} / month
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-xs font-mono font-semibold text-[#2563EB]">
              {daysLeft} days remaining
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pay seamlessly using eSewa or Khalti wallet.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPaymentModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CreditCard className="w-4 h-4" />
          {clinic.status === 'Active' ? 'Renew via eSewa / Khalti' : 'Upgrade via eSewa / Khalti'}
        </button>
      </section>

      {/* Public Profile & Prices Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
            Doctor Bio &amp; Clinic Hours
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Doctor Name
              </label>
              <input
                type="text"
                required
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Qualification
              </label>
              <input
                type="text"
                required
                value={doctorQualification}
                onChange={(e) => setDoctorQualification(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic Opening Hours
              </label>
              <input
                type="text"
                required
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic Phone
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Street Address ({clinic.city})
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Doctor Bio (Shown on Public Booking Page)
              </label>
              <textarea
                rows={3}
                value={doctorBio}
                onChange={(e) => setDoctorBio(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              Public Treatment Price Menu (NPR)
            </h2>
            <span className="text-xs font-mono text-slate-500">/clinic/{clinic.slug}</span>
          </div>

          <div className="space-y-3">
            {treatments.map((t) => (
              <div key={t.id} className="flex items-center gap-3">
                <input
                  type="text"
                  value={t.name}
                  onChange={(e) => handleTreatmentNameChange(t.id, e.target.value)}
                  className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <div className="relative w-36 shrink-0">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                    NPR
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={t.priceNpr}
                    onChange={(e) =>
                      handleTreatmentPriceChange(t.id, Number(e.target.value))
                    }
                    className="w-full pl-11 pr-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveTreatment(t.id)}
                  disabled={treatments.length <= 1}
                  className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={newTreatmentName}
              onChange={(e) => setNewTreatmentName(e.target.value)}
              placeholder="Add treatment (e.g., Wisdom Tooth Extraction)"
              className="flex-1 min-w-[200px] px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <input
              type="number"
              min={100}
              value={newTreatmentPrice}
              onChange={(e) => setNewTreatmentPrice(e.target.value)}
              placeholder="Price NPR"
              className="w-32 px-3.5 py-2 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <button
              type="button"
              onClick={handleAddTreatment}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-full cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service
            </button>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Website Settings
          </button>
        </div>
      </form>
    </div>
  );
};
