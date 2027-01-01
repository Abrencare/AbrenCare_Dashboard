import { KEY, byId } from '../data.js';

export function clone(value) {
  return structuredClone(value);
}

export function persist(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore quota errors */
  }
}

export function noteOf(state, id) {
  if (!state.notes[id]) state.notes[id] = { subjective: '', objective: '', assessment: '', plan: '', signed: false, summary: '', released: false };
  return state.notes[id];
}

export function makeFollowup(state, pid, detail, title = 'Arrange medical follow-up', due = '2026-12-10', patientById = byId) {
  const patient = patientById(pid);
  const followup = {
    id: 'FU-' + String(Date.now()).slice(-8),
    pid,
    service: patient?.service || 'family',
    title,
    detail,
    owner: 'Linda Parker',
    due,
    status: 'Assigned to coordinator',
    result: '',
    doctorReview: '',
    created: '2026-12-05',
  };
  state.followups.unshift(followup);
  return followup;
}
