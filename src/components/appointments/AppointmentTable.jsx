import { useDoctor } from '../../hooks/useDoctor.js';
import { fmtDate } from '../../data.js';
import { Badge, Btn, ServiceBadge } from '../ui.jsx';

export function AppointmentTable({ appointments }) {
  const {
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  return (
    <div className="card">
      <div className="tablewrap">
        <table className="table">
          <thead>
            <tr>
              <th>PATIENT</th>
              <th>SERVICE</th>
              <th>APPOINTMENT</th>
              <th>DATE / EAT</th>
              <th>DOCTOR STATUS</th>
              <th>NEXT STEP</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="name">{byId(a.pid).name}</div>
                  <small>{a.id}</small>
                </td>
                <td><ServiceBadge service={a.service} /></td>
                <td>
                  {a.type}
                  <small>{a.channel}</small>
                </td>
                <td>
                  {fmtDate(a.date)}
                  <small>{a.time} EAT</small>
                </td>
                <td><Badge>{a.status}</Badge></td>
                <td>
                  {a.service === 'digital' && a.status === 'Confirmed'
                    ? <Btn label="Open room" cls="blue small" onClick={() => act('room', a.id)} />
                    : <Btn label={a.status === 'Time proposed' ? 'Review time' : 'Open details'} cls="small" onClick={() => act('openAppointment', a.id)} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
