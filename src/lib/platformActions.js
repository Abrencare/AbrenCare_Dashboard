import { cloneDb, nowLabel, patientName, staffName } from '../platform/helpers.js';

export function createPlatformActions({ db, setDb, ui, setUi, setOverlay, notify, portal }) {
  const persist = (next) => {
    setDb(next);
    try {
      localStorage.setItem('abrencare-platform-v1', JSON.stringify(next));
    } catch { /* ignore */ }
  };

  const mutate = (fn, message) => {
    const next = cloneDb(db);
    fn(next);
    next.audit.unshift({ at: nowLabel(), who: portal, what: message });
    persist(next);
    if (message) notify(message);
  };

  const open = (kind, id) => setOverlay({ kind, id, tab: 'overview' });

  const act = (action, id = '') => {
    if (action === 'nav') {
      setUi((prev) => ({
        ...prev,
        page: id,
        search: '',
        navOpen: false,
        focusPatient: id === 'chart' ? prev.focusPatient : prev.focusPatient,
      }));
      setOverlay(null);
      return;
    }
    if (action === 'toggleNav') {
      setUi((prev) => ({ ...prev, navOpen: !prev.navOpen }));
      return;
    }
    if (action === 'closeNav') {
      setUi((prev) => ({ ...prev, navOpen: false }));
      return;
    }
    if (action === 'filter') {
      setUi((prev) => ({ ...prev, filter: id }));
      return;
    }
    if (action === 'search') {
      setUi((prev) => ({ ...prev, search: id }));
      return;
    }
    if (action === 'invoiceFilter' || action === 'oversightFilter' || action === 'recordType' || action === 'mailFolder' || action === 'patientTab' || action === 'serviceTab' || action === 'patientSection' || action === 'phoneTab' || action === 'rxPatient' || action === 'focusPatient') {
      setUi((prev) => ({ ...prev, [action]: id, mailId: action === 'mailFolder' ? null : prev.mailId }));
      return;
    }
    if (action === 'availabilityKind') {
      setUi((prev) => ({ ...prev, availabilityType: id }));
      return;
    }
    if (action === 'recordPatient') {
      setUi((prev) => ({
        ...prev,
        recordPatient: id,
        focusPatient: id,
        page: portal === 'doctor' ? 'medical' : prev.page,
        patientSection: portal === 'doctor' ? 'overview' : prev.patientSection,
      }));
      setOverlay(null);
      return;
    }
    if (action === 'mailOpen') {
      setUi((prev) => ({ ...prev, mailId: id }));
      mutate((next) => {
        const mail = next.messages.find((item) => item.id === id);
        if (mail) mail.unread = false;
      });
      return;
    }
    if (action === 'mailStar') {
      mutate((next) => {
        const mail = next.messages.find((item) => item.id === id);
        if (mail) mail.starred = !mail.starred;
      }, 'Message updated.');
      return;
    }
    if (action === 'open') {
      const [kind, target] = id.includes(':') ? id.split(':') : [id, ''];
      if (kind === 'chart') {
        if (portal === 'doctor') {
          setUi((prev) => ({ ...prev, page: 'medical', focusPatient: target, patientSection: 'overview' }));
          return;
        }
        setUi((prev) => ({ ...prev, page: 'chart', focusPatient: target }));
        return;
      }
      if (kind === 'visitwork') {
        setUi((prev) => ({ ...prev, page: 'visitwork', focusVisit: target }));
        return;
      }
      open(kind, target);
      return;
    }
    if (action === 'close') {
      setOverlay(null);
      return;
    }
    if (action === 'assignVisit') {
      mutate((next) => {
        const visit = next.visits.find((item) => item.id === (overlayId(id) || id));
        if (!visit) return;
        visit.staff = id.includes(':') ? id.split(':')[1] : 'sarah';
        visit.status = 'Assigned';
      }, 'Staff assigned to the visit.');
      setOverlay(null);
      return;
    }
    if (action === 'confirmVisit') {
      mutate((next) => {
        const visit = next.visits.find((item) => item.id === id);
        if (visit) visit.status = 'Confirmed';
      }, 'Visit confirmed.');
      return;
    }
    if (action === 'nurseVisit') {
      mutate((next) => {
        const visit = next.visits.find((item) => item.id === id);
        if (!visit) return;
        visit.status = visit.status === 'In progress' ? 'Completed' : 'In progress';
      }, 'Visit status updated.');
      return;
    }
    if (action === 'submitReport') {
      mutate((next) => {
        const report = next.reports.find((item) => item.id === id);
        if (report) {
          report.status = 'Submitted';
          report.doctorReview = 'Needs review';
        }
      }, 'Nursing report submitted for doctor review.');
      return;
    }
    if (action === 'recordMed') {
      mutate((next) => {
        const check = next.medchecks.find((item) => item.id === id);
        if (check) check.status = 'Reported taken';
      }, 'Medication outcome recorded.');
      setOverlay(null);
      return;
    }
    if (action === 'ackHandover') {
      mutate((next) => {
        const handover = next.handovers.find((item) => item.id === id);
        if (handover) handover.status = 'Acknowledged';
      }, 'Handover acknowledged.');
      return;
    }
    if (action === 'actContact') {
      mutate((next) => {
        const request = next.requests.find((item) => item.id === id);
        if (!request) return;
        request.status = request.status === 'New' ? 'Awaiting assessment' : request.status;
        request.owner = request.owner === 'Unassigned' ? 'Linda Parker' : request.owner;
        request.history.unshift(['Today', 'First contact recorded']);
      }, 'First contact recorded.');
      return;
    }
    if (action === 'arrangeAssessment') {
      mutate((next) => {
        const request = next.requests.find((item) => item.id === id);
        if (request) {
          request.assessment = 'Scheduled';
          request.status = 'Awaiting assessment';
          request.history.unshift(['Today', 'Assessment arranged']);
        }
      }, 'Assessment arranged.');
      return;
    }
    if (action === 'sendProposal') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (plan) plan.status = 'Proposal sent';
      }, 'Private proposal sent to the customer.');
      return;
    }
    if (action === 'approveCustomer') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (!plan) return;
        plan.customer = true;
        plan.status = 'Setup pending';
      }, 'Proposal approved.');
      return;
    }
    if (action === 'approveClinical') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (plan) plan.clinical = true;
      }, 'Clinical scope approved.');
      return;
    }
    if (action === 'approveFinance') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (plan) plan.finance = true;
      }, 'Private terms approved.');
      return;
    }
    if (action === 'readyPlan') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (plan) plan.operationallyReady = true;
      }, 'Plan marked operationally ready.');
      return;
    }
    if (action === 'activatePlan') {
      mutate((next) => {
        const plan = next.plans.find((item) => item.id === id);
        if (plan) plan.status = 'Active';
      }, 'Care plan activated.');
      return;
    }
    if (action === 'verifyPayment') {
      mutate((next) => {
        const payment = next.payments.find((item) => item.id === id);
        if (payment) payment.status = 'Verified';
      }, 'Payment verified.');
      return;
    }
    if (action === 'matchPayment') {
      mutate((next) => {
        const payment = next.payments.find((item) => item.id === id);
        if (!payment) return;
        payment.reconciled = true;
        const invoice = next.invoices.find((item) => item.id === payment.invoiceId);
        if (invoice && payment.status === 'Verified') invoice.status = 'Paid';
        const bank = next.bankLines.find((line) => line.reference === payment.reference || line.amount === payment.amount);
        if (bank) {
          bank.status = 'Matched';
          bank.matchedInvoice = payment.invoiceId;
        }
      }, 'Payment matched to the invoice.');
      return;
    }
    if (action === 'matchBank') {
      mutate((next) => {
        const line = next.bankLines.find((item) => item.id === id);
        if (line) {
          line.status = 'Matched';
          line.matchedInvoice = line.matchedInvoice || next.invoices.find((invoice) => invoice.amount === line.amount)?.id || '';
        }
      }, 'Statement line matched.');
      return;
    }
    if (action === 'approveRefund') {
      mutate((next) => {
        const refund = next.refunds.find((item) => item.id === id);
        if (refund) refund.status = 'Approved';
      }, 'Refund decision recorded.');
      return;
    }
    if (action === 'confirmBooking') {
      mutate((next) => {
        const visit = next.visits.find((item) => item.id === id);
        if (visit && visit.doctorConfirmed) visit.status = 'Confirmed';
      }, visitConfirmedMessage(db, id));
      return;
    }
    if (action === 'slot') {
      const [kind, date, time] = id.split('|');
      mutate((next) => {
        next.doctorSlots = next.doctorSlots || { video: {}, visit: {} };
        next.doctorSlots[kind] = next.doctorSlots[kind] || {};
        const key = `${date}|${time}`;
        next.doctorSlots[kind][key] = !next.doctorSlots[kind][key];
      }, 'Availability updated.');
      return;
    }
    if (action === 'saveNote') {
      const payload = JSON.parse(id);
      mutate((next) => {
        if (payload.id && payload.id !== 'new') {
          const note = next.notes.find((item) => item.id === payload.id);
          if (!note) return;
          note.text = payload.text;
          note.status = payload.status;
          return;
        }
        next.notes.unshift({
          id: `NOTE-${300 + next.notes.length}`,
          patientId: payload.patientId,
          doctor: 'Dr. Samuel Okafor',
          type: payload.type || 'Follow-up consultation',
          text: payload.text,
          status: payload.status,
          date: 'Today',
          reviewStatus: payload.status,
        });
      }, payload.status === 'Signed' ? 'Clinical note signed.' : 'Clinical note saved.');
      setOverlay(null);
      return;
    }
    if (action === 'savePrescription') {
      const payload = JSON.parse(id);
      mutate((next) => {
        next.prescriptions = next.prescriptions || [];
        next.prescriptions.unshift({
          id: `RX-${400 + next.prescriptions.length}`,
          doctor: 'Dr. Samuel Okafor',
          date: 'Today',
          ...payload,
        });
      }, payload.status === 'Signed' ? 'Prescription signed.' : 'Prescription draft saved.');
      return;
    }
    if (action === 'doctorConfirm') {
      mutate((next) => {
        const visit = next.visits.find((item) => item.id === id);
        if (visit) {
          visit.doctorConfirmed = true;
          visit.status = 'Doctor confirmed, payment pending';
        }
      }, 'Doctor confirmed the proposed time.');
      return;
    }
    if (action === 'ackIncident') {
      mutate((next) => {
        const incident = next.incidents.find((item) => item.id === id);
        if (incident) {
          incident.status = 'Being handled';
          incident.owner = incident.owner === 'Unassigned' ? 'Care team' : incident.owner;
          incident.history.push('Owner acknowledged the issue.');
        }
      }, 'Issue acknowledged.');
      return;
    }
    if (action === 'resolveIncident') {
      mutate((next) => {
        const incident = next.incidents.find((item) => item.id === id);
        if (incident) {
          incident.status = 'Resolved';
          incident.outcome = incident.outcome || 'Outcome recorded by the responsible team.';
          incident.history.push('Issue resolved.');
        }
      }, 'Issue resolved.');
      return;
    }
    if (action === 'completeTask') {
      mutate((next) => {
        const task = next.tasks.find((item) => item.id === id);
        if (task) {
          task.status = 'Completed';
          task.outcome = task.outcome || 'Outcome recorded.';
        }
      }, 'Task completed.');
      return;
    }
    if (action === 'mailResolve') {
      mutate((next) => {
        const mail = next.messages.find((item) => item.id === id);
        if (mail) mail.status = 'Resolved';
      }, 'Conversation resolved.');
      return;
    }
    if (action === 'remindOwner' || action === 'escalateItem') {
      mutate((next) => {
        next.oversightLog = next.oversightLog || [];
        next.oversightLog.unshift({
          kind: action === 'remindOwner' ? 'Reminder' : 'Escalation',
          detail: id,
          at: nowLabel(),
        });
      }, action === 'remindOwner' ? 'Reminder sent to the responsible owner.' : 'Outstanding work escalated.');
      return;
    }
    if (action === 'customerSupport') {
      notify('Support request sent to the appropriate team.');
      return;
    }
    if (action === 'selectCustomer') {
      setUi((prev) => ({ ...prev, customerId: id }));
    }
  };

  return act;
}

function overlayId(id) {
  return String(id || '').split(':')[0];
}

function visitConfirmedMessage(db, id) {
  const visit = db.visits.find((item) => item.id === id);
  if (visit && !visit.doctorConfirmed) return 'Doctor confirmation is still required before this booking can be confirmed.';
  return 'Booking confirmed.';
}

export function pageLabel(portal, page, pages) {
  const found = (pages || []).find((item) => item[1] === page);
  if (found) return found[2];
  return ({ chart: 'Patient record', visitwork: 'Nurse visit', settings: 'My Shift & Settings' }[page] || page);
}

export { patientName, staffName };
