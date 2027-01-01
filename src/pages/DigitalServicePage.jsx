import { useDoctor } from '../hooks/useDoctor.js';
import {
  fmtDate,
  timeLabel,
} from '../data.js';
import { Badge, Btn } from '../components/ui.jsx';
import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';
import { ServiceHeader } from '../components/records/ServiceHeader.jsx';

export default function DigitalServicePage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const appointments = S.appointments.filter((a) => a.service === 'digital');
  return (
    <>
      <ServiceHeader service="digital" act={act} />
      <div className="grid split">
        <div className="card">
          <div className="row spread"><h2>Online consultations</h2><Badge type="blue">Video consultations</Badge></div>
          <div className="soft blue">
            <b>Where does the doctor consult online?</b>
            <p style={{ margin: '6px 0 0', fontSize: 12 }}>Right here. Open a confirmed appointment, then click <b>Enter consultation room</b>.</p>
          </div>
          {appointments.map((a) => (
            <div className="listrow" key={a.id}>
              <span className="round">▣</span>
              <div className="info">
                <div className="row" style={{ flexWrap: 'wrap' }}><b>{byId(a.pid).name}</b><Badge>{a.status}</Badge></div>
                <p>{fmtDate(a.date)} · {timeLabel(a.time)} · Online doctor consultation</p>
              </div>
              <div className="tail">
                {a.status === 'Confirmed'
                  ? <Btn label="Enter consultation room" cls="blue small" onClick={() => act('room', a.id)} />
                  : <Btn label="Review time" cls="small" onClick={() => act('openAppointment', a.id)} />}
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Doctor availability</h2>
          <p className="smalltxt">Tell the Booking team when you can work. They confirm bookings with patients.</p>
          <div className="soft blue">
            <div className="row spread"><b>Video appointment hours</b><Badge type="blue">Editable</Badge></div>
            <p className="smalltxt" style={{ margin: '9px 0' }}>Set your available time slots for the coming week.</p>
            <Btn label="Set video availability" cls="blue block" onClick={() => act('availabilityFor', 'video')} />
          </div>
          <div className="divider" />
          <h2>How online booking works</h2>
          <div className="steps">
            {[['1', 'Patient requests a consultation', 'The Booking team receives the request'], ['2', 'Doctor accepts a suitable time', 'Check your availability here'], ['3', 'Booking team confirms the appointment', 'No payment details appear to doctors'], ['4', 'Doctor opens the consultation room', 'Write and sign the consultation note afterward']].map(([n, t, d]) => (
              <div className="step" key={n}><div className="stepno">{n}</div><div><b>{t}</b><p>{d}</p></div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="sectionlabel">After an online visit</div>
      <div className="soft blue">Clinical documentation belongs under <b>Clinical Notes</b>. The patient’s record, past readings and prescriptions are available under <b>Medical Records</b>.</div>
      <div className="row" style={{ margin: '12px 0 20px', flexWrap: 'wrap' }}>
        <Btn label="Open Clinical Notes" onClick={() => act('nav', 'documentation')} />
        <Btn label="Open Medical Records" onClick={() => act('nav', 'records')} />
      </div>
      <div className="sectionlabel">All digital bookings</div>
      <AppointmentTable appointments={appointments} act={act} />
    </>
  );
}
