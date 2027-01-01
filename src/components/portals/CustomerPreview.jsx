import { usePlatform } from '../../hooks/usePlatform.js';
import { customerById, money, personById, serviceName, staffName } from '../../platform/helpers.js';
import { PBadge, PBtn, PService } from './PortalKit.jsx';
import { BrandLogo } from '../common/BrandLogo.jsx';

const ACCOUNT_IDS = ['selam', 'amanuel', 'noah', 'hana', 'rachel', 'daniel'];

export default function CustomerPreview() {
  const { db, ui, act } = usePlatform();
  const customer = customerById(db, ui.customerId) || db.customers[0];
  const patient = personById(db, customer.patientId);
  const plan = db.plans.find((item) => item.patientId === patient?.id);
  const visits = db.visits.filter((item) => item.patientId === patient?.id);
  const invoices = db.invoices.filter((item) => item.customerId === customer.id);
  const upcoming = visits.filter((item) => !['Missed', 'Completed'].includes(item.status));
  const updates = (db.customerUpdates || []).filter((item) => item.patientId === patient?.id && item.recipientId === customer.id);
  const request = db.requests.find((item) => item.patientId === patient?.id);
  const tab = ui.phoneTab || 'home';

  return (
    <div className="modalback" onClick={() => act('close')}>
      <section className="modal" role="dialog" aria-modal="true" aria-label="Customer app" onClick={(event) => event.stopPropagation()}>
        <div className="drawhead">
          <div>
            <h2>Customer app</h2>
            <p className="smalltxt">Family accounts connected to the same care records. This is a preview of the customer experience.</p>
          </div>
          <button className="close" onClick={() => act('close')} aria-label="Close customer app">×</button>
        </div>
        <div className="row" style={{ marginBottom: 14 }}>
          <span className="eyebrow">SELECT FAMILY ACCOUNT</span>
          <select className="roleSelect" value={customer.id} onChange={(event) => act('selectCustomer', event.target.value)}>
            {db.customers.filter((item) => ACCOUNT_IDS.includes(item.id)).map((item) => (
              <option key={item.id} value={item.id}>{item.name} · {item.country}</option>
            ))}
          </select>
        </div>
        <div className="phoneframe">
          <div className="phonebody">
            <div className="phonehead"><BrandLogo size={28} /><b>AbrenCare</b> <span className="smalltxt">Care, connected</span></div>
            <div className="phonecontent">
              {tab === 'home' ? (
                <>
                  <div className="eyebrow">WELCOME, {customer.name.split(' ')[0].toUpperCase()}</div>
                  <h2 style={{ fontSize: 20, margin: '9px 0 17px' }}>Care for you and your loved ones.</h2>
                  <div className="phoneCard">
                    <h3>{patient?.name}</h3>
                    {(patient?.service || []).map((service) => <PService key={service} service={service} />)}
                    <p className="smalltxt">{plan ? plan.status : request?.status || 'Request received'}</p>
                  </div>
                  <div className="phoneCard">
                    <h3>Next appointment</h3>
                    {upcoming.length ? <><p className="smalltxt">{upcoming[0].date}</p><p className="smalltxt">{upcoming[0].status}</p></> : <p className="smalltxt">No confirmed visit yet.</p>}
                  </div>
                  <div className="phoneCard">
                    <h3>Recent care update</h3>
                    {updates.length ? updates.map((item, index) => <p key={index} className="smalltxt">{item.text}</p>) : <p className="smalltxt">No released clinical updates yet.</p>}
                  </div>
                </>
              ) : null}
              {tab === 'mycare' ? (
                <>
                  <h2 style={{ fontSize: 20, marginBottom: 16 }}>My Care</h2>
                  <div className="phoneCard">
                    <h3>{patient?.name}</h3>
                    <p className="smalltxt">{(patient?.service || []).map(serviceName).join(', ')}</p>
                    {plan && plan.status === 'Proposal sent' ? (
                      <>
                        <p><b>Your private care proposal is ready.</b></p>
                        <p className="smalltxt">{plan.frequency}</p>
                        <p className="smalltxt">{money(plan.price)}/month, privately agreed.</p>
                        <PBtn label="Review & approve proposal" cls="primary block" onClick={() => act('approveCustomer', plan.id)} />
                      </>
                    ) : plan ? (
                      <><p className="smalltxt">Service status: {plan.status}</p><p className="smalltxt">Care: {plan.frequency}. Visit reports appear when authorized and released.</p></>
                    ) : <p className="smalltxt">{request?.status || 'No active plan'}</p>}
                  </div>
                </>
              ) : null}
              {tab === 'book' ? (
                <>
                  <h2 style={{ fontSize: 20, marginBottom: 16 }}>Book & Visits</h2>
                  {visits.length ? visits.map((visit) => (
                    <div className="phoneCard" key={visit.id}>
                      <b>{visit.type}</b>
                      <p className="smalltxt">{visit.date}</p>
                      <PBadge>{visit.status}</PBadge>
                      <p className="smalltxt">{visit.status === 'Confirmed' ? `Confirmed professional: ${staffName(visit.staff)}` : 'We will confirm availability before promising this time.'}</p>
                    </div>
                  )) : <div className="phoneCard">No visits requested yet.</div>}
                </>
              ) : null}
              {tab === 'profile' ? (
                <>
                  <h2 style={{ fontSize: 20, marginBottom: 16 }}>Profile</h2>
                  <div className="phoneCard">
                    <h3>Approved Care Plans</h3>
                    {plan && plan.customer ? (
                      <><p className="smalltxt">{patient?.name} · {money(plan.price)}/month</p><p className="smalltxt">{plan.frequency}</p><PBadge>{`Approved v${plan.version}`}</PBadge></>
                    ) : plan ? <p className="smalltxt">No approved care agreement yet.</p> : <p className="smalltxt">One-time consultation, no monthly care plan.</p>}
                  </div>
                  <div className="phoneCard">
                    <h3>Payments & Invoices</h3>
                    {invoices.length ? invoices.map((invoice) => (
                      <div className="keyvalue" key={invoice.id}><span>{invoice.id} · {invoice.type}</span><b>{money(invoice.amount)} · {invoice.status}</b></div>
                    )) : <p className="smalltxt">No invoices issued.</p>}
                    <p className="smalltxt">Payment instructions appear here after bank and provider onboarding.</p>
                  </div>
                  <div className="phoneCard">
                    <h3>Contact support</h3>
                    <p className="smalltxt">Questions about care or billing can be sent to the appropriate team.</p>
                    <PBtn label="Contact support" cls="small" onClick={() => act('customerSupport')} />
                  </div>
                </>
              ) : null}
            </div>
            <div className="phoneNav">
              {[['home', '⌂ Home'], ['mycare', '♡ My Care'], ['book', '▦ Book'], ['profile', '♙ Profile']].map(([id, label]) => (
                <button key={id} className={tab === id ? 'on' : ''} onClick={() => act('phoneTab', id)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
