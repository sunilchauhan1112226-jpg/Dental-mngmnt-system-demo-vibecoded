import React, { useState } from 'react';
import { Banknote, CheckCircle2, Plus, Receipt, X } from 'lucide-react';
import { InstallmentPayment, InstallmentPlan, Patient } from '../../types';
import { formatNpr } from '../../store';

interface InstallmentsTabProps {
  plans: InstallmentPlan[];
  patients: Patient[];
  searchQuery: string;
  onRecordPayment: (
    planId: string,
    amountNpr: number,
    method: InstallmentPayment['method'],
    note: string
  ) => void;
  onCreatePlan: (payload: {
    patientId: string;
    treatmentName: string;
    totalFeeNpr: number;
    initialPaidNpr: number;
    method: InstallmentPayment['method'];
  }) => void;
}

export const InstallmentsTab: React.FC<InstallmentsTabProps> = ({
  plans,
  patients,
  searchQuery,
  onRecordPayment,
  onCreatePlan,
}) => {
  const [payingPlan, setPayingPlan] = useState<InstallmentPlan | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<InstallmentPayment['method']>('Cash');
  const [payNote, setPayNote] = useState('');

  const [showNewPlan, setShowNewPlan] = useState(false);
  const [newPatientId, setNewPatientId] = useState(patients[0]?.id || '');
  const [newTreatment, setNewTreatment] = useState('Orthodontic Braces (Full Arch)');
  const [newTotalFee, setNewTotalFee] = useState('45000');
  const [newInitialPaid, setNewInitialPaid] = useState('15000');
  const [newMethod, setNewMethod] = useState<InstallmentPayment['method']>('eSewa');

  const filteredPlans = plans.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      p.patientName.toLowerCase().includes(q) ||
      p.patientPhone.toLowerCase().includes(q) ||
      p.treatmentName.toLowerCase().includes(q)
    );
  });

  const totalBilled = filteredPlans.reduce((acc, p) => acc + p.totalFeeNpr, 0);
  const totalCollected = filteredPlans.reduce((acc, p) => acc + p.paidNpr, 0);
  const totalDue = Math.max(0, totalBilled - totalCollected);

  const openPaymentModal = (plan: InstallmentPlan) => {
    const due = Math.max(0, plan.totalFeeNpr - plan.paidNpr);
    setPayingPlan(plan);
    setPayAmount(String(Math.min(due, 5000)));
    setPayMethod('Cash');
    setPayNote('Installment payment');
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingPlan) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return;
    onRecordPayment(payingPlan.id, amt, payMethod, payNote.trim() || 'Installment payment');
    setPayingPlan(null);
  };

  const handleNewPlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pid = newPatientId || patients[0]?.id;
    const total = Number(newTotalFee);
    const initial = Number(newInitialPaid) || 0;
    if (!pid || !newTreatment.trim() || !total || total <= 0) return;
    onCreatePlan({
      patientId: pid,
      treatmentName: newTreatment.trim(),
      totalFeeNpr: total,
      initialPaidNpr: Math.min(initial, total),
      method: newMethod,
    });
    setShowNewPlan(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Installments &amp; Billing</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track multi-visit Orthodontic Braces and RCT fee balances in NPR. Recording a payment updates Today&apos;s Revenue live.
          </p>
        </div>

        <button
          type="button"
          disabled={patients.length === 0}
          onClick={() => setShowNewPlan(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          New Installment Plan
        </button>
      </div>

      {/* NPR Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-slate-500">Total Package Value</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatNpr(totalBilled)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-slate-500">Total Collected</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {formatNpr(totalCollected)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-slate-500">Remaining Due</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1">
            {formatNpr(totalDue)}
          </p>
        </div>
      </div>

      {/* Plans List */}
      {filteredPlans.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Banknote className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No installment plans found</p>
          <p className="text-xs text-slate-500 mt-1">
            Create an installment plan for Braces or RCT patients to track part-payments.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPlans.map((plan) => {
            const dueBalance = Math.max(0, plan.totalFeeNpr - plan.paidNpr);
            const pct = Math.min(100, Math.round((plan.paidNpr / plan.totalFeeNpr) * 100));
            const settled = dueBalance === 0;

            return (
              <div
                key={plan.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-slate-900 text-base">
                        {plan.patientName}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {plan.patientPhone}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          settled
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {settled ? 'Settled' : 'Active Due'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#2563EB] mt-1">
                      {plan.treatmentName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Total Fee</span>
                      <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                        {formatNpr(plan.totalFeeNpr)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Paid</span>
                      <span className="text-sm font-bold font-mono tabular-nums text-emerald-700">
                        {formatNpr(plan.paidNpr)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Remaining Due</span>
                      <span
                        className={`text-sm font-bold font-mono tabular-nums ${
                          settled ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {formatNpr(dueBalance)}
                      </span>
                    </div>

                    {settled ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Paid in Full
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openPaymentModal(plan)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Record Installment Payment
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      settled ? 'bg-emerald-500' : 'bg-[#2563EB]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {plan.payments.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-[#2563EB]" />
                      Payment History
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {plan.payments.map((pay) => (
                        <div
                          key={pay.id}
                          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{pay.note}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {pay.date} · {pay.method}
                            </p>
                          </div>
                          <span className="font-mono font-bold tabular-nums text-emerald-700 shrink-0">
                            +{formatNpr(pay.amountNpr)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Record Payment Modal */}
      {payingPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Record Installment Payment</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {payingPlan.patientName} · Remaining:{' '}
                  <span className="font-mono font-bold text-rose-700">
                    {formatNpr(Math.max(0, payingPlan.totalFeeNpr - payingPlan.paidNpr))}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingPlan(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payment Amount (NPR) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={Math.max(1, payingPlan.totalFeeNpr - payingPlan.paidNpr)}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payment Method
                </label>
                <select
                  value={payMethod}
                  onChange={(e) =>
                    setPayMethod(e.target.value as InstallmentPayment['method'])
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Cash">Cash</option>
                  <option value="eSewa">eSewa</option>
                  <option value="Khalti">Khalti</option>
                  <option value="QR">Fonepay QR</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Receipt Note
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="e.g., 3rd monthly braces tightening"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingPlan(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Installment Plan Modal */}
      {showNewPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">New Installment Plan</h2>
              <button
                type="button"
                onClick={() => setShowNewPlan(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleNewPlanSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Patient *
                </label>
                <select
                  value={newPatientId || patients[0]?.id || ''}
                  onChange={(e) => setNewPatientId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Treatment Package *
                </label>
                <input
                  type="text"
                  required
                  value={newTreatment}
                  onChange={(e) => setNewTreatment(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Total Fee (NPR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={newTotalFee}
                    onChange={(e) => setNewTotalFee(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Initial Paid (NPR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newInitialPaid}
                    onChange={(e) => setNewInitialPaid(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payment Method
                </label>
                <select
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value as InstallmentPayment['method'])}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Cash">Cash</option>
                  <option value="eSewa">eSewa</option>
                  <option value="Khalti">Khalti</option>
                  <option value="QR">Fonepay QR</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewPlan(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
