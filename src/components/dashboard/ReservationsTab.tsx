import React, { useState } from 'react';
import { CalendarClock, Clock, Plus, Users } from 'lucide-react';
import { Appointment, AppointmentStatus, BillStatus } from '../../types';
import { formatNpr, getInitials, getTodayIso } from '../../store';
import { renderAppointmentStatusPill } from './OverviewTab';

interface ReservationsTabProps {
  appointments: Appointment[];
  searchQuery: string;
  onSelectAppointment: (apt: Appointment) => void;
  onOpenNewAppointment: () => void;
}

export const ReservationsTab: React.FC<ReservationsTabProps> = ({
  appointments,
  searchQuery,
  onSelectAppointment,
  onOpenNewAppointment,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [billFilter, setBillFilter] = useState<'All' | BillStatus>('All');
  const today = getTodayIso();

  const filtered = appointments.filter((apt) => {
    const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
    const matchesBill = billFilter === 'All' || apt.billStatus === billFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      apt.patientName.toLowerCase().includes(q) ||
      apt.patientPhone.toLowerCase().includes(q) ||
      apt.id.toLowerCase().includes(q) ||
      apt.treatmentName.toLowerCase().includes(q);
    return matchesStatus && matchesBill && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reservations &amp; Chair Queue</h1>
          <p className="text-xs text-slate-500 mt-1">
            Click any reservation row to update status, mark bills PAID, or attach X-ray notes.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewAppointment}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Walk-in / Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Waiting', 'In Chair', 'Completed', 'Action Required'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {(['All', 'PAID', 'UNPAID'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBillFilter(b)}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  billFilter === b
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {b === 'All' ? 'All Bills' : b}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No reservations found</p>
            <p className="text-xs text-slate-500 mt-1">
              Adjust your search or status filter, or add a new walk-in patient.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Reservation</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Treatment</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Bill</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((apt) => (
                  <tr
                    key={apt.id}
                    onClick={() => onSelectAppointment(apt)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="w-3.5 h-3.5 text-[#2563EB]" />
                        {apt.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(apt.patientName)}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{apt.patientName}</p>
                          <p className="text-xs font-mono text-slate-500">{apt.patientPhone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <p className="text-xs font-medium text-slate-900">{apt.treatmentName}</p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {formatNpr(apt.treatmentPriceNpr)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {apt.date === today ? 'Today' : apt.date} · {apt.time}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          apt.billStatus === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {apt.billStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {renderAppointmentStatusPill(apt.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
