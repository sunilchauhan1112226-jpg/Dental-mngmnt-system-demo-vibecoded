export type CityOption = 'Itahari' | 'Dharan' | 'Biratnagar';

export type SubscriptionStatus = 'Trial' | 'Active' | 'Suspended';

export type UserRole = 'clinic_owner' | 'super_admin';

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  name: string;
  clinicId?: string;
}

export interface TreatmentPrice {
  id: string;
  name: string;
  description?: string;
  priceNpr: number;
  durationMin: number;
}

export type WebsiteTemplateId = 'oraluxe' | 'crains';

export interface ClinicDoctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  photoUrl: string;
}

export interface ClinicTestimonial {
  id: string;
  patientName: string;
  treatment: string;
  rating: number;
  quote: string;
}

export interface ClinicFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ClinicWebsiteConfig {
  template: WebsiteTemplateId;
  primaryColor: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  stats: {
    yearsExperience: string;
    happyPatients: string;
    treatmentsCompleted: string;
  };
  aboutStory: string;
  doctors: ClinicDoctor[];
  testimonials: ClinicTestimonial[];
  faqs: ClinicFaq[];
}

export interface Clinic {
  id: string;
  slug: string;
  name: string;
  city: CityOption;
  address: string;
  phone: string;
  doctorName: string;
  doctorQualification: string;
  doctorBio: string;
  timing: string;
  status: SubscriptionStatus;
  trialEndsAt: string;
  paidUntil?: string;
  autoSmsEnabled: boolean;
  treatments: TreatmentPrice[];
  websiteConfig: ClinicWebsiteConfig;
  createdAt: string;
}

export type AppointmentStatus = 'Waiting' | 'In Chair' | 'Completed' | 'Action Required';

export type BillStatus = 'PAID' | 'UNPAID';

export interface ClinicalMediaNote {
  id: string;
  title: string;
  date: string;
  note: string;
  imageDataUrl?: string;
}

export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  doctorName?: string;
  treatmentName: string;
  treatmentPriceNpr: number;
  date: string;
  time: string;
  status: AppointmentStatus;
  billStatus: BillStatus;
  source: 'Online' | 'Walk-in';
  clinicalNotes?: string;
  xrayNotes?: ClinicalMediaNote[];
  createdAt: string;
}

export type ToothStatus =
  | 'Healthy'
  | 'Caries'
  | 'Tooth Filling'
  | 'RCT'
  | 'Crown/Extraction';

export type ToothTreatmentState = 'Done' | 'Pending';

export interface ToothRecord {
  toothNumber: number;
  status: ToothStatus;
  treatmentStatus: ToothTreatmentState;
  notes: string;
  updatedAt: string;
}

export interface ToothTimelineEntry {
  id: string;
  toothNumber: number;
  toothName: string;
  condition: ToothStatus;
  status: ToothTreatmentState;
  notes: string;
  date: string;
}

export type RecallType = '6-Month Scaling' | 'Monthly Braces Tightening' | 'None';

export interface Patient {
  id: string;
  clinicId: string;
  name: string;
  phone: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  address?: string;
  bloodPressure?: string;
  allergies?: string;
  oralCheck?: string;
  lastVisitDate: string;
  recallType: RecallType;
  nextRecallDate?: string;
  teeth: Record<number, ToothRecord>;
  timeline: ToothTimelineEntry[];
  prescriptionMedications?: string;
}

export interface InstallmentPayment {
  id: string;
  amountNpr: number;
  date: string;
  method: 'Cash' | 'eSewa' | 'Khalti' | 'QR';
  note: string;
}

export interface InstallmentPlan {
  id: string;
  clinicId: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  treatmentName: string;
  totalFeeNpr: number;
  paidNpr: number;
  payments: InstallmentPayment[];
  createdAt: string;
}

export interface SmsLog {
  id: string;
  clinicId: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  recallType: string;
  message: string;
  sentAt: string;
  channel: 'Auto' | 'Manual';
}

export interface SaasDatabase {
  users: User[];
  clinics: Clinic[];
  patients: Patient[];
  appointments: Appointment[];
  installments: InstallmentPlan[];
  smsLogs: SmsLog[];
}

export interface AuthSession {
  userId: string;
  justSignedUp?: boolean;
}
