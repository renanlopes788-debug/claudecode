import { useState } from 'react';
import Logo, { Wordmark } from '../../components/Logo.jsx';
import { linkProps } from '../../lib/router.js';
import { Button, Card, Chips, Input, PageHead, Pill, Ring, Select, Stat, Table, Tabs, Toggle, useT } from '../ui.jsx';

const COLORS = [
  ['--ink', '#0e0d0b', 'Ink — warm black'], ['--paper', '#f5f1ea', 'Paper — warm white'], ['--bone', '#ebe4d7', 'Bone — beige'], ['--sand', '#d8ccb7', 'Sand'],
  ['--stone', '#a59d90', 'Stone — warm grey'], ['--clay', '#8a7a66', 'Clay'], ['--earth', '#5b4f42', 'Earth'], ['--navy', '#0b1f44', 'Navy — logo / rare accent'],
];

/** Living design system: tokens and components exactly as the application uses them. */
export default function DesignSystem() {
  const t = useT();
  const [chips, setChips] = useState(['GTAW']);
  const [tog, setTog] = useState(true);
  const [tab, setTab] = useState('a');
  return (
    <div style={{ background: 'var(--paper)', minHeight: '100vh' }}>
      <main className="content" style={{ margin: '0 auto' }}>
        <PageHead kicker="ORBE · Design system" title={<>Tokens, type <em>&amp;</em> components</>} lead="The editorial language of the site, tuned for the application. Every screen is built from these parts." actions={<a className="ab ab--line" {...linkProps('/')}><span>ORBE</span></a>} />
        <div className="stack">
          <Card title="Brand">
            <div className="row" style={{ gap: '2.5rem', alignItems: 'center' }}>
              <div style={{ width: 140 }}><Logo /></div>
              <div style={{ width: 140, background: 'var(--ink)', padding: 16 }}><Logo /></div>
              <div style={{ flex: 1, minWidth: 240 }}><Wordmark /></div>
            </div>
            <p className="small muted mt-2">The logo is used as supplied, on light or dark grounds (its white disc keeps it legible on black). Never recoloured, stretched or given effects. The ring motif returns in progress rings, markers and the cursor.</p>
          </Card>
          <Card title="Colour">
            <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
              {COLORS.map(([v, hex, name]) => (
                <div key={v} className="stack" style={{ gap: '0.4rem' }}>
                  <div style={{ height: 88, background: `var(${v})`, border: '1px solid var(--rule)' }} />
                  <strong className="small">{name}</strong>
                  <code className="micro muted">{v} · {hex}</code>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Typography">
            <div className="stack">
              <p className="display">Fraunces <em>display</em></p>
              <p className="h1">Heading one — <em>O ofício</em></p>
              <p className="h2">Heading two — technical English</p>
              <p className="h3">Heading three — Valves and flanges</p>
              <p className="lead">Lead — Inter Tight for text: legible at every size, tight and neutral.</p>
              <p>Body — The more complete the profile, the better the CV and the matches. 16–17 px, 1.6 line height.</p>
              <p className="label">Label · micro uppercase</p>
              <p className="num" style={{ fontSize: '2.5rem' }}>1 189,2 mm · 3′ 10 13/16″</p>
            </div>
          </Card>
          <div className="cols">
            <Card className="span-6" title="Buttons">
              <div className="row"><Button arrow>Primary</Button><Button variant="line">Line</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button><Button size="sm">Small</Button></div>
              <div className="row mt-2" style={{ background: 'var(--ink)', padding: '1rem' }}><Button variant="light" arrow>Light</Button><button type="button" className="btn btn--light">Site button</button></div>
            </Card>
            <Card className="span-6" title="Status">
              <div className="row">{['sent', 'viewed', 'interested', 'interview', 'hired', 'declined', 'failed', 'paused'].map((s) => <Pill key={s} status={s}>{s}</Pill>)}</div>
              <div className="row mt-2" style={{ gap: '2rem' }}><Ring value={72} size={96} label="Completeness" /><Ring value={100} size={64}><span className="num">B1</span></Ring><Stat n="83" label="Match score" /></div>
            </Card>
            <Card className="span-6" title="Forms">
              <div className="stack">
                <Input label="Email" placeholder="nome@empresa.pt" />
                <Input label="With error" error="Required field." />
                <Select label="Trade" options={[{ value: 'welder', label: 'Welder' }, { value: 'pipefitter', label: 'Pipefitter' }]} />
                <Chips label="Processes" options={['SMAW', 'GTAW', 'FCAW'].map((v) => ({ value: v, label: v }))} value={chips} onChange={setChips} />
                <Toggle label="Send automatically" hint="With explicit consent only" checked={tog} onChange={setTog} />
              </div>
            </Card>
            <Card className="span-6" title="Tabs & table">
              <Tabs value={tab} onChange={setTab} tabs={[{ value: 'a', label: 'Matches', count: 4 }, { value: 'b', label: 'History' }]} />
              <Table rows={[{ id: 1, c: 'Normandie Tuyauterie', s: 'viewed' }, { id: 2, c: 'Rhein Anlagenbau', s: 'interview' }]} columns={[{ key: 'c', label: 'Company' }, { key: 's', label: 'Status', render: (r) => <Pill status={r.s}>{r.s}</Pill> }]} />
            </Card>
            <Card className="span-4" tone="ink" title="Card — ink"><p>For the one block that leads a page.</p></Card>
            <Card className="span-4" tone="bone" title="Card — bone"><p>Secondary emphasis and notes.</p></Card>
            <Card className="span-4" title="Card — white"><p>Default working surface.</p></Card>
          </div>
          <Card title="Principles">
            <ul className="list">
              {['Editorial before decorative: hierarchy comes from type and space, not boxes.', 'One accent at a time: navy only for the logo, focus and verified states.', 'Asymmetry on marketing pages; calm, aligned grids in the application.', 'Every number in tabular figures; every status with text, not colour alone.', 'Motion is purposeful and disappears with prefers-reduced-motion.', 'AA contrast minimum; visible focus; 44 px touch targets.'].map((p) => <li key={p} className="list-item">{p}</li>)}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
