import {
  AV_DATES,
  AV_TIMES,
} from '../data.js';
import { clone, persist, noteOf, makeFollowup } from './helpers.js';

export function createDoctorActions({
  S,
  setS,
  overlay,
  setOverlay,
  noteDraft,
  setNoteDraft,
  notify,
  patientById,
  persistRemote,
}) {
  const update = (mutator, { closeOverlay = false } = {}) => {
    setS((prev) => {
      const next = clone(prev);
      mutator(next);
      persist(next);
      return next;
    });
    if (closeOverlay) setOverlay(null);
  };

  const navigate = (id) => {
    update((next) => {
      next.page = id;
      if (['appointments', 'patients'].includes(id)) next.filter = 'all';
      if (['family', 'executive'].includes(id)) next.serviceTab = 'overview';
      next.navOpen = false;
    });
    if (id !== 'note') setNoteDraft(null);
    window.scrollTo(0, 0);
  };

  const closeOverlay = () => setOverlay(null);

  const act = (action, id = '') => {
    if (action === 'close' || action === 'overlayClose') return closeOverlay();
    if (action === 'closeNav') return update((next) => { next.navOpen = false; });
    if (action === 'toggleNav') return update((next) => { next.navOpen = !next.navOpen; });
    if (action === 'nav') {
      closeOverlay();
      return navigate(id);
    }
    if (action === 'serviceTab') return update((next) => { next.serviceTab = id; });
    if (action === 'availabilityFor') {
      update((next) => { next.availabilityType = id; });
      return navigate('availability');
    }
    if (action === 'availabilityKind') return update((next) => { next.availabilityType = id; });
    if (action === 'slot') {
      const [kind, date, time] = id.split('|');
      update((next) => { next.availability[kind][date + '|' + time] = !next.availability[kind][date + '|' + time]; });
      persistRemote?.('availability');
      return notify('Availability updated.');
    }
    if (action === 'filter') return update((next) => { next.filter = id; });
    if (action === 'recordsTab') return update((next) => { next.recordsTab = id; next.patientSection = 'clinical'; });
    if (action === 'patientSectionV8') return update((next) => { next.patientSection = id; });
    if (action === 'recordPatient') {
      update((next) => { next.focusPatient = id; next.recordsTab = 'overview'; next.patientSection = 'overview'; });
      closeOverlay();
      return navigate('records');
    }
    if (action === 'patient') {
      update((next) => { next.focusPatient = id; next.patientSection = 'overview'; next.recordsTab = 'vitals'; });
      closeOverlay();
      return navigate('records');
    }
    if (action === 'openPlanFor') {
      const plan = S.clinicalPlans.find((x) => x.pid === id);
      if (plan) {
        setOverlay({ kind: 'plan', id: plan.id });
        return;
      }
      update((next) => { next.focusPatient = id; next.recordsTab = 'plans'; next.patientSection = 'overview'; });
      return navigate('records');
    }
    if (action === 'openReport') return setOverlay({ kind: 'report', id });
    if (action === 'openPrescription') return setOverlay({ kind: 'prescription', id });
    if (action === 'openPlan') return setOverlay({ kind: 'plan', id });
    if (action === 'openAppointment') {
      closeOverlay();
      return setOverlay({ kind: 'appointment', id });
    }
    if (action === 'openTask') {
      closeOverlay();
      return setOverlay({ kind: 'task', id });
    }
    if (action === 'showLab') return setOverlay({ kind: 'lab', id });
    if (action === 'phone') return setOverlay({ kind: 'phone' });
    if (action === 'phoneService') {
      update((next) => { next.phoneService = id; });
      return setOverlay({ kind: 'phone' });
    }
    if (action === 'reply') return setOverlay({ kind: 'reply', id });
    if (action === 'showPatientFollowups') return setOverlay({ kind: 'followups', id });
    if (action === 'openFollowup') return setOverlay({ kind: 'followup', id });
    if (action === 'openNote') {
      const current = S.notes[id] || { subjective: '', objective: '', assessment: '', plan: '', signed: false, summary: '', released: false };
      setNoteDraft({ ...current });
      update((next) => { next.activeAppt = id; });
      closeOverlay();
      return navigate('note');
    }
    if (action === 'room') {
      const appointment = S.appointments.find((a) => a.id === id);
      update((next) => { next.activeAppt = id; });
      if (!appointment || (appointment.status !== 'Confirmed' && appointment.status !== 'Completed')) {
        return notify('Only confirmed appointments can open a consultation room');
      }
      closeOverlay();
      if (appointment.service === 'digital' && !S.preflight[id]) return setOverlay({ kind: 'preflight', id });
      return setOverlay({ kind: 'room', id });
    }
    if (action === 'savePreflight') {
      const checked = ['checkIdentity', 'checkConsent', 'checkContext'].every((k) => document.getElementById(k)?.checked);
      if (!checked) return notify('Complete all three checks first.');
      update((next) => { next.preflight[id] = true; });
      return setOverlay({ kind: 'room', id });
    }
    if (action === 'roomStart') {
      update((next) => { next.roomStarted[id] = true; next.roomEnded[id] = false; });
      persistRemote?.('consultation-start', id);
      return setOverlay({ kind: 'room', id });
    }
    if (action === 'roomEnd') {
      update((next) => { next.roomStarted[id] = false; next.roomEnded[id] = true; });
      persistRemote?.('consultation-complete', id);
      return setOverlay({ kind: 'room', id });
    }
    if (action === 'toggleMic') {
      update((next) => { next.roomMic = !next.roomMic; });
      return setOverlay({ kind: 'room', id: S.activeAppt });
    }
    if (action === 'toggleCam') {
      update((next) => { next.roomCam = !next.roomCam; });
      return setOverlay({ kind: 'room', id: S.activeAppt });
    }
    if (action === 'reportCallIssue') return setOverlay({ kind: 'callIssue', id });
    if (action === 'saveCallIssue') {
      const value = document.getElementById('callIssueText')?.value.trim();
      if ((value || '').length < 12) return notify('Describe the connection problem.');
      update((next) => {
        next.callIssues[id] = { status: 'Reported to Booking', text: value };
        next.roomStarted[id] = false;
      });
      setOverlay({ kind: 'room', id });
      return notify('Connection issue sent to the Booking queue.');
    }
    if (action === 'rejoinCall') {
      update((next) => { next.callIssues[id].status = 'Retrying'; });
      return setOverlay({ kind: 'room', id });
    }
    if (action === 'acceptTime' || action === 'requestTime') {
      const accept = action === 'acceptTime';
      const appointment = S.appointments.find((a) => a.id === id);
      if (!appointment || appointment.status !== 'Time proposed') return;
      if (accept) {
        if (S.timeOff.includes(appointment.date)) return notify('This is a time-off day. Request another appointment time.');
        const kind = appointment.channel === 'Video' ? 'video' : 'visit';
        const mins = (t) => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3, 5), 10);
        const length = kind === 'video' ? S.avRules.videoDuration : S.avRules.visitDuration;
        const buffer = kind === 'visit' ? S.avRules.travelBuffer : 0;
        const start = mins(appointment.time);
        const end = start + length + buffer;
        const clash = S.appointments.some((other) => other.id !== id && other.date === appointment.date && ['Confirmed', 'Completed', 'In progress', 'Doctor accepted'].includes(other.status) && (() => {
          const s = mins(other.time);
          const duration = other.channel === 'Video' ? S.avRules.videoDuration : S.avRules.visitDuration + S.avRules.travelBuffer;
          return start < s + duration && s < end;
        })());
        if (clash) return notify('This appointment overlaps another booking or its travel buffer. Request another time.');
        if (!S.availability[kind][appointment.date + '|' + appointment.time]) return notify('Not in your available hours. Change availability or request another time.');
        if (S.appointments.some((x) => x.id !== id && x.date === appointment.date && x.time === appointment.time && ['Confirmed', 'Completed', 'In progress'].includes(x.status))) {
          return notify('That time is already booked. Request another time.');
        }
      }
      update((next) => {
        const current = next.appointments.find((a) => a.id === id);
        current.status = accept ? 'Doctor accepted' : 'New time requested';
      }, { closeOverlay: true });
      persistRemote?.(accept ? 'appointment-confirm' : 'appointment-reschedule', id);
      return notify(accept ? 'Doctor availability accepted. Booking still needs to confirm.' : 'Booking team asked to offer another time.');
    }
    if (action === 'rxDraft') {
      const value = document.getElementById('rxDecision')?.value.trim();
      if ((value || '').length < 12) return notify('Add a clinical review note first.');
      update((next) => {
        const rx = next.prescriptions.find((x) => x.id === id);
        rx.status = 'Draft';
        rx.review = value;
      }, { closeOverlay: true });
      navigate('prescriptions');
      return notify('Prescription review saved as draft.');
    }
    if (action === 'rxSign') {
      const value = document.getElementById('rxDecision')?.value.trim();
      if ((value || '').length < 25) return notify('Document a complete review decision first.');
      if (!confirm('Sign this prescription?')) return;
      update((next) => {
        const rx = next.prescriptions.find((x) => x.id === id);
        rx.status = 'Signed';
        rx.review = value;
        rx.signedBy = 'Dr. Samuel Okafor';
      }, { closeOverlay: true });
      persistRemote?.('prescription-create', id);
      navigate('prescriptions');
      return notify('Prescription signed.');
    }
    if (action === 'planReview') {
      const value = document.getElementById('planDecision')?.value.trim();
      if ((value || '').length < 18) return notify('Write the clinical review and follow-up.');
      update((next) => {
        const plan = next.clinicalPlans.find((x) => x.id === id);
        plan.status = 'Reviewed';
        plan.review = value;
        plan.author = 'Dr. Samuel Okafor';
        plan.updated = '2026-12-05';
        next.handoffs.push({ patient: plan.pid, from: 'Doctor', to: 'Care Coordinator', title: 'Follow up on clinical care plan', detail: value });
      }, { closeOverlay: true });
      navigate('plans');
      return notify('Clinical review saved with a Care Coordinator task.');
    }
    if (action === 'saveTask') {
      const content = document.getElementById('taskText')?.value.trim() || '';
      const due = document.getElementById('taskDue')?.value || '2026-12-10';
      if (content.length < 18) return notify('Please write a clear decision and follow-up.');
      update((next) => {
        const task = next.tasks.find((t) => t.id === id);
        makeFollowup(next, task.pid, content, 'Arrange follow-up after doctor review', due, patientById);
        task.status = 'Reviewed';
        next.nurseReports.filter((r) => r.taskId === id).forEach((r) => { r.status = 'Reviewed by doctor'; });
        next.reviewHistory.unshift({ task: id, pid: task.pid, author: 'Dr. Samuel Okafor', decision: content });
        next.handoffs.push({ patient: task.pid, from: 'Doctor', to: 'Care Coordinator', title: 'Arrange clinical follow-up', detail: content });
      }, { closeOverlay: true });
      return notify('Clinical review saved. A coordination task was created.');
    }
    if (action === 'completeFollowup') {
      const value = document.getElementById('followupResult')?.value.trim() || '';
      if (value.length < 14) return notify('Add a clear completion note.');
      update((next) => {
        const followup = next.followups.find((x) => x.id === id);
        followup.status = 'Completed by coordinator';
        followup.result = value;
      });
      setOverlay({ kind: 'followup', id });
      return notify('Coordinator completion recorded. Doctor review is next.');
    }
    if (action === 'reviewFollowup') {
      const value = document.getElementById('followupDoctorDecision')?.value.trim() || '';
      if (value.length < 14) return notify('Document the doctor’s review.');
      update((next) => {
        const followup = next.followups.find((x) => x.id === id);
        followup.status = 'Reviewed by doctor';
        followup.doctorReview = value;
      });
      setOverlay({ kind: 'followup', id });
      return notify('Follow-up reviewed.');
    }
    if (action === 'sendReply') {
      const value = document.getElementById('replyText')?.value.trim();
      if (!value || value.length < 4) return notify('Write a reply first.');
      update((next) => {
        const message = next.messages.find((x) => x.id === id);
        next.messages.unshift({ id: 'm' + Date.now(), person: 'Dr. Samuel Okafor', body: value, pid: message.pid, at: 'Just now' });
      }, { closeOverlay: true });
      return notify('Reply saved.');
    }
    if (action === 'saveNote') {
      update((next) => {
        const note = noteOf(next, id);
        const draft = { ...(noteDraft || {}) };
        delete draft.apptId;
        Object.assign(note, draft);
      });
      return notify('Draft saved.');
    }
    if (action === 'signNote') {
      const appointment = S.appointments.find((a) => a.id === id);
      const draft = { ...(noteDraft || S.notes[id] || {}) };
      delete draft.apptId;
      if (draft.signed) return notify('This clinical note is already signed.');
      if (appointment.service === 'digital' && !S.roomEnded[id]) return notify('End the consultation before signing the note.');
      if (['subjective', 'objective', 'assessment', 'plan'].some((k) => (draft[k] || '').trim().length < 8)) {
        return notify('Complete all four clinical note sections before signing.');
      }
      update((next) => {
        const note = noteOf(next, id);
        Object.assign(note, draft, { signed: true });
        const current = next.appointments.find((a) => a.id === id);
        current.status = 'Completed';
        next.handoffs.push({ patient: current.pid, from: 'Doctor', to: 'Care Coordinator', title: 'Follow-up after consultation', detail: note.plan });
        makeFollowup(next, current.pid, note.plan, 'After-consultation follow-up', '2026-12-11', patientById);
      });
      persistRemote?.('appointment-complete', id);
      return notify('Clinical note signed. It is now read-only.');
    }
    if (action === 'releaseSummary') {
      const appointment = S.appointments.find((a) => a.id === id);
      const draft = { ...(noteDraft || S.notes[id] || {}) };
      delete draft.apptId;
      const recipientId = document.getElementById('recipientSelect')?.value;
      const recipient = (S.recipients[appointment.pid] || []).find((r) => r.id === recipientId);
      if (!draft.signed) return notify('Sign the note first.');
      if (!recipient || !recipient.authorized) return notify('Select a verified patient or family recipient.');
      if ((draft.summary || '').trim().length < 15) return notify('Write a clear plain-language summary.');
      if (draft.released) return notify('This update has already been released.');
      update((next) => {
        const note = noteOf(next, id);
        Object.assign(note, draft, { released: true, recipientId: recipient.id, summary: draft.summary });
        next.phoneService = appointment.service;
        next.summaries.unshift({ pid: appointment.pid, service: appointment.service, summary: draft.summary, appt: id, recipientId: recipient.id, recipientName: recipient.name });
      });
      return notify('Update released to ' + recipient.name + '.');
    }
    if (action === 'applyPreset') {
      update((next) => {
        for (const d of AV_DATES) {
          const weekday = [1, 2, 3, 4, 5].includes(new Date(d + 'T12:00:00Z').getUTCDay());
          for (const t of AV_TIMES) {
            next.availability[id][d + '|' + t] = weekday && (id === 'video' ? ['09:00', '14:00'].includes(t) : ['11:30', '16:30'].includes(t)) && !next.timeOff.includes(d);
          }
        }
      });
      persistRemote?.('availability');
      return notify('Recurring hours applied to the week.');
    }
    if (action === 'saveAvRules') {
      update((next) => {
        for (const k of ['videoDuration', 'visitDuration', 'travelBuffer']) next.avRules[k] = Number(document.getElementById(k)?.value || 0);
      });
      persistRemote?.('availability');
      return notify('Appointment lengths and travel buffer saved.');
    }
    if (action === 'addTimeOff') {
      const date = document.getElementById('timeOffDate')?.value;
      if (!AV_DATES.includes(date)) return notify('Select a date in the displayed week.');
      if (S.appointments.some((a) => a.date === date && ['Confirmed', 'Completed', 'In progress'].includes(a.status))) {
        return notify('A confirmed appointment exists on this day. Arrange coverage before blocking it.');
      }
      update((next) => {
        if (!next.timeOff.includes(date)) next.timeOff.push(date);
        for (const kind of ['video', 'visit']) for (const t of AV_TIMES) next.availability[kind][date + '|' + t] = false;
      });
      persistRemote?.('availability');
      return notify('Time off saved.');
    }
    if (action === 'removeTimeOff') {
      update((next) => { next.timeOff = next.timeOff.filter((d) => d !== id); });
      persistRemote?.('availability');
      return notify('Time off removed. You can reopen available hours.');
    }
    if (action === 'switchLead') {
      update((next) => {
        next.lead = !next.lead;
        next.page = next.lead ? 'lead' : 'today';
      });
      return notify(S.lead ? 'Returned to Doctor workspace.' : 'Clinical Lead workspace opened.');
    }
  };

  const setSearch = (value) => update((next) => { next.search = value; });
  const setFocus = (id) => update((next) => { next.focusPatient = id; next.recordsTab = 'overview'; next.patientSection = 'overview'; });

  return { update, navigate, closeOverlay, act, setSearch, setFocus, overlay };
}
