import { SERVICES, STAFF } from './portals.js';

export function serviceName(service) {
  return SERVICES[service] || service;
}

export function staffName(id) {
  return STAFF.find((person) => person.id === id)?.name || (id ? id : 'Unassigned');
}

export function money(amount) {
  return `ETB ${Number(amount || 0).toLocaleString('en-US')}`;
}

export function badgeTone(value) {
  const text = String(value || '');
  if (/miss|urgent|overdue|refused|denied|failed|blocked/i.test(text)) return 'danger';
  if (/pending|await|needs|unverified|review|reported|draft|issued|sent|new|open|not recorded|not ready/i.test(text)) return 'warn';
  if (/approved|active|paid|complete|verified|confirmed|signed|resolved|matched|ready|acknowledged/i.test(text)) return 'ok';
  return 'gray';
}

export function personById(db, id) {
  return db.patients.find((patient) => patient.id === id);
}

export function customerById(db, id) {
  return db.customers.find((customer) => customer.id === id);
}

export function patientName(db, id) {
  return personById(db, id)?.name || 'Unknown';
}

export function cloneDb(db) {
  return JSON.parse(JSON.stringify(db));
}

export function matches(search, ...terms) {
  if (!search) return true;
  return terms.join(' ').toLowerCase().includes(search.toLowerCase().trim());
}

export function nowLabel() {
  return new Date().toLocaleString('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    hour12: false,
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
