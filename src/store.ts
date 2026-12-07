import {
  Appointment,
  AuthSession,
  CityOption,
  Clinic,
  ClinicWebsiteConfig,
  InstallmentPlan,
  Patient,
  SaasDatabase,
  SmsLog,
  TreatmentPrice,
  User,
  WebsiteTemplateId,
} from './types';
import { FDI_TOOTH_NAMES } from './toothData';

const DB_KEY = 'dentanepal_saas_db_v3';
const SESSION_KEY = 'dentanepal_saas_session_v3';

export const PRESET_HERO_IMAGES = [
  {
    label: 'Modern Cobalt Suite',
    url: '/src/assets/images/preset_clinic_modern_1796650350110.jpg',
  },
  {
    label: 'Warm Luxury Lounge',
    url: '/src/assets/images/preset_clinic_luxury_1796650349712.jpg',
  },
  {
    label: 'Sunlit Nepal Operatory',
    url: '/src/assets/images/dental_clinic_hero_1796648061211.jpg',
  },
];

export const PRESET_DOCTOR_PHOTOS = [
  {
    label: 'Male Specialist',
    url: '/src/assets/images/doctor_male_specialist_1796650350527.jpg',
  },
  {
    label: 'Female Orthodontist',
    url: '/src/assets/images/doctor_female_specialist_1796650350543.jpg',
  },
  {
    label: 'Senior Dental Surgeon',
    url: '/src/assets/images/doctor_cosmetic_specialist_1796650351406.jpg',
  },
];

export const DEFAULT_TREATMENTS: TreatmentPrice[] = [
  {
    id: 't-scaling',
    name: 'Scaling & Polishing',
    description: 'Ultrasonic tartar removal, stain polishing & fluoride finish for healthy gums.',
    priceNpr: 1500,
    durationMin: 30,
  },
  {
    id: 't-filling',
    name: 'Composite Tooth Filling',
    description: 'Natural tooth-colored nano-hybrid resin restoration with painless isolation.',
    priceNpr: 2000,
    durationMin: 35,
  },
  {
    id: 't-rct',
    name: 'Root Canal Treatment (RCT)',
    description: 'Rotary endodontic therapy with digital apex X-ray for single-sitting comfort.',
    priceNpr: 8000,
    durationMin: 60,
  },
  {
    id: 't-braces',
    name: 'Orthodontic Braces',
    description: 'Metal, ceramic & self-ligating braces with flexible monthly NPR installments.',
    priceNpr: 45000,
    durationMin: 45,
  },
];

export function createDefaultWebsiteConfig(params: {
  clinicName: string;
  city: CityOption;
  doctorName: string;
  doctorQualification: string;
  template?: WebsiteTemplateId;
}): ClinicWebsiteConfig {
  const template: WebsiteTemplateId = params.template || 'oraluxe';
  const isCrains = template === 'crains';

  return {
    template,
    primaryColor: isCrains ? '#B45309' : '#1E3A8A',
    tagline: isCrains
      ? `Editorial Smile Studio in ${params.city}`
      : `Modern Digital Dentistry in ${params.city}`,
    heroHeadline: isCrains
      ? `Transform Your Smile with Gentle, Precision Care in ${params.city}`
      : `Confident, Pain-Free Smiles Crafted with Digital Precision`,
    heroSubheadline: `Led by ${params.doctorName} (${params.doctorQualification}), ${params.clinicName} combines 32-tooth digital diagnostics, painless root canals, and transparent NPR treatment plans.`,
    heroImageUrl: isCrains
      ? PRESET_HERO_IMAGES[1].url
      : PRESET_HERO_IMAGES[0].url,
    stats: {
      yearsExperience: '10+',
      happyPatients: '5,000+',
      treatmentsCompleted: '25K+',
    },
    aboutStory: `${params.clinicName} was founded in ${params.city} with a singular standard: hospital-grade sterilization, unhurried consultations, and honest treatment fees in NPR. From routine 6-month scaling to full-mouth orthodontic alignments, our specialists tailor every visit to your comfort.`,
    doctors: [
      {
        id: 'doc-1',
        name: params.doctorName,
        specialty: 'Endodontist & Chief Dentist',
        qualification: params.doctorQualification,
        photoUrl: PRESET_DOCTOR_PHOTOS[0].url,
      },
      {
        id: 'doc-2',
        name: 'Dr. Ashmita Gurung',
        specialty: 'Orthodontist & Aligners',
        qualification: 'BDS, MDS (Orthodontics)',
        photoUrl: PRESET_DOCTOR_PHOTOS[1].url,
      },
      {
        id: 'doc-3',
        name: 'Dr. Binod Sharma',
        specialty: 'Cosmetic & Implant Surgeon',
        qualification: 'BDS, Implant Fellowship',
        photoUrl: PRESET_DOCTOR_PHOTOS[2].url,
      },
    ],
    testimonials: [
      {
        id: 'rev-1',
        patientName: 'Suman Basnet',
        treatment: 'Root Canal Treatment',
        rating: 5,
        quote:
          'Completely painless single-sitting RCT. The doctor explained my digital X-ray clearly before starting and the NPR pricing was transparent.',
      },
      {
        id: 'rev-2',
        patientName: 'Prakriti Thapa',
        treatment: 'Orthodontic Braces',
        rating: 5,
        quote:
          'Monthly braces installments made it easy to manage, and I always get SMS reminders before my tightening visit.',
      },
      {
        id: 'rev-3',
        patientName: 'Bishal Karki',
        treatment: 'Scaling & Composite Filling',
        rating: 5,
        quote:
          'Spotless clinic in the heart of town. Booked online in 30 seconds and walked straight into the chair on time.',
      },
    ],
    faqs: [
      {
        id: 'faq-1',
        question: 'Do I need to pay online while booking my appointment?',
        answer:
          'No online prepayment is required. Reserve your preferred date and time in 30 seconds and pay at the clinic via Cash, eSewa, Khalti, or Fonepay QR after your consultation.',
      },
      {
        id: 'faq-2',
        question: 'Can I pay for Orthodontic Braces or RCT in monthly installments?',
        answer:
          'Yes! Braces (NPR 45,000) and multi-tooth RCT packages can be split into convenient monthly installments tracked directly in your clinic ledger.',
      },
      {
        id: 'faq-3',
        question: 'How long does a standard Scaling & Polishing session take?',
        answer:
          'A complete ultrasonic scaling and polishing session takes approximately 30 minutes and we recommend repeating it every 6 months.',
      },
    ],
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateIso(daysOffset: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysOffset);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return dt.toISOString();
}

export function formatNpr(amount: number): string {
  return `NPR ${amount.toLocaleString('en-NP')}`;
}

export function getTrialDaysLeft(clinic: Clinic): number {
  const target =
    clinic.status === 'Active' && clinic.paidUntil ? clinic.paidUntil : clinic.trialEndsAt;
  const diffMs = new Date(target).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function generateUniqueSlug(name: string, existingClinics: Clinic[]): string {
  const base =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'dental-clinic';

  let candidate = base;
  let counter = 2;
  while (existingClinics.some((c) => c.slug === candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}

export function createSeedDatabase(): SaasDatabase {
  const today = getTodayIso();
  const tomorrow = getOffsetDateIso(1);
  const pastDate6Mo = getOffsetDateIso(-182);
  const pastDate1Mo = getOffsetDateIso(-32);

  const itahariWebsite = createDefaultWebsiteConfig({
    clinicName: 'Itahari Smile Dental',
    city: 'Itahari',
    doctorName: 'Dr. Rajesh Bhattarai',
    doctorQualification: 'BDS, MDS (Conservative & Endodontics)',
    template: 'oraluxe',
  });

  const dharanWebsite = createDefaultWebsiteConfig({
    clinicName: 'Dharan Dental Care',
    city: 'Dharan',
    doctorName: 'Dr. Sunita Limbu',
    doctorQualification: 'BDS, Orthodontic Fellowship',
    template: 'crains',
  });
  dharanWebsite.doctors[0] = {
    id: 'doc-d1',
    name: 'Dr. Sunita Limbu',
    specialty: 'Orthodontist & Smile Designer',
    qualification: 'BDS, Orthodontic Fellowship',
    photoUrl: PRESET_DOCTOR_PHOTOS[1].url,
  };

  const clinics: Clinic[] = [
    {
      id: 'clinic-itahari',
      slug: 'itahari-smile-dental',
      name: 'Itahari Smile Dental',
      city: 'Itahari',
      address: 'Dharan Road, Ward 6, Itahari, Sunsari',
      phone: '+977 985-2041122',
      doctorName: 'Dr. Rajesh Bhattarai',
      doctorQualification: 'BDS, MDS (Conservative & Endodontics)',
      doctorBio:
        'Specialist in painless root canal therapy, cosmetic composite restorations, and preventive family dentistry serving Eastern Nepal since 2018.',
      timing: 'Sun–Fri · 9:00 AM – 6:30 PM (Sat 10 AM – 2 PM)',
      status: 'Trial',
      trialEndsAt: addDaysIso(11),
      autoSmsEnabled: true,
      treatments: DEFAULT_TREATMENTS.map((t) => ({ ...t })),
      websiteConfig: itahariWebsite,
      createdAt: addDaysIso(-3),
    },
    {
      id: 'clinic-dharan',
      slug: 'dharan-dental-care',
      name: 'Dharan Dental Care',
      city: 'Dharan',
      address: 'Bhanu Chowk, Ward 2, Dharan, Sunsari',
      phone: '+977 984-2198833',
      doctorName: 'Dr. Sunita Limbu',
      doctorQualification: 'BDS, Orthodontic Fellowship',
      doctorBio:
        'Focused on orthodontic braces, clear aligners, and gentle pediatric & adult dental care right at the heart of Dharan.',
      timing: 'Sun–Fri · 8:30 AM – 6:00 PM',
      status: 'Active',
      trialEndsAt: addDaysIso(-10),
      paidUntil: addDaysIso(24),
      autoSmsEnabled: true,
      treatments: [
        {
          id: 'td-scaling',
          name: 'Scaling & Polishing',
          description: 'Gentle ultrasonic plaque cleaning & stain removal.',
          priceNpr: 1500,
          durationMin: 30,
        },
        {
          id: 'td-filling',
          name: 'Composite Tooth Filling',
          description: 'Tooth-colored aesthetic composite bonding.',
          priceNpr: 2200,
          durationMin: 35,
        },
        {
          id: 'td-rct',
          name: 'Root Canal Treatment (RCT)',
          description: 'Painless rotary root canal therapy.',
          priceNpr: 8500,
          durationMin: 60,
        },
        {
          id: 'td-braces',
          name: 'Orthodontic Braces',
          description: 'Precision metal & ceramic braces with monthly installments.',
          priceNpr: 45000,
          durationMin: 45,
        },
      ],
      websiteConfig: dharanWebsite,
      createdAt: addDaysIso(-24),
    },
  ];

  const users: User[] = [
    {
      id: 'user-itahari',
      email: 'clinic@itaharidental.com',
      password: 'password123',
      role: 'clinic_owner',
      name: 'Dr. Rajesh Bhattarai',
      clinicId: 'clinic-itahari',
    },
    {
      id: 'user-dharan',
      email: 'clinic@dharandental.com',
      password: 'password123',
      role: 'clinic_owner',
      name: 'Dr. Sunita Limbu',
      clinicId: 'clinic-dharan',
    },
    {
      id: 'user-superadmin',
      email: 'admin@dentalsaas.com.np',
      password: 'admin123',
      role: 'super_admin',
      name: 'Platform Administrator',
    },
  ];

  const patients: Patient[] = [
    {
      id: 'pat-1',
      clinicId: 'clinic-itahari',
      name: 'Aarav Adhikari',
      phone: '9842011223',
      age: 29,
      gender: 'Male',
      address: 'Halgada, Itahari-4, Sunsari',
      bloodPressure: '118/78 mmHg',
      allergies: 'None reported',
      oralCheck: 'Mild gingival inflammation near lower anterior; deep occlusal caries on #16.',
      lastVisitDate: today,
      recallType: 'None',
      teeth: {
        16: {
          toothNumber: 16,
          status: 'Caries',
          treatmentStatus: 'Pending',
          notes: 'Deep occlusal caries, advise composite restoration or RCT assessment.',
          updatedAt: today,
        },
        36: {
          toothNumber: 36,
          status: 'Tooth Filling',
          treatmentStatus: 'Done',
          notes: 'Class I composite restoration completed and polished.',
          updatedAt: pastDate6Mo,
        },
      },
      timeline: [
        {
          id: 'tl-1',
          toothNumber: 16,
          toothName: FDI_TOOTH_NAMES[16],
          condition: 'Caries',
          status: 'Pending',
          notes: 'Deep occlusal caries, advise composite restoration or RCT assessment.',
          date: today,
        },
        {
          id: 'tl-2',
          toothNumber: 36,
          toothName: FDI_TOOTH_NAMES[36],
          condition: 'Tooth Filling',
          status: 'Done',
          notes: 'Class I composite restoration completed and polished.',
          date: pastDate6Mo,
        },
      ],
      prescriptionMedications:
        'Tab. Ibuprofen 400mg SOS for pain · Chlorhexidine 0.2% mouthwash BD × 7 days',
    },
    {
      id: 'pat-2',
      clinicId: 'clinic-itahari',
      name: 'Prakriti Thapa',
      phone: '9815300441',
      age: 22,
      gender: 'Female',
      address: 'Tarahara, Itahari-20, Sunsari',
      bloodPressure: '112/72 mmHg',
      allergies: 'No known drug allergies',
      oralCheck: 'Fixed MBT brackets upper & lower arch; good plaque control.',
      lastVisitDate: pastDate1Mo,
      recallType: 'Monthly Braces Tightening',
      nextRecallDate: today,
      teeth: {
        22: {
          toothNumber: 22,
          status: 'Healthy',
          treatmentStatus: 'Done',
          notes: 'Orthodontic bracket bonded; alignment progressing well.',
          updatedAt: pastDate1Mo,
        },
        46: {
          toothNumber: 46,
          status: 'RCT',
          treatmentStatus: 'Done',
          notes: 'Obturation completed cleanly; PFM crown advised post-ortho.',
          updatedAt: pastDate6Mo,
        },
      },
      timeline: [
        {
          id: 'tl-3',
          toothNumber: 22,
          toothName: FDI_TOOTH_NAMES[22],
          condition: 'Healthy',
          status: 'Done',
          notes: 'Orthodontic bracket bonded; alignment progressing well.',
          date: pastDate1Mo,
        },
        {
          id: 'tl-4',
          toothNumber: 46,
          toothName: FDI_TOOTH_NAMES[46],
          condition: 'RCT',
          status: 'Done',
          notes: 'Obturation completed cleanly; PFM crown advised post-ortho.',
          date: pastDate6Mo,
        },
      ],
      prescriptionMedications:
        'Orthodontic relief wax PRN · Interdental proxy brush after meals',
    },
    {
      id: 'pat-3',
      clinicId: 'clinic-itahari',
      name: 'Bishal Karki',
      phone: '9804311889',
      age: 41,
      gender: 'Male',
      address: 'Kheti Khola, Itahari-9, Sunsari',
      bloodPressure: '126/82 mmHg',
      allergies: 'Sulfa drugs',
      oralCheck: 'Calculus deposits on lingual lower incisors; scaling completed.',
      lastVisitDate: pastDate6Mo,
      recallType: '6-Month Scaling',
      nextRecallDate: today,
      teeth: {
        14: {
          toothNumber: 14,
          status: 'Crown/Extraction',
          treatmentStatus: 'Done',
          notes: 'Zirconia crown seated with tight proximal contact.',
          updatedAt: pastDate6Mo,
        },
        26: {
          toothNumber: 26,
          status: 'RCT',
          treatmentStatus: 'Done',
          notes: 'Three-canal endodontic therapy completed.',
          updatedAt: pastDate6Mo,
        },
      },
      timeline: [
        {
          id: 'tl-5',
          toothNumber: 14,
          toothName: FDI_TOOTH_NAMES[14],
          condition: 'Crown/Extraction',
          status: 'Done',
          notes: 'Zirconia crown seated with tight proximal contact.',
          date: pastDate6Mo,
        },
        {
          id: 'tl-6',
          toothNumber: 26,
          toothName: FDI_TOOTH_NAMES[26],
          condition: 'RCT',
          status: 'Done',
          notes: 'Three-canal endodontic therapy completed.',
          date: pastDate6Mo,
        },
      ],
    },
    {
      id: 'pat-4',
      clinicId: 'clinic-itahari',
      name: 'Srijana Tamang',
      phone: '9862109452',
      age: 34,
      gender: 'Female',
      address: 'Khanar, Itahari-12, Sunsari',
      bloodPressure: '116/76 mmHg',
      allergies: 'None',
      oralCheck: 'Routine 6-month prophylaxis due.',
      lastVisitDate: pastDate6Mo,
      recallType: '6-Month Scaling',
      nextRecallDate: today,
      teeth: {
        11: {
          toothNumber: 11,
          status: 'Tooth Filling',
          treatmentStatus: 'Done',
          notes: 'Mesial aesthetic composite build-up.',
          updatedAt: pastDate6Mo,
        },
      },
      timeline: [
        {
          id: 'tl-7',
          toothNumber: 11,
          toothName: FDI_TOOTH_NAMES[11],
          condition: 'Tooth Filling',
          status: 'Done',
          notes: 'Mesial aesthetic composite build-up.',
          date: pastDate6Mo,
        },
      ],
    },
    {
      id: 'pat-d1',
      clinicId: 'clinic-dharan',
      name: 'Nabin Rai',
      phone: '9852066771',
      age: 26,
      gender: 'Male',
      address: 'Putali Line, Dharan-12',
      bloodPressure: '120/80 mmHg',
      allergies: 'None',
      oralCheck: 'Active elastic chain on upper arch.',
      lastVisitDate: today,
      recallType: 'Monthly Braces Tightening',
      nextRecallDate: today,
      teeth: {
        12: {
          toothNumber: 12,
          status: 'Healthy',
          treatmentStatus: 'Done',
          notes: 'Active elastic chain placed.',
          updatedAt: today,
        },
      },
      timeline: [
        {
          id: 'tl-d1',
          toothNumber: 12,
          toothName: FDI_TOOTH_NAMES[12],
          condition: 'Healthy',
          status: 'Done',
          notes: 'Active elastic chain placed.',
          date: today,
        },
      ],
    },
  ];

  const appointments: Appointment[] = [
    {
      id: 'RES-1042',
      clinicId: 'clinic-itahari',
      patientId: 'pat-1',
      patientName: 'Aarav Adhikari',
      patientPhone: '9842011223',
      doctorName: 'Dr. Rajesh Bhattarai',
      treatmentName: 'Composite Tooth Filling',
      treatmentPriceNpr: 2000,
      date: today,
      time: '10:30 AM',
      status: 'In Chair',
      billStatus: 'UNPAID',
      source: 'Online',
      clinicalNotes: 'Occlusal cavity #16 prepped for A2 shade composite.',
      xrayNotes: [
        {
          id: 'xr-1',
          title: 'IOPAR Periapical X-Ray (#16)',
          date: today,
          note: 'Caries approaching dentin; no periapical radiolucency detected.',
        },
      ],
      createdAt: addDaysIso(-1),
    },
    {
      id: 'RES-1043',
      clinicId: 'clinic-itahari',
      patientId: 'pat-2',
      patientName: 'Prakriti Thapa',
      patientPhone: '9815300441',
      doctorName: 'Dr. Ashmita Gurung',
      treatmentName: 'Orthodontic Braces',
      treatmentPriceNpr: 5000,
      date: today,
      time: '11:30 AM',
      status: 'Waiting',
      billStatus: 'UNPAID',
      source: 'Online',
      clinicalNotes: 'Monthly 0.019x0.025 SS archwire check and ligature change.',
      xrayNotes: [],
      createdAt: addDaysIso(-1),
    },
    {
      id: 'RES-1041',
      clinicId: 'clinic-itahari',
      patientId: 'pat-3',
      patientName: 'Bishal Karki',
      patientPhone: '9804311889',
      doctorName: 'Dr. Rajesh Bhattarai',
      treatmentName: 'Scaling & Polishing',
      treatmentPriceNpr: 1500,
      date: today,
      time: '09:30 AM',
      status: 'Completed',
      billStatus: 'PAID',
      source: 'Walk-in',
      clinicalNotes: 'Full mouth ultrasonic scaling + prophy paste polish.',
      xrayNotes: [],
      createdAt: addDaysIso(0),
    },
    {
      id: 'RES-1044',
      clinicId: 'clinic-itahari',
      patientId: 'pat-4',
      patientName: 'Srijana Tamang',
      patientPhone: '9862109452',
      doctorName: 'Dr. Rajesh Bhattarai',
      treatmentName: 'Root Canal Treatment (RCT)',
      treatmentPriceNpr: 8000,
      date: tomorrow,
      time: '02:00 PM',
      status: 'Action Required',
      billStatus: 'UNPAID',
      source: 'Online',
      clinicalNotes: 'Confirm working length radiograph before obturation.',
      xrayNotes: [],
      createdAt: addDaysIso(0),
    },
    {
      id: 'RES-2011',
      clinicId: 'clinic-dharan',
      patientId: 'pat-d1',
      patientName: 'Nabin Rai',
      patientPhone: '9852066771',
      doctorName: 'Dr. Sunita Limbu',
      treatmentName: 'Orthodontic Braces',
      treatmentPriceNpr: 4500,
      date: today,
      time: '11:00 AM',
      status: 'Waiting',
      billStatus: 'UNPAID',
      source: 'Online',
      clinicalNotes: 'Space closure check.',
      xrayNotes: [],
      createdAt: addDaysIso(0),
    },
  ];

  const installments: InstallmentPlan[] = [
    {
      id: 'inst-1',
      clinicId: 'clinic-itahari',
      patientId: 'pat-2',
      patientName: 'Prakriti Thapa',
      patientPhone: '9815300441',
      treatmentName: 'Orthodontic Braces (Full Arch)',
      totalFeeNpr: 45000,
      paidNpr: 25000,
      createdAt: pastDate1Mo,
      payments: [
        {
          id: 'pay-1',
          amountNpr: 15000,
          date: pastDate6Mo,
          method: 'eSewa',
          note: 'Initial bonding deposit',
        },
        {
          id: 'pay-2',
          amountNpr: 10000,
          date: pastDate1Mo,
          method: 'Cash',
          note: '2nd monthly tightening installment',
        },
      ],
    },
    {
      id: 'inst-2',
      clinicId: 'clinic-itahari',
      patientId: 'pat-3',
      patientName: 'Bishal Karki',
      patientPhone: '9804311889',
      treatmentName: 'Root Canal Treatment + Crown (Tooth #26)',
      totalFeeNpr: 14000,
      paidNpr: 8000,
      createdAt: pastDate6Mo,
      payments: [
        {
          id: 'pay-3',
          amountNpr: 8000,
          date: pastDate6Mo,
          method: 'Khalti',
          note: 'RCT completion payment',
        },
      ],
    },
    {
      id: 'inst-d1',
      clinicId: 'clinic-dharan',
      patientId: 'pat-d1',
      patientName: 'Nabin Rai',
      patientPhone: '9852066771',
      treatmentName: 'Orthodontic Braces',
      totalFeeNpr: 45000,
      paidNpr: 20000,
      createdAt: pastDate1Mo,
      payments: [
        {
          id: 'pay-d1',
          amountNpr: 20000,
          date: pastDate1Mo,
          method: 'Cash',
          note: 'Initial braces setup',
        },
      ],
    },
  ];

  const smsLogs: SmsLog[] = [
    {
      id: 'sms-1',
      clinicId: 'clinic-itahari',
      patientId: 'pat-2',
      patientName: 'Prakriti Thapa',
      patientPhone: '9815300441',
      recallType: 'Monthly Braces Tightening',
      message:
        'Namaste Prakriti ji, Itahari Smile Dental bata tapai ko monthly braces tightening ko samay bhayeko chha. Call: 9852041122.',
      sentAt: addDaysIso(-2),
      channel: 'Auto',
    },
  ];

  return { users, clinics, patients, appointments, installments, smsLogs };
}

export function loadDatabase(): SaasDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SaasDatabase;
    parsed.clinics = parsed.clinics.map((c) =>
      c.websiteConfig
        ? c
        : {
            ...c,
            websiteConfig: createDefaultWebsiteConfig({
              clinicName: c.name,
              city: c.city,
              doctorName: c.doctorName,
              doctorQualification: c.doctorQualification,
            }),
          }
    );
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveDatabase(db: SaasDatabase): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export function buildNewClinicBundle(
  input: {
    clinicName: string;
    city: CityOption;
    doctorName: string;
    doctorQualification: string;
    email: string;
    password: string;
    phone?: string;
  },
  db: SaasDatabase
): { clinic: Clinic; user: User } {
  const clinicId = `clinic-${Date.now()}`;
  const slug = generateUniqueSlug(input.clinicName, db.clinics);
  const clinicName = input.clinicName.trim();
  const doctorName = input.doctorName.trim();
  const doctorQualification = input.doctorQualification.trim() || 'BDS';

  const clinic: Clinic = {
    id: clinicId,
    slug,
    name: clinicName,
    city: input.city,
    address: `Main Chowk, ${input.city}, Koshi Province`,
    phone: input.phone?.trim() || '+977 980-0000000',
    doctorName,
    doctorQualification,
    doctorBio: `${doctorName} (${doctorQualification}) provides modern, gentle dental care and digital treatment planning in ${input.city}.`,
    timing: 'Sun–Fri · 9:00 AM – 6:00 PM',
    status: 'Trial',
    trialEndsAt: addDaysIso(14),
    autoSmsEnabled: true,
    treatments: DEFAULT_TREATMENTS.map((t) => ({ ...t })),
    websiteConfig: createDefaultWebsiteConfig({
      clinicName,
      city: input.city,
      doctorName,
      doctorQualification,
      template: 'oraluxe',
    }),
    createdAt: new Date().toISOString(),
  };

  const user: User = {
    id: `user-${Date.now()}`,
    email: input.email.trim().toLowerCase(),
    password: input.password,
    role: 'clinic_owner',
    name: doctorName,
    clinicId,
  };

  return { clinic, user };
}
