import { useDoctor } from '../../hooks/useDoctor.js';
import { SERVICES } from '../../data.js';
import { Btn } from '../ui.jsx';

export function ServiceHeader({ service }) {
  const {
    act,
  } = useDoctor();

  const info = SERVICES[service];
  return (
    <div className={`servicehero ${service}`}>
      <div>
        <small>{service === 'family' ? 'SERVICE 01 · HOME NURSING' : service === 'executive' ? 'SERVICE 02 · PRIVATE EXECUTIVE CARE' : 'SERVICE 03 · ONLINE DOCTOR VISITS'}</small>
        <h1>{info.name}</h1>
        <p>{info.desc}</p>
      </div>
      {service === 'digital'
        ? <Btn label="Open availability" cls="blue" onClick={() => act('nav', 'availability')} />
        : <Btn label="View appointments" onClick={() => act('serviceTab', 'appointments')} />}
    </div>
  );
}
