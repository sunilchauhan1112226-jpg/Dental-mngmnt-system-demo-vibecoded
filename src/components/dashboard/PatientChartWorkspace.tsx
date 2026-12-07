import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  HeartPulse,
  Printer,
  Save,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  Clinic,
  Patient,
  ToothRecord,
  ToothStatus,
  ToothTreatmentState,
} from '../../types';
import {
  FDI_TOOTH_NAMES,
  HORSESHOE_PLACEMENTS,
  ArchToothPlacement,
} from '../../toothData';
import { getInitials, getTodayIso } from '../../store';

interface PatientChartWorkspaceProps {
  clinic: Clinic;
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatientId: (id: string) => void;
  defaultSubTab: 'info' | 'odontogram';
  searchQuery: string;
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
}

const CONDITION_COLORS: Record<
  ToothStatus,
  { fill: string; stroke: string; pill: string; dot: string }
> = {
  Healthy: {
    fill: '#ffffff',
    stroke: '#94a3b8',
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-white border-slate-400',
  },
  Caries: {
    fill: '#ffe4e6',
    stroke: '#e11d48',
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500 border-rose-600',
  },
  'Tooth Filling': {
    fill: '#dbeafe',
    stroke: '#2563eb',
    pill: 'bg-blue-50 text-[#2563EB] border-blue-200',
    dot: 'bg-blue-500 border-blue-600',
  },
  RCT: {
    fill: '#fef3c7',
    stroke: '#d97706',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500 border-amber-600',
  },
  'Crown/Extraction': {
    fill: '#d1fae5',
    stroke: '#059669',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500 border-emerald-600',
  },
};

function getSvgToothShape(category: ArchToothPlacement['category']): string {
  if (category === 'molar') {
    return 'M -11 -9 C -11 -13, -4 -14, 0 -11 C 4 -14, 11 -13, 11 -9 L 10 9 C 10 13, 4 13, 0 11 C -4 13, -10 13, -10 9 Z';
  }
  if (category === 'premolar') {
    return 'M -9 -8 C -9 -12, -3 -12, 0 -10 C 3 -12, 9 -12, 9 -8 L 8 8 C 8 11, -8 11, -8 8 Z';
  }
  if (category === 'canine') {
    return 'M -8 -6 C -6 -13, 0 -14, 0 -14 C 0 -14, 6 -13, 8 -6 L 7 9 C 7 12, -7 12, -7 9 Z';
  }
  return 'M -8 -8 C -8 -11, 8 -11, 8 -8 L 7 9 C 7 11, -7 11, -7 9 Z';
}

export const PatientChartWorkspace: React.FC<PatientChartWorkspaceProps> = ({
  clinic,
  patients,
  selectedPatientId,
  onSelectPatientId,
  defaultSubTab,
  searchQuery,
  onSavePatientInfo,
  onSaveToothRecord,
  onSavePrescriptionMeds,
  onQuickCreatePatient,
}) => {
  const [subTab, setSubTab] = useState<'info' | 'odontogram'>(defaultSubTab);
  const [selectedTooth, setSelectedTooth] = useState<number>(22);
  const [condition, setCondition] = useState<ToothStatus>('Healthy');
  const [treatmentState, setTreatmentState] = useState<ToothTreatmentState>('Done');
  const [toothNotes, setToothNotes] = useState('');
  const [medications, setMedications] = useState('');
  const [showRxModal, setShowRxModal] = useState(false);

  // New Patient modal
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [newPatName, setNewPatName] = useState('');
  const [newPatPhone, setNewPatPhone] = useState('');

  // Editable Patient Info form state
  const [infoAge, setInfoAge] = useState('');
  const [infoGender, setInfoGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [infoPhone, setInfoPhone] = useState('');
  const [infoAddress, setInfoAddress] = useState('');
  const [infoBp, setInfoBp] = useState('');
  const [infoAllergies, setInfoAllergies] = useState('');
  const [infoOralCheck, setInfoOralCheck] = useState('');

  useEffect(() => {
    setSubTab(defaultSubTab);
  }, [defaultSubTab]);

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      (p.address?.toLowerCase().includes(q) ?? false)
    );
  });

  const activePatient =
    patients.find((p) => p.id === selectedPatientId) ||
    filteredPatients[0] ||
    patients[0];

  useEffect(() => {
    if (!activePatient) return;
    setInfoAge(activePatient.age ? String(activePatient.age) : '');
    setInfoGender(activePatient.gender || 'Male');
    setInfoPhone(activePatient.phone);
    setInfoAddress(activePatient.address || '');
    setInfoBp(activePatient.bloodPressure || '');
    setInfoAllergies(activePatient.allergies || '');
    setInfoOralCheck(activePatient.oralCheck || '');
    setMedications(
      activePatient.prescriptionMedications ||
        'Tab. Amoxicillin 500mg TDS × 5 days · Tab. Ibuprofen 400mg BD after meal · Warm saline rinse'
    );
  }, [activePatient]);

  useEffect(() => {
    if (!activePatient) return;
    const rec = activePatient.teeth[selectedTooth];
    setCondition(rec?.status || 'Healthy');
    setTreatmentState(rec?.treatmentStatus || 'Done');
    setToothNotes(rec?.notes || '');
  }, [activePatient, selectedTooth]);

  const handleSaveInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;
    onSavePatientInfo(activePatient.id, {
      age: infoAge ? Number(infoAge) : undefined,
      gender: infoGender,
      phone: infoPhone.trim(),
      address: infoAddress.trim(),
      bloodPressure: infoBp.trim(),
      allergies: infoAllergies.trim(),
      oralCheck: infoOralCheck.trim(),
    });
  };

  const handleSaveToothSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;
    onSaveToothRecord(
      activePatient.id,
      selectedTooth,
      condition,
      treatmentState,
      toothNotes
    );
  };

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName.trim() || !newPatPhone.trim()) return;
    const created = onQuickCreatePatient(newPatName.trim(), newPatPhone.trim());
    onSelectPatientId(created.id);
    setNewPatName('');
    setNewPatPhone('');
    setShowNewPatient(false);
  };

  const chartedEntries: ToothRecord[] = activePatient
    ? (Object.values(activePatient.teeth) as ToothRecord[])
        .filter((t) => t.status !== 'Healthy' || t.notes.trim() !== '')
        .sort((a, b) => a.toothNumber - b.toothNumber)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Header & Patient Picker */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {activePatient ? (
            <span className="w-11 h-11 rounded-full bg-blue-50 text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0">
              {getInitials(activePatient.name)}
            </span>
          ) : null}
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold text-slate-900">
                {activePatient ? activePatient.name : 'Patient Records & Odontogram'}
              </h1>
              {activePatient && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-slate-100 text-slate-600">
                  {activePatient.phone}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {activePatient
                ? `${activePatient.age ? `${activePatient.age} yrs` : 'Age N/A'} · ${
                    activePatient.gender || 'Patient'
                  } · ${activePatient.address || clinic.city}`
                : 'Select or add a patient to view records.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activePatient?.id || ''}
            onChange={(e) => onSelectPatientId(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#2563EB] min-w-[210px]"
          >
            {filteredPatients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.phone})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewPatient(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#2563EB]" />
            New Patient
          </button>

          <button
            type="button"
            disabled={!activePatient}
            onClick={() => setShowRxModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm cursor-pointer disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            Print Digital Prescription
          </button>
        </div>
      </div>

      {/* Sub-Tabs: Patient Information | Medical Record & Odontogram */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('info')}
          className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            subTab === 'info'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          Patient Information
        </button>
        <button
          type="button"
          onClick={() => setSubTab('odontogram')}
          className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            subTab === 'odontogram'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          Medical Record &amp; Odontogram
        </button>
      </div>

      {!activePatient ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Add a patient first to manage their medical profile and 32-tooth odontogram.
        </div>
      ) : subTab === 'info' ? (
        /* SUB-TAB 1: Patient Information */
        <form
          onSubmit={handleSaveInfoSubmit}
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-[#2563EB]" />
                <h2>Personal Demographics</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={infoAge}
                    onChange={(e) => setInfoAge(e.target.value)}
                    placeholder="e.g., 28"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Gender
                  </label>
                  <select
                    value={infoGender}
                    onChange={(e) =>
                      setInfoGender(e.target.value as 'Male' | 'Female' | 'Other')
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={infoPhone}
                  onChange={(e) => setInfoPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={infoAddress}
                  onChange={(e) => setInfoAddress(e.target.value)}
                  placeholder="Ward, Tole, City (e.g., Itahari-6, Sunsari)"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                <HeartPulse className="w-4 h-4 text-[#2563EB]" />
                <h2>Medical Data &amp; Oral Check</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Blood Pressure
                  </label>
                  <input
                    type="text"
                    value={infoBp}
                    onChange={(e) => setInfoBp(e.target.value)}
                    placeholder="120/80 mmHg"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Known Allergies
                  </label>
                  <input
                    type="text"
                    value={infoAllergies}
                    onChange={(e) => setInfoAllergies(e.target.value)}
                    placeholder="e.g., Penicillin, Latex, None"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Oral Check Findings
                </label>
                <textarea
                  rows={4}
                  value={infoOralCheck}
                  onChange={(e) => setInfoOralCheck(e.target.value)}
                  placeholder="Gingival health, plaque/calculus grade, TMJ or mucosa findings..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Patient Information
            </button>
          </div>
        </form>
      ) : (
        /* SUB-TAB 2: Medical Record & Anatomical Horseshoe 32-Tooth Odontogram */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Curved Horseshoe SVG Odontogram */}
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Horseshoe 32-Tooth Odontogram (FDI)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Click any tooth in the upper or lower arch to inspect &amp; chart treatment.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-600">
                {(Object.keys(CONDITION_COLORS) as ToothStatus[]).map((st) => (
                  <span key={st} className="inline-flex items-center gap-1.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-full border ${CONDITION_COLORS[st].dot}`}
                    />
                    {st}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <svg
                viewBox="0 0 520 560"
                className="w-full max-w-[490px] h-auto select-none"
                role="img"
                aria-label="32-Tooth Anatomical Horseshoe Odontogram"
              >
                {/* Soft Arch Guide Curves */}
                <path
                  d="M 85 240 A 175 182 0 0 1 435 240"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="22"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                <path
                  d="M 85 320 A 175 182 0 0 0 435 320"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="22"
                  strokeLinecap="round"
                  opacity="0.45"
                />

                {/* Midline Divider & Quadrant Labels */}
                <line
                  x1="260"
                  y1="38"
                  x2="260"
                  y2="522"
                  stroke="#CBD5E1"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <line
                  x1="44"
                  y1="280"
                  x2="476"
                  y2="280"
                  stroke="#CBD5E1"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />

                <text x="155" y="255" textAnchor="middle" className="fill-slate-400 text-[11px] font-semibold">
                  UPPER RIGHT (Q1)
                </text>
                <text x="365" y="255" textAnchor="middle" className="fill-slate-400 text-[11px] font-semibold">
                  UPPER LEFT (Q2)
                </text>
                <text x="155" y="314" textAnchor="middle" className="fill-slate-400 text-[11px] font-semibold">
                  LOWER RIGHT (Q4)
                </text>
                <text x="365" y="314" textAnchor="middle" className="fill-slate-400 text-[11px] font-semibold">
                  LOWER LEFT (Q3)
                </text>

                {/* Central Selected Tooth Badge inside Arch */}
                <g transform="translate(260, 280)">
                  <rect
                    x="-92"
                    y="-16"
                    width="184"
                    height="32"
                    rx="16"
                    fill="#EFF6FF"
                    stroke="#BFDBFE"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    className="fill-[#2563EB] text-[11px] font-mono font-bold"
                  >
                    Selected: Tooth #{selectedTooth}
                  </text>
                </g>

                {/* Render All 32 Teeth Around the Horseshoe */}
                {HORSESHOE_PLACEMENTS.map((tooth) => {
                  const rec = activePatient.teeth[tooth.number];
                  const st: ToothStatus = rec?.status || 'Healthy';
                  const cfg = CONDITION_COLORS[st];
                  const isSelected = selectedTooth === tooth.number;
                  const shape = getSvgToothShape(tooth.category);

                  return (
                    <g
                      key={tooth.number}
                      onClick={() => setSelectedTooth(tooth.number)}
                      className="cursor-pointer"
                    >
                      {/* Outer Selection Halo */}
                      {isSelected && (
                        <circle
                          cx={tooth.x}
                          cy={tooth.y}
                          r={18}
                          fill="#DBEAFE"
                          stroke="#2563EB"
                          strokeWidth="2"
                        />
                      )}

                      {/* Tooth Crown Shape */}
                      <g
                        transform={`translate(${tooth.x}, ${tooth.y}) rotate(${tooth.angleDeg})`}
                      >
                        <path
                          d={shape}
                          fill={isSelected && st === 'Healthy' ? '#EFF6FF' : cfg.fill}
                          stroke={isSelected ? '#2563EB' : cfg.stroke}
                          strokeWidth={isSelected ? 2.2 : 1.6}
                        />
                        {st === 'RCT' && (
                          <line
                            x1="0"
                            y1="-7"
                            x2="0"
                            y2="7"
                            stroke="#B45309"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        )}
                        {st === 'Crown/Extraction' && (
                          <circle cx="0" cy="0" r="3" fill="#059669" />
                        )}
                      </g>

                      {/* FDI Tooth Number Label on Outer Curve */}
                      <text
                        x={tooth.labelX}
                        y={tooth.labelY + 4}
                        textAnchor="middle"
                        className={`font-mono text-[11px] font-bold ${
                          isSelected ? 'fill-[#2563EB]' : 'fill-slate-600'
                        }`}
                      >
                        {tooth.number}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right: Tooth Editor + Vertical Dated Treatment Timeline */}
          <div className="xl:col-span-5 space-y-5">
            {/* Tooth Condition Editor Card */}
            <form
              onSubmit={handleSaveToothSubmit}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4"
            >
              <div className="pb-3 border-b border-slate-100">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB]">
                  FDI #{selectedTooth}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">
                  {FDI_TOOTH_NAMES[selectedTooth]}
                </h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Condition / Treatment
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(CONDITION_COLORS) as ToothStatus[]).map((st) => {
                    const active = condition === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCondition(st)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Procedure Status
                </label>
                <div className="inline-flex items-center gap-1.5 p-1 bg-slate-100 rounded-full">
                  {(['Done', 'Pending'] as ToothTreatmentState[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTreatmentState(st)}
                      className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        treatmentState === st
                          ? st === 'Done'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-white'
                          : 'text-slate-600'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Clinical Notes
                </label>
                <textarea
                  rows={2}
                  value={toothNotes}
                  onChange={(e) => setToothNotes(e.target.value)}
                  placeholder="e.g., Disto-occlusal caries, composite A2 placed..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Tooth #{selectedTooth} &amp; Add to Timeline
              </button>
            </form>

            {/* Vertical Dated Treatment Timeline */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">
                  Treatment Timeline ({activePatient.timeline.length})
                </h3>
                <span className="text-[11px] text-slate-400">Most recent first</span>
              </div>

              {activePatient.timeline.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No treatments logged yet. Select any tooth on the horseshoe arch and save a clinical note.
                </p>
              ) : (
                <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
                  {activePatient.timeline.map((entry) => (
                    <div
                      key={entry.id}
                      onClick={() => setSelectedTooth(entry.toothNumber)}
                      className="relative pl-6 pb-3 border-l-2 border-slate-200 last:border-l-transparent cursor-pointer group"
                    >
                      <span
                        className={`w-3 h-3 rounded-full absolute -left-[7px] top-1 border-2 border-white ${
                          entry.status === 'Done' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      <div className="p-3 rounded-xl bg-slate-50 group-hover:bg-blue-50/60 border border-slate-200/80 transition-colors">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono text-slate-500 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {entry.date}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 ${
                              entry.status === 'Done'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {entry.status === 'Done' && <CheckCircle2 className="w-3 h-3" />}
                            {entry.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 mt-1">
                          {entry.toothName}
                        </p>
                        <p className="text-[11px] font-semibold text-[#2563EB] mt-0.5">
                          {entry.condition}
                        </p>
                        {entry.notes && (
                          <p className="text-xs text-slate-600 mt-1">{entry.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Medications Box */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Rx Medications &amp; Post-Op Advice
                </label>
                <textarea
                  rows={2}
                  value={medications}
                  onChange={(e) => setMedications(e.target.value)}
                  onBlur={() => onSavePrescriptionMeds(activePatient.id, medications)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Digital Prescription Modal */}
      {showRxModal && activePatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl">
            <div className="no-print px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Digital Dental Prescription</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSavePrescriptionMeds(activePatient.id, medications);
                    window.print();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Prescription
                </button>
                <button
                  type="button"
                  onClick={() => setShowRxModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div id="printable-prescription" className="p-8 space-y-6 bg-white">
              <div className="flex items-start justify-between gap-4 pb-5 border-b-2 border-[#2563EB]">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{clinic.name}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{clinic.address}</p>
                  <p className="text-xs font-mono text-slate-600 mt-0.5">{clinic.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{clinic.doctorName}</p>
                  <p className="text-xs text-slate-600">{clinic.doctorQualification}</p>
                  <p className="text-xs font-mono text-slate-500 mt-1">Date: {getTodayIso()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 px-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Patient</span>
                  <span className="font-semibold text-slate-900">{activePatient.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Age / Gender</span>
                  <span className="font-semibold text-slate-900">
                    {activePatient.age || '—'} / {activePatient.gender || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Phone</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {activePatient.phone}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Allergies</span>
                  <span className="font-semibold text-rose-700">
                    {activePatient.allergies || 'None'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Clinical Findings (32-Tooth Odontogram)
                </h4>
                {chartedEntries.length === 0 ? (
                  <p className="text-xs text-slate-600">Routine oral checkup — dentition healthy.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {chartedEntries.map((item) => (
                      <div
                        key={item.toothNumber}
                        className="px-4 py-2.5 flex items-start gap-4 text-xs"
                      >
                        <span className="font-mono font-bold text-slate-900 w-10 shrink-0">
                          #{item.toothNumber}
                        </span>
                        <span className="font-semibold text-[#2563EB] w-32 shrink-0">
                          {item.status} ({item.treatmentStatus})
                        </span>
                        <span className="text-slate-600">{item.notes || '—'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#2563EB] mb-2">Rx / Medications &amp; Advice</h4>
                <div className="p-4 border border-slate-200 rounded-xl text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                  {medications}
                </div>
              </div>

              <div className="pt-8 flex items-end justify-between text-xs text-slate-500">
                <span>Digital Rx · DentaNepal</span>
                <div className="text-right">
                  <div className="w-40 border-t border-slate-400 pt-1.5 font-semibold text-slate-800">
                    {clinic.doctorName}
                  </div>
                  <span>{clinic.doctorQualification}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Create Patient Modal */}
      {showNewPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">New Patient Record</h2>
              <button
                type="button"
                onClick={() => setShowNewPatient(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePatient} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPatName}
                  onChange={(e) => setNewPatName(e.target.value)}
                  placeholder="e.g., Kiran Magar"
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
                  value={newPatPhone}
                  onChange={(e) => setNewPatPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewPatient(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Create Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
