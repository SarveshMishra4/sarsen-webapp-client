'use client';

/**
 * CareerCounselingPage.tsx
 * ─────────────────────────────────────────────────────────────────
 * Career Counseling & Strategy ("Align & Accelerate") service page,
 * built from the Align & Accelerate brochure, in this order:
 *
 *   1. Hero                          (new motion graphic on the right)
 *   2. "Less than 1% …"              (animated 100-dot visual + copy)
 *   3. "Without a plan …"            – bento
 *   4. "Your personal blueprint"     – bento
 *   5. "Who is this for?"            – bento
 *   6. "Delivered in six steps"      – bento
 *   7. "The world is evolving"       – call to action
 *   8. FAQ
 *   9. Final call to action
 *
 * Content comes from ./career-counseling.data.ts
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
import type { CareerCounselingData } from './career-counseling.data';

// ════════════════════════════════════════════════════════════════
// SHARED — tick icon (inline SVG, no external asset) + scroll-in hook
// ════════════════════════════════════════════════════════════════

const TickBox: FC<{ size?: number; bg?: string }> = ({ size = 18, bg = 'rgba(147,197,253,0.15)' }) => (
  <span
    aria-hidden="true"
    style={{
      width: size,
      height: size,
      minWidth: size,
      borderRadius: 4,
      background: bg,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    }}
  >
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 12 12" fill="none" stroke="#93C5FD" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.5l2.5 2.5 4.5-5.5" />
    </svg>
  </span>
);

/** Arms an element after mount, then plays once when it scrolls into view. */
function useScrollIn(threshold = 0.3) {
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
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, armed, play };
}

const Eyebrow: FC<{ rgb: string; children: React.ReactNode }> = ({ rgb, children }) => (
  <div style={{ marginBottom: '20px' }}>
    <span style={{ fontSize: '13px', fontWeight: 500, color: `rgba(${rgb},0.6)` }}>{children}</span>
  </div>
);

const H2: FC<{ a: string; b?: string; mb?: string }> = ({ a, b, mb = '36px' }) => (
  <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: `0 0 ${mb}` }}>
    {a}
    {b && (
      <>
        <br />
        <span style={{ color: '#93C5FD' }}>{b}</span>
      </>
    )}
  </h2>
);

// ════════════════════════════════════════════════════════════════
// PAGE HERO — "WHO YOU ARE → THE CAREER THAT PAYS" MOTION GRAPHIC
// Left: what makes you (Interest, Strengths, Skills).
// Centre: the Align & Accelerate engine (a slowly turning compass).
// Right: what it leads to – worked BACKWARDS from Income, as the
// program does (Income → Path → Market).
// Lines draw in, the pills land, then a steady flow runs through.
// Pure SVG + CSS. Flow is switched off for reduced-motion users.
// ════════════════════════════════════════════════════════════════

const FLOW_LEFT = ['Interest', 'Strengths', 'Skills'];
const FLOW_RIGHT = ['Income', 'Path', 'Market'];
const FLOW_Y = [74, 170, 266];
const flowIn = (y: number) => `M 134,${y} C 170,${y} 142,170 172,170`;
const flowOut = (y: number) => `M 228,170 C 258,170 230,${y} 266,${y}`;

const CareerFlowVisual: FC = () => (
  <div className="w-full max-w-sm">
    <style>{`
      @keyframes rcFlDraw { to { stroke-dashoffset: 0; } }
      @keyframes rcFlPop  { from { opacity: 0; transform: scale(0.7); } to { opacity: 1; transform: scale(1); } }
      @keyframes rcFlFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes rcFlMove { to { stroke-dashoffset: -24; } }
      @keyframes rcFlSpin { to { transform: rotate(360deg); } }
      @keyframes rcFlPing { 0% { opacity: 0.6; transform: scale(1); } 100% { opacity: 0; transform: scale(2); } }
      .rc-fl-line { stroke-dasharray: 1; stroke-dashoffset: 1; animation: rcFlDraw 0.7s ease-out forwards; }
      .rc-fl-node { opacity: 0; transform-box: fill-box; transform-origin: center; animation: rcFlPop 0.5s cubic-bezier(0.22,1,0.36,1) forwards; }
      .rc-fl-flow { opacity: 0; stroke-dasharray: 2 10; stroke-linecap: round; animation: rcFlFade 0.6s ease-out 2.2s forwards, rcFlMove 1.4s linear 2.2s infinite; }
      .rc-fl-rose { transform-box: fill-box; transform-origin: center; animation: rcFlSpin 16s linear infinite; }
      .rc-fl-ping { opacity: 0; transform-box: fill-box; transform-origin: center; animation: rcFlPing 2.6s ease-out 1.4s infinite; }
      .rc-fl-cap  { opacity: 0; animation: rcFlFade 0.6s ease-out 1.7s forwards; }
      @media (prefers-reduced-motion: reduce) {
        .rc-fl-line { stroke-dashoffset: 0; animation: none; }
        .rc-fl-node, .rc-fl-cap { opacity: 1; animation: none; }
        .rc-fl-flow, .rc-fl-ping { display: none; }
        .rc-fl-rose { animation: none; }
      }
    `}</style>

    <svg
      viewBox="0 0 400 310"
      className="w-full h-auto"
      role="img"
      aria-label="Interest, strengths and skills flow through Align and Accelerate into income, path and market – your career, worked backwards from the income you want"
    >
      <defs>
        <linearGradient id="rc-fl-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>

      <g className="rc-fl-cap" fontSize="9.5" fontWeight={600} letterSpacing="0.08em" fill="#7A9ABE" textAnchor="middle">
        <text x="76" y="26">WHO YOU ARE</text>
        <text x="320" y="26">THE CAREER THAT PAYS</text>
      </g>

      {/* lines in (left → core) */}
      {FLOW_Y.map((y, i) => (
        <g key={`in-${i}`}>
          <path d={flowIn(y)} fill="none" stroke="url(#rc-fl-grad)" strokeWidth={2} strokeLinecap="round" pathLength={1} className="rc-fl-line" style={{ animationDelay: `${0.25 + i * 0.15}s` }} />
          <path d={flowIn(y)} fill="none" stroke="#ffffff" strokeWidth={2.4} className="rc-fl-flow" />
        </g>
      ))}

      {/* lines out (core → right) */}
      {FLOW_Y.map((y, i) => (
        <g key={`out-${i}`}>
          <path d={flowOut(y)} fill="none" stroke="url(#rc-fl-grad)" strokeWidth={2} strokeLinecap="round" pathLength={1} className="rc-fl-line" style={{ animationDelay: `${1.0 + i * 0.15}s` }} />
          <path d={flowOut(y)} fill="none" stroke="#ffffff" strokeWidth={2.4} className="rc-fl-flow" />
        </g>
      ))}

      {/* the engine */}
      <g className="rc-fl-node" style={{ animationDelay: '0.8s' }}>
        <circle className="rc-fl-ping" cx={200} cy={170} r={28} fill="none" stroke="#93C5FD" strokeWidth={1.5} />
        <circle cx={200} cy={170} r={28} fill="rgba(96,165,250,0.18)" stroke="#93C5FD" strokeWidth={1.5} style={{ filter: 'drop-shadow(0 0 14px rgba(96,165,250,0.55))' }} />
        <g className="rc-fl-rose">
          <path d="M200 150 L205.5 170 L200 190 L194.5 170 Z" fill="#ffffff" />
          <path d="M180 170 L200 164.5 L220 170 L200 175.5 Z" fill="rgba(255,255,255,0.45)" />
        </g>
      </g>

      {/* who you are */}
      {FLOW_LEFT.map((label, i) => (
        <g key={label} className="rc-fl-node" style={{ animationDelay: `${0.1 + i * 0.15}s` }}>
          <rect x={18} y={FLOW_Y[i] - 18} width={116} height={36} rx={18} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5} />
          <text x={76} y={FLOW_Y[i] + 5} textAnchor="middle" fontSize="14" fontWeight={600} fill="#E2EBF5">{label}</text>
        </g>
      ))}

      {/* the career that pays – Income is the starting point */}
      {FLOW_RIGHT.map((label, i) => {
        const isIncome = i === 0;
        return (
          <g key={label} className="rc-fl-node" style={{ animationDelay: `${1.55 + i * 0.15}s` }}>
            <rect
              x={266} y={FLOW_Y[i] - 18} width={116} height={36} rx={18}
              fill={isIncome ? '#ffffff' : 'rgba(96,165,250,0.2)'}
              stroke={isIncome ? '#ffffff' : '#93C5FD'}
              strokeWidth={1.5}
              style={isIncome ? { filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.45))' } : undefined}
            />
            <text x={isIncome ? 312 : 324} y={FLOW_Y[i] + 5} textAnchor="middle" fontSize="14" fontWeight={isIncome ? 700 : 600} fill={isIncome ? '#0A1E3D' : '#DBEAFE'}>{label}</text>
            {isIncome && (
              <path d="M358 79 L364 69 L370 79 M364 69 L364 81" fill="none" stroke="#0A1E3D" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
    </svg>

    <p className="rc-fl-cap text-white text-lg text-center mt-2" style={{ fontWeight: 500 }}>
      Align &amp; Accelerate
    </p>
    <p className="rc-fl-cap text-white/60 text-sm text-center mt-1">
      Who you are, mapped to the career that pays.
    </p>
  </div>
);

interface PageHeroProps {
  service: CareerCounselingData;
  onBuy: () => void;
}

const PageHero: FC<PageHeroProps> = ({ service, onBuy }) => {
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
                {service.priceDisplay} · {service.duration} · reply within 24 hours
              </p>
            </div>
          </div>

          <div
            className="relative min-h-[22rem] sm:min-h-[26rem] lg:min-h-0 lg:h-[420px] flex items-center justify-center lg:justify-end"
            aria-hidden="true"
          >
            <CareerFlowVisual />
          </div>
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 2 — "LESS THAN 1%"
// 100 dots, one of them smaller and glowing: fewer than one in a
// hundred. Dots ripple in when scrolled into view.
// ════════════════════════════════════════════════════════════════

const DOT_HIT = 36;
const DOTS = Array.from({ length: 100 }, (_, i) => ({ i, wave: (i % 10) + Math.floor(i / 10) }));

const RaritySection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const r = service.rarity;
  const rgb = service.accentColorRgb;
  const { ref, armed, play } = useScrollIn(0.35);
  if (!r) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-ra-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 56px;
          align-items: center;
        }
        .rc-ra-grid {
          display: grid;
          grid-template-columns: repeat(10, minmax(0, 1fr));
          gap: clamp(6px, 1.2vw, 12px);
          width: 100%;
          max-width: 380px;
        }
        .rc-ra-cell { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; position: relative; }
        .rc-ra-dot {
          width: 100%; height: 100%;
          border-radius: 50%;
          background: rgba(147,197,253,0.22);
        }
        .rc-ra-hit {
          position: absolute;
          width: 38%; height: 38%;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 14px 3px rgba(147,197,253,0.9);
        }
        .rc-ra-ping {
          position: absolute;
          width: 100%; height: 100%;
          border-radius: 50%;
          border: 1.5px solid #93C5FD;
          opacity: 0;
        }
        .rc-ra-armed .rc-ra-dot  { opacity: 0; transform: scale(0.3); }
        .rc-ra-armed .rc-ra-hit  { opacity: 0; transform: scale(0.2); }
        .rc-ra-armed.rc-ra-play .rc-ra-dot {
          opacity: 1; transform: scale(1);
          transition: opacity 0.4s ease-out calc(var(--w) * 38ms), transform 0.5s cubic-bezier(0.22,1,0.36,1) calc(var(--w) * 38ms);
        }
        .rc-ra-armed.rc-ra-play .rc-ra-hit {
          opacity: 1; transform: scale(1);
          transition: opacity 0.4s ease-out 1.1s, transform 0.5s cubic-bezier(0.22,1,0.36,1) 1.1s;
        }
        .rc-ra-play .rc-ra-ping { animation: rcRaPing 2.2s ease-out 1.5s infinite; }
        @keyframes rcRaPing { 0% { opacity: 0.7; transform: scale(0.8); } 100% { opacity: 0; transform: scale(2.6); } }
        .rc-ra-cap { margin: 20px 0 0; font-size: 13px; line-height: 1.6; color: #7A9ABE; }
        @media (max-width: 900px) {
          .rc-ra-layout { grid-template-columns: minmax(0, 1fr); gap: 36px; }
          .rc-ra-grid { max-width: 320px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-ra-armed .rc-ra-dot, .rc-ra-armed .rc-ra-hit { opacity: 1; transform: none; }
          .rc-ra-armed.rc-ra-play .rc-ra-dot, .rc-ra-armed.rc-ra-play .rc-ra-hit { transition: none; }
          .rc-ra-play .rc-ra-ping { animation: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{r.eyebrow}</Eyebrow>
        <div className="rc-ra-layout">
          <div>
            <div
              ref={ref}
              className={`${armed ? 'rc-ra-armed' : ''}${play ? ' rc-ra-play' : ''}`}
              role="img"
              aria-label="One hundred dots representing 100 Indians, with fewer than one highlighted"
            >
              <div className="rc-ra-grid" aria-hidden="true">
                {DOTS.map((d) => (
                  <div key={d.i} className="rc-ra-cell" style={{ '--w': d.wave } as React.CSSProperties}>
                    <span className="rc-ra-dot" />
                    {d.i === DOT_HIT && (
                      <>
                        <span className="rc-ra-ping" />
                        <span className="rc-ra-hit" />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <p className="rc-ra-cap">{r.caption}</p>
          </div>

          <div>
            <H2 a={r.heading} b={r.headingAccent} mb="20px" />
            <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#8BAAC8', margin: '0 0 18px', maxWidth: '460px' }}>{r.body}</p>
            <p style={{ fontSize: '18px', lineHeight: 1.5, fontWeight: 500, color: '#93C5FD', margin: 0 }}>{r.close}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 3 — "WITHOUT A PLAN, YOUR RESULTS LOOK LIKE THIS"
//   a a b c
//   a a d d
// ════════════════════════════════════════════════════════════════

const ProblemBentoSection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const p = service.problem;
  const rgb = service.accentColorRgb;
  if (!p) return null;
  const areas = ['a', 'b', 'c', 'd'];

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#0A1E3D' }}>
      <style>{`
        .rc-pr-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas: "a a b c" "a a d d";
          gap: 20px;
        }
        .rc-pr-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          padding: 26px;
          transition: border-color 0.25s, transform 0.25s;
        }
        .rc-pr-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-pr-lead { justify-content: flex-end; min-height: 380px; padding: 32px; }
        .rc-pr-lead::before {
          content: '“';
          position: absolute;
          top: -34px; left: 22px;
          font-size: 14rem;
          line-height: 1;
          font-weight: 300;
          color: rgba(147,197,253,0.1);
          pointer-events: none;
        }
        .rc-pr-red {
          flex-direction: row;
          align-items: center;
          gap: 28px;
          background: rgba(239,68,68,0.07);
          border-color: rgba(239,68,68,0.35);
        }
        .rc-pr-chip { position: relative; font-size: 12px; font-weight: 500; color: #7A9ABE; }
        .rc-pr-red .rc-pr-chip { color: #FCA5A5; }
        .rc-pr-title { position: relative; margin: 0; font-size: 17px; font-weight: 500; line-height: 1.35; color: #E8EEF5; }
        .rc-pr-lead .rc-pr-title { font-size: clamp(1.4rem, 2.2vw, 2rem); font-weight: 400; }
        .rc-pr-body { position: relative; margin: 0; font-size: 13.5px; line-height: 1.65; color: #8BAAC8; }
        .rc-pr-lead .rc-pr-body { font-size: 14.5px; max-width: 460px; }
        @media (max-width: 1024px) {
          .rc-pr-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "a a" "b c" "d d"; }
          .rc-pr-lead { min-height: 300px; }
        }
        @media (max-width: 640px) {
          .rc-pr-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "a" "b" "c" "d"; }
          .rc-pr-card { padding: 22px; }
          .rc-pr-lead { min-height: 0; padding: 24px; }
          .rc-pr-red { flex-direction: column; align-items: flex-start; gap: 12px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-pr-card { transition: none; }
          .rc-pr-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{p.eyebrow}</Eyebrow>
        <H2 a={p.heading} b={p.headingAccent} />
        <div className="rc-pr-grid">
          {p.cards.map((c, i) => (
            <article
              key={c.id}
              className={`rc-pr-card${i === 0 ? ' rc-pr-lead' : ''}${i === 3 ? ' rc-pr-red' : ''}`}
              style={{ gridArea: areas[i] }}
            >
              {i === 3 ? (
                <>
                  <div style={{ flex: '1 1 0', minWidth: 0 }}>
                    <span className="rc-pr-chip">{c.chip}</span>
                    <h3 className="rc-pr-title" style={{ marginTop: '8px' }}>{c.title}</h3>
                  </div>
                  <p className="rc-pr-body" style={{ flex: '1 1 0', minWidth: 0 }}>{c.body}</p>
                </>
              ) : (
                <>
                  {c.chip && <span className="rc-pr-chip">{c.chip}</span>}
                  <h3 className="rc-pr-title">{c.title}</h3>
                  <p className="rc-pr-body">{c.body}</p>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 4 — "YOUR PERSONAL CAREER BLUEPRINT IN 7 DAYS"
//   a a b c
//   a a d d
//   e e e e
// ════════════════════════════════════════════════════════════════

const BlueprintBentoSection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const b = service.blueprint;
  const rgb = service.accentColorRgb;
  if (!b) return null;
  const areas = ['a', 'b', 'c', 'd', 'e'];

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-bp-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas: "a a b c" "a a d d" "e e e e";
          gap: 20px;
        }
        .rc-bp-card {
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
        .rc-bp-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-bp-lead {
          justify-content: flex-end;
          padding: 32px;
          background: linear-gradient(145deg, rgba(96,165,250,0.16) 0%, rgba(96,165,250,0.03) 100%);
          border-color: rgba(147,197,253,0.4);
        }
        .rc-bp-lead::before {
          content: '';
          position: absolute;
          top: -90px; right: -90px;
          width: 300px; height: 300px;
          border-radius: 50%;
          border: 1.5px dashed rgba(147,197,253,0.3);
          box-shadow: inset 0 0 0 38px rgba(147,197,253,0.04), inset 0 0 0 39px rgba(147,197,253,0.18);
          pointer-events: none;
        }
        .rc-bp-wide { background: linear-gradient(145deg, rgba(96,165,250,0.10) 0%, rgba(96,165,250,0.02) 100%); border-color: rgba(147,197,253,0.3); }
        .rc-bp-full { flex-direction: row; align-items: center; gap: 32px; padding: 30px 32px; }
        .rc-bp-chip { position: relative; font-size: 12px; font-weight: 500; color: #7A9ABE; }
        .rc-bp-title { position: relative; margin: 0; font-size: 17px; font-weight: 500; line-height: 1.3; color: #E8EEF5; }
        .rc-bp-lead .rc-bp-title { font-size: clamp(1.4rem, 2.1vw, 1.9rem); font-weight: 400; max-width: 460px; }
        .rc-bp-full .rc-bp-title { font-size: clamp(1.5rem, 2.6vw, 2.2rem); font-weight: 300; }
        .rc-bp-body { position: relative; margin: 0; font-size: 13.5px; line-height: 1.65; color: #8BAAC8; }
        .rc-bp-lead .rc-bp-body { font-size: 14.5px; max-width: 460px; }
        .rc-bp-full .rc-bp-body { font-size: 15px; }
        @media (max-width: 1024px) {
          .rc-bp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "a a" "b c" "d d" "e e"; }
          .rc-bp-lead { min-height: 320px; }
        }
        @media (max-width: 640px) {
          .rc-bp-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "a" "b" "c" "d" "e"; }
          .rc-bp-card { padding: 22px; }
          .rc-bp-lead { padding: 24px; min-height: 0; }
          .rc-bp-full { flex-direction: column; align-items: flex-start; gap: 10px; padding: 22px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-bp-card { transition: none; }
          .rc-bp-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{b.eyebrow}</Eyebrow>
        <H2 a={b.heading} b={b.headingAccent} mb="12px" />
        <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#7A9ABE', maxWidth: '560px', margin: '0 0 36px' }}>{b.intro}</p>

        <div className="rc-bp-grid">
          {b.cards.map((c, i) => (
            <article
              key={c.title}
              className={`rc-bp-card${i === 0 ? ' rc-bp-lead' : ''}${i === 3 ? ' rc-bp-wide' : ''}${i === 4 ? ' rc-bp-full' : ''}`}
              style={{ gridArea: areas[i] }}
            >
              {i === 4 ? (
                <>
                  <div style={{ flex: '1 1 0', minWidth: 0 }}>
                    <span className="rc-bp-chip">{c.chip}</span>
                    <h3 className="rc-bp-title" style={{ marginTop: '8px' }}>{c.title}</h3>
                  </div>
                  <p className="rc-bp-body" style={{ flex: '1.4 1 0', minWidth: 0 }}>{c.body}</p>
                </>
              ) : (
                <>
                  <span className="rc-bp-chip">{c.chip}</span>
                  <h3 className="rc-bp-title">{c.title}</h3>
                  <p className="rc-bp-body">{c.body}</p>
                  {i === 0 && c.points && (
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                      {c.points.map((pt) => (
                        <div key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                          <TickBox size={18} />
                          <span style={{ fontSize: '13.5px', lineHeight: 1.5, color: '#C8DAEA' }}>{pt}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 5 — "WHO IS THIS FOR?"
//   a b c
//   d d d
// ════════════════════════════════════════════════════════════════

const AudienceBentoSection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const a = service.audience;
  const rgb = service.accentColorRgb;
  if (!a) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#0A1E3D' }}>
      <style>{`
        .rc-au-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-template-areas: "a b c" "d d d";
          gap: 20px;
        }
        .rc-au-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 280px;
          background: #0F2647;
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          padding: 28px;
          transition: border-color 0.25s, transform 0.25s;
        }
        .rc-au-card:hover { border-color: rgba(147,197,253,0.4); transform: translateY(-2px); }
        .rc-au-chip {
          align-self: flex-start;
          font-size: 12px;
          font-weight: 500;
          color: #93C5FD;
          border: 1px solid rgba(147,197,253,0.35);
          border-radius: 999px;
          padding: 3px 12px;
        }
        .rc-au-title { margin: 6px 0 0; font-size: clamp(1.3rem, 1.9vw, 1.6rem); font-weight: 400; line-height: 1.25; color: #E8EEF5; }
        .rc-au-body { margin: 0; font-size: 14px; line-height: 1.7; color: #8BAAC8; }
        .rc-au-wide {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          padding: 30px 32px;
          background: linear-gradient(145deg, rgba(96,165,250,0.12) 0%, rgba(96,165,250,0.03) 100%);
          border: 1.5px solid rgba(147,197,253,0.35);
          border-radius: 10px;
        }
        .rc-au-chips { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; flex-shrink: 0; max-width: 360px; }
        .rc-au-pill {
          font-size: 14px;
          font-weight: 500;
          color: #E2EBF5;
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.35);
          border-radius: 999px;
          padding: 8px 18px;
        }
        @media (max-width: 1024px) {
          .rc-au-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "a b" "c c" "d d"; }
          .rc-au-card { min-height: 0; }
        }
        @media (max-width: 760px) {
          .rc-au-wide { flex-direction: column; align-items: flex-start; gap: 20px; padding: 22px; }
          .rc-au-chips { justify-content: flex-start; max-width: none; }
        }
        @media (max-width: 640px) {
          .rc-au-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "a" "b" "c" "d"; }
          .rc-au-card { padding: 22px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-au-card { transition: none; }
          .rc-au-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{a.eyebrow}</Eyebrow>
        <H2 a={a.heading} b={a.headingAccent} />
        <div className="rc-au-grid">
          {a.cards.map((c, i) => (
            <article key={c.id} className="rc-au-card" style={{ gridArea: ['a', 'b', 'c'][i] }}>
              {c.chip && <span className="rc-au-chip">{c.chip}</span>}
              <h3 className="rc-au-title">{c.title}</h3>
              <p className="rc-au-body">{c.body}</p>
            </article>
          ))}

          <div className="rc-au-wide" style={{ gridArea: 'd' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: '0 0 8px', fontSize: 'clamp(1.2rem, 2vw, 1.7rem)', fontWeight: 300, lineHeight: 1.3, color: '#F1F5F9' }}>
                {a.wide.title}
              </p>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.7, color: '#8BAAC8', maxWidth: '520px' }}>{a.wide.body}</p>
            </div>
            <div className="rc-au-chips">
              {a.wide.chips.map((c) => (
                <span key={c} className="rc-au-pill">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 6 — "DELIVERED IN SIX STEPS"  (bento: 4 × 3, six boxes)
//   s1 s1 s2 s3
//   s1 s1 s4 s3
//   s5 s5 s6 s6
// ════════════════════════════════════════════════════════════════

const StepsBentoSection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const steps = service.steps;
  const rgb = service.accentColorRgb;
  if (!steps) return null;
  const roadmap = service.customerServiceRoadmap.slice(0, 6);

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-st-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-areas: "s1 s1 s2 s3" "s1 s1 s4 s3" "s5 s5 s6 s6";
          gap: 20px;
        }
        .rc-st-card {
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
          padding: 32px;
          background: linear-gradient(145deg, rgba(96,165,250,0.16) 0%, rgba(96,165,250,0.03) 100%);
          border-color: rgba(147,197,253,0.4);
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
        .rc-st-badge {
          align-self: flex-start;
          margin-top: auto;
          font-size: 12px;
          font-weight: 600;
          color: #0A1E3D;
          background: #93C5FD;
          border-radius: 999px;
          padding: 4px 12px;
        }
        @media (max-width: 1024px) {
          .rc-st-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "s1 s1" "s2 s3" "s4 s4" "s5 s5" "s6 s6"; }
        }
        @media (max-width: 640px) {
          .rc-st-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "s1" "s2" "s3" "s4" "s5" "s6"; }
          .rc-st-card { padding: 22px; }
          .rc-st-lead { padding: 24px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-st-card { transition: none; }
          .rc-st-card:hover { transform: none; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{steps.eyebrow}</Eyebrow>
        <H2 a={steps.heading} b={steps.headingAccent} />
        <div className="rc-st-grid">
          {roadmap.map((s, i) => {
            const extra = steps.extras?.[i];
            return (
              <article key={s.step} className={`rc-st-card${i === 0 ? ' rc-st-lead' : ''}`} style={{ gridArea: `s${i + 1}` }}>
                <div>
                  <p className="rc-st-num">{String(s.step).padStart(2, '0')}</p>
                  <h3 className="rc-st-title">{s.title}</h3>
                </div>
                <p className="rc-st-body">{s.description}</p>
                {extra?.points && extra.points.length > 0 && (
                  <div className="rc-st-points">
                    {extra.points.map((pt) => (
                      <div key={pt} className="rc-st-pt">
                        <span className="rc-st-dot" aria-hidden="true" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
                {extra?.badge && <span className="rc-st-badge">{extra.badge}</span>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 7 — "THE WORLD IS EVOLVING" call to action
// ════════════════════════════════════════════════════════════════

const BandCTA: FC<{ service: CareerCounselingData; onBuy: () => void }> = ({ service, onBuy }) => {
  const band = service.band;
  if (!band) return null;
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16" style={{ backgroundColor: '#0A1E3D' }}>
      <style>{`
        .rc-band {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
          border-radius: 10px;
          padding: 34px 36px;
          background: linear-gradient(145deg, rgba(96,165,250,0.14) 0%, rgba(96,165,250,0.03) 100%);
          border: 1.5px solid rgba(147,197,253,0.3);
        }
        @media (max-width: 760px) {
          .rc-band { flex-direction: column; align-items: stretch; padding: 24px; gap: 20px; }
        }
      `}</style>
      <div className="max-w-7xl mx-auto">
        <div className="rc-band">
          <div style={{ maxWidth: '640px' }}>
            <p style={{ fontSize: 'clamp(1.4rem, 2.4vw, 2rem)', fontWeight: 300, color: '#F1F5F9', margin: '0 0 10px', lineHeight: 1.25 }}>
              {band.heading}
            </p>
            <p style={{ fontSize: '14px', color: '#8BAAC8', margin: 0, lineHeight: 1.7 }}>{band.body}</p>
          </div>
          <button
            onClick={onBuy}
            className="bg-white text-[#002855] hover:shadow-md transition-shadow"
            style={{ padding: '14px 32px', borderRadius: '6px', fontSize: '0.95rem', fontWeight: 700, border: 'none', cursor: 'pointer', flexShrink: 0 }}
          >
            {band.button}
          </button>
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 8 — FAQ (native <details>: accessible, no JS needed)
// ════════════════════════════════════════════════════════════════

const FaqSection: FC<{ service: CareerCounselingData }> = ({ service }) => {
  const items = service.faq;
  const rgb = service.accentColorRgb;
  if (!items || items.length === 0) return null;

  return (
    <section className="svc-py-72" style={{ backgroundColor: '#061528' }}>
      <style>{`
        .rc-faq { max-width: 820px; display: flex; flex-direction: column; gap: 12px; }
        .rc-faq details { background: #0F2647; border: 1.5px solid rgba(255,255,255,0.12); border-radius: 10px; transition: border-color 0.2s; }
        .rc-faq details[open] { border-color: rgba(147,197,253,0.45); }
        .rc-faq summary {
          list-style: none; cursor: pointer;
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 18px 20px; font-size: 15px; font-weight: 500; line-height: 1.4; color: #E2EBF5;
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
        <Eyebrow rgb={rgb}>Questions</Eyebrow>
        <H2 a="Asked before" b="every enrolment." />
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
                {f.a.split('\n\n').map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// SECTION 9 — FINAL CTA
// ════════════════════════════════════════════════════════════════

const FinalCTA: FC<{ service: CareerCounselingData; onBuy: () => void }> = ({ service, onBuy }) => {
  const c = service.closing;
  const rgb = service.accentColorRgb;
  if (!c) return null;

  return (
    <section className="svc-py-80" style={{ backgroundColor: '#0A1E3D' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow rgb={rgb}>{c.eyebrow}</Eyebrow>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.6rem)', fontWeight: 300, lineHeight: 1.2, color: '#E2EBF5', margin: '0 0 16px', maxWidth: '560px' }}>
          {c.heading}<br />
          <span style={{ color: '#93C5FD' }}>{c.headingAccent}</span>
        </h2>
        <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#7A9ABE', maxWidth: '480px', margin: '0 0 28px' }}>{c.body}</p>
        <button
          onClick={onBuy}
          className="bg-white text-[#002855] hover:shadow-md transition-shadow w-full sm:w-auto"
          style={{ padding: '14px 32px', borderRadius: '6px', fontSize: '0.95rem', fontWeight: 700, border: 'none', cursor: 'pointer' }}
        >
          Get Started
        </button>
        <p style={{ fontSize: '12px', color: '#5A7EA0', margin: '14px 0 0' }}>
          {service.priceDisplay} · {service.duration} · secure payment via Razorpay · reply within 24 hours
        </p>
      </div>
    </section>
  );
};

// ════════════════════════════════════════════════════════════════
// STICKY CTA (phones & tablets only) — slides up after the hero,
// away near the page end and while the purchase modal is open.
// ════════════════════════════════════════════════════════════════

const StickyCTA: FC<{ service: CareerCounselingData; onBuy: () => void; hidden?: boolean }> = ({ service, onBuy, hidden }) => {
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
            display: flex; align-items: center; justify-content: space-between; gap: 14px;
            position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
            padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
            background: rgba(6,21,40,0.92);
            -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
            border-top: 1px solid rgba(147,197,253,0.2);
            transform: translateY(110%);
            transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
          }
          .rc-sticky.rc-sticky-on { transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) { .rc-sticky { transition: none; } }
      `}</style>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#E2EBF5', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {service.title}
        </p>
        <p style={{ fontSize: '11.5px', color: '#7A9ABE', margin: '2px 0 0' }}>
          {service.priceDisplay} · {service.duration}
        </p>
      </div>
      <button
        onClick={onBuy}
        tabIndex={visible ? 0 : -1}
        className="bg-white text-[#002855]"
        style={{ padding: '11px 22px', borderRadius: '6px', fontSize: '0.9rem', fontWeight: 700, border: 'none', cursor: 'pointer', flexShrink: 0 }}
      >
        Get Started
      </button>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════
// PAGE ROOT
// ════════════════════════════════════════════════════════════════

interface CareerCounselingPageProps {
  service: CareerCounselingData;
}

export default function CareerCounselingPage({ service }: CareerCounselingPageProps): React.JSX.Element {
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
            <RaritySection service={service} />
            <ProblemBentoSection service={service} />
            <BlueprintBentoSection service={service} />
            <AudienceBentoSection service={service} />
            <StepsBentoSection service={service} />
            <BandCTA service={service} onBuy={openModal} />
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