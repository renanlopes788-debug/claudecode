import { useEffect, useRef, useState } from 'react';
import CutCalculator from '../../components/CutCalculator.jsx';
import { Button, Card, PageHead, useT } from '../ui.jsx';

/** Isometric sketchpad: points snap to the 30° isometric grid; lines are drawn between clicks. */
function Sketchpad() {
  const t = useT();
  const canvas = useRef(null);
  const [lines, setLines] = useState([]); // array of polylines
  const [current, setCurrent] = useState([]);
  const [hover, setHover] = useState(null);
  const STEP = 28;
  const COS = Math.cos(Math.PI / 6);

  // isometric lattice: (i, j) → x = (i - j) * STEP * cos30, y = (i + j) * STEP * 0.5
  const toScreen = ([i, j], w) => [w / 2 + (i - j) * STEP * COS, 40 + (i + j) * STEP * 0.5];
  const snap = (x, y, w) => {
    const a = (x - w / 2) / (STEP * COS);
    const b = (y - 40) / (STEP * 0.5);
    return [Math.round((a + b) / 2), Math.round((b - a) / 2)];
  };

  useEffect(() => {
    const c = canvas.current;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.fillStyle = '#f5f1ea';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(14,13,11,.22)';
    for (let i = -40; i < 40; i++) for (let j = -40; j < 40; j++) {
      const [x, y] = toScreen([i, j], w);
      if (x > -5 && x < w + 5 && y > -5 && y < h + 5) g.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
    }
    const draw = (pts, color, width) => {
      if (pts.length < 2) return;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach((p, k) => {
        const [x, y] = toScreen(p, w);
        k ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke();
      // weld / joint markers
      g.fillStyle = color;
      pts.forEach((p) => {
        const [x, y] = toScreen(p, w);
        g.beginPath();
        g.arc(x, y, 3.5, 0, Math.PI * 2);
        g.fill();
      });
    };
    lines.forEach((l) => draw(l, '#0e0d0b', 3));
    draw(hover && current.length ? [...current, hover] : current, '#0b1f44', 3);
    if (hover) {
      const [x, y] = toScreen(hover, w);
      g.strokeStyle = '#3a7fd5';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.stroke();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, current, hover]);

  const pos = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return snap(e.clientX - r.left, e.clientY - r.top, r.width);
  };
  const click = (e) => setCurrent((c) => [...c, pos(e)]);
  const finish = () => {
    if (current.length > 1) setLines((l) => [...l, current]);
    setCurrent([]);
  };
  const exportPng = () => {
    const a = document.createElement('a');
    a.href = canvas.current.toDataURL('image/png');
    a.download = 'orbe-isometric.png';
    a.click();
  };
  return (
    <Card title={t('lib.sketch')} action={<div className="row"><Button variant="line" size="sm" onClick={() => (current.length ? setCurrent((c) => c.slice(0, -1)) : setLines((l) => l.slice(0, -1)))}>{t('lib.undo')}</Button><Button variant="line" size="sm" onClick={() => { setLines([]); setCurrent([]); }}>{t('lib.clear')}</Button><Button size="sm" onClick={exportPng}>{t('lib.exportPng')}</Button></div>}>
      <p className="small muted" style={{ marginBottom: '1rem' }}>{t('lib.sketchLead')}</p>
      <canvas
        ref={canvas}
        style={{ width: '100%', height: 460, display: 'block', cursor: 'crosshair', border: '1px solid var(--rule)', touchAction: 'none' }}
        onClick={click}
        onDoubleClick={finish}
        onPointerMove={(e) => setHover(pos(e))}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => e.key === 'Enter' && finish()}
        tabIndex={0}
        aria-label={t('lib.sketch')}
        role="img"
      />
    </Card>
  );
}

export default function Tools() {
  const t = useT();
  return (
    <>
      <PageHead kicker={t('nav.tools')} title={t('lib.tools')} lead={`${t('lib.calc')} · ${t('lib.sketch')}`} />
      <div className="stack">
        <div style={{ margin: '0 calc(-1 * clamp(1rem, 3vw, 2.5rem))' }}><CutCalculator /></div>
        <Sketchpad />
      </div>
    </>
  );
}
