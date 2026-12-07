/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  AuthSession,
  BillStatus,
  CityOption,
  Clinic,
  ClinicalMediaNote,
  ClinicWebsiteConfig,
  InstallmentPayment,
  InstallmentPlan,
  Patient,
  RecallType,
  SaasDatabase,
  SmsLog,
  ToothStatus,
  ToothTreatmentState,
  TreatmentPrice,
} from './types';
import {
  addDaysIso,
  buildNewClinicBundle,
  getTodayIso,
  loadDatabase,
  loadSession,
  saveDatabase,
  saveSession,
} from './store';
import { FDI_TOOTH_NAMES } from './toothData';
import { LandingPage } from './components/LandingPage';
import { LoginView, SignUpView } from './components/AuthViews';
import { PublicClinicPage } from './components/PublicClinicPage';
import { ClinicDashboard } from './components/ClinicDashboard';
import { SuperAdminPanel } from './components/SuperAdminPanel';

export default function App() {
  const [db, setDb] = useState<SaasDatabase>(() => loadDatabase());
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const navigate = (nextPath: string) => {
    if (nextPath !== path) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentUser = useMemo(
    () => (session ? db.users.find((u) => u.id === session.userId) || null : null),
    [db.users, session]
  );

  const activeClinic = useMemo(
    () =>
      currentUser?.role === 'clinic_owner' && currentUser.clinicId
        ? db.clinics.find((c) => c.id === currentUser.clinicId) || null
        : null,
    [currentUser, db.clinics]
  );

  // Auth Handlers
  const handleSignUp = (payload: {
    clinicName: string;
    city: CityOption;
    doctorName: string;
    doctorQualification: string;
    email: string;
    password: string;
    phone: string;
  }): string | null => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return 'An account with this email already exists. Please sign in instead.';
    }

    const { clinic, user } = buildNewClinicBundle(payload, db);
    setDb((prev) => ({
      ...prev,
      clinics: [...prev.clinics, clinic],
      users: [...prev.users, user],
    }));
    setSession({ userId: user.id, justSignedUp: true });
    navigate('/dashboard');
    showToast(`${clinic.name} is live with a 14-day free trial!`);
    return null;
  };

  const handleLogin = (email: string, password: string): string | null => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!user) {
      return 'Invalid email or password. Use the One-Click Demo Fill buttons below.';
    }

    if (user.role === 'clinic_owner' && user.clinicId) {
      const clinic = db.clinics.find((c) => c.id === user.clinicId);
      if (clinic?.status === 'Suspended') {
        return 'This clinic account is currently suspended. Please contact DentaNepal support.';
      }
      setSession({ userId: user.id, justSignedUp: false });
      navigate('/dashboard');
      return null;
    }

    if (user.role === 'super_admin') {
      setSession({ userId: user.id, justSignedUp: false });
      navigate('/admin');
      return null;
    }

    return 'Unable to sign in.';
  };

  const handleLogout = () => {
    setSession(null);
    navigate('/');
  };

  // Public Booking Handler
  const handlePublicBookAppointment = (payload: {
    clinicId: string;
    patientName: string;
    patientPhone: string;
    doctorName?: string;
    treatmentName: string;
    treatmentPriceNpr: number;
    date: string;
    time: string;
  }) => {
    setDb((prev) => {
      const existingPatient = prev.patients.find(
        (p) =>
          p.clinicId === payload.clinicId &&
          p.phone.replace(/\s+/g, '') === payload.patientPhone.replace(/\s+/g, '')
      );

      let patientId = existingPatient?.id;
      let updatedPatients = prev.patients;

      if (!existingPatient) {
        patientId = `pat-${Date.now()}`;
        const newPatient: Patient = {
          id: patientId,
          clinicId: payload.clinicId,
          name: payload.patientName,
          phone: payload.patientPhone,
          lastVisitDate: payload.date,
          recallType: 'None',
          teeth: {},
          timeline: [],
        };
        updatedPatients = [newPatient, ...prev.patients];
      }

      const newApt: Appointment = {
        id: `RES-${String(Math.floor(1050 + Math.random() * 8900))}`,
        clinicId: payload.clinicId,
        patientId: patientId!,
        patientName: payload.patientName,
        patientPhone: payload.patientPhone,
        doctorName: payload.doctorName,
        treatmentName: payload.treatmentName,
        treatmentPriceNpr: payload.treatmentPriceNpr,
        date: payload.date,
        time: payload.time,
        status: 'Waiting',
        billStatus: 'UNPAID',
        source: 'Online',
        xrayNotes: [],
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        patients: updatedPatients,
        appointments: [newApt, ...prev.appointments],
      };
    });
    showToast(`New booking received for ${payload.patientName}.`);
  };

  // Clinic Dashboard Handlers (Tenant-Isolated)
  const handleUpdateAppointmentStatus = (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId && apt.clinicId === activeClinic.id
          ? { ...apt, status }
          : apt
      ),
    }));
    showToast(`Updated reservation status to ${status}.`);
  };

  const handleUpdateAppointmentBillStatus = (
    appointmentId: string,
    billStatus: BillStatus
  ) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId && apt.clinicId === activeClinic.id
          ? { ...apt, billStatus }
          : apt
      ),
    }));
    showToast(`Bill marked as ${billStatus}.`);
  };

  const handleSendAppointmentSms = (appointment: Appointment) => {
    if (!activeClinic) return;
    const message = `Namaste ${appointment.patientName} ji, ${activeClinic.name} ma tapai ko ${appointment.treatmentName} appointment (${appointment.date} ${appointment.time}) confirm chha. Call: ${activeClinic.phone}.`;
    const newLog: SmsLog = {
      id: `sms-${Date.now()}`,
      clinicId: activeClinic.id,
      patientId: appointment.patientId,
      patientName: appointment.patientName,
      patientPhone: appointment.patientPhone,
      recallType: 'Appointment Reminder',
      message,
      sentAt: new Date().toISOString(),
      channel: 'Manual',
    };
    setDb((prev) => ({
      ...prev,
      smsLogs: [newLog, ...prev.smsLogs],
    }));
    showToast(`SMS reminder sent to ${appointment.patientName} (${appointment.patientPhone})`);
  };

  const handleAddXrayNote = (appointmentId: string, note: ClinicalMediaNote) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId && apt.clinicId === activeClinic.id
          ? { ...apt, xrayNotes: [note, ...(apt.xrayNotes || [])] }
          : apt
      ),
    }));
    showToast(`Saved X-Ray / clinical note: ${note.title}`);
  };

  const handleAddWalkIn = (payload: {
    patientName: string;
    patientPhone: string;
    treatmentName: string;
    treatmentPriceNpr: number;
    time: string;
  }) => {
    if (!activeClinic) return;
    const today = getTodayIso();
    setDb((prev) => {
      const existingPatient = prev.patients.find(
        (p) =>
          p.clinicId === activeClinic.id &&
          p.phone.replace(/\s+/g, '') === payload.patientPhone.replace(/\s+/g, '')
      );

      let patientId = existingPatient?.id;
      let updatedPatients = prev.patients;
      if (!existingPatient) {
        patientId = `pat-${Date.now()}`;
        updatedPatients = [
          {
            id: patientId,
            clinicId: activeClinic.id,
            name: payload.patientName,
            phone: payload.patientPhone,
            lastVisitDate: today,
            recallType: 'None',
            teeth: {},
            timeline: [],
          },
          ...prev.patients,
        ];
      }

      const newApt: Appointment = {
        id: `RES-${String(Math.floor(1050 + Math.random() * 8900))}`,
        clinicId: activeClinic.id,
        patientId: patientId!,
        patientName: payload.patientName,
        patientPhone: payload.patientPhone,
        treatmentName: payload.treatmentName,
        treatmentPriceNpr: payload.treatmentPriceNpr,
        date: today,
        time: payload.time,
        status: 'Waiting',
        billStatus: 'UNPAID',
        source: 'Walk-in',
        xrayNotes: [],
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        patients: updatedPatients,
        appointments: [newApt, ...prev.appointments],
      };
    });
    showToast(`Added ${payload.patientName} to today's chair queue.`);
  };

  const handleSavePatientInfo = (patientId: string, updates: Partial<Patient>) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId && p.clinicId === activeClinic.id ? { ...p, ...updates } : p
      ),
    }));
    showToast('Patient medical information saved.');
  };

  const handleSaveToothRecord = (
    patientId: string,
    toothNumber: number,
    status: ToothStatus,
    treatmentStatus: ToothTreatmentState,
    notes: string
  ) => {
    if (!activeClinic) return;
    const today = getTodayIso();
    const toothName = FDI_TOOTH_NAMES[toothNumber] || `Tooth #${toothNumber}`;

    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => {
        if (p.id !== patientId || p.clinicId !== activeClinic.id) return p;
        const timelineEntry = {
          id: `tl-${Date.now()}`,
          toothNumber,
          toothName,
          condition: status,
          status: treatmentStatus,
          notes: notes.trim(),
          date: today,
        };
        return {
          ...p,
          teeth: {
            ...p.teeth,
            [toothNumber]: {
              toothNumber,
              status,
              treatmentStatus,
              notes: notes.trim(),
              updatedAt: today,
            },
          },
          timeline: [timelineEntry, ...(p.timeline || [])],
        };
      }),
    }));
    showToast(`Saved ${toothName} (${status} · ${treatmentStatus}).`);
  };

  const handleSavePrescriptionMeds = (patientId: string, medications: string) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId && p.clinicId === activeClinic.id
          ? { ...p, prescriptionMedications: medications }
          : p
      ),
    }));
  };

  const handleQuickCreatePatient = (name: string, phone: string): Patient => {
    const newPatient: Patient = {
      id: `pat-${Date.now()}`,
      clinicId: activeClinic!.id,
      name,
      phone,
      lastVisitDate: getTodayIso(),
      recallType: 'None',
      teeth: {},
      timeline: [],
    };
    setDb((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
    }));
    showToast(`Created patient record for ${name}.`);
    return newPatient;
  };

  const handleRecordPayment = (
    planId: string,
    amountNpr: number,
    method: InstallmentPayment['method'],
    note: string
  ) => {
    if (!activeClinic) return;
    const today = getTodayIso();
    setDb((prev) => ({
      ...prev,
      installments: prev.installments.map((plan) => {
        if (plan.id !== planId || plan.clinicId !== activeClinic.id) return plan;
        const nextPaid = Math.min(plan.totalFeeNpr, plan.paidNpr + amountNpr);
        const payment: InstallmentPayment = {
          id: `pay-${Date.now()}`,
          amountNpr,
          date: today,
          method,
          note,
        };
        return {
          ...plan,
          paidNpr: nextPaid,
          payments: [payment, ...plan.payments],
        };
      }),
    }));
    showToast(`Recorded NPR ${amountNpr.toLocaleString('en-NP')} (${method}) payment.`);
  };

  const handleCreateInstallmentPlan = (payload: {
    patientId: string;
    treatmentName: string;
    totalFeeNpr: number;
    initialPaidNpr: number;
    method: InstallmentPayment['method'];
  }) => {
    if (!activeClinic) return;
    const patient = db.patients.find(
      (p) => p.id === payload.patientId && p.clinicId === activeClinic.id
    );
    if (!patient) return;

    const today = getTodayIso();
    const newPlan: InstallmentPlan = {
      id: `inst-${Date.now()}`,
      clinicId: activeClinic.id,
      patientId: patient.id,
      patientName: patient.name,
      patientPhone: patient.phone,
      treatmentName: payload.treatmentName,
      totalFeeNpr: payload.totalFeeNpr,
      paidNpr: payload.initialPaidNpr,
      createdAt: today,
      payments:
        payload.initialPaidNpr > 0
          ? [
              {
                id: `pay-${Date.now()}`,
                amountNpr: payload.initialPaidNpr,
                date: today,
                method: payload.method,
                note: 'Initial deposit',
              },
            ]
          : [],
    };
    setDb((prev) => ({
      ...prev,
      installments: [newPlan, ...prev.installments],
    }));
    showToast(`Created installment plan for ${patient.name}.`);
  };

  const handleToggleAutoSms = (enabled: boolean) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === activeClinic.id ? { ...c, autoSmsEnabled: enabled } : c
      ),
    }));
    showToast(`Auto-SMS recall ${enabled ? 'enabled' : 'paused'}.`);
  };

  const handleSendSmsRecall = (patient: Patient, language: 'Nepali' | 'English') => {
    if (!activeClinic) return;
    const message =
      language === 'Nepali'
        ? `Namaste ${patient.name} ji, ${activeClinic.name} bata tapai ko ${patient.recallType.toLowerCase()} visit ko samay bhayeko chha. Call: ${activeClinic.phone}.`
        : `Hello ${patient.name}, reminder from ${activeClinic.name}: you are due for your ${patient.recallType}. Call ${activeClinic.phone} to book.`;

    const newLog: SmsLog = {
      id: `sms-${Date.now()}`,
      clinicId: activeClinic.id,
      patientId: patient.id,
      patientName: patient.name,
      patientPhone: patient.phone,
      recallType: patient.recallType,
      message,
      sentAt: new Date().toISOString(),
      channel: 'Manual',
    };

    setDb((prev) => ({
      ...prev,
      smsLogs: [newLog, ...prev.smsLogs],
    }));
    showToast(`SMS sent to ${patient.name} (${patient.phone})`);
  };

  const handleUpdatePatientRecall = (patientId: string, recallType: RecallType) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId && p.clinicId === activeClinic.id
          ? { ...p, recallType }
          : p
      ),
    }));
    showToast(`Updated recall schedule (${recallType}).`);
  };

  const handleSaveClinicSettings = (updates: Partial<Clinic>) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === activeClinic.id ? { ...c, ...updates } : c
      ),
    }));
    showToast('Clinic profile & public NPR prices updated.');
  };

  const handleSaveWebsiteBuilder = (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === activeClinic.id
          ? {
              ...c,
              websiteConfig: updates.websiteConfig,
              treatments: updates.treatments,
            }
          : c
      ),
    }));
    showToast('Website design & content saved!');
  };

  const handlePublishWebsiteBuilder = (updates: {
    websiteConfig: ClinicWebsiteConfig;
    treatments: TreatmentPrice[];
  }) => {
    if (!activeClinic) return;
    handleSaveWebsiteBuilder(updates);
    navigate(`/clinic/${activeClinic.slug}`);
  };

  const handleCompleteSubscriptionPayment = (gateway: 'eSewa' | 'Khalti') => {
    if (!activeClinic) return;
    setDb((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === activeClinic.id
          ? { ...c, status: 'Active', paidUntil: addDaysIso(30) }
          : c
      ),
    }));
    showToast(`Payment of NPR 2,000 via ${gateway} verified. Plan active for 30 days!`);
  };

  // Super Admin Handlers
  const handleSuperAdminClinicAction = (
    clinicId: string,
    action: 'activate' | 'extend_trial' | 'suspend'
  ) => {
    setDb((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) => {
        if (c.id !== clinicId) return c;
        if (action === 'activate') {
          return { ...c, status: 'Active', paidUntil: addDaysIso(30) };
        }
        if (action === 'extend_trial') {
          const base =
            new Date(c.trialEndsAt).getTime() > Date.now()
              ? new Date(c.trialEndsAt)
              : new Date();
          base.setDate(base.getDate() + 7);
          return {
            ...c,
            status: c.status === 'Suspended' ? 'Trial' : c.status,
            trialEndsAt: base.toISOString(),
          };
        }
        return { ...c, status: 'Suspended' };
      }),
    }));
    showToast(
      action === 'activate'
        ? 'Clinic subscription activated.'
        : action === 'extend_trial'
        ? 'Clinic trial extended by 7 days.'
        : 'Clinic access suspended.'
    );
  };

  // Route Resolution
  const renderView = () => {
    if (path.startsWith('/clinic/')) {
      const slug = path.replace('/clinic/', '').split('/')[0];
      const targetClinic = db.clinics.find((c) => c.slug === slug);
      return (
        <PublicClinicPage
          clinic={targetClinic}
          isLoggedIn={Boolean(currentUser)}
          userRole={currentUser?.role || null}
          onNavigate={navigate}
          onBookAppointment={handlePublicBookAppointment}
        />
      );
    }

    if (path === '/signup') {
      return (
        <SignUpView
          existingClinics={db.clinics}
          onSignUp={handleSignUp}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/login') {
      return <LoginView onLogin={handleLogin} onNavigate={navigate} />;
    }

    if (path === '/admin') {
      if (currentUser?.role === 'super_admin') {
        return (
          <SuperAdminPanel
            clinics={db.clinics}
            users={db.users}
            onUpdateClinicStatus={handleSuperAdminClinicAction}
            onNavigate={navigate}
            onLogout={handleLogout}
          />
        );
      }
      return (
        <LoginView
          onLogin={handleLogin}
          onNavigate={navigate}
          defaultRoleHint="admin"
        />
      );
    }

    if (path === '/dashboard') {
      if (currentUser?.role === 'super_admin') {
        return (
          <SuperAdminPanel
            clinics={db.clinics}
            users={db.users}
            onUpdateClinicStatus={handleSuperAdminClinicAction}
            onNavigate={navigate}
            onLogout={handleLogout}
          />
        );
      }
      if (!activeClinic) {
        return <LoginView onLogin={handleLogin} onNavigate={navigate} />;
      }

      const tenantPatients = db.patients.filter((p) => p.clinicId === activeClinic.id);
      const tenantAppointments = db.appointments.filter(
        (a) => a.clinicId === activeClinic.id
      );
      const tenantInstallments = db.installments.filter(
        (i) => i.clinicId === activeClinic.id
      );
      const tenantSmsLogs = db.smsLogs.filter((s) => s.clinicId === activeClinic.id);

      return (
        <ClinicDashboard
          clinic={activeClinic}
          patients={tenantPatients}
          appointments={tenantAppointments}
          installments={tenantInstallments}
          smsLogs={tenantSmsLogs}
          showWelcomeBanner={Boolean(session?.justSignedUp)}
          onDismissWelcomeBanner={() =>
            setSession((prev) => (prev ? { ...prev, justSignedUp: false } : null))
          }
          onNavigate={navigate}
          onLogout={handleLogout}
          onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
          onUpdateAppointmentBillStatus={handleUpdateAppointmentBillStatus}
          onSendAppointmentSms={handleSendAppointmentSms}
          onAddXrayNote={handleAddXrayNote}
          onAddWalkIn={handleAddWalkIn}
          onSavePatientInfo={handleSavePatientInfo}
          onSaveToothRecord={handleSaveToothRecord}
          onSavePrescriptionMeds={handleSavePrescriptionMeds}
          onQuickCreatePatient={handleQuickCreatePatient}
          onRecordPayment={handleRecordPayment}
          onCreateInstallmentPlan={handleCreateInstallmentPlan}
          onToggleAutoSms={handleToggleAutoSms}
          onSendSmsRecall={handleSendSmsRecall}
          onUpdatePatientRecall={handleUpdatePatientRecall}
          onSaveClinicSettings={handleSaveClinicSettings}
          onSaveWebsiteBuilder={handleSaveWebsiteBuilder}
          onPublishWebsiteBuilder={handlePublishWebsiteBuilder}
          onBookAppointment={handlePublicBookAppointment}
          onCompleteSubscriptionPayment={handleCompleteSubscriptionPayment}
        />
      );
    }

    return (
      <LandingPage
        clinics={db.clinics}
        onNavigate={navigate}
        loggedInRole={currentUser?.role || null}
      />
    );
  };

  return (
    <>
      {renderView()}

      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-lg border border-slate-700 flex items-center gap-3 text-xs">
          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
