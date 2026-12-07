import React, { useState } from 'react';
import { BellRing, CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { Clinic, Patient, RecallType, SmsLog } from '../../types';

interface SmsRecallTabProps {
  clinic: Clinic;
  patients: Patient[];
  smsLogs: SmsLog[];
  onToggleAutoSms: (enabled: boolean) => void;
  onSendSmsRecall: (patient: Patient, language: 'Nepali' | 'English') => void;
  onUpdatePatientRecall: (patientId: string, recallType: RecallType) => void;
}

export const SmsRecallTab: React.FC<SmsRecallTabProps> = ({
  clinic,
  patients,
  smsLogs,
  onToggleAutoSms,
  onSendSmsRecall,
  onUpdatePatientRecall,
}) => {
  const [language, setLanguage] = useState<'Nepali' | 'English'>('Nepali');
  const [assignPatientId, setAssignPatientId] = useState(patients[0]?.id || '');
  const [assignRecallType, setAssignRecallType] = useState<RecallType>('6-Month Scaling');

  const scalingDue = patients.filter((p) => p.recallType === '6-Month Scaling');
  const bracesDue = patients.filter((p) => p.recallType === 'Monthly Braces Tightening');

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pid = assignPatientId || patients[0]?.id;
    if (!pid) return;
    onUpdatePatientRecall(pid, assignRecallType);
  };

  const renderRecallList = (
    title: string,
    subtitle: string,
    list: Patient[],
    badgeStyle: string
  ) => (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeStyle}`}>
          {list.length} Due
        </span>
      </div>

      {list.length === 0 ? (
        <div className="p-7 text-center text-xs text-slate-500">
          No patients currently in this recall list.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {list.map((patient) => (
            <div
              key={patient.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{patient.name}</p>
                <p className="text-xs font-mono text-slate-500">
                  {patient.phone} · Last Visit: {patient.lastVisitDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSendSmsRecall(patient, language)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <Send className="w-3.5 h-3.5" />
                Send Recall SMS
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Automated SMS Recall Engine</h1>
          <p className="text-xs text-slate-500 mt-1">
            Smart lists for 6-month scaling checkups &amp; monthly braces tightening in Nepali or English.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-full">
            {(['Nepali', 'English'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-3.5 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang} SMS
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onToggleAutoSms(!clinic.autoSmsEnabled)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
              clinic.autoSmsEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            Auto-SMS: {clinic.autoSmsEnabled ? 'Enabled' : 'Paused'}
          </button>
        </div>
      </div>

      {/* Assign Recall Helper */}
      {patients.length > 0 && (
        <form
          onSubmit={handleAssignSubmit}
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[190px]">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Assign Patient to Recall Queue
            </label>
            <select
              value={assignPatientId || patients[0]?.id || ''}
              onChange={(e) => setAssignPatientId(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[210px]">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Recall Category
            </label>
            <select
              value={assignRecallType}
              onChange={(e) => setAssignRecallType(e.target.value as RecallType)}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="6-Month Scaling">6-Month Scaling</option>
              <option value="Monthly Braces Tightening">Monthly Braces Tightening</option>
              <option value="None">Remove from Recall</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
          >
            Update Recall List
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderRecallList(
          '6-Month Scaling / Checkup Due',
          'Patients overdue for routine oral prophylaxis & checkup',
          scalingDue,
          'bg-amber-50 text-amber-700'
        )}

        {renderRecallList(
          'Monthly Braces Tightening Due',
          'Orthodontic patients due for archwire & ligature tightening',
          bracesDue,
          'bg-blue-50 text-[#2563EB]'
        )}
      </div>

      {/* SMS Log */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-slate-900">
            SMS Dispatch Log ({smsLogs.length})
          </h2>
        </div>

        {smsLogs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No SMS reminders dispatched yet. Click &quot;Send Recall SMS&quot; above to trigger a localized Nepali/English SMS.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {smsLogs.map((log) => (
              <div
                key={log.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">{log.patientName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-500">{log.patientPhone}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB]">
                      {log.recallType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{log.message}</p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    Sent ({log.channel}) · {new Date(log.sentAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
