import { useState, useMemo, useEffect } from "react";
import {
  ComposedChart, Area, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer
} from "recharts";

const FONTS = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;700;800;900&family=DM+Sans:wght@400;500;600&display=swap";

const Y = "#FFD53F", R = "#CE1126", B = "#0038A8", N = "#1A2744", CR = "#FFFCF0";

const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTHS_FULL  = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const toDate = (offset, sm, sy, short = false) => {
  const total = sm + offset;
  const yr = sy + Math.floor(total / 12);
  const mo = ((total % 12) + 12) % 12;
  return short ? `${MONTHS_SHORT[mo]} ${yr}` : `${MONTHS_FULL[mo]} ${yr}`;
};

// ── SVGs ─────────────────────────────────────────────────────
const Sunburst = ({ size = 180, color = Y, opacity = 0.1, style = {} }) => {
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ opacity, pointerEvents: "none", ...style }}>
      <g transform="translate(50,50)">
        {rays.map(a => {
          const rad = (a - 90) * Math.PI / 180;
          return <line key={a}
            x1={Math.cos(rad)*15} y1={Math.sin(rad)*15}
            x2={Math.cos(rad)*47} y2={Math.sin(rad)*47}
            stroke={color} strokeWidth="7" strokeLinecap="round" />;
        })}
        <circle r="14" fill={color} />
      </g>
    </svg>
  );
};

const Carabao = ({ size = 80, color = N, opacity = 1 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 140 100" style={{ opacity }}>
    <ellipse cx="55" cy="65" rx="36" ry="20" fill={color} />
    <path d="M 78 56 Q 92 44 95 44" stroke={color} strokeWidth="16" strokeLinecap="round" fill="none" />
    <ellipse cx="97" cy="42" rx="16" ry="14" fill={color} />
    <path d="M 102 30 Q 126 6 115 1 Q 105 9 100 26" fill={color} />
    <path d="M 88 30 Q 70 6 80 1 Q 88 9 92 26" fill={color} />
    <ellipse cx="113" cy="48" rx="8" ry="7" fill={color} />
    <circle cx="100" cy="36" r="2.5" fill="white" />
    <circle cx="100" cy="36" r="1.2" fill={color} />
    <rect x="28" y="83" width="9" height="16" rx="4" fill={color} />
    <rect x="42" y="83" width="9" height="16" rx="4" fill={color} />
    <rect x="60" y="83" width="9" height="16" rx="4" fill={color} />
    <rect x="74" y="83" width="9" height="16" rx="4" fill={color} />
    <path d="M 20 62 Q 8 52 14 44" stroke={color} strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </svg>
);

const Sticker = ({ label, bg = R, fg = "white" }) => (
  <span style={{
    display: "inline-flex", alignItems: "center",
    padding: "3px 10px", borderRadius: 20,
    background: bg, color: fg,
    fontSize: 9, fontWeight: 800,
    letterSpacing: "1.8px", textTransform: "uppercase",
    fontFamily: "'Baloo 2', cursive",
    border: "2px solid rgba(255,255,255,0.2)",
    boxShadow: "1px 2px 0 rgba(0,0,0,0.25)"
  }}>{label}</span>
);

const ChartTip = ({ active, payload, label, sym, sm, sy }) => {
  if (!active || !payload?.length) return null;
  const dl = label > 0 ? toDate(label, sm, sy, true) : "Start";
  return (
    <div style={{ background:"white", border:"1px solid #EAE5D8", borderRadius:10, padding:"10px 14px", fontSize:12, boxShadow:"0 4px 16px rgba(0,0,0,0.08)" }}>
      <div style={{ fontWeight:700, marginBottom:4, fontFamily:"'Baloo 2', cursive" }}>{dl}</div>
      {payload.map((e,i) => e.value != null && (
        <div key={i} style={{ color: e.color }}>{e.name}: {sym}{e.value?.toLocaleString()}</div>
      ))}
    </div>
  );
};

const fmt = (n, sym) => `${sym}${Math.round(parseFloat(n)||0).toLocaleString()}`;

const css = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
.pn { max-width:430px; margin:0 auto; background:${CR}; min-height:100vh; font-family:'DM Sans',sans-serif; color:${N}; padding-bottom:64px; }

.stripe { display:flex; }
.stripe.h8 { height:8px; } .stripe.h6 { height:6px; }
.s-b { flex:1; background:${B}; } .s-y { flex:2.5; background:${Y}; } .s-r { flex:1; background:${R}; }

/* ── LANDING ── */
.land-hero { background:${Y}; padding:44px 24px 36px; position:relative; overflow:hidden; min-height:180px; }
.lh-deco { position:absolute; top:0; right:0; bottom:0; width:140px; display:flex; flex-direction:column; align-items:flex-end; justify-content:flex-end; pointer-events:none; z-index:0; }
.lh-text { position:relative; z-index:1; max-width:240px; }
.brand { font-family:'Baloo 2',cursive; font-size:54px; font-weight:900; color:${N}; line-height:.95; letter-spacing:-2px; }
.brand-q { color:${R}; }
.brand-tag { font-size:12px; color:rgba(26,39,68,.55); font-weight:500; margin-top:8px; line-height:1.4; }

/* ── INTRO ── */
.intro { padding:28px 24px 0; }
.intro p { font-size:15px; line-height:1.72; color:#4A4A4A; margin-bottom:12px; }
.intro strong { color:${N}; font-weight:600; }
.intro em { font-style:normal; color:${B}; font-family:'Baloo 2',cursive; font-size:16px; font-weight:700; }
.divider { display:flex; align-items:center; gap:10px; margin:20px 0; }
.div-line { flex:1; height:1px; background:#DDD8C4; } .div-mark { font-size:13px; color:#C4B070; }
.creator { padding:4px 24px 20px; font-size:11px; color:#BBB; line-height:1.5; }
.creator a { color:#C49A00; text-decoration:none; font-weight:600; }

/* ── MODE CARDS ── */
.mode-wrap { padding:0 24px; }
.mode-lbl { font-size:10px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; color:#AAA; margin-bottom:12px; }
.mode-card { background:white; border:2.5px solid #E8E2D0; border-radius:16px; padding:18px; margin-bottom:10px; cursor:pointer; display:flex; gap:14px; align-items:flex-start; transition:all .18s; }
.mode-card:hover { border-color:#CFC898; transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.06); }
.mode-card.sel-y { border-color:${Y}; box-shadow:0 0 0 4px rgba(255,213,63,.22); }
.mode-card.sel-b { border-color:${B}; box-shadow:0 0 0 4px rgba(0,56,168,.12); }
.mc-icon { font-size:28px; line-height:1; margin-top:1px; }
.mc-title { font-family:'Baloo 2',cursive; font-size:17px; font-weight:800; }
.mc-desc { font-size:12px; color:#999; margin-top:3px; line-height:1.45; }

/* ── BUTTONS ── */
.cta-wrap { padding:20px 24px 0; }
.btn { width:100%; padding:17px; border:none; border-radius:14px; font-size:16px; font-weight:800; font-family:'Baloo 2',cursive; cursor:pointer; transition:transform .1s; letter-spacing:.2px; }
.btn-y { background:${Y}; color:${N}; box-shadow:0 5px 0 ${B}; }
.btn-r { background:${R}; color:white; box-shadow:0 5px 0 #7A0010; }
.btn:active { transform:translateY(3px); }
.btn:disabled { opacity:.38; cursor:not-allowed; }
.btn-ghost { width:100%; padding:14px; background:transparent; color:#AAA; border:2px solid #E8E2D0; border-radius:14px; font-size:14px; font-weight:500; font-family:'DM Sans',sans-serif; cursor:pointer; margin-top:10px; }

/* ── STEP HEADER ── */
.step-hdr { background:${N}; padding:36px 24px 46px; position:relative; overflow:hidden; }
.step-hdr::after { content:''; position:absolute; bottom:-20px; left:0; right:0; height:40px; background:${CR}; border-radius:50% 50% 0 0/100% 100% 0 0; }
.sh-sun { position:absolute; top:-10px; right:-10px; }
.step-num { font-size:10px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; color:rgba(255,213,63,.6); margin-bottom:8px; position:relative; z-index:1; }
.step-title { font-family:'Baloo 2',cursive; font-size:28px; font-weight:800; color:white; line-height:1.15; position:relative; z-index:1; }
.step-sub { font-size:13px; color:rgba(255,255,255,.5); margin-top:7px; line-height:1.55; position:relative; z-index:1; }
.prog { display:flex; gap:6px; margin-top:22px; position:relative; z-index:1; }
.pdot { height:4px; flex:1; border-radius:2px; background:rgba(255,255,255,.18); }
.pdot.on { background:${Y}; }

/* ── CONTENT ── */
.content { padding:36px 24px 24px; }

.start-row { margin-bottom:28px; }
.start-row label { display:block; font-size:13px; font-weight:600; margin-bottom:3px; }
.hint { font-size:12px; color:#AAA; margin-bottom:6px; line-height:1.4; }
.start-selects { display:flex; gap:8px; margin-top:6px; }
select { flex:1; padding:11px 10px; border:2px solid #E8E2D0; border-radius:12px; font-size:15px; font-family:'DM Sans',sans-serif; background:white; color:${N}; -webkit-appearance:none; appearance:none; cursor:pointer; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23AAA' stroke-width='1.5' fill='none'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 12px center; padding-right:32px; }
select:focus { outline:none; border-color:${Y}; }

.cur-row { display:flex; align-items:center; gap:12px; margin-bottom:28px; }
.cur-lbl { font-size:13px; font-weight:600; }
.cur-tog { display:flex; background:#EDE8DB; border-radius:10px; padding:3px; }
.cur-btn { padding:7px 18px; border:none; border-radius:8px; font-size:13px; font-weight:700; font-family:'Baloo 2',cursive; cursor:pointer; background:transparent; color:#AAA; transition:all .18s; }
.cur-btn.on { background:white; color:${N}; box-shadow:0 2px 8px rgba(0,0,0,.1); }

.field { margin-bottom:20px; }
.field label { display:block; font-size:13px; font-weight:600; margin-bottom:3px; }
.iw { position:relative; }
.pre { position:absolute; left:14px; top:50%; transform:translateY(-50%); font-size:16px; color:#BBB; pointer-events:none; }
.suf { position:absolute; right:14px; top:50%; transform:translateY(-50%); font-size:14px; color:#BBB; pointer-events:none; }
input[type="number"], input[type="text"] { width:100%; padding:13px 14px 13px 34px; border:2px solid #E8E2D0; border-radius:12px; font-size:18px; font-family:'DM Sans',sans-serif; background:white; color:${N}; transition:border-color .2s; -webkit-appearance:none; appearance:none; }
input.bare { padding-left:14px; }
input:focus { outline:none; border-color:${Y}; }

.sc-tog { display:flex; background:#EDE8DB; border-radius:12px; padding:4px; }
.sc-btn { flex:1; padding:11px 8px; border:none; border-radius:9px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; background:transparent; color:#AAA; transition:all .2s; }
.sc-btn.on { background:white; color:${N}; box-shadow:0 2px 8px rgba(0,0,0,.1); }
.sc-explain { font-size:11px; color:#999; line-height:1.5; margin-top:6px; margin-bottom:18px; padding:0 2px; }

.proj { background:white; border:2px solid #E8E2D0; border-left:4px solid ${B}; border-radius:14px; padding:16px; margin-bottom:12px; }
.proj-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
.proj-tag { font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${B}; }
.rm-btn { background:none; border:none; font-size:22px; color:#CCC; cursor:pointer; line-height:1; padding:0; }
.row3 { display:flex; gap:8px; }
.row3 .field { flex:1; margin-bottom:0; }
.add-stream { width:100%; padding:14px; background:#F0F5FF; border:2px dashed ${B}; border-radius:12px; font-size:14px; font-weight:600; font-family:'DM Sans',sans-serif; color:${B}; cursor:pointer; margin-bottom:24px; }

/* ── RESULTS ── */
.res-hero { background:${N}; position:relative; overflow:hidden; }
.rh-sun { position:absolute; top:10px; left:50%; transform:translateX(-50%); }
.rh-inner { padding:36px 24px 54px; text-align:center; position:relative; z-index:1; }
.rh-eye { font-size:10px; font-weight:700; letter-spacing:3px; text-transform:uppercase; color:rgba(255,213,63,.6); margin-bottom:6px; }
.rh-num { font-family:'Baloo 2',cursive; font-size:100px; font-weight:900; color:${Y}; line-height:1; }
.rh-sub { font-size:14px; color:rgba(255,255,255,.4); margin-top:4px; }
.rh-until { font-family:'Baloo 2',cursive; font-size:20px; font-weight:700; color:rgba(255,213,63,.85); margin-top:8px; }
.res-hero::after { content:''; position:absolute; bottom:-20px; left:0; right:0; height:40px; background:${CR}; border-radius:50% 50% 0 0/100% 100% 0 0; }

.rc { padding:36px 24px 24px; }
.res-tog-lbl { font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#CCC; margin-bottom:8px; }

.narr { background:white; border-radius:16px; border-top:5px solid ${Y}; padding:20px 18px 18px; margin-bottom:14px; box-shadow:0 4px 24px rgba(0,0,0,.06); }
.narr-main { font-family:'Baloo 2',cursive; font-size:18px; font-weight:700; line-height:1.4; color:${N}; margin-bottom:10px; }
.narr-sub { font-size:12px; color:#999; line-height:1.55; }

.ins { background:white; border-left:4px solid ${R}; border-radius:14px; padding:16px; margin-bottom:14px; }
.ins.blue { border-color:${B}; }
.ins-lbl { font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${R}; margin-bottom:4px; }
.ins.blue .ins-lbl { color:${B}; }
.ins-val { font-family:'Baloo 2',cursive; font-size:24px; font-weight:800; }
.ins-desc { font-size:12px; color:#888; margin-top:4px; line-height:1.5; }

.chart-card { background:white; border-radius:14px; padding:18px; margin-bottom:14px; }
.chart-title { font-size:13px; font-weight:600; margin-bottom:3px; }
.chart-sub { font-size:11px; color:#BBB; margin-bottom:14px; line-height:1.4; }
.legend { display:flex; gap:16px; margin-top:10px; flex-wrap:wrap; }
.legend-item { display:flex; align-items:center; gap:5px; font-size:10px; color:#AAA; }
.legend-line { width:18px; height:2px; border-radius:1px; }
.legend-dashed { width:18px; border-top:2px dashed; }

/* ── SHARE CARD ── */
.share-lbl { font-size:10px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; color:#CCC; margin-bottom:12px; }
.share-card { background:${N}; border-radius:20px; overflow:hidden; margin-bottom:10px; box-shadow:0 8px 40px rgba(26,39,68,.3); }
.sc-inner { padding:22px 22px 24px; position:relative; overflow:hidden; }
.sc-glow1 { position:absolute; top:-70px; right:-70px; width:200px; height:200px; background:${Y}; border-radius:50%; opacity:.05; pointer-events:none; }
.sc-glow2 { position:absolute; bottom:-40px; left:-40px; width:130px; height:130px; background:${R}; border-radius:50%; opacity:.06; pointer-events:none; }
.sc-car-bg { position:absolute; bottom:12px; right:12px; z-index:0; }
.sc-brand { font-size:10px; letter-spacing:2.5px; color:rgba(255,213,63,.55); margin-bottom:12px; font-weight:700; font-family:'Baloo 2',cursive; position:relative; z-index:1; }
.sc-stickers { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:16px; position:relative; z-index:1; }
.sc-num { font-family:'Baloo 2',cursive; font-size:80px; font-weight:900; color:${Y}; line-height:1; position:relative; z-index:1; }
.sc-mo { font-size:11px; color:rgba(255,255,255,.35); margin-top:2px; position:relative; z-index:1; }
.sc-until { font-family:'Baloo 2',cursive; font-size:18px; font-weight:700; color:rgba(255,213,63,.85); margin-top:10px; position:relative; z-index:1; }
.sc-trigger-lbl { font-size:11px; color:rgba(255,255,255,.4); margin-top:5px; margin-bottom:4px; position:relative; z-index:1; }
.sc-divider { border:none; border-top:1px solid rgba(255,255,255,.1); margin:18px 0; position:relative; z-index:1; }
.sc-quote { font-family:'Baloo 2',cursive; font-size:14px; font-weight:700; color:white; line-height:1.45; margin-bottom:10px; position:relative; z-index:1; }
.sc-voice { font-size:11px; color:rgba(255,255,255,.4); line-height:1.55; margin-bottom:16px; position:relative; z-index:1; font-style:italic; }
.sc-creator { font-size:10px; color:rgba(255,213,63,.45); letter-spacing:.5px; position:relative; z-index:1; }
.sc-creator a { color:rgba(255,213,63,.55); text-decoration:none; }
.share-hint { font-size:12px; color:#BBB; text-align:center; margin-bottom:22px; }
`;

const YEAR_OPTIONS = [2025, 2026, 2027, 2028];

export default function PwedNa() {
  const [screen,     setScreen]     = useState(0);
  const [mode,       setMode]       = useState(null);
  const [currency,   setCurrency]   = useState("PHP");
  const [scenario,   setScenario]   = useState("optimistic");
  const [startMonth, setStartMonth] = useState(4);   // 0-indexed; 4 = May
  const [startYear,  setStartYear]  = useState(2026);

  const [savings,  setSavings]  = useState("");
  const [expenses, setExpenses] = useState("");
  const [existing, setExisting] = useState("");
  const [buffer,   setBuffer]   = useState("3");

  const [projects, setProjects] = useState([
    { id: 1, name: "Project 1", value: "", start: "1", end: "" }
  ]);

  const sym   = currency === "PHP" ? "₱" : "$";
  const mul   = scenario === "conservative" ? 0.7 : 1.0;
  const steps = mode === "sabbatical" ? 2 : 3;

  const addProject    = () => setProjects(p => [...p, { id: Date.now(), name: `Project ${p.length+1}`, value:"", start:"1", end:"" }]);
  const removeProject = id => setProjects(p => p.filter(x => x.id !== id));
  const updateProject = (id, f, v) => setProjects(p => p.map(x => x.id === id ? { ...x, [f]: v } : x));

  const results = useMemo(() => {
    const sav = parseFloat(savings)  || 0;
    const exp = parseFloat(expenses) || 0;
    const inc = parseFloat(existing) || 0;
    const buf = (parseFloat(buffer)  || 0) * exp;
    if (!sav || !exp) return null;

    let cur = sav, runway = null, trigger = null;
    const data = [];

    for (let m = 0; m <= 36; m++) {
      const raw = mode === "sabbatical" ? 0 : projects.reduce((s, p) => {
        const v  = parseFloat(p.value) || 0;
        const st = parseInt(p.start)   || 1;
        const en = p.end ? parseInt(p.end) : 999;
        return (m >= st && m <= en) ? s + v : s;
      }, 0);
      const consulting  = Math.round(raw * mul);
      const totalIncome = inc + consulting;
      const net         = totalIncome - exp;
      if (m > 0) cur = Math.max(0, cur + net);
      if (!trigger && m > 0 && consulting >= exp)   trigger = m;
      if (!runway  && m > 0 && cur <= buf)           runway  = m;
      data.push({ month: m, savings: Math.round(cur), income: totalIncome, expenses: exp });
    }
    return { data, runway: runway ?? (data[36].savings > buf ? "36+" : 36), trigger };
  }, [savings, expenses, existing, buffer, projects, mul, mode]);

  const ok1 = savings && expenses;
  const ok2 = projects.some(p => p.value);

  const runwayNum   = results ? (typeof results.runway === "number" ? results.runway : 36) : 0;
  const runwayDate  = results ? toDate(runwayNum, startMonth, startYear) : "";
  const triggerDate = results?.trigger ? toDate(results.trigger, startMonth, startYear) : null;

  const narrative = () => {
    if (!results) return { main: "", sub: "" };
    if (mode === "sabbatical") return {
      main: `You have ${results.runway} months of genuine breathing room — you're covered until ${runwayDate}. 🌿 Enough to rest, remember what you actually want, and figure out what's next without the panic rushing you.`,
      sub:  `Savings carry your current life until ${runwayDate}${results.runway === "36+" ? " or beyond" : ""}.`
    };
    if (results.trigger) return {
      main: `${triggerDate} is your green light. ✨ That's when your consulting income is projected to fully cover your life — without drawing from savings to survive. You've been building toward this.`,
      sub:  `Consulting covers 100% of expenses by ${triggerDate} · your savings carry you through until then.`
    };
    return {
      main: `Your consulting ramp doesn't fully cover expenses within 36 months at current projections. But the runway is real — and runways can be extended. 🌱`,
      sub:  `Try adding income streams that start sooner, or check if your monthly expenses can flex downward during the transition.`
    };
  };

  const { main, sub } = narrative();

  const reset = () => {
    setScreen(0); setMode(null); setSavings(""); setExpenses(""); setExisting(""); setBuffer("3");
    setProjects([{ id:1, name:"Project 1", value:"", start:"1", end:"" }]);
    setStartMonth(4); setStartYear(2026);
  };

  useEffect(() => {
    const l = document.createElement("link");
    l.href = FONTS; l.rel = "stylesheet";
    document.head.appendChild(l);
  }, []);

  return (
    <>
      <style>{css}</style>
      <div className="pn">

        {/* ══ SCREEN 0: LANDING ══ */}
        {screen === 0 && (
          <>
            <div className="land-hero">
              {/* Decorations tucked to the right, away from text */}
              <div className="lh-deco">
                <Sunburst size={120} color={N} opacity={0.08} />
                <div style={{ marginTop: 4 }}>
                  <Carabao size={90} color={N} opacity={0.1} />
                </div>
              </div>
              <div className="lh-text">
                <div className="brand">Pwede<br />Na<span className="brand-q">?</span></div>
                <div className="brand-tag">Your financial runway for life's big transitions</div>
              </div>
            </div>
            <div className="stripe h8"><div className="s-b"/><div className="s-y"/><div className="s-r"/></div>

            <div className="intro">
              <p><strong>"There was no magic number."</strong> I wrote that once, about my own sabbatical. I left on savings, finished obligations, and a quiet <em>sana kaya.</em></p>
              <p>Maybe you're here because you feel it too — that pull. <em>Gusto ko na.</em> The dream is real. The timing never feels right. But somewhere between wanting and leaping, there's a number waiting to be found.</p>
              <p><strong>Pwede Na?</strong> is the tool I wish I had. Not to decide for you. Just to turn the fog into a number — and that number into clarity.</p>
              <div className="divider"><div className="div-line"/><span className="div-mark">✦</span><div className="div-line"/></div>
            </div>

            <div className="mode-wrap">
              <div className="mode-lbl">What's your transition?</div>
              <div className={`mode-card ${mode==="freelance"?"sel-y":""}`} onClick={() => setMode("freelance")}>
                <div className="mc-icon">🧳</div>
                <div>
                  <div className="mc-title">Going Freelance</div>
                  <div className="mc-desc">Leaving employment to build something of your own — consulting, clients, projects on your own terms.</div>
                </div>
              </div>
              <div className={`mode-card ${mode==="sabbatical"?"sel-b":""}`} onClick={() => setMode("sabbatical")}>
                <div className="mc-icon">🌿</div>
                <div>
                  <div className="mc-title">Taking a Sabbatical</div>
                  <div className="mc-desc">Stepping back to rest, reset, and return to yourself — no income plan needed right now.</div>
                </div>
              </div>
            </div>

            <div className="cta-wrap">
              <button className="btn btn-y" disabled={!mode} onClick={() => setScreen(1)}>
                Sige, let's find out →
              </button>
            </div>
            <div className="creator" style={{ marginTop: 20 }}>
              Built by <a href="https://mondayminutes.substack.com/" target="_blank" rel="noreferrer">Kiara Rioferio</a> · Monday Minutes
            </div>
          </>
        )}

        {/* ══ SCREEN 1: YOUR REALITY ══ */}
        {screen === 1 && (
          <>
            <div className="step-hdr">
              <div className="sh-sun"><Sunburst size={170} color="white" opacity={0.09}/></div>
              <div className="step-num">Step 1 of {steps}</div>
              <div className="step-title">Where are you right now?</div>
              <div className="step-sub">No judgment — just an honest starting point.</div>
              <div className="prog">{Array.from({length:steps},(_,i)=><div key={i} className={`pdot ${i===0?"on":""}`}/>)}</div>
            </div>
            <div className="content">

              <div className="start-row">
                <label>When are you starting your transition?</label>
                <div className="hint">This turns your runway into real calendar dates.</div>
                <div className="start-selects">
                  <select value={startMonth} onChange={e => setStartMonth(parseInt(e.target.value))}>
                    {MONTHS_FULL.map((m,i) => <option key={i} value={i}>{m}</option>)}
                  </select>
                  <select value={startYear} onChange={e => setStartYear(parseInt(e.target.value))}>
                    {YEAR_OPTIONS.map(yr => <option key={yr} value={yr}>{yr}</option>)}
                  </select>
                </div>
              </div>

              <div className="cur-row">
                <span className="cur-lbl">Currency</span>
                <div className="cur-tog">
                  <button className={`cur-btn ${currency==="PHP"?"on":""}`} onClick={() => setCurrency("PHP")}>₱ PHP</button>
                  <button className={`cur-btn ${currency==="USD"?"on":""}`} onClick={() => setCurrency("USD")}>$ USD</button>
                </div>
              </div>

              <div className="field">
                <label>Total savings / liquid cash</label>
                <div className="hint">Money you can actually access when needed</div>
                <div className="iw"><span className="pre">{sym}</span>
                  <input type="number" value={savings} onChange={e=>setSavings(e.target.value)} placeholder="0"/>
                </div>
              </div>
              <div className="field">
                <label>Monthly expenses</label>
                <div className="hint">All-in: rent, food, subscriptions — everything</div>
                <div className="iw"><span className="pre">{sym}</span>
                  <input type="number" value={expenses} onChange={e=>setExpenses(e.target.value)} placeholder="0"/>
                </div>
              </div>
              <div className="field">
                <label>Existing monthly income</label>
                <div className="hint">Salary, part-time, passive — anything currently coming in</div>
                <div className="iw"><span className="pre">{sym}</span>
                  <input type="number" value={existing} onChange={e=>setExisting(e.target.value)} placeholder="0"/>
                </div>
              </div>
              <div className="field">
                <label>Safety cushion</label>
                <div className="hint">Minimum months of expenses you always want to keep untouched</div>
                <div className="iw">
                  <input type="number" className="bare" value={buffer} onChange={e=>setBuffer(e.target.value)} placeholder="3" style={{paddingRight:60}}/>
                  <span className="suf">months</span>
                </div>
              </div>

              <button className="btn btn-y" disabled={!ok1} onClick={() => setScreen(mode==="sabbatical"?3:2)}>
                {mode==="sabbatical" ? "Reveal my runway ✦" : "Next: My Plan →"}
              </button>
              <button className="btn-ghost" onClick={() => setScreen(0)}>← Back</button>
            </div>
          </>
        )}

        {/* ══ SCREEN 2: YOUR PLAN ══ */}
        {screen === 2 && (
          <>
            <div className="step-hdr">
              <div className="sh-sun"><Sunburst size={170} color="white" opacity={0.09}/></div>
              <div className="step-num">Step 2 of {steps}</div>
              <div className="step-title">What does your new chapter look like?</div>
              <div className="step-sub">Add your income streams. Set when each one starts and ends — freelance work can be temporary.</div>
              <div className="prog">{Array.from({length:steps},(_,i)=><div key={i} className={`pdot ${i<=1?"on":""}`}/>)}</div>
            </div>
            <div className="content">

              <div className="field" style={{marginBottom:8}}><label>How should I model your income?</label></div>
              <div className="sc-tog">
                <button className={`sc-btn ${scenario==="optimistic"?"on":""}`} onClick={() => setScenario("optimistic")}>🌟 Optimistic</button>
                <button className={`sc-btn ${scenario==="conservative"?"on":""}`} onClick={() => setScenario("conservative")}>🛡️ Conservative</button>
              </div>
              <div className="sc-explain">
                {scenario === "optimistic"
                  ? "Projects come in as planned — income taken at full projected value."
                  : "Applies a 30% buffer across all income — simulates delayed starts, smaller scope, or gaps between gigs."}
              </div>

              <div className="field" style={{marginBottom:12}}>
                <label>Your income streams</label>
                <div className="hint">Add each project or client. Leave "End" blank if it's ongoing.</div>
              </div>

              {projects.map((p,i) => (
                <div className="proj" key={p.id}>
                  <div className="proj-head">
                    <span className="proj-tag">Stream {i+1}</span>
                    {projects.length > 1 && <button className="rm-btn" onClick={() => removeProject(p.id)}>×</button>}
                  </div>
                  <div className="field" style={{marginBottom:10}}>
                    <div className="iw">
                      <input type="text" className="bare" style={{fontSize:14,padding:"10px 12px"}}
                        value={p.name} onChange={e=>updateProject(p.id,"name",e.target.value)}
                        placeholder="e.g. Consulting retainer, Project X…"/>
                    </div>
                  </div>
                  <div className="row3">
                    <div className="field">
                      <label style={{fontSize:11}}>Monthly value</label>
                      <div className="iw">
                        <span className="pre" style={{fontSize:13}}>{sym}</span>
                        <input type="number" style={{fontSize:14,padding:"9px 9px 9px 26px"}}
                          value={p.value} onChange={e=>updateProject(p.id,"value",e.target.value)} placeholder="0"/>
                      </div>
                    </div>
                    <div className="field">
                      <label style={{fontSize:11}}>Start month</label>
                      <div className="iw">
                        <input type="number" className="bare" style={{fontSize:14,padding:"9px 9px"}}
                          value={p.start} onChange={e=>updateProject(p.id,"start",e.target.value)}
                          placeholder="1" min="1" max="36"/>
                      </div>
                    </div>
                    <div className="field">
                      <label style={{fontSize:11}}>End month</label>
                      <div className="iw">
                        <input type="number" className="bare" style={{fontSize:14,padding:"9px 9px"}}
                          value={p.end} onChange={e=>updateProject(p.id,"end",e.target.value)}
                          placeholder="ongoing" min="1" max="36"/>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button className="add-stream" onClick={addProject}>+ Add another stream</button>

              <button className="btn btn-r" disabled={!ok2} onClick={() => setScreen(3)}>
                Reveal my magic number ✦
              </button>
              <button className="btn-ghost" onClick={() => setScreen(1)}>← Back</button>
            </div>
          </>
        )}

        {/* ══ SCREEN 3: RESULTS ══ */}
        {screen === 3 && results && (
          <>
            <div className="res-hero">
              <div className="stripe h6"><div className="s-r"/><div className="s-y"/><div className="s-b"/></div>
              <div className="rh-sun"><Sunburst size={300} color={Y} opacity={0.05}/></div>
              <div className="rh-inner">
                <div className="rh-eye">{mode==="sabbatical" ? "Months of runway" : "Your magic number"}</div>
                <div className="rh-num">{results.runway}</div>
                <div className="rh-sub">months of runway</div>
                <div className="rh-until">Covered until {runwayDate}</div>
              </div>
            </div>

            <div className="rc">
              {mode === "freelance" && (
                <div style={{marginBottom:20}}>
                  <div className="res-tog-lbl">Scenario</div>
                  <div className="sc-tog">
                    <button className={`sc-btn ${scenario==="optimistic"?"on":""}`} onClick={() => setScenario("optimistic")}>🌟 Optimistic</button>
                    <button className={`sc-btn ${scenario==="conservative"?"on":""}`} onClick={() => setScenario("conservative")}>🛡️ Conservative</button>
                  </div>
                  <div className="sc-explain">
                    {scenario === "optimistic" ? "Income at full projected value." : "Income at 70% — accounts for real-world variance."}
                  </div>
                </div>
              )}

              <div className="narr">
                <div className="narr-main">{main}</div>
                <div className="narr-sub">{sub}</div>
              </div>

              {mode === "freelance" && (
                <div className="ins">
                  <div className="ins-lbl">Your green light date</div>
                  <div className="ins-val">{triggerDate ?? "Not yet visible"}</div>
                  <div className="ins-desc">
                    {triggerDate
                      ? "When consulting income fully covers monthly expenses. The moment you stop leaning on savings. 🌱"
                      : "Add income streams or bring start dates earlier to find your green light."}
                  </div>
                </div>
              )}

              <div className="ins blue">
                <div className="ins-lbl">Monthly savings draw</div>
                <div className="ins-val">{fmt(Math.max(0,(parseFloat(expenses)||0)-(parseFloat(existing)||0)), sym)}</div>
                <div className="ins-desc">
                  {mode === "sabbatical"
                    ? "How much you're pulling from savings each month. This drives your runway timeline."
                    : "How much you're drawing from savings monthly while consulting ramps up. Every peso of new income reduces this."}
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-title">Your financial picture, month by month</div>
                <div className="chart-sub">
                  Savings balance · Monthly income vs. expenses
                  {triggerDate ? ` · ⚡ Green light ${triggerDate}` : ""}
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <ComposedChart data={results.data} margin={{top:10,right:8,left:-18,bottom:0}}>
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={B} stopOpacity={0.35}/>
                        <stop offset="95%" stopColor={B} stopOpacity={0.02}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE0"/>
                    <XAxis dataKey="month" tick={{fontSize:10}}
                      tickFormatter={v => v===0 ? "Now" : toDate(v,startMonth,startYear,true)}
                      interval={8}/>
                    <YAxis tick={{fontSize:10}} tickFormatter={v=>`${sym}${(v/1000).toFixed(0)}k`}/>
                    <Tooltip content={<ChartTip sym={sym} sm={startMonth} sy={startYear}/>}/>
                    {results.trigger && (
                      <ReferenceLine x={results.trigger} stroke={Y} strokeWidth={2} strokeDasharray="5 4"
                        label={{value:"⚡",position:"insideTopRight",fontSize:14}}/>
                    )}
                    <Area type="monotone" dataKey="savings" stroke={B} strokeWidth={2.5}
                      fill="url(#sg)" name="Savings" dot={false}/>
                    <Line type="monotone" dataKey="income" stroke="#27AE60" strokeWidth={2}
                      dot={false} name="Monthly income"/>
                    <Line type="monotone" dataKey="expenses" stroke={R} strokeWidth={1.5}
                      strokeDasharray="5 3" dot={false} name="Monthly expenses"/>
                  </ComposedChart>
                </ResponsiveContainer>
                <div className="legend">
                  <div className="legend-item"><div className="legend-line" style={{background:B}}/><span>Savings balance</span></div>
                  <div className="legend-item"><div className="legend-line" style={{background:"#27AE60"}}/><span>Monthly income</span></div>
                  <div className="legend-item"><div className="legend-dashed" style={{borderColor:R}}/><span>Monthly expenses</span></div>
                </div>
              </div>

              {/* Share card — timeline focused, no figures */}
              <div className="share-lbl">Your shareable card ✦</div>
              <div className="share-card">
                <div className="stripe h8"><div className="s-r"/><div className="s-y"/><div className="s-b"/></div>
                <div className="sc-inner">
                  <div className="sc-glow1"/><div className="sc-glow2"/>
                  <div className="sc-car-bg"><Carabao size={100} color="white" opacity={0.07}/></div>

                  <div className="sc-brand">✦ PWEDE NA? · pwedena.vercel.app</div>
                  <div className="sc-stickers">
                    <Sticker label="DISKARTE" bg={R}/>
                    <Sticker label={results.trigger?"KAYA MO ✦":"SIPAG LANG"} bg={B}/>
                    <Sticker label={scenario==="conservative"?"MATIYAGA":"SIGE NA"} bg={Y} fg={N}/>
                  </div>

                  <div className="sc-num">{results.runway}</div>
                  <div className="sc-mo">months · {mode==="sabbatical"?"sabbatical":`freelance · ${scenario}`}</div>
                  <div className="sc-until">Covered until {runwayDate}</div>
                  {mode === "freelance" && triggerDate && (
                    <div className="sc-trigger-lbl">⚡ Green light at {triggerDate}</div>
                  )}

                  <hr className="sc-divider"/>

                  <div className="sc-quote">
                    {mode === "sabbatical"
                      ? "Your dream deserves more than a gut feeling. Run the numbers. Then rest."
                      : "Clarity is the first step toward the leap. The runway is longer than fear makes it seem."}
                  </div>
                  <div className="sc-voice">
                    {mode === "sabbatical"
                      ? '"I kept asking if I could afford to stop. Pwede Na? helped me see that I already could."'
                      : '"I was running on feeling alone. Then I found my number — and it changed the whole conversation."'}
                  </div>
                  <div className="sc-creator">
                    by <a href="https://mondayminutes.substack.com/" target="_blank" rel="noreferrer">Kiara Rioferio</a> · Monday Minutes
                  </div>
                </div>
              </div>
              <div className="share-hint">Screenshot to share 📱 · pwedena.vercel.app</div>

              <button className="btn-ghost" onClick={() => setScreen(mode==="sabbatical"?1:2)}>← Adjust my plan</button>
              <button className="btn-ghost" onClick={reset}>↩ Start over</button>
            </div>
          </>
        )}

        {screen === 3 && !results && (
          <div className="content">
            <p style={{color:"#999",marginBottom:16}}>Something looks off — check your numbers.</p>
            <button className="btn-ghost" onClick={() => setScreen(0)}>← Start over</button>
          </div>
        )}
      </div>
    </>
  );
}
