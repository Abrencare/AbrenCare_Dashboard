import seed from './seed.json';

export const STAFF = seed.STAFF;
export const SERVICES = seed.SERVICES;
export const FIXED_DATE = seed.FIXED_DATE;
export const ROLE_PAGES = seed.PAGES;
export const ROLE_NAMES = seed.ROLE_NAMES;
export const SEED_DB = seed.db;

export const PORTALS = [
  {
    id: 'coordinator',
    name: 'Care Coordinator',
    person: 'Linda Parker',
    title: 'Care Coordinator',
    desc: 'Requests, assessments, proposals, visits and follow-up.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'doctor',
    name: 'Doctor',
    person: 'Dr. Samuel Okafor',
    title: 'Doctor · General Medicine',
    desc: 'Assigned patients, consultations, notes and prescriptions.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'nurse',
    name: 'Nurse',
    person: 'Sarah Anderson',
    title: 'Nurse · Day shift',
    desc: 'Assigned visits, observations, medication checks and handover.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'operations',
    name: 'Operations Manager',
    person: 'Operations Manager',
    title: 'Service operations',
    desc: 'Coverage, missed visits, readiness and quality.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'finance',
    name: 'Finance Officer',
    person: 'Finance Officer',
    title: 'Billing and reconciliation',
    desc: 'Agreements, invoices, payments, refunds and reports.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'bookings',
    name: 'Support & Bookings',
    person: 'Digital Bookings',
    title: 'Customer support and bookings',
    desc: 'Consultation requests, availability and customer messages.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'admin',
    name: 'System Administrator',
    person: 'System Administrator',
    title: 'Technical administration',
    desc: 'Staff accounts, permissions, audit history and integrations.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
  {
    id: 'leadership',
    name: 'Leadership Overview',
    person: 'Leadership Overview',
    title: 'Business overview',
    desc: 'Service delivery, quality and financial summary.',
    brand: 'ETHIOPIA · CARE CONNECTED',
  },
];

export function isPortalId(id) {
  return PORTALS.some((portal) => portal.id === id);
}

export function portalById(id) {
  return PORTALS.find((portal) => portal.id === id) || PORTALS[0];
}

export function cloneSeed() {
  return JSON.parse(JSON.stringify(SEED_DB));
}
