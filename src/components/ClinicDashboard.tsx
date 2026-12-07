import React, { useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  BillStatus,
  Clinic,
  ClinicalMediaNote,
  ClinicWebsiteConfig,
  InstallmentPayment,
  InstallmentPlan,
  Patient,
  RecallType,
  SmsLog,
  ToothStatus,
  ToothTreatmentState,
  TreatmentPrice,
} from '../types';
import { formatNpr, getTrialDaysLeft } from '../store';
import { OverviewTab } from './dashboard/OverviewTab';
import { ReservationsTab } from './dashboard/ReservationsTab';
import { PatientChartWorkspace } from './dashboard/PatientChartWorkspace';
import { InstallmentsTab } from './dashboard/InstallmentsTab';
import { SmsRecallTab } from './dashboard/SmsRecallTab';
import { SettingsBillingTab } from './dashboard/SettingsBillingTab';
import { WebsiteBuilderTab } from './dashboard/WebsiteBuilderTab';
import { ReservationDrawer } from './dashboard/ReservationDrawer';

type DashboardTab =
  | 'dashboard'
  | 'reservations'
  | 'patients'
  | 'chart'
  | 'installments'
  | 'sms'
  | 'builder'
  | 'settings';

interface ClinicDashboardProps {
  clinic: Clinic;
  patients: Patient[];
  appointments: Appointment[];
  installments: InstallmentPlan[];
  smsLogs: SmsLog[];
  showWelcomeBanner: boolean;
  onDismissWelcomeBanner: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onUpdateAppointmentBillStatus: (appointmentId: string, billStatus: BillStatus) => void;
  onSendAppointmentSms: (appointment: Appointment) => void;
  onAddXrayNote: (appointmentId: string, note: ClinicalMediaNote) => void;
  onAddWalkIn: (payload: {
    patientName: string;
    patientPhone: string;
    treatmentName: string;
    treatmentPriceNpr: number;
    time: string;
  }) => void;
  onSavePatientInfo: (patientId: string, updates: Partial<Patient>) => void;
  onSaveToothRecord: (
    patientId: string,
    toothNumber: number,
    status: ToothStatus,
    treatmentStatus: ToothTreatmentState,
    notes: string
  ) => void;
  onSavePrescriptionMeds: (patientId: string, medications: string) => void;
  onQuickCreatePatient: (name: string, phone: string) => Patient;
  onRecordPayment: (
    planId: string,
    amountNpr: number,
    method: InstallmentPayment['method'],
    note: string
  ) => void;
  onCreateInstallmentPlan: (payload: {
    patientId: string;
    treatmentName: string;
    totalFeeNpr: number;
    initialPaidNpr: number;
    method: InstallmentPayment['method'];
  }) => void;
  onToggleAutoSms: (enabled: boolean) => void;
  onSendSmsRecall: (patient: Patient, language: 'Nepali' | 'English') => void;
  onUpdatePatientRecall: (patientId: string, recallType: RecallType) => void;
  onSaveClinicSettings: (updates: Partial<Clinic>) => void;
  onSaveWebsiteBuilder: (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => void;
  onPublishWebsiteBuilder: (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => void;
  onBookAppointment: (payload: {
    clinicId: string;
    patientName: string;
    patientPhone: string;
    doctorName: string;
    treatmentName: string;
    treatmentPriceNpr: number;
    date: string;
    time: string;
  }) => void;
  onCompleteSubscriptionPayment: (gateway: 'eSewa' | 'Khalti') => void;
}

export const ClinicDashboard: React.FC<ClinicDashboardProps> = ({
  clinic,
  patients,
  appointments,
  installments,
  smsLogs,
  showWelcomeBanner,
  onDismissWelcomeBanner,
  onNavigate,
  onLogout,
  onUpdateAppointmentStatus,
  onUpdateAppointmentBillStatus,
  onSendAppointmentSms,
  onAddXrayNote,
  onAddWalkIn,
  onSavePatientInfo,
  onSaveToothRecord,
  onSavePrescriptionMeds,
  onQuickCreatePatient,
  onRecordPayment,
  onCreateInstallmentPlan,
  onToggleAutoSms,
  onSendSmsRecall,
  onUpdatePatientRecall,
  onSaveClinicSettings,
  onSaveWebsiteBuilder,
  onPublishWebsiteBuilder,
  onBookAppointment,
  onCompleteSubscriptionPayment,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || '');
  const [drawerAppointmentId, setDrawerAppointmentId] = useState<string | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInTreatmentId, setWalkInTreatmentId] = useState(
    clinic.treatments[0]?.id || ''
  );
  const [walkInTime, setWalkInTime] = useState(() =>
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<'eSewa' | 'Khalti'>('eSewa');
  const [walletId, setWalletId] = useState('9842000000');

  const daysLeft = getTrialDaysLeft(clinic);
  const publicPath = `/clinic/${clinic.slug}`;
  const fullPublicUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${publicPath}` : publicPath;

  const drawerAppointment = drawerAppointmentId
    ? appointments.find((a) => a.id === drawerAppointmentId) || null
    : null;

  const drawerPatient = drawerAppointment
    ? patients.find((p) => p.id === drawerAppointment.patientId)
    : undefined;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullPublicUrl).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim() || !walkInPhone.trim()) return;
    const treatment =
      clinic.treatments.find((t) => t.id === walkInTreatmentId) || clinic.treatments[0];
    onAddWalkIn({
      patientName: walkInName.trim(),
      patientPhone: walkInPhone.trim(),
      treatmentName: treatment?.name || 'Consultation',
      treatmentPriceNpr: treatment?.priceNpr || 500,
      time: walkInTime,
    });
    setWalkInName('');
    setWalkInPhone('');
    setShowWalkInModal(false);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteSubscriptionPayment(selectedGateway);
    setShowPaymentModal(false);
  };

  const navItems: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'reservations', label: 'Reservations', icon: <CalendarClock className="w-4 h-4 shrink-0" /> },
    { id: 'patients', label: 'Patients', icon: <Users className="w-4 h-4 shrink-0" /> },
    { id: 'chart', label: 'Treatments & Chart', icon: <Stethoscope className="w-4 h-4 shrink-0" /> },
    { id: 'installments', label: 'Installments & Billing', icon: <Wallet className="w-4 h-4 shrink-0" /> },
    { id: 'sms', label: 'SMS Recall', icon: <MessageSquare className="w-4 h-4 shrink-0" /> },
    { id: 'builder', label: 'Website Builder', icon: <LayoutTemplate className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: 'Website & Settings', icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between p-4">
        <div className="space-y-5">
          {/* Clinic Switcher Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{clinic.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {clinic.city} · {clinic.status === 'Active' ? 'Active' : `${daysLeft}d Trial`}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar Nav Pills */}
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Actions */}
        <div className="hidden lg:block pt-5 border-t border-slate-200 space-y-2.5">
          <button
            type="button"
            onClick={() => setShowPaymentModal(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-full transition-colors cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Pay NPR 2,000 / mo
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Search Bar + Quick Action Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patients, reservations, treatments..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowWalkInModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Quick Action
              </button>

              <button
                type="button"
                onClick={() => onNavigate(publicPath)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-full transition-colors whitespace-nowrap cursor-pointer"
              >
                Live Website
                <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB]" />
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="lg:hidden inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-full cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full">
          {/* Welcome Banner right after Sign Up */}
          {showWelcomeBanner && (
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Your public booking website is live!
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Patients can now book at{' '}
                    <span className="font-mono font-semibold text-[#2563EB]">{publicPath}</span>.
                    Open it now to test submitting an appointment straight into your chair queue.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(publicPath)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Open My Live Website
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onDismissWelcomeBanner}
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                  aria-label="Dismiss welcome banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <OverviewTab
              clinic={clinic}
              appointments={appointments}
              installments={installments}
              patients={patients}
              onNavigate={onNavigate}
              onSelectAppointment={(apt) => setDrawerAppointmentId(apt.id)}
              onOpenQuickWalkIn={() => setShowWalkInModal(true)}
              onOpenSmsTab={() => setActiveTab('sms')}
            />
          )}

          {activeTab === 'reservations' && (
            <ReservationsTab
              appointments={appointments}
              searchQuery={searchQuery}
              onSelectAppointment={(apt) => setDrawerAppointmentId(apt.id)}
              onOpenNewAppointment={() => setShowWalkInModal(true)}
            />
          )}

          {(activeTab === 'patients' || activeTab === 'chart') && (
            <PatientChartWorkspace
              clinic={clinic}
              patients={patients}
              selectedPatientId={selectedPatientId}
              onSelectPatientId={setSelectedPatientId}
              defaultSubTab={activeTab === 'patients' ? 'info' : 'odontogram'}
              searchQuery={searchQuery}
              onSavePatientInfo={onSavePatientInfo}
              onSaveToothRecord={onSaveToothRecord}
              onSavePrescriptionMeds={onSavePrescriptionMeds}
              onQuickCreatePatient={onQuickCreatePatient}
            />
          )}

          {activeTab === 'installments' && (
            <InstallmentsTab
              plans={installments}
              patients={patients}
              searchQuery={searchQuery}
              onRecordPayment={onRecordPayment}
              onCreatePlan={onCreateInstallmentPlan}
            />
          )}

          {activeTab === 'sms' && (
            <SmsRecallTab
              clinic={clinic}
              patients={patients}
              smsLogs={smsLogs}
              onToggleAutoSms={onToggleAutoSms}
              onSendSmsRecall={onSendSmsRecall}
              onUpdatePatientRecall={onUpdatePatientRecall}
            />
          )}

          {activeTab === 'builder' && (
            <WebsiteBuilderTab
              clinic={clinic}
              onSaveWebsite={onSaveWebsiteBuilder}
              onPublishAndOpen={onPublishWebsiteBuilder}
              onBookAppointment={onBookAppointment}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsBillingTab
              clinic={clinic}
              onSaveSettings={onSaveClinicSettings}
              onOpenPaymentModal={() => setShowPaymentModal(true)}
            />
          )}
        </main>
      </div>

      {/* Slide-Over Reservation & Payment Drawer */}
      <ReservationDrawer
        appointment={drawerAppointment}
        patient={drawerPatient}
        clinic={clinic}
        onClose={() => setDrawerAppointmentId(null)}
        onUpdateStatus={onUpdateAppointmentStatus}
        onUpdateBillStatus={onUpdateAppointmentBillStatus}
        onSendAppointmentSms={onSendAppointmentSms}
        onAddXrayNote={onAddXrayNote}
        onOpenPatientChart={(patientId) => {
          setSelectedPatientId(patientId);
          setActiveTab('chart');
        }}
      />

      {/* Quick Action: Add Walk-in Patient Modal */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-base font-bold text-slate-900">Quick Action · Add Walk-in</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="e.g., Ramesh Poudel"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Treatment
                </label>
                <select
                  value={walkInTreatmentId}
                  onChange={(e) => setWalkInTreatmentId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {clinic.treatments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {formatNpr(t.priceNpr)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Time Slot
                </label>
                <input
                  type="text"
                  value={walkInTime}
                  onChange={(e) => setWalkInTime(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Add to Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated eSewa / Khalti Subscription Checkout Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  DentaNepal Monthly Subscription
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {clinic.name} · {formatNpr(2000)} / month
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Nepal Digital Wallet
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedGateway('eSewa')}
                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      selectedGateway === 'eSewa'
                        ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-emerald-700">eSewa</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Instant Wallet Pay</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedGateway('Khalti')}
                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      selectedGateway === 'Khalti'
                        ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-purple-700">Khalti</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Khalti Digital Wallet</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {selectedGateway} Mobile ID
                </label>
                <input
                  type="tel"
                  required
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">Total Payable Amount</span>
                <span className="font-mono font-bold text-sm text-slate-900">
                  {formatNpr(2000)}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Pay {formatNpr(2000)} via {selectedGateway}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
