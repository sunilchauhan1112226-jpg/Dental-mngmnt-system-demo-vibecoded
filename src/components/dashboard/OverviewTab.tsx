import React, { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Copy,
  TrendingUp,
} from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  Clinic,
  InstallmentPlan,
  Patient,
} from '../../types';
import {
  formatNpr,
  getInitials,
  getTodayIso,
  getTrialDaysLeft,
} from '../../store';

interface OverviewTabProps {
  clinic: Clinic;
  appointments: Appointment[];
  installments: InstallmentPlan[];
  patients: Patient[];
  onNavigate: (path: string) => void;
  onSelectAppointment: (apt: Appointment) => void;
  onOpenQuickWalkIn: () => void;
  onOpenSmsTab: () => void;
}

export function renderAppointmentStatusPill(status: AppointmentStatus) {
  if (status === 'Completed') {
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        Completed
      </span>
    );
  }
  if (status === 'In Chair') {
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB] border border-blue-200 whitespace-nowrap">
        In Chair
      </span>
    );
  }
  if (status === 'Action Required') {
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
        Action Required
      </span>
    );
  }
  return (
    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
      Waiting
    </span>
  );
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  clinic,
  appointments,
  installments,
  patients,
  onNavigate,
  onSelectAppointment,
  onOpenQuickWalkIn,
  onOpenSmsTab,
}) => {
  const [copied, setCopied] = useState(false);
  const today = getTodayIso();
  const daysLeft = getTrialDaysLeft(clinic);
  const publicPath = `/clinic/${clinic.slug}`;
  const fullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${publicPath}` : publicPath;

  const todayAppointments = appointments.filter((a) => a.date === today);
  const upcomingAppointments = appointments.filter((a) => a.date > today);

  // Live revenue: PAID appointments today + installment payments logged today
  const paidAppointmentsToday = todayAppointments
    .filter((a) => a.billStatus === 'PAID')
    .reduce((sum, a) => sum + a.treatmentPriceNpr, 0);

  const installmentPaymentsToday = installments.reduce((sum, plan) => {
    const todaySum = plan.payments
      .filter((p) => p.date === today)
      .reduce((acc, p) => acc + p.amountNpr, 0);
    return sum + todaySum;
  }, 0);

  const todaysRevenueNpr = paidAppointmentsToday + installmentPaymentsToday;

  const installmentDuesNpr = installments.reduce(
    (sum, p) => sum + Math.max(0, p.totalFeeNpr - p.paidNpr),
    0
  );
  const unpaidTodayNpr = todayAppointments
    .filter((a) => a.billStatus === 'UNPAID')
    .reduce((sum, a) => sum + a.treatmentPriceNpr, 0);

  const totalOutstandingDues = installmentDuesNpr + unpaidTodayNpr;
  const activePlansCount = installments.filter(
    (p) => p.totalFeeNpr - p.paidNpr > 0
  ).length;
  const recallDueCount = patients.filter((p) => p.recallType !== 'None').length;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                clinic.status === 'Active'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {clinic.status === 'Active'
                ? `Active Plan · ${daysLeft}d left`
                : `14-Day Free Trial · ${daysLeft}d left`}
            </span>
            <span className="text-xs text-slate-500">
              {clinic.city}, Nepal · {clinic.doctorName}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome, {clinic.name}!
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Public booking URL:{' '}
            <span className="font-mono font-semibold text-[#2563EB]">{publicPath}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Link
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Public Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate(publicPath)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
          >
            Open My Live Website
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Crisp KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Appointments Today</p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB]">
              <TrendingUp className="w-3 h-3" />
              Live
            </span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {todayAppointments.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {todayAppointments.filter((a) => a.status === 'Waiting').length} waiting ·{' '}
            {todayAppointments.filter((a) => a.status === 'In Chair').length} in chair
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Today&apos;s Revenue (NPR)</p>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
              Collected
            </span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatNpr(todaysRevenueNpr)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Includes paid visits &amp; today&apos;s installments
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Outstanding Dues (NPR)</p>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
              Receivable
            </span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatNpr(totalOutstandingDues)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Installments + unpaid today visits
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Active Braces/RCT Plans</p>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB]">
              Ongoing
            </span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {activePlansCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {recallDueCount} patients scheduled for SMS recall
          </p>
        </div>
      </div>

      {/* Main Split: Today's Schedule + Lookahead Side Widget */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Today's Schedule & Live Chair Queue */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Today&apos;s Schedule &amp; Live Chair Queue
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any appointment to open the Reservation &amp; Payment Drawer.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenQuickWalkIn}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              + Add Walk-in
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                No appointments scheduled for today yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Add a walk-in patient or test booking on your public website.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {todayAppointments.map((apt) => (
                <button
                  key={apt.id}
                  type="button"
                  onClick={() => onSelectAppointment(apt)}
                  className="w-full px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50/90 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(apt.patientName)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {apt.patientName}
                        </p>
                        <span className="text-[11px] font-mono text-slate-400">
                          {apt.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {apt.treatmentName} ·{' '}
                        <span className="font-mono font-medium text-slate-700">
                          {formatNpr(apt.treatmentPriceNpr)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {apt.time}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apt.billStatus === 'PAID'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {apt.billStatus}
                    </span>

                    {renderAppointmentStatusPill(apt.status)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Lookahead Side Summary Widget */}
        <aside className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Lookahead</h3>
              <Calendar className="w-4 h-4 text-[#2563EB]" />
            </div>

            {upcomingAppointments.length === 0 ? (
              <p className="text-xs text-slate-500">
                No future-dated bookings yet. Upcoming online appointments will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.slice(0, 4).map((apt) => (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => onSelectAppointment(apt)}
                    className="w-full p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{apt.patientName}</span>
                      <span className="font-mono text-[11px] text-[#2563EB] font-medium">
                        {apt.date}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {apt.treatmentName} · {apt.time}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600">
                <span className="font-mono font-bold text-slate-900">{recallDueCount}</span>{' '}
                patients due for SMS recall
              </span>
              <button
                type="button"
                onClick={onOpenSmsTab}
                className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Review →
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
