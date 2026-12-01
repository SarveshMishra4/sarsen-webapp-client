'use client';

/**
 * RaiseCapitalPage.tsx
 * ─────────────────────────────────────────────────────────────────
 * Raise Capital service page, in this order:
 *
 *   1. Hero                      (puzzle visual on the right)
 *   2. "This is probably your fundraise plan"   – bento
 *   3. "A Business Needs Capital."              – animated bars + copy
 *   4. The Sarsen strategy                      – the S-curve
 *   5. "Book your seat now"                     – call to action
 *   6. "Everything you need"                    – bento
 *   7. "Delivered in steps"                     – bento
 *   8. FAQ
 *   9. Final call to action
 *
 * Content comes from ./raise-capital.data.ts
 * Payments  come from ./PurchaseModal (shared, unchanged flow).
 * ─────────────────────────────────────────────────────────────────
 */

import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  FC,
} from 'react';
import PurchaseModal from './PurchaseModal';
import type { RaiseCapitalData, SCurveStage } from './raise-capital.data';

// ════════════════════════════════════════════════════════════════
// SHARED ICONS — tick / cross with a FIXED icon size, so the tick
// never renders at the SVG file's natural (oversized) dimensions.
// ════════════════════════════════════════════════════════════════

const TickBox: FC<{ size?: number; bg?: string; marginTop?: number }> = ({
  size = 18,
  bg = 'rgba(255,255,255,0.12)',
  marginTop = 1,
}) => {
  const icon = Math.round(size * 0.6);
  return (
    <span
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        borderRadius: '3px',
        background: bg,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: `${marginTop}px`,
      }}
    >
      <img
        src="/assets/about/Tick.svg"
        alt=""
        width={icon}
        height={icon}
        style={{ width: `${icon}px`, height: `${icon}px`, maxWidth: 'none', display: 'block', objectFit: 'contain' }}
      />
    </span>
  );
};


// ════════════════════════════════════════════════════════════════
// PAGE HERO — FUNDRAISING PUZZLE VISUAL
// Three interlocking jigsaw pieces that meet at ONE point:
//   Positioning (your story) + Business model (your numbers)
//   + Growth (your capital)  →  Fundraising.
// Every piece has one knob and one socket. The gap between
// neighbours is a constant, produced by masking an inset band
// off each piece (so it stays transparent over the hero pattern).
// Geometry is generated once from a few numbers – pure SVG + CSS.
// ════════════════════════════════════════════════════════════════

const PZ_CX = 200;
const PZ_CY = 168;
const PZ_R = 148;      // distance from the meeting point to each outer corner
const PZ_GAP = 8;      // constant gap between neighbouring pieces
const PZ_KNOB_AT = PZ_R * 0.5;

type PzPoint = [number, number];

// One knob, in edge-local units (x along the edge, y out of it). Neck ±11, bulb ±24.
const PZ_KNOB_START: PzPoint = [-31, 0];
const PZ_KNOB: PzPoint[][] = [
  [[-17, 0], [-11, 3], [-11, 13]],
  [[-12, 22], [-24, 25], [-24, 38]],
  [[-24, 53], [24, 53], [24, 38]],
  [[24, 25], [12, 22], [11, 13]],
  [[11, 3], [17, 0], [31, 0]],
];

const pzRad = (deg: number) => (deg * Math.PI) / 180;
const pzF = (p: PzPoint) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;

/** Point on the ray at angle `ang`, `s` along it and `b` to its clockwise side. */
const pzPt = (ang: number, s: number, b: number): PzPoint => {
  const ux = Math.cos(pzRad(ang));
  const uy = Math.sin(pzRad(ang));
  return [PZ_CX + ux * s - uy * b, PZ_CY + uy * s + ux * b];
};
const pzKnobPt = (ang: number, p: PzPoint): PzPoint => pzPt(ang, PZ_KNOB_AT + p[0], p[1]);
const pzToward = (from: PzPoint, to: PzPoint, d: number): PzPoint => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const l = Math.hypot(dx, dy) || 1;
  return [from[0] + (dx / l) * d, from[1] + (dy / l) * d];
};

/**
 * One piece = a rounded rhombus (a third of a hexagon) whose first edge has a
 * SOCKET and whose last edge has a KNOB. Rotating a0 by 120° gives the next piece.
 */
const pzPiecePath = (a0: number): string => {
  const a1 = a0 + 120;
  const C: PzPoint = [PZ_CX, PZ_CY];
  const v1 = pzPt(a0, PZ_R, 0);
  const v2 = pzPt(a0 + 60, PZ_R, 0);
  const v3 = pzPt(a1, PZ_R, 0);
  const d60 = 26; // corner cut on the 60° corners
  const d120 = 9; // corner cut on the 120° corner (same visual radius)
  const dC = 4;   // tiny rounding at the shared meeting point
  const start = pzPt(a0, dC, 0);
  const o: string[] = [`M ${pzF(start)}`, `L ${pzF(pzKnobPt(a0, PZ_KNOB_START))}`];

  for (const [c1, c2, e] of PZ_KNOB) {
    o.push(`C ${pzF(pzKnobPt(a0, c1))} ${pzF(pzKnobPt(a0, c2))} ${pzF(pzKnobPt(a0, e))}`);
  }
  o.push(`L ${pzF(pzPt(a0, PZ_R - d60, 0))}`);
  o.push(`Q ${pzF(v1)} ${pzF(pzToward(v1, v2, d60))}`);
  o.push(`L ${pzF(pzToward(v2, v1, d120))}`);
  o.push(`Q ${pzF(v2)} ${pzF(pzToward(v2, v3, d120))}`);
  o.push(`L ${pzF(pzToward(v3, v2, d60))}`);
  o.push(`Q ${pzF(v3)} ${pzF(pzPt(a1, PZ_R - d60, 0))}`);
  o.push(`L ${pzF(pzKnobPt(a1, [-PZ_KNOB_START[0], 0]))}`);

  const chain: PzPoint[] = [PZ_KNOB_START, ...PZ_KNOB.map((s) => s[2])];
  for (let j = PZ_KNOB.length - 1; j >= 0; j--) {
    const [c1, c2] = PZ_KNOB[j];
    o.push(`C ${pzF(pzKnobPt(a1, c2))} ${pzF(pzKnobPt(a1, c1))} ${pzF(pzKnobPt(a1, chain[j]))}`);
  }
  o.push(`L ${pzF(pzPt(a1, dC, 0))}`);
  o.push(`Q ${pzF(C)} ${pzF(start)}`);
  o.push('Z');
  return o.join(' ');
};

// Positioning lands first, then Business model, then Growth.
const PZ_PIECES = [
  { id: 'positioning', a0: 150, fill: 'rgba(255,255,255,0.10)', fly: 210, delay: 0 },
  { id: 'model', a0: -90, fill: 'rgba(96,165,250,0.18)', fly: -30, delay: 0.18 },
  { id: 'growth', a0: 30, fill: 'rgba(96,165,250,0.40)', fly: 90, delay: 0.36 },
].map((p) => ({
  ...p,
  d: pzPiecePath(p.a0),
  fx: Math.round(Math.cos(pzRad(p.fly)) * 46),
  fy: Math.round(Math.sin(pzRad(p.fly)) * 46),
}));

const FundraisingPuzzle: FC = () => (
  <div className="w-full max-w-sm">
    <style>{`
      @keyframes rcPzIn   { from { opacity: 0; transform: translate(var(--fx), var(--fy)); } to { opacity: 1; transform: translate(0, 0); } }
      @keyframes rcPzFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes rcPzPulse { 0% { opacity: 0.55; transform: scale(0.6); } 100% { opacity: 0; transform: scale(2.6); } }
      .rc-pz-piece { animation: rcPzIn 0.95s cubic-bezier(0.22,1,0.36,1) both; }
      .rc-pz-text  { animation: rcPzFade 0.5s ease-out 1.2s both; }
      .rc-pz-cap   { animation: rcPzFade 0.6s ease-out 1.35s both; }
      .rc-pz-node  { animation: rcPzFade 0.4s ease-out 1.15s both; }
      .rc-pz-ring  { transform-box: fill-box; transform-origin: center; animation: rcPzPulse 2.4s ease-out 1.5s infinite; }
      @media (prefers-reduced-motion: reduce) {
        .rc-pz-piece, .rc-pz-text, .rc-pz-cap, .rc-pz-node { animation: none; }
        .rc-pz-ring { animation: none; opacity: 0; }
      }
    `}</style>

    <svg
      viewBox="0 0 400 340"
      className="w-full h-auto"
      role="img"
      aria-label="Three interlocking puzzle pieces – Positioning, Business model and Growth – meeting at one point to form fundraising"
    >
      <defs>
        {PZ_PIECES.map((p) => (
          <React.Fragment key={p.id}>
            <mask id={`rc-pz-m-${p.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="340">
              <rect width="400" height="340" fill="#fff" />
              <path d={p.d} fill="none" stroke="#000" strokeWidth={PZ_GAP} strokeLinejoin="round" />
            </mask>
            <clipPath id={`rc-pz-c-${p.id}`}>
              <path d={p.d} />
            </clipPath>
          </React.Fragment>
        ))}
      </defs>

      {PZ_PIECES.map((p) => (
        <g
          key={p.id}
          className="rc-pz-piece"
          style={{ '--fx': `${p.fx}px`, '--fy': `${p.fy}px`, animationDelay: `${p.delay}s` } as React.CSSProperties}
        >
          <g mask={`url(#rc-pz-m-${p.id})`}>
            <path d={p.d} fill={p.fill} />
            <g clipPath={`url(#rc-pz-c-${p.id})`}>
              <path d={p.d} fill="none" stroke="#93C5FD" strokeWidth={PZ_GAP + 3} strokeLinejoin="round" />
            </g>
          </g>
        </g>
      ))}

      <g className="rc-pz-text" textAnchor="middle" fill="#E2EBF5" fontSize="16" fontWeight={600}>
        <text x="128" y="112">Positioning</text>
        <text x="128" y="130" fontSize="11" fontWeight={400} fill="#93C5FD">Your story</text>

        <text x="268" y="138">Business</text>
        <text x="268" y="156">model</text>
        <text x="268" y="174" fontSize="11" fontWeight={400} fill="#93C5FD">Your numbers</text>

        <text x="190" y="272">Growth</text>
        <text x="190" y="290" fontSize="11" fontWeight={400} fill="#93C5FD">Your capital</text>
      </g>

      {/* The one point where all three meet – this is where the raise happens */}
      <circle className="rc-pz-ring" cx={PZ_CX} cy={PZ_CY} r={7} fill="none" stroke="#ffffff" strokeWidth={1.5} />
      <circle className="rc-pz-node" cx={PZ_CX} cy={PZ_CY} r={4.5} fill="#ffffff" style={{ filter: 'drop-shadow(0 0 6px rgba(147,197,253,0.9))' }} />
    </svg>

    <p className="rc-pz-cap text-white text-lg text-center mt-2" style={{ fontWeight: 500 }}>
      Fundraising
    </p>
    <p className="rc-pz-cap text-white/60 text-sm text-center mt-1">
      Story, numbers and capital – fitted at one point.
    </p>
  </div>
);

interface PageHeroProps {
  service: RaiseCapitalData;
  onBuy: () => void;
}

const PageHero: FC<PageHeroProps> = ({ service, onBuy }) => {
  const rgb = service.accentColorRgb;

  return (
    <section
      className="relative overflow-hidden pt-24 pb-16 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: '#0A1E3D', minHeight: '480px' }}
    >
      {/* Background pattern (exact same as blog page) */}
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="blog-grid"
              patternUnits="userSpaceOnUse"
              width="5"
              height="5"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="40" stroke="#ffffff" strokeWidth="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#blog-grid)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
          <div className="space-y-7">
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
              </div>

              <p className="text-sm sm:text-base text-blue-300">
                {service.tagline}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl text-white">
                {service.title}
              </h1>

              {/* Program name (from brochure) */}
              {service.programName && (
                <p className="text-lg sm:text-xl text-blue-300">
                  {service.programName}
                </p>
              )}

              <p className="text-base max-w-lg text-gray-400">
                {service.problemStatement}
              </p>
            </div>

            <div className="flex flex-wrap gap-5">
              {[
                { label: 'Duration', value: service.duration },
                { label: 'Format', value: service.deliveryFormat },
                { label: 'Outcome', value: service.outcome },
              ].map((m) => (
                <div key={m.label}>
                  <p className="text-xs mb-0.5 text-gray-500">{m.label}</p>
                  <p className="text-sm text-blue-300">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 flex-wrap pt-2">
              <button
                onClick={onBuy}
                className="group bg-white text-[#002855] hover:shadow-md transition-shadow w-full sm:w-auto justify-center"
                style={{
                  padding: '14px 32px',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                Get Started
              </button>
              <p className="text-xs text-gray-500 w-full sm:w-auto">
                {service.priceDisplay} flat fee · no success fee
              </p>
            </div>
          </div>

          <div
            className="relative min-h-[22rem] sm:min-h-[26rem] lg:min-h-0 lg:h-[420px] flex items-center justify-center lg:justify-end"
            aria-hidden="true"
          >
            <FundraisingPuzzle />
          </div>
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 2 — "THIS IS PROBABLY YOUR FUNDRAISE PLAN"
// Bento: three tall boxes (1 : 1 : 2 wide) + one full-width verdict.
// ════════════════════════════════════════════════════════════════

const PlanBentoSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const plan = service.plan;
  const rgb = service.accentColorRgb;
  if (!plan) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-pl-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas:
            "cold linkedin referral referral"
            "verdict verdict verdict verdict";
          gap: 20px;
        }
        .rc-pl-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-height: 360px;
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          padding: 28px;
          transition: border-color 0.25s, transform 0.25s;
        }
        .rc-pl-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-pl-referral {
          background: linear-gradient(145deg, rgba(96,165,250,0.12) 0%, rgba(96,165,250,0.03) 100%);
          border-color: rgba(147,197,253,0.35);
        }
        .rc-pl-chip { font-size: 12px; font-weight: 500; color: #7A9ABE; }
        .rc-pl-stat {
          font-size: clamp(2.4rem, 3.4vw, 3.2rem);
          font-weight: 300;
          line-height: 1;
          color: #E2EBF5;
          margin: 4px 0 0;
        }
        .rc-pl-statnote { font-size: 12.5px; line-height: 1.5; color: #7A9ABE; margin: 6px 0 0; }
        .rc-pl-title { font-size: clamp(1.25rem, 1.8vw, 1.6rem); font-weight: 500; color: #E8EEF5; margin: 0; line-height: 1.25; }
        .rc-pl-body { font-size: 14px; line-height: 1.7; color: #8BAAC8; margin: 0; }
        .rc-pl-pull {
          margin: auto 0 0;
          padding-top: 18px;
          border-top: 1px solid rgba(147,197,253,0.2);
          font-size: 15px;
          font-weight: 500;
          line-height: 1.5;
          color: #93C5FD;
        }
        .rc-pl-verdict {
          display: flex;
          align-items: center;
          gap: 28px;
          background: rgba(239,68,68,0.07);
          border: 1.5px solid rgba(239,68,68,0.35);
          border-radius: 10px;
          padding: 30px 32px;
        }
        .rc-pl-vlabel {
          flex-shrink: 0;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #FCA5A5;
        }
        .rc-pl-vtext {
          margin: 0;
          font-size: clamp(1.15rem, 2vw, 1.65rem);
          font-weight: 300;
          line-height: 1.4;
          color: #F1F5F9;
        }
        @media (max-width: 1024px) {
          .rc-pl-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-areas:
              "cold linkedin"
              "referral referral"
              "verdict verdict";
          }
          .rc-pl-card { min-height: 0; }
        }
        @media (max-width: 640px) {
          .rc-pl-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: "cold" "linkedin" "referral" "verdict";
          }
          .rc-pl-card { padding: 22px; }
          .rc-pl-verdict { flex-direction: column; align-items: flex-start; gap: 12px; padding: 22px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-pl-card { transition: none; }
          .rc-pl-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>{plan.eyebrow}</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: '0 0 36px' }}>
          {plan.heading}<br />
          <span style={{ color: '#93C5FD' }}>{plan.headingAccent}</span>
        </h2>

        <div className="rc-pl-grid">
          {plan.cards.map((c) => (
            <article
              key={c.id}
              className={`rc-pl-card${c.id === 'referral' ? ' rc-pl-referral' : ''}`}
              style={{ gridArea: c.id === 'linkedin' ? 'linkedin' : c.id === 'referral' ? 'referral' : 'cold' }}
            >
              <span className="rc-pl-chip">{c.chip}</span>
              {c.stat && (
                <div>
                  <p className="rc-pl-stat">{c.stat}</p>
                  {c.statNote && <p className="rc-pl-statnote">{c.statNote}</p>}
                </div>
              )}
              <h3 className="rc-pl-title">{c.title}</h3>
              {c.body.map((p) => (
                <p key={p} className="rc-pl-body">{p}</p>
              ))}
              {c.pull && <p className="rc-pl-pull">{c.pull}</p>}
            </article>
          ))}

          <div className="rc-pl-verdict" style={{ gridArea: 'verdict' }}>
            <span className="rc-pl-vlabel">{plan.verdictLabel}</span>
            <p className="rc-pl-vtext">{plan.verdict}</p>
          </div>
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// SECTION 3 — "A BUSINESS NEEDS CAPITAL."
// Animated bars only: Pre-seed, Seed, Pre-Series A, Series A, and a
// final unmarked bar carrying an asterisk. Bars grow when scrolled
// into view. Copy sits to the right of the chart.
// ════════════════════════════════════════════════════════════════

const CAPITAL_BAR_HEIGHTS = [24, 40, 58, 78, 100];

const CapitalSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const cap = service.capital;
  const rgb = service.accentColorRgb;
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPlay(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!cap) return null;

  const labels = [...cap.stages, ''];

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#0A1E3D' }}>
      <style>{`
        .rc-cb-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 56px;
          align-items: center;
        }
        .rc-cb-bars  { display: flex; align-items: flex-end; gap: 14px; height: 320px; }
        .rc-cb-slot  { flex: 1; min-width: 0; height: 100%; display: flex; align-items: flex-end; }
        .rc-cb-bar {
          width: 100%;
          border-radius: 8px 8px 2px 2px;
          background: linear-gradient(180deg, #93C5FD 0%, #3B82F6 100%);
          box-shadow: 0 0 28px rgba(59,130,246,0.25);
          transform-origin: bottom;
        }
        .rc-cb-bar.rc-cb-last {
          background: linear-gradient(180deg, rgba(147,197,253,0.0) 0%, rgba(96,165,250,0.35) 100%);
          border: 1.5px dashed rgba(147,197,253,0.55);
          border-bottom: none;
          box-shadow: none;
        }
        .rc-cb-labels { display: flex; gap: 14px; margin-top: 14px; }
        .rc-cb-label {
          flex: 1;
          min-width: 0;
          text-align: center;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1.35;
          color: #93C5FD;
        }
        .rc-cb-star { font-size: 30px; line-height: 0.9; font-weight: 300; color: #E2EBF5; }
        .rc-cb-foot { margin: 22px 0 0; font-size: 13px; line-height: 1.7; color: #7A9ABE; }
        .rc-cb-foot b { color: #E2EBF5; font-weight: 500; }

        .rc-cb-armed .rc-cb-bar   { transform: scaleY(0); }
        .rc-cb-armed .rc-cb-label { opacity: 0; }
        .rc-cb-armed.rc-cb-play .rc-cb-bar {
          transform: scaleY(1);
          transition: transform 0.95s cubic-bezier(0.22, 1, 0.36, 1) var(--d);
        }
        .rc-cb-armed.rc-cb-play .rc-cb-label {
          opacity: 1;
          transition: opacity 0.5s ease-out calc(var(--d) + 0.5s);
        }

        @media (max-width: 900px) {
          .rc-cb-layout { grid-template-columns: minmax(0, 1fr); gap: 36px; }
        }
        @media (max-width: 640px) {
          .rc-cb-bars { height: 240px; gap: 9px; }
          .rc-cb-labels { gap: 9px; }
          .rc-cb-label { font-size: 11px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-cb-armed .rc-cb-bar { transform: none; }
          .rc-cb-armed .rc-cb-label { opacity: 1; }
          .rc-cb-armed.rc-cb-play .rc-cb-bar, .rc-cb-armed.rc-cb-play .rc-cb-label { transition: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>{cap.eyebrow}</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: '0 0 44px' }}>
          {cap.heading} <span style={{ color: '#93C5FD' }}>{cap.headingAccent}</span>
        </h2>

        <div className="rc-cb-layout">
          <div>
            <div
              ref={ref}
              className={`${armed ? 'rc-cb-armed' : ''}${play ? ' rc-cb-play' : ''}`}
              role="img"
              aria-label={`Funding stages, rising: ${cap.stages.join(', ')}, and a final stage beyond them`}
            >
              <div className="rc-cb-bars" aria-hidden="true">
                {CAPITAL_BAR_HEIGHTS.map((h, i) => (
                  <div key={i} className="rc-cb-slot">
                    <div
                      className={`rc-cb-bar${i === CAPITAL_BAR_HEIGHTS.length - 1 ? ' rc-cb-last' : ''}`}
                      style={{ height: `${h}%`, '--d': `${i * 0.16}s` } as React.CSSProperties}
                    />
                  </div>
                ))}
              </div>
              <div className="rc-cb-labels" aria-hidden="true">
                {labels.map((l, i) => (
                  <div key={i} className="rc-cb-label" style={{ '--d': `${i * 0.16}s` } as React.CSSProperties}>
                    {l === '' ? <span className="rc-cb-star">*</span> : l}
                  </div>
                ))}
              </div>
            </div>
            <p className="rc-cb-foot">
              <b>*</b> {cap.footnote}
            </p>
          </div>

          <div>
            <p style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.2rem)', fontWeight: 300, lineHeight: 1.25, color: '#E2EBF5', margin: '0 0 18px' }}>
              {cap.statement}
            </p>
            <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#8BAAC8', margin: '0 0 18px' }}>
              {cap.support}
            </p>
            <p style={{ fontSize: '17px', lineHeight: 1.6, fontWeight: 500, color: '#93C5FD', margin: 0 }}>
              {cap.close}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// NEW — S-CURVE: DAY 0 (LOWER-LEFT END) → DAY 21 (UPPER-RIGHT END)
//
// • The line + dots are SVG (they scale with the viewBox).
// • ALL text is HTML positioned on top of the SVG in percentages,
//   so font sizes stay readable on phone, tablet and laptop.
// • Line thickness is set in CSS: thick on desktop, thinner on
//   tablet, a simple line on phones.
// ════════════════════════════════════════════════════════════════

const S_CURVE_PATH =
  'M 30,480 ' +
  'C 160,482 260,478 340,462 ' +
  'C 420,446 470,400 520,330 ' +
  'C 570,255 610,170 670,120 ' +
  'C 730,72 820,62 970,60';

const SC_VB_W = 1000;
const SC_VB_H = 560;

interface Pt { x: number; y: number; }

interface SCurveGeo {
  stages: (Pt & { r: number })[];
  start: Pt;
  end: Pt;
  brackets: { d: string; label: string; lx: number; ly: number; angle: number }[];
  gapCircle: { cx: number; cy: number; r: number } | null;
}

type OverlayAlign =
  | 'below' | 'above' | 'right' | 'left' | 'center'
  | 'belowStart' | 'belowEnd' | 'aboveEnd';

const OVERLAY_TRANSFORM: Record<OverlayAlign, string> = {
  below: 'translate(-50%, 0)',
  above: 'translate(-50%, -100%)',
  right: 'translate(0, -50%)',
  left: 'translate(-100%, -50%)',
  center: 'translate(-50%, -50%)',
  belowStart: 'translate(0, 0)',
  belowEnd: 'translate(-100%, 0)',
  aboveEnd: 'translate(-100%, -100%)',
};

const OVERLAY_TEXT_ALIGN: Record<OverlayAlign, React.CSSProperties['textAlign']> = {
  below: 'center',
  above: 'center',
  right: 'left',
  left: 'right',
  center: 'center',
  belowStart: 'left',
  belowEnd: 'right',
  aboveEnd: 'right',
};

/** HTML text pinned to a point in SVG user units. */
const ScOverlay: FC<{
  x: number;
  y: number;
  align: OverlayAlign;
  text: string;
  className: string;
  rotate?: number;
  delay?: number;
}> = ({ x, y, align, text, className, rotate, delay }) => (
  <div
    className={`rc-sc-ov ${className}`}
    style={{
      left: `${(x / SC_VB_W) * 100}%`,
      top: `${(y / SC_VB_H) * 100}%`,
      transform: OVERLAY_TRANSFORM[align] + (rotate !== undefined ? ` rotate(${rotate}deg)` : ''),
      textAlign: OVERLAY_TEXT_ALIGN[align],
      animationDelay: delay !== undefined ? `${delay}s` : undefined,
    }}
  >
    {text.split('\n').map((ln, i) => (
      <span key={i} style={{ display: 'block' }}>{ln}</span>
    ))}
  </div>
);

const stageOverlay = (stage: SCurveStage, p: Pt & { r: number }) => {
  const gap = p.r + 10;
  const nx = stage.nudgeX ?? 0;
  const ny = stage.nudgeY ?? 0;
  switch (stage.place) {
    case 'below': return { x: p.x + nx, y: p.y + gap + ny, align: 'below' as const };
    case 'above': return { x: p.x + nx, y: p.y - gap + ny, align: 'above' as const };
    case 'left':  return { x: p.x - gap + nx, y: p.y + ny, align: 'left' as const };
    case 'right':
    default:      return { x: p.x + gap + nx, y: p.y + ny, align: 'right' as const };
  }
};

const SCurveSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const rgb = service.accentColorRgb;
  const data = service.sCurve;

  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<SCurveGeo | null>(null);
  const [inView, setInView] = useState(false);

  // Measure the real path so dots and labels sit exactly on the line
  useEffect(() => {
    const p = pathRef.current;
    if (!p || !data || typeof p.getTotalLength !== 'function') return;

    const L = p.getTotalLength();
    const at = (f: number): Pt => {
      const q = p.getPointAtLength(L * Math.min(1, Math.max(0, f)));
      return { x: q.x, y: q.y };
    };
    const frame = (f: number) => {
      const a = at(f - 0.004);
      const b = at(f + 0.004);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      // normal pointing to the upper-left side of the curve
      return { tx, ty, nx: ty, ny: -tx };
    };

    const stages = data.stages.map((s, i) => ({ ...at(s.at), r: 7 + i * 1.2 }));

    const brackets = data.brackets.map(({ from, to, label }) => {
      const off = 44;
      const pts: string[] = [];
      for (let i = 0; i <= 28; i++) {
        const f = from + ((to - from) * i) / 28;
        const q = at(f);
        const n = frame(f);
        pts.push(`${(q.x + n.nx * off).toFixed(1)},${(q.y + n.ny * off).toFixed(1)}`);
      }
      const fm = (from + to) / 2;
      const qm = at(fm);
      const nm = frame(fm);
      return {
        d: 'M ' + pts.join(' L '),
        label,
        lx: qm.x + nm.nx * (off + 16),
        ly: qm.y + nm.ny * (off + 16),
        angle: (Math.atan2(nm.ty, nm.tx) * 180) / Math.PI,
      };
    });

    const gapCircle = stages[0] ? { cx: stages[0].x, cy: stages[0].y - 58, r: 58 } : null;

    setGeo({ stages, start: at(0), end: at(1), brackets, gapCircle });
  }, [data]);

  // Start the drawing animation when the curve scrolls into view
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!data) return null;

  return (
    <section className="svc-py-80 rc-sc-section" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-sc-section { overflow-x: clip; }

        .rc-sc-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "head" "curve";
          gap: 28px;
        }
        .rc-sc-head  { grid-area: head; }
        .rc-sc-curve { grid-area: curve; min-width: 0; }

        /* Curve figure: SVG + HTML text layer of identical size */
        .rc-sc-figure { position: relative; width: 100%; }
        .rc-sc-figure svg { display: block; width: 100%; height: auto; overflow: visible; }

        /* Line thickness — desktop / laptop */
        .rc-sc-main  { stroke-width: 14px; }
        .rc-sc-glow  { stroke-width: 30px; }
        .rc-sc-fade  { stroke-width: 1.5px; }
        .rc-sc-guide { stroke-width: 1.2px; }

        /* HTML text layer */
        .rc-sc-ov {
          position: absolute;
          white-space: nowrap;
          pointer-events: none;
          line-height: 1.3;
          letter-spacing: 0.06em;
        }
        .rc-sc-lbl   { font-size: clamp(10px, 1.05vw, 13px); font-weight: 600; color: #93C5FD; }
        .rc-sc-small { font-size: clamp(9px, 0.9vw, 11px);   font-weight: 600; color: #93C5FD; }
        .rc-sc-fadel { font-size: clamp(9px, 0.95vw, 12px);  font-weight: 600; color: rgba(147,197,253,0.7); }
        .rc-sc-day   { font-size: clamp(11px, 1.1vw, 14px);  font-weight: 700; color: #E2EBF5; }
        .rc-sc-ctitle{ font-size: clamp(13px, 2vw, 24px);    font-weight: 700; color: #E2EBF5; letter-spacing: 0.04em; line-height: 1.25; }
        .rc-sc-brk   { font-size: clamp(9px, 0.95vw, 12px);  font-weight: 600; color: #93C5FD; letter-spacing: 0.12em; }

        /* Animation */
        @keyframes rcScDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes rcScPop  { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: scale(1); } }
        @keyframes rcScFade { from { opacity: 0; } to { opacity: 1; } }

        .rc-sc-line { stroke-dasharray: 1; stroke-dashoffset: 1; }
        .rc-sc-play .rc-sc-line { animation: rcScDraw 2.6s ease-in-out forwards; }

        .rc-sc-dot, .rc-sc-ov, .rc-sc-extra { opacity: 0; }
        .rc-sc-play .rc-sc-dot   { animation: rcScPop 0.4s ease-out both; transform-box: fill-box; transform-origin: center; }
        .rc-sc-play .rc-sc-ov    { animation: rcScFade 0.5s ease-out both; }
        .rc-sc-play .rc-sc-extra { animation: rcScFade 0.8s ease-out both; }

        .rc-sc-mobile { display: none; }

        /* Valley of death: a red, blinking dot (replaces the old dotted line) */
        @keyframes rcScBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
        @keyframes rcScPing  { 0% { opacity: 0.75; transform: scale(1); } 100% { opacity: 0; transform: scale(3.4); } }
        .rc-sc-ping { opacity: 0; transform-box: fill-box; transform-origin: center; }
        .rc-sc-play .rc-sc-ping  { animation: rcScPing 1.7s ease-out infinite; }
        .rc-sc-play .rc-sc-alert { animation: rcScPop 0.4s ease-out both, rcScBlink 1.3s ease-in-out infinite; }
        .rc-sc-lbl-alert { color: #FCA5A5; }

        @media (prefers-reduced-motion: reduce) {
          .rc-sc-line { stroke-dashoffset: 0; animation: none !important; }
          .rc-sc-dot, .rc-sc-ov, .rc-sc-extra { opacity: 1; animation: none !important; }
          .rc-sc-ping { animation: none !important; }
        }

        /* ── Tablet (≤1024px) ─────────────────────────────────── */
        @media (max-width: 1024px) {
          .rc-sc-main { stroke-width: 9px; }
          .rc-sc-glow { stroke-width: 20px; }
          .rc-sc-fade { stroke-width: 2px; }
          .rc-sc-guide { stroke-width: 1.6px; }
        }

        /* ── Small tablet (≤900px): stack the layout ──────────── */

        /* ── Phone (≤640px): simple line, list instead of labels ─ */
        @media (max-width: 640px) {
          .rc-sc-main { stroke-width: 5px; }
          .rc-sc-glow { display: none; }
          .rc-sc-fade { stroke-width: 3px; }
          .rc-sc-hide-sm { display: none; }
          .rc-sc-mobile { display: block; }
          .rc-sc-day { font-size: 10px; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rc-sc-layout">

          {/* Heading — top-left (the empty space of the S) */}
          <div className="rc-sc-head">
            <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>
              {data.eyebrow}
            </span>
            <h2 style={{
              fontSize: 'clamp(1.6rem, 3vw, 2.6rem)',
              fontWeight: 300,
              lineHeight: 1.2,
              color: '#E2EBF5',
              margin: '16px 0 14px',
            }}>
              {data.heading}<br />
              <span style={{ color: '#93C5FD' }}>{data.headingAccent}</span>
            </h2>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#5A7EA0', maxWidth: '460px', margin: 0 }}>
              {data.intro}
            </p>
          </div>

          {/* THE CURVE */}
          <div className="rc-sc-curve">
            <div
              ref={wrapRef}
              className={`rc-sc-figure${inView ? ' rc-sc-play' : ''}`}
              role="img"
              aria-label={`S-curve from ${data.start.day}: ${data.start.title}, to ${data.end.day}: ${data.end.title}`}
            >
              <svg viewBox={`0 0 ${SC_VB_W} ${SC_VB_H}`} aria-hidden="true">
                <defs>
                  <linearGradient id="rc-sc-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2F6BC4" />
                    <stop offset="45%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#93C5FD" />
                  </linearGradient>
                  <radialGradient id="rc-sc-pearl" cx="38%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#E2E8F0" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </radialGradient>
                </defs>

                {/* Readiness gap circle (mirrors the "hype cycle" loop) */}
                {geo?.gapCircle && (
                  <circle
                    cx={geo.gapCircle.cx}
                    cy={geo.gapCircle.cy}
                    r={geo.gapCircle.r}
                    fill="none"
                    stroke="rgba(147,197,253,0.55)"
                    strokeDasharray="2 4"
                    className="rc-sc-extra rc-sc-guide rc-sc-hide-sm"
                    style={{ animationDelay: '0.6s' }}
                  />
                )}

                {/* Align / Accelerate brackets along the steep part */}
                {geo?.brackets.map((b, i) => (
                  <path
                    key={b.label}
                    d={b.d}
                    fill="none"
                    stroke="rgba(147,197,253,0.55)"
                    strokeDasharray="2 4"
                    className="rc-sc-extra rc-sc-guide rc-sc-hide-sm"
                    style={{ animationDelay: `${1.4 + i * 0.5}s` }}
                  />
                ))}

                {/* Soft glow under the main curve */}
                <path
                  d={S_CURVE_PATH}
                  fill="none"
                  stroke="rgba(59,130,246,0.18)"
                  strokeLinecap="round"
                  pathLength={1}
                  className="rc-sc-line rc-sc-glow"
                />
                {/* Main curve (also measured for dot placement) */}
                <path
                  ref={pathRef}
                  d={S_CURVE_PATH}
                  fill="none"
                  stroke="url(#rc-sc-grad)"
                  strokeLinecap="round"
                  pathLength={1}
                  className="rc-sc-line rc-sc-main"
                />

                {/* Stage dots — the valley of death is a red blinking dot */}
                {geo?.stages.map((p, i) => {
                  const st = data.stages[i];
                  const delay = 0.3 + st.at * 2.4;
                  if (st.alert) {
                    return (
                      <g key={st.label}>
                        <circle
                          cx={p.x} cy={p.y} r={p.r + 3}
                          fill="none" stroke="#EF4444" strokeWidth={3}
                          className="rc-sc-ping"
                          style={{ animationDelay: `${delay + 0.6}s` }}
                        />
                        <circle
                          cx={p.x} cy={p.y} r={p.r + 3}
                          fill="#EF4444"
                          className="rc-sc-dot rc-sc-alert"
                          style={{
                            animationDelay: `${delay}s, ${delay + 0.7}s`,
                            filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.85))',
                          }}
                        />
                      </g>
                    );
                  }
                  return (
                    <circle
                      key={st.label}
                      cx={p.x}
                      cy={p.y}
                      r={p.r}
                      fill="url(#rc-sc-pearl)"
                      className="rc-sc-dot"
                      style={{
                        animationDelay: `${delay}s`,
                        filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))',
                      }}
                    />
                  );
                })}
              </svg>

              {/* ── HTML text layer ── */}
              <ScOverlay
                x={330} y={210} align="center"
                text={data.centerTitle}
                className="rc-sc-ctitle rc-sc-hide-sm"
                delay={0.4}
              />

              {geo && (
                <>
                  <ScOverlay
                    x={geo.start.x} y={geo.start.y + 24} align="belowStart"
                    text={data.start.day.toUpperCase()}
                    className="rc-sc-day"
                    delay={0.2}
                  />
                  <ScOverlay
                    x={geo.end.x} y={geo.end.y + 22} align="belowEnd"
                    text={data.end.day.toUpperCase()}
                    className="rc-sc-day"
                    delay={2.6}
                  />

                  {geo.gapCircle && (
                    <ScOverlay
                      x={geo.gapCircle.cx} y={geo.gapCircle.cy} align="center"
                      text={data.gapCircleLabel}
                      className="rc-sc-small rc-sc-hide-sm"
                      delay={0.7}
                    />
                  )}

                  {geo.brackets.map((b, i) => (
                    <ScOverlay
                      key={b.label}
                      x={b.lx} y={b.ly} align="center"
                      rotate={b.angle}
                      text={b.label}
                      className="rc-sc-brk rc-sc-hide-sm"
                      delay={1.5 + i * 0.5}
                    />
                  ))}

                  {geo.stages.map((p, i) => {
                    const s = data.stages[i];
                    const pos = stageOverlay(s, p);
                    return (
                      <ScOverlay
                        key={s.label}
                        x={pos.x} y={pos.y} align={pos.align}
                        text={s.label}
                        className={`${s.alert ? 'rc-sc-lbl rc-sc-lbl-alert' : 'rc-sc-lbl'} rc-sc-hide-sm`}
                        delay={0.4 + s.at * 2.4}
                      />
                    );
                  })}
                </>
              )}
            </div>

            {/* Phone: stage list instead of labels on the curve */}
            <ol className="rc-sc-mobile" style={{ listStyle: 'none', padding: 0, margin: '20px 0 0' }}>
              {data.stages.map((s, i) => (
                <li key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '7px 0' }}>
                  <span style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    background: s.alert ? 'rgba(239,68,68,0.2)' : 'rgba(147,197,253,0.15)', color: s.alert ? '#FCA5A5' : '#93C5FD',
                    fontSize: '12px', fontWeight: 600,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '0.05em', color: '#C8DAEA' }}>
                    {s.label.replace(/\n/g, ' ')}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// MID-PAGE CTA — appears once the visitor has seen the transformation
// ════════════════════════════════════════════════════════════════

const MidCTA: FC<{ service: RaiseCapitalData; onBuy: () => void }> = ({ service, onBuy }) => (
  <section className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16" style={{ backgroundColor: '#0A1E3D' }}>
    <style>{`
      .rc-mid-cta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        border-radius: 10px;
        padding: 28px 32px;
        background: linear-gradient(145deg, rgba(96,165,250,0.12) 0%, rgba(96,165,250,0.03) 100%);
        border: 1.5px solid rgba(147,197,253,0.25);
      }
      @media (max-width: 640px) {
        .rc-mid-cta { flex-direction: column; align-items: stretch; padding: 22px; gap: 18px; }
      }
    `}</style>
    <div className="max-w-7xl mx-auto">
      <div className="rc-mid-cta">
        <div>
          <p style={{ fontSize: 'clamp(1.1rem, 1.6vw, 1.4rem)', fontWeight: 500, color: '#E8EEF5', margin: '0 0 6px', lineHeight: 1.3 }}>
            Book your seat now.
          </p>
          <p style={{ fontSize: '13.5px', color: '#7A9ABE', margin: 0, lineHeight: 1.6 }}>
            21 days to funding-ready. One flat fee of {service.priceDisplay}. No success fee.
          </p>
        </div>
        <button
          onClick={onBuy}
          className="bg-white text-[#002855] hover:shadow-md transition-shadow"
          style={{
            padding: '14px 32px',
            borderRadius: '6px',
            fontSize: '0.95rem',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          Book Your Seat
        </button>
      </div>
    </div>
  </section>
);

// ════════════════════════════════════════════════════════════════
// SECTION 6 — "EVERYTHING YOU NEED"  (bento: 4 × 3, fully filled)
//   a a b b
//   a a c d
//   e f g g
// ════════════════════════════════════════════════════════════════

const NEEDS_AREAS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

const NeedsBentoSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const needs = service.needs;
  const rgb = service.accentColorRgb;
  if (!needs) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-ev-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas:
            "a a b b"
            "a a c d"
            "e f g g";
          gap: 20px;
        }
        .rc-ev-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 26px;
          transition: border-color 0.25s, transform 0.25s;
        }
        .rc-ev-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-ev-lead {
          justify-content: flex-end;
          background: linear-gradient(145deg, rgba(96,165,250,0.16) 0%, rgba(96,165,250,0.03) 100%);
          border-color: rgba(147,197,253,0.4);
          padding: 32px;
        }
        .rc-ev-lead::before {
          content: '';
          position: absolute;
          top: -90px; right: -90px;
          width: 300px; height: 300px;
          border-radius: 50%;
          border: 1.5px dashed rgba(147,197,253,0.3);
          box-shadow: inset 0 0 0 38px rgba(147,197,253,0.04), inset 0 0 0 39px rgba(147,197,253,0.18);
          pointer-events: none;
        }
        .rc-ev-wide { background: linear-gradient(145deg, rgba(96,165,250,0.10) 0%, rgba(96,165,250,0.02) 100%); border-color: rgba(147,197,253,0.3); }
        .rc-ev-chip { position: relative; font-size: 12px; font-weight: 500; color: #7A9ABE; }
        .rc-ev-title { position: relative; margin: 0; font-size: 17px; font-weight: 500; line-height: 1.3; color: #E8EEF5; }
        .rc-ev-lead .rc-ev-title { font-size: clamp(1.4rem, 2.1vw, 1.9rem); font-weight: 400; max-width: 460px; }
        .rc-ev-body { position: relative; margin: 0; font-size: 13.5px; line-height: 1.65; color: #8BAAC8; }
        .rc-ev-lead .rc-ev-body { font-size: 14.5px; max-width: 460px; }
        @media (max-width: 1024px) {
          .rc-ev-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-areas: "a a" "b b" "c d" "e f" "g g";
          }
          .rc-ev-lead { min-height: 320px; }
        }
        @media (max-width: 640px) {
          .rc-ev-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: "a" "b" "c" "d" "e" "f" "g";
          }
          .rc-ev-card { padding: 22px; }
          .rc-ev-lead { padding: 24px; min-height: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-ev-card { transition: none; }
          .rc-ev-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>{needs.eyebrow}</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: '0 0 12px' }}>
          {needs.heading}<br />
          <span style={{ color: '#93C5FD' }}>{needs.headingAccent}</span>
        </h2>
        <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#7A9ABE', maxWidth: '520px', margin: '0 0 36px' }}>
          {needs.intro}
        </p>

        <div className="rc-ev-grid">
          {needs.cards.map((c, i) => (
            <article
              key={c.title}
              className={`rc-ev-card${i === 0 ? ' rc-ev-lead' : ''}${i === 1 || i === 6 ? ' rc-ev-wide' : ''}`}
              style={{ gridArea: NEEDS_AREAS[i] }}
            >
              <span className="rc-ev-chip">{c.chip}</span>
              <h3 className="rc-ev-title">{c.title}</h3>
              <p className="rc-ev-body">{c.body}</p>
              {i === 0 && c.points && (
                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                  {c.points.map((pt) => (
                    <div key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <TickBox size={18} bg="rgba(147,197,253,0.15)" />
                      <span style={{ fontSize: '13.5px', lineHeight: 1.5, color: '#C8DAEA' }}>{pt}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// SECTION 7 — "DELIVERED IN STEPS"  (bento: 4 × 3, six boxes, fully filled)
//   s1 s1 s2 s3
//   s1 s1 s4 s3
//   s5 s5 s6 s6
// ════════════════════════════════════════════════════════════════

const StepsBentoSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const steps = service.steps;
  const rgb = service.accentColorRgb;
  if (!steps) return null;

  const roadmap = service.customerServiceRoadmap.slice(0, 6);
  const phases = service.programStructure ?? [];
  const pick = (arr: string[] | undefined, idx: number[]) => (arr ?? []).filter((_, i) => idx.includes(i));
  const extra: Record<number, string[]> = {
    0: pick(phases[0]?.points, [0, 1, 3, 6]),
    2: pick(phases[1]?.points, [1, 2, 3]),
  };
  const callout = phases.find((p) => p.callout)?.callout;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#0A1E3D' }}>
      <style>{`
        .rc-st-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas:
            "s1 s1 s2 s3"
            "s1 s1 s4 s3"
            "s5 s5 s6 s6";
          gap: 20px;
        }
        .rc-st-card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 26px;
          transition: border-color 0.25s, transform 0.25s;
        }
        .rc-st-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-st-lead {
          justify-content: space-between;
          background: linear-gradient(145deg, rgba(96,165,250,0.16) 0%, rgba(96,165,250,0.03) 100%);
          border-color: rgba(147,197,253,0.4);
          padding: 32px;
        }
        .rc-st-num { font-size: 2.2rem; font-weight: 300; line-height: 1; color: rgba(147,197,253,0.55); margin: 0 0 6px; }
        .rc-st-lead .rc-st-num { font-size: clamp(3.4rem, 6vw, 5rem); }
        .rc-st-title { margin: 0; font-size: 17px; font-weight: 500; line-height: 1.3; color: #E8EEF5; }
        .rc-st-lead .rc-st-title { font-size: clamp(1.4rem, 2.1vw, 1.9rem); font-weight: 400; }
        .rc-st-body { margin: 0; font-size: 13.5px; line-height: 1.65; color: #8BAAC8; }
        .rc-st-lead .rc-st-body { font-size: 14.5px; }
        .rc-st-points { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
        .rc-st-pt { display: flex; align-items: flex-start; gap: 9px; font-size: 13px; line-height: 1.5; color: #C8DAEA; }
        .rc-st-dot { width: 5px; height: 5px; min-width: 5px; border-radius: 50%; background: #93C5FD; margin-top: 7px; }
        .rc-st-callout {
          margin-top: auto;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 16px;
          border-radius: 8px;
          background: rgba(96,165,250,0.1);
          border: 1px solid rgba(147,197,253,0.25);
        }
        .rc-st-stat { font-size: 2rem; font-weight: 300; line-height: 1; color: #E2EBF5; }
        .rc-st-badge {
          align-self: flex-start;
          font-size: 12px;
          font-weight: 600;
          color: #0A1E3D;
          background: #93C5FD;
          border-radius: 999px;
          padding: 4px 12px;
        }
        @media (max-width: 1024px) {
          .rc-st-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-areas: "s1 s1" "s2 s3" "s4 s4" "s5 s5" "s6 s6";
          }
        }
        @media (max-width: 640px) {
          .rc-st-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: "s1" "s2" "s3" "s4" "s5" "s6";
          }
          .rc-st-card { padding: 22px; }
          .rc-st-lead { padding: 24px; }
          .rc-st-callout { flex-direction: column; align-items: flex-start; gap: 8px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-st-card { transition: none; }
          .rc-st-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>{steps.eyebrow}</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: '0 0 36px' }}>
          {steps.heading}<br />
          <span style={{ color: '#93C5FD' }}>{steps.headingAccent}</span>
        </h2>

        <div className="rc-st-grid">
          {roadmap.map((s, i) => (
            <article
              key={s.step}
              className={`rc-st-card${i === 0 ? ' rc-st-lead' : ''}`}
              style={{ gridArea: `s${i + 1}` }}
            >
              <div>
                <p className="rc-st-num">{String(s.step).padStart(2, '0')}</p>
                <h3 className="rc-st-title">{s.title}</h3>
              </div>
              <p className="rc-st-body">{s.description}</p>

              {extra[i] && extra[i].length > 0 && (
                <div className="rc-st-points">
                  {extra[i].map((pt) => (
                    <div key={pt} className="rc-st-pt">
                      <span className="rc-st-dot" aria-hidden="true" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              )}

              {i === 4 && callout && (
                <div className="rc-st-callout">
                  <span className="rc-st-stat">{callout.stat}</span>
                  <span style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#C8DAEA' }}>{callout.text}</span>
                </div>
              )}

              {i === 5 && <span className="rc-st-badge">{service.sCurve.end.day} · funding-ready</span>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// FAQ — answers the objections that stop a founder at the pay button.
// Native <details>: accessible, no JS, works everywhere.
// ════════════════════════════════════════════════════════════════

const FaqSection: FC<{ service: RaiseCapitalData }> = ({ service }) => {
  const items = service.faq;
  const rgb = service.accentColorRgb;
  if (!items || items.length === 0) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-faq { max-width: 820px; display: flex; flex-direction: column; gap: 12px; }
        .rc-faq details {
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          transition: border-color 0.2s;
        }
        .rc-faq details[open] { border-color: rgba(147,197,253,0.45); }
        .rc-faq summary {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 18px 20px;
          font-size: 15px;
          font-weight: 500;
          line-height: 1.4;
          color: #E2EBF5;
        }
        .rc-faq summary::-webkit-details-marker { display: none; }
        .rc-faq summary:focus-visible { outline: 2px solid #93C5FD; outline-offset: 2px; border-radius: 10px; }
        .rc-faq-icon { flex-shrink: 0; color: #93C5FD; transition: transform 0.25s; }
        .rc-faq details[open] .rc-faq-icon { transform: rotate(45deg); }
        .rc-faq-a { padding: 0 20px 20px; font-size: 14px; line-height: 1.7; color: #8BAAC8; }
        .rc-faq-a p { margin: 0 0 12px; }
        .rc-faq-a p:last-child { margin-bottom: 0; }
        @media (prefers-reduced-motion: reduce) { .rc-faq-icon { transition: none; } }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>Questions</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', marginBottom: '36px' }}>
          Asked before<br />
          <span style={{ color: '#93C5FD' }}>every enrolment.</span>
        </h2>
        <div className="rc-faq">
          {items.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                <span>{f.q}</span>
                <svg className="rc-faq-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <div className="rc-faq-a">
                {f.a.split('\n\n').map((para) => {
                  const m = para.match(/^(Mistake \d+):\s*([\s\S]*)$/);
                  return (
                    <p key={para}>
                      {m ? (
                        <>
                          <strong style={{ color: '#E2EBF5', fontWeight: 600 }}>{m[1]}:</strong> {m[2]}
                        </>
                      ) : (
                        para
                      )}
                    </p>
                  );
                })}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// FINAL CTA
// ════════════════════════════════════════════════════════════════

const FinalCTA: FC<{ service: RaiseCapitalData; onBuy: () => void }> = ({ service, onBuy }) => {
  const rgb = service.accentColorRgb;
  const ac = service.accentColor;

  return (
    <section className="svc-py-80" style={{ backgroundColor: '#0A1E3D' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rc-cta-grid">
          <div>
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>
                Ready to raise?
              </span>
            </div>
            <h2 style={{
              fontSize: 'clamp(1.6rem, 3vw, 2.6rem)',
              fontWeight: 300,
              lineHeight: 1.2,
              color: '#E2EBF5',
              marginBottom: '16px',
              maxWidth: '560px',
            }}>
              Stop sending cold emails.<br />
              <span style={{ color: ac }}>Start raising with a plan.</span>
            </h2>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#7A9ABE', maxWidth: '480px', margin: '0 0 28px' }}>
              Every month of silence is a month of runway. Enrol in under five minutes – an associate contacts you within 24 hours to understand your raise and book your first session.
            </p>
            <button
              onClick={onBuy}
              className="bg-white text-[#002855] hover:shadow-md transition-shadow w-full sm:w-auto"
              style={{
                padding: '14px 32px',
                borderRadius: '6px',
                fontSize: '0.95rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Get Started
            </button>
            <p style={{ fontSize: '12px', color: '#5A7EA0', margin: '14px 0 0' }}>
              {service.priceDisplay} · taxes included · one flat fee · secure payment via Razorpay
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};


// ════════════════════════════════════════════════════════════════
// NEW — STICKY CTA (phones & tablets only)
// Slides up after the hero, slides away near the page end and
// while the purchase modal is open.
// ════════════════════════════════════════════════════════════════

const StickyCTA: FC<{ service: RaiseCapitalData; onBuy: () => void; hidden?: boolean }> = ({ service, onBuy, hidden }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(y > 640 && y < max - 720);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const visible = show && !hidden;

  return (
    <div className={`rc-sticky${visible ? ' rc-sticky-on' : ''}`} aria-hidden={!visible}>
      <style>{`
        .rc-sticky { display: none; }
        @media (max-width: 1023px) {
          .rc-sticky {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            position: fixed;
            left: 0; right: 0; bottom: 0;
            z-index: 40;
            padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
            background: rgba(6,21,40,0.92);
            -webkit-backdrop-filter: blur(10px);
            backdrop-filter: blur(10px);
            border-top: 1px solid rgba(147,197,253,0.2);
            transform: translateY(110%);
            transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
          }
          .rc-sticky.rc-sticky-on { transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-sticky { transition: none; }
        }
      `}</style>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#E2EBF5', margin: 0 }}>
          {service.title} · {service.priceDisplay}
        </p>
        <p style={{ fontSize: '11.5px', color: '#7A9ABE', margin: '2px 0 0' }}>
          {service.duration} · flat fee
        </p>
      </div>
      <button
        onClick={onBuy}
        tabIndex={visible ? 0 : -1}
        className="bg-white text-[#002855]"
        style={{
          padding: '11px 22px',
          borderRadius: '6px',
          fontSize: '0.9rem',
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        Get Started
      </button>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════
// PAGE ROOT
// ════════════════════════════════════════════════════════════════

interface RaiseCapitalPageProps {
  service: RaiseCapitalData;
}

export default function RaiseCapitalPage({ service }: RaiseCapitalPageProps): React.JSX.Element {
  const [modalOpen, setModalOpen] = useState(false);

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  return (
    <>
      <style>{`
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalSlideIn {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        *::-webkit-scrollbar { display: none; }
        * { -webkit-tap-highlight-color: transparent; }
        html { scroll-behavior: smooth; }

        /* Improved placeholder visibility inside purchase modal */
        .purchase-modal input::placeholder,
        .purchase-modal textarea::placeholder {
          color: #475569; /* darker slate, more visible */
        }
        .purchase-modal select {
          color: #0A1E3D; /* ensure selected option text is dark blue */
        }

        /* ════════════════════════════════════════════════════════
           RESPONSIVE UTILITY CLASSES
           Base rules below mirror the ORIGINAL desktop/tablet inline
           values exactly, so laptop/tablet rendering is unchanged.
           Media queries only kick in on smaller viewports.
           ════════════════════════════════════════════════════════ */

        /* Section vertical padding */
        .svc-py-64 { padding: 64px 0; }
        .svc-py-72 { padding: 72px 0; }
        .svc-py-80 { padding: 80px 0; }

        /* 80/20 flex layouts (Excerpt & Deliverables sections) */
        .svc-flex-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 48px;
        }
        .svc-flex-left {
          flex: 1 1 70%;
          min-width: 280px;
        }
        .svc-flex-right {
          flex: 0 0 240px;
        }
        .svc-flex-right-wide {
          flex: 0 0 260px;
        }

        /* Core services grid */
        .svc-core-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        .svc-core-right-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        .svc-core-bottom-grid {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        /* Final CTA grid */
        .rc-cta-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 48px;
          align-items: center;
        }

        /* Trust strip grid */
        .svc-trust-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }

        /* Purchase modal horizontal padding */
        .svc-modal-pad-h {
          padding-left: 32px;
          padding-right: 32px;
        }

        /* ── Tablet (≤1024px) ──────────────────────────────────── */
        @media (max-width: 1024px) {
          .svc-core-grid {
            grid-template-columns: 1fr;
          }
          .svc-trust-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* ── Small tablet / large phone (≤768px) ───────────────── */
        @media (max-width: 768px) {
          .svc-trust-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .svc-flex-right,
          .svc-flex-right-wide {
            flex-basis: 220px;
          }
        }

        /* ── Mobile (≤640px) ────────────────────────────────────── */
        @media (max-width: 640px) {
          .svc-py-64,
          .svc-py-72,
          .svc-py-80 {
            padding: 40px 0;
          }

          .svc-flex-wrap {
            gap: 28px;
          }
          .svc-flex-left {
            flex: 1 1 100%;
            min-width: 0;
          }
          .svc-flex-right,
          .svc-flex-right-wide {
            flex: 1 1 100%;
          }

          .svc-core-right-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 14px;
          }
          .svc-core-bottom-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .svc-trust-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .rc-cta-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .svc-modal-pad-h {
            padding-left: 20px;
            padding-right: 20px;
          }

          .svc-modal-footer {
            flex-wrap: wrap;
          }
          .svc-modal-actions {
            flex-direction: column-reverse;
          }
          .svc-modal-actions > button,
          .svc-modal-actions > a {
            width: 100%;
            text-align: center;
            justify-content: center;
          }
        }

        /* ── Very small phones (≤420px) ─────────────────────────── */
        @media (max-width: 420px) {
          .svc-core-right-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <main style={{ backgroundColor: "#0A1E3D", minHeight: "100vh" }}>
        {service && (
          <>
            <PageHero service={service} onBuy={openModal} />
            <PlanBentoSection service={service} />
            <CapitalSection service={service} />
            <SCurveSection service={service} />
            <MidCTA service={service} onBuy={openModal} />
            <NeedsBentoSection service={service} />
            <StepsBentoSection service={service} />
            <FaqSection service={service} />
            <FinalCTA service={service} onBuy={openModal} />
          </>
        )}
      </main>

      <StickyCTA service={service} onBuy={openModal} hidden={modalOpen} />

      <PurchaseModal service={service} isOpen={modalOpen} onClose={closeModal} />
    </>
  );
}