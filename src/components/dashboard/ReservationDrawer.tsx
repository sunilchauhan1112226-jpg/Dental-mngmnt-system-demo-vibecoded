import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileImage,
  MessageSquare,
  Phone,
  Plus,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  BillStatus,
  Clinic,
  ClinicalMediaNote,
  Patient,
} from '../../types';
import { formatNpr, getInitials, getTodayIso } from '../../store';

interface ReservationDrawerProps {
  appointment: Appointment | null;
  patient: Patient | undefined;
  clinic: Clinic;
  onClose: () => void;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onUpdateBillStatus: (appointmentId: string, billStatus: BillStatus) => void;
  onSendAppointmentSms: (appointment: Appointment) => void;
  onAddXrayNote: (appointmentId: string, note: ClinicalMediaNote) => void;
  onOpenPatientChart: (patientId: string) => void;
}

export const ReservationDrawer: React.FC<ReservationDrawerProps> = ({
  appointment,
  patient,
  clinic,
  onClose,
  onUpdateStatus,
  onUpdateBillStatus,
  onSendAppointmentSms,
  onAddXrayNote,
  onOpenPatientChart,
}) => {
  const [xrayTitle, setXrayTitle] = useState('');
  const [xrayNoteText, setXrayNoteText] = useState('');
  const [xrayImageData, setXrayImageData] = useState<string | undefined>(undefined);

  if (!appointment) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setXrayImageData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveXray = (e: React.FormEvent) => {
    e.preventDefault();
    if (!xrayTitle.trim() && !xrayNoteText.trim() && !xrayImageData) return;
    onAddXrayNote(appointment.id, {
      id: `xr-${Date.now()}`,
      title: xrayTitle.trim() || 'Clinical X-Ray / Intraoral Note',
      date: getTodayIso(),
      note: xrayNoteText.trim() || 'Uploaded clinical image reference.',
      imageDataUrl: xrayImageData,
    });
    setXrayTitle('');
    setXrayNoteText('');
    setXrayImageData(undefined);
  };

  const billIsPaid = appointment.billStatus === 'PAID';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-blue-50 text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0">
              {getInitials(appointment.patientName)}
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                <span>{appointment.id}</span>
                <span aria-hidden="true">·</span>
                <span>{appointment.source}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {appointment.patientName}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status + Bill Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                Chair / Reservation Status
              </label>
              <select
                value={appointment.status}
                onChange={(e) =>
                  onUpdateStatus(appointment.id, e.target.value as AppointmentStatus)
                }
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="Waiting">Waiting</option>
                <option value="In Chair">In Chair</option>
                <option value="Completed">Completed</option>
                <option value="Action Required">Action Required</option>
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">Bill Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    billIsPaid
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {appointment.billStatus}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2 gap-2">
                <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                  {formatNpr(appointment.treatmentPriceNpr)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateBillStatus(appointment.id, billIsPaid ? 'UNPAID' : 'PAID')
                  }
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    billIsPaid
                      ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {billIsPaid ? 'Mark Unpaid' : 'Mark PAID'}
                </button>
              </div>
            </div>
          </div>

          {/* Appointment Metadata & Quick Actions */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Treatment</span>
              <span className="font-semibold text-slate-900">{appointment.treatmentName}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Schedule</span>
              <span className="font-mono font-semibold text-slate-900">
                {appointment.date} · {appointment.time}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Attending Dentist</span>
              <span className="font-semibold text-slate-900">
                {appointment.doctorName || clinic.doctorName}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onSendAppointmentSms(appointment)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Send SMS Reminder
              </button>
              {patient && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenPatientChart(patient.id);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-[#2563EB]" />
                  Open 32-Tooth Chart
                </button>
              )}
            </div>
          </div>

          {/* General Patient Information */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-[#2563EB]" />
              <span>General Patient Info</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Phone</span>
                <span className="font-mono font-semibold text-slate-900 inline-flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {appointment.patientPhone}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Age / Gender</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {patient?.age ? `${patient.age} yrs` : '—'} · {patient?.gender || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Blood Pressure</span>
                <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                  {patient?.bloodPressure || 'Not recorded'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Allergies</span>
                <span className="font-semibold text-rose-700 mt-0.5 block">
                  {patient?.allergies || 'None reported'}
                </span>
              </div>
            </div>
            {patient?.address && (
              <p className="text-xs text-slate-500 pt-1">Address: {patient.address}</p>
            )}
          </div>

          {/* Clinical Photo / X-Ray Notes Uploader & Viewer */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <FileImage className="w-4 h-4 text-[#2563EB]" />
                <span>Clinical Photos &amp; X-Ray Notes</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {(appointment.xrayNotes || []).length} attached
              </span>
            </div>

            {(appointment.xrayNotes || []).length > 0 && (
              <div className="space-y-3">
                {(appointment.xrayNotes || []).map((xr) => (
                  <div
                    key={xr.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{xr.title}</span>
                      <span className="font-mono text-[11px] text-slate-500">{xr.date}</span>
                    </div>
                    {xr.imageDataUrl && (
                      <img
                        src={xr.imageDataUrl}
                        alt={xr.title}
                        className="w-full max-h-44 object-cover rounded-lg border border-slate-200"
                      />
                    )}
                    <p className="text-xs text-slate-600">{xr.note}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSaveXray} className="space-y-3 pt-1">
              <input
                type="text"
                value={xrayTitle}
                onChange={(e) => setXrayTitle(e.target.value)}
                placeholder="X-Ray / Photo title (e.g., OPG or IOPAR #16)"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <textarea
                rows={2}
                value={xrayNoteText}
                onChange={(e) => setXrayNoteText(e.target.value)}
                placeholder="Radiographic findings or intraoral observation..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{xrayImageData ? 'Image Selected' : 'Attach Photo / X-Ray'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save X-Ray Note
                </button>
              </div>
              {xrayImageData && (
                <div className="flex items-center gap-2 text-[11px] text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Preview ready to attach</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
