import React, { useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  LogOut,
  PauseCircle,
  PlayCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Clinic, SubscriptionStatus, User } from '../types';
import { formatNpr, getTrialDaysLeft } from '../store';

interface SuperAdminPanelProps {
  clinics: Clinic[];
  users: User[];
  onUpdateClinicStatus: (clinicId: string, action: 'activate' | 'extend_trial' | 'suspend') => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export const SuperAdminPanel: React.FC<SuperAdminPanelProps> = ({
  clinics,
  users,
  onUpdateClinicStatus,
  onNavigate,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | SubscriptionStatus>('All');

  const totalClinics = clinics.length;
  const activePaidClinics = clinics.filter((c) => c.status === 'Active').length;
  const trialClinics = clinics.filter((c) => c.status === 'Trial').length;
  const mrrNpr = activePaidClinics * 2000;

  const filteredClinics = clinics.filter((clinic) => {
    const matchesStatus = statusFilter === 'All' || clinic.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const owner = users.find((u) => u.clinicId === clinic.id);
    const matchesSearch =
      !q ||
      clinic.name.toLowerCase().includes(q) ||
      clinic.city.toLowerCase().includes(q) ||
      clinic.slug.toLowerCase().includes(q) ||
      (owner?.email.toLowerCase().includes(q) ?? false);
    return matchesStatus && matchesSearch;
  });

  const renderStatusPill = (status: SubscriptionStatus) => {
    if (status === 'Active') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Active
        </span>
      );
    }
    if (status === 'Trial') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3.5 h-3.5" />
          Trial
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <PauseCircle className="w-3.5 h-3.5" />
        Suspended
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
              DentaNepal Super Admin
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-full hover:bg-slate-100 cursor-pointer"
            >
              View Landing Page
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            SaaS Platform Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Monitor all registered dental clinics across Nepal, trial countdowns, and MRR in NPR.
          </p>
        </div>

        {/* 4 SaaS Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-xs font-medium text-slate-500">Total Clinics</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
              {totalClinics}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-xs font-medium text-slate-500">Active Paid Clinics</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-2">
              {activePaidClinics}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-xs font-medium text-slate-500">MRR (NPR)</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#2563EB] mt-2">
              {formatNpr(mrrNpr)}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
            <p className="text-xs font-medium text-slate-500">Trial Clinics</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-2">
              {trialClinics}
            </p>
          </div>
        </div>

        {/* Tenant Directory */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-base font-bold text-slate-900">
                Tenant Directory ({filteredClinics.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clinic, city, email..."
                  className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-full">
                {(['All', 'Trial', 'Active', 'Suspended'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === status
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredClinics.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No clinics match your current search or filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="py-3 px-5">Clinic &amp; Public Link</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Doctor &amp; Owner Email</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Countdown</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredClinics.map((clinic) => {
                    const owner = users.find((u) => u.clinicId === clinic.id);
                    const daysLeft = getTrialDaysLeft(clinic);
                    return (
                      <tr key={clinic.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <p className="font-bold text-slate-900">{clinic.name}</p>
                          <button
                            type="button"
                            onClick={() => onNavigate(`/clinic/${clinic.slug}`)}
                            className="inline-flex items-center gap-1 text-xs font-mono text-[#2563EB] hover:underline mt-0.5 cursor-pointer"
                          >
                            /clinic/{clinic.slug}
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{clinic.city}</td>
                        <td className="py-3.5 px-4">
                          <p className="text-slate-800 font-medium">{clinic.doctorName}</p>
                          <p className="text-xs font-mono text-slate-500">
                            {owner?.email || '—'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">{renderStatusPill(clinic.status)}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {clinic.status === 'Suspended' ? '—' : `${daysLeft}d`}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {clinic.status !== 'Active' && (
                              <button
                                type="button"
                                onClick={() => onUpdateClinicStatus(clinic.id, 'activate')}
                                className="px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-full whitespace-nowrap cursor-pointer"
                              >
                                Activate
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onUpdateClinicStatus(clinic.id, 'extend_trial')}
                              className="px-3 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-full whitespace-nowrap cursor-pointer"
                            >
                              +7d Trial
                            </button>
                            {clinic.status === 'Suspended' ? (
                              <button
                                type="button"
                                onClick={() => onUpdateClinicStatus(clinic.id, 'activate')}
                                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-full whitespace-nowrap cursor-pointer"
                              >
                                <PlayCircle className="w-3.5 h-3.5" />
                                Restore
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onUpdateClinicStatus(clinic.id, 'suspend')}
                                className="px-3 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-full whitespace-nowrap cursor-pointer"
                              >
                                Suspend
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
