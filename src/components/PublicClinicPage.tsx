import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Clinic } from '../types';
import { ClinicWebsiteRenderer } from './ClinicWebsiteRenderer';

interface PublicClinicPageProps {
  clinic: Clinic | undefined;
  isLoggedIn: boolean;
  userRole?: 'clinic_owner' | 'super_admin' | null;
  onNavigate: (path: string) => void;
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
}

export const PublicClinicPage: React.FC<PublicClinicPageProps> = ({
  clinic,
  isLoggedIn,
  userRole,
  onNavigate,
  onBookAppointment,
}) => {
  if (!clinic) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Clinic Website Not Found</h1>
          <p className="text-sm text-slate-600 mt-2">
            We couldn&apos;t find a dental clinic matching this URL.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-full cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to DentaNepal Home
          </button>
        </div>
      </div>
    );
  }

  if (clinic.status === 'Suspended') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">{clinic.name}</h1>
          <p className="text-sm text-slate-600 mt-2">
            Online booking for this clinic is temporarily paused. Please contact the clinic directly.
          </p>
          <button
            type="button"
            onClick={() =>
              onNavigate(isLoggedIn ? (userRole === 'super_admin' ? '/admin' : '/dashboard') : '/')
            }
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {isLoggedIn ? 'Back to Dashboard' : 'Back to SaaS Home'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Testing / Navigation Helper Bar */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 py-2">
        <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-4 text-xs">
          <button
            type="button"
            onClick={() =>
              onNavigate(
                isLoggedIn
                  ? userRole === 'super_admin'
                    ? '/admin'
                    : '/dashboard'
                  : '/'
              )
            }
            className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isLoggedIn ? 'Back to Dashboard' : 'Back to SaaS Home'}
          </button>
          <span className="text-slate-400 font-mono truncate hidden sm:inline">
            Live Public Site · /clinic/{clinic.slug}
          </span>
        </div>
      </div>

      <div className="flex-1">
        <ClinicWebsiteRenderer
          clinic={clinic}
          previewMode="desktop"
          onBookAppointment={onBookAppointment}
        />
      </div>
    </div>
  );
};
