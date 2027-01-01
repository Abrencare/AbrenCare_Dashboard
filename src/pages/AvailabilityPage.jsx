import { useDoctor } from '../hooks/useDoctor.js';
import {
  AV_DATES,
  AV_TIMES,
  fmtDate,
} from '../data.js';
import { Badge, Btn, PageHead } from '../components/ui.jsx';

export default function AvailabilityPage() {
  const {
    S,
    act,
  } = useDoctor();

  const kind = S.availabilityType;
  const current = S.appointments.filter((a) => ['Confirmed', 'Completed', 'In progress'].includes(a.status));
  return (
    <>
      <PageHead title="My Availability" desc="Choose the times you are available. The Booking team uses these times to arrange appointments." action={<Btn label="Digital Consultation" cls="blue" onClick={() => act('nav', 'digital')} />} />
      <div className="grid split">
        <div className="card">
          <div className="row spread">
            <div>
              <h2>Week of 7–13 December 2026</h2>
              <p className="smalltxt">Tap a time slot to mark it available or unavailable. Ethiopia time (EAT).</p>
            </div>
            <Badge type="blue">Current week</Badge>
          </div>
          <div className="tabs">
            <button className={`tab ${kind === 'video' ? 'on' : ''}`} onClick={() => act('availabilityKind', 'video')}>Video consultations</button>
            <button className={`tab ${kind === 'visit' ? 'on' : ''}`} onClick={() => act('availabilityKind', 'visit')}>Home / office visits</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <div className="availability">
              <div className="avh">TIME</div>
              {AV_DATES.map((d) => (
                <div className="avh" key={d}><b>{fmtDate(d).split(' ')[0]}</b>{fmtDate(d).split(' ').slice(1).join(' ')}</div>
              ))}
              {AV_TIMES.map((time) => (
                <div key={time} style={{ display: 'contents' }}>
                  <div className="avtime">{time} EAT</div>
                  {AV_DATES.map((date) => {
                    const assigned = current.find((a) => a.date === date && a.time === time);
                    const on = S.availability[kind][date + '|' + time];
                    return (
                      <button key={date + time} className={`avslot ${assigned ? 'booked' : on ? 'yes' : ''}`} disabled={!!assigned} title={assigned ? 'Existing confirmed appointment' : undefined} onClick={() => act('slot', `${kind}|${date}|${time}`)}>
                        {assigned ? 'Booked' : on ? 'Available' : 'Unavailable'}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="subline">Green = available · Grey = unavailable · Blue = already booked (locked)</p>
        </div>
        <div className="card">
          <h2>What this means</h2>
          <div className="steps">
            <div className="step"><div className="stepno">1</div><div><b>You set available times</b><p>Video and in-person availability are separate.</p></div></div>
            <div className="step"><div className="stepno">2</div><div><b>Booking Officer checks the schedule</b><p>They offer real available times to patients.</p></div></div>
            <div className="step"><div className="stepno">3</div><div><b>You accept a proposed time if needed</b><p>A proposed time does not equal a confirmed booking.</p></div></div>
          </div>
          <div className="divider" />
          <div className="soft blue"><b>Booking protection</b><p style={{ fontSize: 12 }}>Availability is saved to the shared booking system so Booking can offer only open times and prevent double bookings.</p></div>
          <Btn label="View Digital Consultation" cls="blue block" onClick={() => act('nav', 'digital')} />
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 17 }}>
        <div className="card">
          <h2>Recurring working hours</h2>
          <p className="smalltxt">Apply a Monday–Friday schedule to the week shown above. Manual adjustments remain possible.</p>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Btn label="Weekday video: 09:00 + 14:00" cls="small" onClick={() => act('applyPreset', 'video')} />
            <Btn label="Weekday visits: 11:30 + 16:30" cls="small" onClick={() => act('applyPreset', 'visit')} />
          </div>
          <div className="divider" />
          <h2>Appointment length and travel time</h2>
          <div className="summary-grid">
            <label className="field"><span>Video consultation</span>
              <select id="videoDuration" className="filter" defaultValue={S.avRules.videoDuration}>
                <option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option>
              </select>
            </label>
            <label className="field"><span>Home / office visit</span>
              <select id="visitDuration" className="filter" defaultValue={S.avRules.visitDuration}>
                <option value="30">30 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option>
              </select>
            </label>
            <label className="field"><span>Travel buffer</span>
              <select id="travelBuffer" className="filter" defaultValue={S.avRules.travelBuffer}>
                <option value="0">None</option><option value="30">30 minutes</option><option value="60">60 minutes</option>
              </select>
            </label>
          </div>
          <Btn label="Save booking rules" cls="primary small" onClick={() => act('saveAvRules')} />
        </div>
        <div className="card">
          <h2>Time off</h2>
          <p className="smalltxt">Mark a day unavailable. The booking team must not offer that date.</p>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <label className="field" style={{ margin: 0 }}><span>Choose date</span>
              <input id="timeOffDate" type="date" min="2026-12-07" max="2026-12-13" defaultValue="2026-12-10" className="filter" />
            </label>
            <Btn label="Block this day" cls="primary small" onClick={() => act('addTimeOff')} />
          </div>
          <div style={{ marginTop: 13 }}>
            {S.timeOff.length ? S.timeOff.map((d) => (
              <div className="listrow" key={d}>
                <div className="info"><b>{fmtDate(d)}</b><p>Doctor unavailable</p></div>
                <Btn label="Remove" cls="small" onClick={() => act('removeTimeOff', d)} />
              </div>
            )) : <p className="smalltxt">No time off recorded.</p>}
          </div>
          <div className="soft blue"><b>Scheduling protection</b><p style={{ fontSize: 12 }}>Time off, confirmed appointments, appointment length and travel buffers must be checked before Booking confirms a time.</p></div>
        </div>
      </div>
    </>
  );
}
