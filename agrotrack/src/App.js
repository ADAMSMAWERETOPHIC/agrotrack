import React, { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, AreaChart, Area
} from "recharts";

const FontLoader = () => {
  useEffect(() => {
    const l = document.createElement("link");
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap";
    l.rel = "stylesheet";
    document.head.appendChild(l);
  }, []);
  return null;
};

const STORE_COLORS   = ["#10b981","#3b82f6","#f59e0b","#a855f7","#ef4444","#06b6d4","#f97316"];
const PRODUCT_COLORS = ["#10b981","#3b82f6","#f59e0b","#a855f7","#ef4444","#06b6d4","#f97316","#84cc16"];
const MONTHS = ["Jun","Jul","Aug","Sep","Oct"];

const INIT_STORES = [
  { id:"dasima",  name:"Dasima",  location:"Dasima",  color:"#10b981", manager:"Store Manager" },
  { id:"sombo",   name:"Sombo",   location:"Sombo",   color:"#3b82f6", manager:"Store Manager" },
  { id:"nadowli", name:"Nadowli", location:"Nadowli", color:"#f59e0b", manager:"Store Manager" },
  { id:"sankana", name:"Sankana", location:"Sankana", color:"#a855f7", manager:"Store Manager" },
  { id:"wa",      name:"Wa",      location:"Wa",      color:"#ef4444", manager:"Store Manager" },
];
const INIT_PRODUCTS = [
  { id:"npk",     name:"N.P.K",    pricePerBag:320, color:"#10b981", unit:"50kg bag", priceHistory:[{price:290,date:"1-Jan-2025",note:"Opening price"},{price:310,date:"1-Apr-2025",note:"Q2 adjustment"},{price:320,date:"1-Jun-2025",note:"Season price"}] },
  { id:"falcon",  name:"Falcon",   pricePerBag:440, color:"#3b82f6", unit:"50kg bag", priceHistory:[{price:400,date:"1-Jan-2025",note:"Opening price"},{price:440,date:"1-May-2025",note:"Supplier increase"}] },
  { id:"p151515", name:"15-15-15", pricePerBag:450, color:"#f59e0b", unit:"50kg bag", priceHistory:[{price:420,date:"1-Jan-2025",note:"Opening price"},{price:450,date:"1-Jun-2025",note:"Season price"}] },
  { id:"p102010", name:"10-20-10", pricePerBag:469, color:"#a855f7", unit:"50kg bag", priceHistory:[{price:450,date:"1-Jan-2025",note:"Opening price"},{price:469,date:"1-Jun-2025",note:"Market rate"}] },
  { id:"soa",     name:"S.O.A",    pricePerBag:340, color:"#ef4444", unit:"50kg bag", priceHistory:[{price:310,date:"1-Jan-2025",note:"Opening price"},{price:340,date:"1-Apr-2025",note:"Q2 rate"}] },
];

function mockMonthlySales(stores, products) {
  const res = {};
  stores.forEach(s => {
    res[s.id] = MONTHS.map(() => {
      const obj = {};
      products.forEach(p => { obj[p.id] = Math.floor(Math.random()*200+50)*p.pricePerBag; });
      obj.total = products.reduce((a,p)=>a+obj[p.id],0);
      return obj;
    });
  });
  return res;
}

function seedData(stores, products) {
  const d = {};
  stores.forEach(s => {
    d[s.id] = { inventory:{}, deposits:[], expenditures:[], income:[] };
    products.forEach(p => {
      const stock = Math.floor(Math.random()*400)+100;
      const sold  = Math.floor(Math.random()*stock*0.85);
      d[s.id].inventory[p.id] = { stock, sold, balance:stock-sold };
    });
    const dNames=["Bank deposit","MoMo to Dad","Dad to Bank","External transfer"];
    for(let i=0;i<6;i++) d[s.id].deposits.push({ id:`dep_${s.id}_${i}`, name:dNames[i%4], amount:(Math.floor(Math.random()*80)+5)*1000, date:`${Math.floor(Math.random()*28)+1}-Jul-2025`, note:"" });
    const eNames=["Fert transport","Fuel to Sankana","Fuel to Wa","Driver Tran/fuel","Utilities","School fees","Motor parts","Moto absorber"];
    for(let i=0;i<5;i++) d[s.id].expenditures.push({ id:`exp_${s.id}_${i}`, description:eNames[i%8], amount:(Math.floor(Math.random()*20)+1)*100, date:`${Math.floor(Math.random()*28)+1}-Jul-2025`, note:"" });
    for(let i=0;i<2;i++) d[s.id].income.push({ id:`inc_${s.id}_${i}`, description:"External income", amount:(Math.floor(Math.random()*30)+5)*1000, date:`${Math.floor(Math.random()*28)+1}-Jul-2025`, note:"" });
  });
  return d;
}

const fmt   = n => `GHS ${Number(n).toLocaleString("en-GH",{minimumFractionDigits:2})}`;
const fmtK  = n => n>=1000000?`GHS ${(n/1000000).toFixed(1)}M`:n>=1000?`GHS ${(n/1000).toFixed(1)}K`:`GHS ${n}`;
const fmtN  = n => Number(n).toLocaleString();
const uid   = () => `id_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
const today = () => { const d=new Date(); return `${d.getDate()}-${d.toLocaleString("en",{month:"short"})}-${d.getFullYear()}`; };

// ── Icons ──────────────────────────────────────────────────────────────────────
const I = ({ n, s=18, c }) => {
  const icons = {
    dashboard:<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
    store:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    admin:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    bag:      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
    money:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    deposit:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>,
    expense:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    income:   <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    plus:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    edit:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    close:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    back:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>,
    leaf:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 22c1.25-1.25 2.75-2 5-2 4 0 5.5 2 9 2 1.5 0 3-.5 4-2V3c-1 .5-2.5 1-4 1-3.5 0-5-2-9-2-2.25 0-3.75.75-5 2z"/></svg>,
    lock:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
    check:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    warn:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    product:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
    user:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    trend_up: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    trend_dn: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>,
    kpi:      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>,
    pie:      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.21 15.89A10 10 0 118 2.83"/><path d="M22 12A10 10 0 0012 2v10z"/></svg>,
    report:   <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    search:   <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    ai:       <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 110 20A10 10 0 0112 2z"/><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>,
    bell:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    download: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    send:     <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    spark:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  };
  return <span style={{ color:c, display:"inline-flex", alignItems:"center" }}>{icons[n]||null}</span>;
};

// ── Base styles ────────────────────────────────────────────────────────────────
const S = {
  page:  { minHeight:"100vh", background:"#060b14", fontFamily:"'Plus Jakarta Sans', sans-serif", maxWidth:480, margin:"0 auto", position:"relative" },
  card:  { background:"#0d1526", border:"1px solid #1a2540", borderRadius:16, padding:16 },
  input: { width:"100%", background:"#060b14", border:"1px solid #1a2540", borderRadius:10, padding:"10px 12px", color:"#e2e8f0", fontSize:14, fontFamily:"'Plus Jakarta Sans', sans-serif", outline:"none", boxSizing:"border-box" },
  label: { display:"block", color:"#475569", fontSize:11, fontWeight:700, marginBottom:5, textTransform:"uppercase", letterSpacing:"0.06em" },
  row:   { display:"flex", alignItems:"center" },
};

// Custom tooltip for recharts
const ChartTip = ({ active, payload, label, vfmt }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0d1526", border:"1px solid #1a2540", borderRadius:10, padding:"10px 14px", fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:12 }}>
      {label && <p style={{ color:"#64748b", marginBottom:4, fontWeight:600 }}>{label}</p>}
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color||"#e2e8f0", fontWeight:700 }}>{p.name}: {vfmt ? vfmt(p.value) : fmtK(p.value)}</div>
      ))}
    </div>
  );
};

// ── Primitives ─────────────────────────────────────────────────────────────────
function Field({ label, value, onChange, type="text", placeholder, options }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={S.label}>{label}</label>
      {options
        ? <select value={value} onChange={e=>onChange(e.target.value)} style={S.input}>{options.map(o=><option key={o.v??o} value={o.v??o}>{o.l??o}</option>)}</select>
        : <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={S.input}/>}
    </div>
  );
}
function Btn({ label, onClick, color="#10b981", full, icon, variant="solid", small }) {
  return (
    <button onClick={onClick} style={{ padding:small?"8px 14px":"11px 18px", background:variant==="ghost"?color+"18":`linear-gradient(135deg,${color},${color}bb)`, border:variant==="ghost"?`1px solid ${color}40`:"none", borderRadius:10, color:variant==="ghost"?color:"#fff", fontSize:small?12:13, fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6, ...(full?{width:"100%"}:{}) }}>
      {icon&&<I n={icon} s={small?13:15}/>}{label}
    </button>
  );
}
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"flex-end", justifyContent:"center", zIndex:1000 }}>
      <div style={{ background:"#0d1526", border:"1px solid #1a2540", borderRadius:"20px 20px 0 0", width:"100%", maxWidth:480, maxHeight:"90vh", overflow:"auto", padding:24, boxShadow:"0 -20px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ ...S.row, justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ color:"#f1f5f9", fontSize:16, fontWeight:800 }}>{title}</h3>
          <button onClick={onClose} style={{ background:"#1a2540", border:"none", borderRadius:8, padding:7, color:"#64748b", cursor:"pointer", display:"flex" }}><I n="close" s={16}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Badge({ label, color }) {
  return <span style={{ background:color+"22", color, fontSize:10, fontWeight:700, padding:"3px 8px", borderRadius:20, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{label}</span>;
}
function Toast({ msg, type }) {
  return (
    <div style={{ position:"fixed", bottom:90, left:"50%", transform:"translateX(-50%)", background:type==="error"?"#ef4444":"#10b981", color:"#fff", padding:"10px 20px", borderRadius:30, fontSize:13, fontWeight:700, zIndex:2000, whiteSpace:"nowrap", boxShadow:"0 8px 24px rgba(0,0,0,0.4)", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
      {type==="error"?"⚠ ":"✓ "}{msg}
    </div>
  );
}
function ConfirmModal({ msg, onConfirm, onCancel }) {
  return (
    <Modal title="Confirm" onClose={onCancel}>
      <div style={{ ...S.row, gap:10, marginBottom:20, padding:14, background:"#ef444415", borderRadius:12, border:"1px solid #ef444330" }}>
        <I n="warn" s={20} c="#ef4444"/><p style={{ color:"#fca5a5", fontSize:13, lineHeight:1.5 }}>{msg}</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <Btn label="Cancel" onClick={onCancel} color="#64748b" variant="ghost" full/>
        <Btn label="Delete" onClick={onConfirm} color="#ef4444" full icon="trash"/>
      </div>
    </Modal>
  );
}

// ── KPI Card with sparkline ────────────────────────────────────────────────────
function KPICard({ label, value, sub, color, icon, trend, trendVal, spark }) {
  const up = trend === "up";
  return (
    <div style={{ ...S.card, padding:14, position:"relative", overflow:"hidden" }}>
      {spark && (
        <div style={{ position:"absolute", bottom:0, left:0, right:0, height:36, opacity:0.15, pointerEvents:"none" }}>
          <ResponsiveContainer width="100%" height={36}>
            <AreaChart data={spark} margin={{ top:0, right:0, left:0, bottom:0 }}>
              <Area type="monotone" dataKey="v" stroke={color} fill={color} strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      <div style={{ ...S.row, gap:7, marginBottom:8 }}>
        <div style={{ width:28, height:28, borderRadius:7, background:color+"22", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <I n={icon} s={13} c={color}/>
        </div>
        {trendVal && (
          <div style={{ ...S.row, gap:3, marginLeft:"auto", background:up?"#10b98118":"#ef444418", borderRadius:20, padding:"2px 7px" }}>
            <I n={up?"trend_up":"trend_dn"} s={10} c={up?"#10b981":"#ef4444"}/>
            <span style={{ color:up?"#10b981":"#ef4444", fontSize:10, fontWeight:700 }}>{trendVal}</span>
          </div>
        )}
      </div>
      <div style={{ color:"#f1f5f9", fontSize:14, fontWeight:900, lineHeight:1.2 }}>{value}</div>
      {sub && <div style={{ color, fontSize:10, fontWeight:600, marginTop:2 }}>{sub}</div>}
      <div style={{ color:"#334155", fontSize:10, marginTop:3 }}>{label}</div>
    </div>
  );
}

// ── Radial Gauge ──────────────────────────────────────────────────────────────
function Gauge({ value, max, color, label, size=90 }) {
  const pct = Math.min(value / max, 1);
  const r = 34, cx = 45, cy = 48;
  const sweep = Math.PI * 0.8;
  const startA = Math.PI * 1.1;
  const endA = startA + pct * sweep;
  const fullEndA = startA + sweep;
  const toXY = (angle, radius) => [cx + radius * Math.cos(Math.PI - angle), cy - radius * Math.sin(Math.PI - angle)];
  const [x1,y1] = toXY(startA, r);
  const [x2,y2] = toXY(endA, r);
  const [bx2,by2] = toXY(fullEndA, r);
  const laf = pct > 0.5 ? 1 : 0;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
      <svg width={size} height={size*0.72} viewBox="0 0 90 65">
        <path d={`M ${x1} ${y1} A ${r} ${r} 0 1 1 ${bx2} ${by2}`} fill="none" stroke="#1a2540" strokeWidth="6" strokeLinecap="round"/>
        {pct > 0 && <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${laf} 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"/>}
        <text x="45" y="50" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="800" fontFamily="Plus Jakarta Sans">{Math.round(pct*100)}%</text>
      </svg>
      <span style={{ color:"#475569", fontSize:9, fontWeight:700, textAlign:"center" }}>{label}</span>
    </div>
  );
}

// ── Section header ─────────────────────────────────────────────────────────────
const SectionHeader = ({ title, sub }) => (
  <p style={{ color:"#64748b", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:12 }}>
    {title}{sub && <span style={{ color:"#334155", textTransform:"none", fontWeight:500, letterSpacing:0 }}> · {sub}</span>}
  </p>
);

// ── LOGIN ──────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [pin,setPin]=useState(""), [adminPin,setAdminPin]=useState(""), [mode,setMode]=useState("user"), [err,setErr]=useState("");
  const go = () => {
    if (mode==="admin" && adminPin==="0000") { onLogin("admin"); return; }
    if (mode==="user"  && pin==="1234")      { onLogin("user");  return; }
    setErr("Incorrect PIN.");
  };
  return (
    <div style={{ ...S.page, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:32 }}>
      <div style={{ ...S.row, gap:12, marginBottom:36 }}>
        <div style={{ width:56, height:56, borderRadius:18, background:"linear-gradient(135deg,#10b981,#059669)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 8px 24px #10b98140" }}>
          <I n="leaf" s={28} c="#fff"/>
        </div>
        <div>
          <div style={{ color:"#f1f5f9", fontSize:24, fontWeight:900, letterSpacing:"-0.03em" }}>AgroTrack</div>
          <div style={{ color:"#334155", fontSize:12 }}>Fertilizer Management System</div>
        </div>
      </div>
      <div style={{ ...S.card, width:"100%", maxWidth:360 }}>
        <div style={{ ...S.row, gap:5, marginBottom:20, background:"#060b14", borderRadius:10, padding:4 }}>
          {["user","admin"].map(m=>(
            <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{ flex:1, padding:"8px", background:mode===m?(m==="admin"?"#a855f7":"#10b981"):"transparent", border:"none", borderRadius:8, color:mode===m?"#fff":"#475569", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
              <I n={m==="admin"?"admin":"user"} s={13}/>{m==="admin"?"Admin":"Staff"}
            </button>
          ))}
        </div>
        {mode==="user"  && <Field label="Staff PIN"  value={pin}      onChange={setPin}      type="password" placeholder="Enter PIN"/>}
        {mode==="admin" && <Field label="Admin PIN"  value={adminPin} onChange={setAdminPin} type="password" placeholder="Enter PIN"/>}
        {err && <p style={{ color:"#ef4444", fontSize:12, marginBottom:12 }}>{err}</p>}
        <Btn label={`Login as ${mode==="admin"?"Admin":"Staff"}`} onClick={go} color={mode==="admin"?"#a855f7":"#10b981"} full icon="lock"/>
        <p style={{ color:"#1e2d45", fontSize:11, textAlign:"center", marginTop:12 }}>Staff: 1234 · Admin: 0000</p>
      </div>
    </div>
  );
}

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
function Analytics({ stores, products, data, monthlySales }) {
  const [chart, setChart]     = useState("revenue");
  const [selStore, setSelStore] = useState("all");

  const filtered = selStore==="all" ? stores : stores.filter(s=>s.id===selStore);

  const revenueByStore = stores.map(s=>({
    name: s.name, color: s.color,
    sold:  products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0),
    stock: products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.stock||0)*p.pricePerBag+a,0),
  }));

  const productMix = products.map(p=>({
    name: p.name, color: p.color,
    value: filtered.reduce((a,s)=>(data[s.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0),
  })).filter(p=>p.value>0);

  const monthlyData = MONTHS.map((m,i)=>{
    const obj = { month:m };
    filtered.forEach(s=>{ obj[s.name]=monthlySales[s.id]?.[i]?.total||0; });
    obj.total = filtered.reduce((a,s)=>a+(monthlySales[s.id]?.[i]?.total||0),0);
    return obj;
  });

  const radarData = products.map(p=>({
    product: p.name,
    sold:  Math.round(filtered.reduce((a,s)=>(data[s.id]?.inventory[p.id]?.sold||0)+a,0)/Math.max(filtered.length,1)),
    stock: Math.round(filtered.reduce((a,s)=>(data[s.id]?.inventory[p.id]?.stock||0)+a,0)/Math.max(filtered.length,1)),
  }));

  const cashFlow = stores.map(s=>({
    name: s.name,
    deposits:    (data[s.id]?.deposits||[]).reduce((a,d)=>a+d.amount,0),
    expenses:    (data[s.id]?.expenditures||[]).reduce((a,d)=>a+d.amount,0),
    income:      (data[s.id]?.income||[]).reduce((a,d)=>a+d.amount,0),
  }));

  const totalSales = revenueByStore.reduce((a,s)=>a+s.sold,0);
  const totalStock = revenueByStore.reduce((a,s)=>a+s.stock,0);
  const totalExp   = cashFlow.reduce((a,s)=>a+s.expenses,0);
  const totalDep   = cashFlow.reduce((a,s)=>a+s.deposits,0);
  const sellThru   = totalStock ? ((totalSales/totalStock)*100).toFixed(1) : 0;
  const margin     = totalSales ? (((totalSales-totalExp)/totalSales)*100).toFixed(1) : 0;
  const topStore   = [...revenueByStore].sort((a,b)=>b.sold-a.sold)[0];
  const topProduct = [...productMix].sort((a,b)=>b.value-a.value)[0];
  const spark      = MONTHS.map((_,i)=>({ v:stores.reduce((a,s)=>a+(monthlySales[s.id]?.[i]?.total||0),0) }));

  const charts = [
    { id:"revenue",  label:"Revenue",  icon:"money" },
    { id:"monthly",  label:"Trend",    icon:"income" },
    { id:"products", label:"Products", icon:"pie" },
    { id:"cashflow", label:"Cash",     icon:"deposit" },
    { id:"radar",    label:"Radar",    icon:"kpi" },
  ];

  return (
    <div>
      <div style={{ marginBottom:18 }}>
        <h2 style={{ color:"#f1f5f9", fontSize:20, fontWeight:900, marginBottom:2 }}>Analytics</h2>
        <p style={{ color:"#475569", fontSize:12 }}>KPIs · Charts · Performance · 2025</p>
      </div>

      {/* KPI grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
        <KPICard label="Total Revenue"  value={fmtK(totalSales)}       color="#10b981" icon="money"   trend="up"  trendVal="+12.4%" spark={spark}/>
        <KPICard label="Sell-Through"   value={`${sellThru}%`}         color="#3b82f6" icon="bag"     trend="up"  trendVal="+3.1%"  spark={spark.map(v=>({v:v.v*0.7}))}/>
        <KPICard label="Profit Margin"  value={`${margin}%`}           color="#f59e0b" icon="kpi"     trend={+margin>30?"up":"dn"} trendVal={`${margin}%`}/>
        <KPICard label="Top Store"      value={topStore?.name||"-"}     color="#a855f7" icon="store"   sub={fmtK(topStore?.sold||0)}/>
        <KPICard label="Best Product"   value={topProduct?.name||"-"}   color="#ef4444" icon="product" sub={fmtK(topProduct?.value||0)}/>
        <KPICard label="Bank Deposits"  value={fmtK(totalDep)}          color="#06b6d4" icon="deposit" trend="up" trendVal="+8%"/>
      </div>

      {/* Sell-through gauges */}
      <div style={{ ...S.card, marginBottom:14 }}>
        <SectionHeader title="Sell-Through Rate" sub="by store"/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:2 }}>
          {stores.map(s=>{
            const stk = products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.stock||0)+a,0);
            const sld = products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.sold||0)+a,0);
            return <Gauge key={s.id} value={sld} max={stk} color={s.color} label={s.name}/>;
          })}
        </div>
      </div>

      {/* Chart switcher pills */}
      <div style={{ display:"flex", gap:5, marginBottom:10, overflowX:"auto", paddingBottom:2 }}>
        {charts.map(c=>(
          <button key={c.id} onClick={()=>setChart(c.id)} style={{ padding:"7px 12px", background:chart===c.id?"#10b981":"#0d1526", border:`1px solid ${chart===c.id?"#10b981":"#1a2540"}`, borderRadius:20, color:chart===c.id?"#fff":"#475569", fontSize:11, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", gap:5 }}>
            <I n={c.icon} s={11}/>{c.label}
          </button>
        ))}
      </div>

      {/* Store filter */}
      <div style={{ display:"flex", gap:5, marginBottom:14, overflowX:"auto", paddingBottom:2 }}>
        {[{id:"all",name:"All",color:"#94a3b8"},...stores].map(s=>(
          <button key={s.id} onClick={()=>setSelStore(s.id)} style={{ padding:"5px 11px", background:selStore===s.id?s.color+"22":"transparent", border:`1px solid ${selStore===s.id?s.color:"#1a2540"}`, borderRadius:20, color:selStore===s.id?s.color:"#334155", fontSize:10, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
            {s.name}
          </button>
        ))}
      </div>

      {/* Revenue bar */}
      {chart==="revenue" && (
        <div style={{ ...S.card, marginBottom:14 }}>
          <SectionHeader title="Revenue by Store"/>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={revenueByStore} barCategoryGap="25%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
              <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={fmtK} tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={55}/>
              <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
              <Bar dataKey="sold" name="Sales" radius={[6,6,0,0]}>{revenueByStore.map((s,i)=><Cell key={i} fill={s.color}/>)}</Bar>
              <Bar dataKey="stock" name="Stock Value" radius={[6,6,0,0]} fill="#1a2540"/>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ ...S.row, gap:14, justifyContent:"center", marginTop:6 }}>
            {[["Sales Value","#10b981"],["Stock Value","#1a2540"]].map(([l,c])=>(
              <div key={l} style={{ ...S.row, gap:5 }}><div style={{ width:10, height:10, borderRadius:2, background:c }}/><span style={{ color:"#475569", fontSize:11 }}>{l}</span></div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly trend area */}
      {chart==="monthly" && (
        <div style={{ ...S.card, marginBottom:14 }}>
          <SectionHeader title="Monthly Revenue Trend"/>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={monthlyData} margin={{ top:4, right:8, left:0, bottom:0 }}>
              <defs>
                {selStore==="all"
                  ? <linearGradient id="gtotal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                  : filtered.map(s=><linearGradient key={s.id} id={`g${s.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={s.color} stopOpacity={0.35}/><stop offset="95%" stopColor={s.color} stopOpacity={0}/></linearGradient>)
                }
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
              <XAxis dataKey="month" tick={{ fill:"#475569", fontSize:11, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={fmtK} tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={55}/>
              <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
              {selStore==="all"
                ? <Area type="monotone" dataKey="total" name="Total" stroke="#10b981" fill="url(#gtotal)" strokeWidth={2.5}/>
                : filtered.map(s=><Area key={s.id} type="monotone" dataKey={s.name} name={s.name} stroke={s.color} fill={`url(#g${s.id})`} strokeWidth={2.5}/>)
              }
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Product mix donut */}
      {chart==="products" && (
        <div style={{ ...S.card, marginBottom:14 }}>
          <SectionHeader title="Product Revenue Mix"/>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={productMix} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {productMix.map((p,i)=><Cell key={i} fill={p.color}/>)}
              </Pie>
              <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
              <Legend iconType="circle" iconSize={8} formatter={v=><span style={{ color:"#94a3b8", fontSize:11, fontFamily:"Plus Jakarta Sans" }}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6, marginTop:8 }}>
            {productMix.map(p=>{
              const pct = totalSales ? ((p.value/totalSales)*100).toFixed(1) : 0;
              return (
                <div key={p.name} style={{ ...S.row, gap:8, background:"#060b14", borderRadius:8, padding:"8px 10px" }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:p.color, flexShrink:0 }}/>
                  <div><div style={{ color:"#e2e8f0", fontSize:11, fontWeight:700 }}>{p.name}</div><div style={{ color:p.color, fontSize:10, fontWeight:800 }}>{pct}%</div></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cash flow grouped bar */}
      {chart==="cashflow" && (
        <div style={{ ...S.card, marginBottom:14 }}>
          <SectionHeader title="Cash Flow by Store"/>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={cashFlow} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
              <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={fmtK} tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={55}/>
              <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
              <Bar dataKey="deposits" name="Deposits" fill="#a855f7" radius={[4,4,0,0]}/>
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4,4,0,0]}/>
              <Bar dataKey="income"   name="Income"   fill="#06b6d4" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ ...S.row, gap:14, justifyContent:"center", marginTop:6 }}>
            {[["Deposits","#a855f7"],["Expenses","#ef4444"],["Income","#06b6d4"]].map(([l,c])=>(
              <div key={l} style={{ ...S.row, gap:5 }}><div style={{ width:10, height:10, borderRadius:2, background:c }}/><span style={{ color:"#475569", fontSize:11 }}>{l}</span></div>
            ))}
          </div>
        </div>
      )}

      {/* Radar */}
      {chart==="radar" && (
        <div style={{ ...S.card, marginBottom:14 }}>
          <SectionHeader title="Stock vs Sold Radar" sub="avg bags per store"/>
          <ResponsiveContainer width="100%" height={230}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={80}>
              <PolarGrid stroke="#1a2540"/>
              <PolarAngleAxis dataKey="product" tick={{ fill:"#64748b", fontSize:11, fontFamily:"Plus Jakarta Sans" }}/>
              <PolarRadiusAxis tick={{ fill:"#334155", fontSize:9 }} axisLine={false}/>
              <Radar name="Stock" dataKey="stock" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2}/>
              <Radar name="Sold"  dataKey="sold"  stroke="#10b981" fill="#10b981" fillOpacity={0.25} strokeWidth={2}/>
              <Legend iconType="circle" iconSize={8} formatter={v=><span style={{ color:"#94a3b8", fontSize:11, fontFamily:"Plus Jakarta Sans" }}>{v}</span>}/>
              <Tooltip content={<ChartTip vfmt={v=>`${fmtN(v)} bags`}/>}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Performance table */}
      <div style={{ ...S.card, padding:0, overflow:"hidden" }}>
        <div style={{ padding:"10px 14px", background:"#060b14", borderBottom:"1px solid #1a2540" }}>
          <SectionHeader title="Store Performance Table"/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 2fr 1.5fr 1fr", padding:"8px 14px", background:"#080e1c", borderBottom:"1px solid #1a2540" }}>
          {["Store","Revenue","Expenses","Margin"].map(h=><span key={h} style={{ color:"#334155", fontSize:10, fontWeight:700, textTransform:"uppercase" }}>{h}</span>)}
        </div>
        {stores.map((s,i)=>{
          const rev = products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0);
          const exp = (data[s.id]?.expenditures||[]).reduce((a,d)=>a+d.amount,0);
          const mg  = rev ? (((rev-exp)/rev)*100).toFixed(0) : 0;
          return (
            <div key={s.id} style={{ display:"grid", gridTemplateColumns:"2fr 2fr 1.5fr 1fr", padding:"11px 14px", borderBottom:i<stores.length-1?"1px solid #0d1826":"none", alignItems:"center" }}>
              <div style={{ ...S.row, gap:7 }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:s.color }}/>
                <span style={{ color:"#cbd5e1", fontSize:12, fontWeight:700 }}>{s.name}</span>
                {s.id===topStore?.id && <Badge label="TOP" color="#f59e0b"/>}
              </div>
              <span style={{ color:"#10b981", fontSize:12, fontWeight:700 }}>{fmtK(rev)}</span>
              <span style={{ color:"#ef4444", fontSize:12 }}>{fmtK(exp)}</span>
              <span style={{ color:+mg>30?"#10b981":+mg>10?"#f59e0b":"#ef4444", fontSize:12, fontWeight:800 }}>{mg}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ stores, products, data, monthlySales }) {
  const totals = products.reduce((acc,p)=>{
    let stock=0,sold=0,stockVal=0,soldVal=0;
    stores.forEach(s=>{ const inv=data[s.id]?.inventory[p.id]; if(!inv) return; stock+=inv.stock; sold+=inv.sold; stockVal+=inv.stock*p.pricePerBag; soldVal+=inv.sold*p.pricePerBag; });
    acc[p.id]={ stock, sold, balance:stock-sold, stockVal, soldVal };
    return acc;
  }, {});

  const grandStock = Object.values(totals).reduce((a,b)=>a+b.stockVal,0);
  const grandSold  = Object.values(totals).reduce((a,b)=>a+b.soldVal,0);
  const grandBal   = Object.values(totals).reduce((a,b)=>a+(b.stockVal-b.soldVal),0);
  const totalDep   = stores.reduce((a,s)=>(data[s.id]?.deposits||[]).reduce((x,d)=>x+d.amount,0)+a,0);
  const totalExp   = stores.reduce((a,s)=>(data[s.id]?.expenditures||[]).reduce((x,d)=>x+d.amount,0)+a,0);
  const totalInc   = stores.reduce((a,s)=>(data[s.id]?.income||[]).reduce((x,d)=>x+d.amount,0)+a,0);
  const spark      = MONTHS.map((_,i)=>({ v:stores.reduce((a,s)=>a+(monthlySales[s.id]?.[i]?.total||0),0) }));

  const storeBar = stores.map(s=>({ name:s.name, sold:products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0), color:s.color }));

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ color:"#f1f5f9", fontSize:20, fontWeight:900, letterSpacing:"-0.02em", marginBottom:2 }}>Business Overview</h2>
        <p style={{ color:"#334155", fontSize:12 }}>All {stores.length} stores · {products.length} products · 2025 Season</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
        <KPICard label="Total Stock Value" value={fmtK(grandStock)} color="#3b82f6" icon="bag"     spark={spark}/>
        <KPICard label="Total Sales"       value={fmtK(grandSold)}  color="#10b981" icon="money"   trend="up"  trendVal="+12%" spark={spark.map(v=>({v:v.v*0.6}))}/>
        <KPICard label="Remaining Value"   value={fmtK(grandBal)}   color="#f59e0b" icon="product" spark={spark.map(v=>({v:v.v*0.4}))}/>
        <KPICard label="Bank Deposits"     value={fmtK(totalDep)}   color="#a855f7" icon="deposit"/>
        <KPICard label="Total Expenses"    value={fmtK(totalExp)}   color="#ef4444" icon="expense" trend="dn"  trendVal="-5%"/>
        <KPICard label="External Income"   value={fmtK(totalInc)}   color="#06b6d4" icon="income"  trend="up"  trendVal="+8%"/>
      </div>

      {/* Mini sales bar */}
      <div style={{ ...S.card, marginBottom:14 }}>
        <SectionHeader title="Sales by Store"/>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={storeBar} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
            <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
            <YAxis tickFormatter={fmtK} tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={50}/>
            <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
            <Bar dataKey="sold" name="Sales" radius={[5,5,0,0]}>{storeBar.map((s,i)=><Cell key={i} fill={s.color}/>)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Product progress bars */}
      <div style={{ ...S.card, marginBottom:14 }}>
        <SectionHeader title="Product Performance"/>
        {products.map(p=>{
          const t=totals[p.id]; if(!t) return null;
          const pct = t.stock ? Math.round((t.sold/t.stock)*100) : 0;
          return (
            <div key={p.id} style={{ marginBottom:14 }}>
              <div style={{ ...S.row, justifyContent:"space-between", marginBottom:5 }}>
                <div style={{ ...S.row, gap:7 }}>
                  <div style={{ width:9, height:9, borderRadius:"50%", background:p.color }}/>
                  <span style={{ color:"#e2e8f0", fontSize:13, fontWeight:700 }}>{p.name}</span>
                  <Badge label={`GHS${p.pricePerBag}/bag`} color={p.color}/>
                </div>
                <span style={{ color:"#475569", fontSize:11 }}>{fmtN(t.sold)}/{fmtN(t.stock)}</span>
              </div>
              <div style={{ background:"#060b14", borderRadius:4, height:6, overflow:"hidden" }}>
                <div style={{ width:`${pct}%`, height:"100%", background:p.color, borderRadius:4, transition:"width 1s ease" }}/>
              </div>
              <div style={{ ...S.row, justifyContent:"space-between", marginTop:3 }}>
                <span style={{ color:"#1a2540", fontSize:10 }}>{pct}% sold</span>
                <span style={{ color:p.color, fontSize:11, fontWeight:700 }}>{fmtK(t.soldVal)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Store ranking */}
      <div style={S.card}>
        <SectionHeader title="Store Ranking"/>
        {[...stores].sort((a,b)=>{
          const sa=products.reduce((acc,p)=>(data[a.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+acc,0);
          const sb=products.reduce((acc,p)=>(data[b.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+acc,0);
          return sb-sa;
        }).map((store,idx)=>{
          const sv=products.reduce((a,p)=>(data[store.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0);
          const st=products.reduce((a,p)=>(data[store.id]?.inventory[p.id]?.stock||0)*p.pricePerBag+a,0);
          const pct=st?Math.round((sv/st)*100):0;
          return (
            <div key={store.id} style={{ ...S.row, gap:10, marginBottom:12 }}>
              <div style={{ width:22, height:22, borderRadius:6, background:idx===0?"#f59e0b22":"#060b14", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ color:idx===0?"#f59e0b":"#334155", fontSize:12, fontWeight:900 }}>#{idx+1}</span>
              </div>
              <div style={{ width:32, height:32, borderRadius:9, background:store.color+"22", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ color:store.color, fontSize:13, fontWeight:900 }}>{store.name[0]}</span>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ ...S.row, justifyContent:"space-between" }}>
                  <span style={{ color:"#cbd5e1", fontSize:13, fontWeight:700 }}>{store.name}</span>
                  <span style={{ color:store.color, fontSize:12, fontWeight:700 }}>{fmtK(sv)}</span>
                </div>
                <div style={{ background:"#060b14", borderRadius:3, height:4, marginTop:4 }}>
                  <div style={{ width:`${pct}%`, height:"100%", background:store.color, borderRadius:3 }}/>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── STORE DETAIL ──────────────────────────────────────────────────────────────
function StoreDetail({ store, products, storeData, onUpdate, isAdmin, showToast, monthlySales }) {
  const [tab, setTab]           = useState("inventory");
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState({});
  const [editItem, setEditItem] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const F = (k,v) => setForm(f=>({...f,[k]:v}));
  const close = () => { setModal(null); setForm({}); setEditItem(null); };

  const totalSales = products.reduce((a,p)=>(storeData.inventory[p.id]?.sold||0)*p.pricePerBag+a,0);
  const totalDep   = (storeData.deposits||[]).reduce((a,d)=>a+d.amount,0);
  const totalExp   = (storeData.expenditures||[]).reduce((a,d)=>a+d.amount,0);
  const totalInc   = (storeData.income||[]).reduce((a,d)=>a+d.amount,0);

  const prodBar     = products.map(p=>({ name:p.name, sold:storeData.inventory[p.id]?.sold||0, stock:storeData.inventory[p.id]?.stock||0, color:p.color }));
  const storeMonthly = (monthlySales[store.id]||[]).map((m,i)=>({ month:MONTHS[i], revenue:m.total }));

  const doSale = () => {
    if(!form.product||!form.bags||isNaN(+form.bags)) return;
    const n=+form.bags, inv={...storeData.inventory};
    if(n>(inv[form.product]?.balance||0)){ showToast("Not enough stock!","error"); return; }
    inv[form.product]={...inv[form.product], sold:inv[form.product].sold+n, balance:inv[form.product].balance-n};
    onUpdate({...storeData, inventory:inv}); showToast(`Sale: ${n} bags`); close();
  };
  const doRestock = () => {
    if(!form.product||!form.bags||isNaN(+form.bags)) return;
    const n=+form.bags, inv={...storeData.inventory};
    inv[form.product]={...inv[form.product], stock:inv[form.product].stock+n, balance:inv[form.product].balance+n};
    onUpdate({...storeData, inventory:inv}); showToast(`Stocked: ${n} bags`); close();
  };
  const doEditInv = () => {
    if(!form.product) return;
    const inv={...storeData.inventory};
    const stock=+form.stock||0, sold=+form.sold||0;
    inv[form.product]={stock, sold, balance:stock-sold};
    onUpdate({...storeData, inventory:inv}); showToast("Inventory updated"); close();
  };
  const listAdd  = (key,item)=>{ onUpdate({...storeData,[key]:[...(storeData[key]||[]),{id:uid(),...item}]}); showToast("Added"); close(); };
  const listEdit = (key,id,item)=>{ onUpdate({...storeData,[key]:(storeData[key]||[]).map(x=>x.id===id?{...x,...item}:x)}); showToast("Updated"); close(); };
  const listDel  = (key,id)=>{ onUpdate({...storeData,[key]:(storeData[key]||[]).filter(x=>x.id!==id)}); showToast("Deleted"); setConfirmDel(null); };

  const tabDefs=[
    {id:"inventory",label:"Inventory",icon:"bag"},
    {id:"charts",   label:"Charts",   icon:"kpi"},
    {id:"deposits", label:"Deposits", icon:"deposit"},
    {id:"expenses", label:"Expenses", icon:"expense"},
    {id:"income",   label:"Income",   icon:"income"},
  ];
  const productOpts = products.map(p=>({v:p.id,l:p.name}));

  const ListTable = ({ items, onEdit, onDel, nameKey, amtKey, amtColor }) => (
    <div style={{ ...S.card, overflow:"hidden", padding:0 }}>
      {!items?.length
        ? <p style={{ color:"#334155", fontSize:12, padding:16, textAlign:"center" }}>No entries yet</p>
        : items.map((item,i)=>(
          <div key={item.id} style={{ ...S.row, gap:10, padding:"12px 14px", borderBottom:i<items.length-1?"1px solid #0d1421":"none" }}>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ color:"#cbd5e1", fontSize:13, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item[nameKey]}</div>
              <div style={{ color:"#334155", fontSize:11, marginTop:2 }}>{item.date}{item.note?` · ${item.note}`:""}</div>
            </div>
            <span style={{ color:amtColor, fontSize:13, fontWeight:800, flexShrink:0 }}>{fmt(item[amtKey])}</span>
            {isAdmin&&(
              <div style={{ ...S.row, gap:4, flexShrink:0 }}>
                <button onClick={()=>{ setEditItem(item); setForm({...item}); onEdit(); }} style={{ background:"#1a2540", border:"none", borderRadius:7, padding:6, color:"#94a3b8", cursor:"pointer", display:"flex" }}><I n="edit" s={13}/></button>
                <button onClick={()=>setConfirmDel({key:onDel,id:item.id})} style={{ background:"#ef444418", border:"none", borderRadius:7, padding:6, color:"#ef4444", cursor:"pointer", display:"flex" }}><I n="trash" s={13}/></button>
              </div>
            )}
          </div>
        ))
      }
    </div>
  );

  return (
    <div>
      {/* Store header */}
      <div style={{ background:`linear-gradient(135deg,${store.color}18,${store.color}05)`, border:`1px solid ${store.color}30`, borderRadius:16, padding:16, marginBottom:16 }}>
        <div style={{ ...S.row, gap:12, marginBottom:12 }}>
          <div style={{ width:44, height:44, borderRadius:13, background:store.color+"28", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ color:store.color, fontSize:21, fontWeight:900 }}>{store.name[0]}</span>
          </div>
          <div style={{ flex:1 }}>
            <h2 style={{ color:"#f1f5f9", fontSize:17, fontWeight:900 }}>{store.name}</h2>
            <p style={{ color:"#475569", fontSize:12 }}>{store.location} · {store.manager}</p>
          </div>
          {isAdmin&&<Badge label="ADMIN" color="#a855f7"/>}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {[["Sales",fmtK(totalSales),"#10b981"],["Deposits",fmtK(totalDep),"#a855f7"],["Expenses",fmtK(totalExp),"#ef4444"],["Income",fmtK(totalInc),"#06b6d4"]].map(([l,v,c])=>(
            <div key={l} style={{ background:"#060b14", borderRadius:9, padding:"9px 11px" }}>
              <div style={{ color:c, fontSize:13, fontWeight:800 }}>{v}</div>
              <div style={{ color:"#1e2d45", fontSize:10, marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:14, background:"#0d1526", padding:4, borderRadius:12, border:"1px solid #1a2540", overflowX:"auto" }}>
        {tabDefs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1, padding:"7px 4px", background:tab===t.id?store.color:"transparent", border:"none", borderRadius:8, color:tab===t.id?"#fff":"#475569", fontSize:10, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:3, fontFamily:"'Plus Jakarta Sans', sans-serif", whiteSpace:"nowrap", minWidth:58 }}>
            <I n={t.icon} s={11}/>{t.label}
          </button>
        ))}
      </div>

      {/* INVENTORY */}
      {tab==="inventory"&&(
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
            <Btn label="Record Sale" onClick={()=>{ setForm({product:products[0]?.id,bags:"",date:today()}); setModal("sale"); }} color="#10b981" icon="money" full/>
            <Btn label="Add Stock"   onClick={()=>{ setForm({product:products[0]?.id,bags:"",date:today()}); setModal("restock"); }} color="#3b82f6" icon="plus" full/>
          </div>
          {products.map(p=>{
            const inv=storeData.inventory?.[p.id]||{stock:0,sold:0,balance:0};
            const pct=inv.stock?Math.round((inv.sold/inv.stock)*100):0;
            const low=inv.balance<50;
            return (
              <div key={p.id} style={{ ...S.card, marginBottom:10, border:`1px solid ${low?"#ef444440":"#1a2540"}` }}>
                <div style={{ ...S.row, justifyContent:"space-between", marginBottom:10 }}>
                  <div style={{ ...S.row, gap:8 }}>
                    <div style={{ width:10, height:10, borderRadius:"50%", background:p.color }}/>
                    <span style={{ color:"#f1f5f9", fontSize:14, fontWeight:800 }}>{p.name}</span>
                    {low&&<Badge label="LOW" color="#ef4444"/>}
                  </div>
                  <div style={{ ...S.row, gap:6 }}>
                    <span style={{ color:p.color, fontSize:12, fontWeight:700 }}>{fmtK(inv.balance*p.pricePerBag)}</span>
                    {isAdmin&&<button onClick={()=>{ setForm({product:p.id,stock:inv.stock,sold:inv.sold}); setModal("editInv"); }} style={{ background:"#1a2540", border:"none", borderRadius:7, padding:5, color:"#94a3b8", cursor:"pointer", display:"flex" }}><I n="edit" s={13}/></button>}
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:10 }}>
                  {[["Stock",inv.stock,"#3b82f6"],["Sold",inv.sold,"#10b981"],["Balance",inv.balance,"#f59e0b"]].map(([l,v,c])=>(
                    <div key={l} style={{ background:"#060b14", borderRadius:8, padding:"8px 6px", textAlign:"center" }}>
                      <div style={{ color:c, fontSize:16, fontWeight:900 }}>{fmtN(v)}</div>
                      <div style={{ color:"#1a2540", fontSize:10 }}>{l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background:"#060b14", borderRadius:4, height:5 }}>
                  <div style={{ width:`${pct}%`, height:"100%", background:p.color, borderRadius:4 }}/>
                </div>
                <div style={{ ...S.row, justifyContent:"space-between", marginTop:4 }}>
                  <span style={{ color:"#1a2540", fontSize:10 }}>{pct}% sold · {fmt(p.pricePerBag)}/bag</span>
                  <span style={{ color:"#334155", fontSize:10 }}>{fmtK(inv.sold*p.pricePerBag)} earned</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CHARTS */}
      {tab==="charts"&&(
        <div>
          <div style={{ ...S.card, marginBottom:14 }}>
            <SectionHeader title="Bags: Stock vs Sold"/>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={prodBar} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
                <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:10, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={30}/>
                <Tooltip content={<ChartTip vfmt={v=>`${fmtN(v)} bags`}/>}/>
                <Bar dataKey="stock" name="Stock" fill="#1a2540" radius={[4,4,0,0]}/>
                <Bar dataKey="sold"  name="Sold" radius={[4,4,0,0]}>{prodBar.map((p,i)=><Cell key={i} fill={p.color}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ ...S.card, marginBottom:14 }}>
            <SectionHeader title="Monthly Revenue"/>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={storeMonthly} margin={{ top:4,right:8,left:0,bottom:0 }}>
                <defs>
                  <linearGradient id={`gs${store.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={store.color} stopOpacity={0.35}/>
                    <stop offset="95%" stopColor={store.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false}/>
                <XAxis dataKey="month" tick={{ fill:"#475569", fontSize:10, fontFamily:"Plus Jakarta Sans" }} axisLine={false} tickLine={false}/>
                <YAxis tickFormatter={fmtK} tick={{ fill:"#334155", fontSize:9 }} axisLine={false} tickLine={false} width={48}/>
                <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke={store.color} fill={`url(#gs${store.id})`} strokeWidth={2.5}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={S.card}>
            <SectionHeader title="Product Revenue Split"/>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={products.map(p=>({ name:p.name, value:(storeData.inventory[p.id]?.sold||0)*p.pricePerBag, color:p.color })).filter(p=>p.value>0)} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                  {products.map((p,i)=><Cell key={i} fill={p.color}/>)}
                </Pie>
                <Tooltip content={<ChartTip vfmt={fmtK}/>}/>
                <Legend iconType="circle" iconSize={8} formatter={v=><span style={{ color:"#94a3b8", fontSize:11, fontFamily:"Plus Jakarta Sans" }}>{v}</span>}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* DEPOSITS */}
      {tab==="deposits"&&(
        <div>
          <div style={{ marginBottom:12 }}><Btn label="Add Deposit" onClick={()=>{ setForm({name:"Bank deposit",amount:"",date:today(),note:""}); setModal("addDep"); }} color="#a855f7" icon="plus" full/></div>
          <ListTable items={storeData.deposits} nameKey="name" amtKey="amount" amtColor="#a855f7" onEdit={()=>setModal("editDep")} onDel="deposits"/>
          <div style={{ ...S.row, justifyContent:"space-between", padding:"12px 14px", background:"#0d1526", borderRadius:10, marginTop:10, border:"1px solid #1a2540" }}>
            <span style={{ color:"#475569", fontSize:13 }}>Total Deposits</span>
            <span style={{ color:"#a855f7", fontSize:15, fontWeight:900 }}>{fmt(totalDep)}</span>
          </div>
        </div>
      )}

      {/* EXPENSES */}
      {tab==="expenses"&&(
        <div>
          <div style={{ marginBottom:12 }}><Btn label="Add Expense" onClick={()=>{ setForm({description:"",amount:"",date:today(),note:""}); setModal("addExp"); }} color="#ef4444" icon="plus" full/></div>
          <ListTable items={storeData.expenditures} nameKey="description" amtKey="amount" amtColor="#ef4444" onEdit={()=>setModal("editExp")} onDel="expenditures"/>
          <div style={{ ...S.row, justifyContent:"space-between", padding:"12px 14px", background:"#0d1526", borderRadius:10, marginTop:10, border:"1px solid #1a2540" }}>
            <span style={{ color:"#475569", fontSize:13 }}>Total Expenses</span>
            <span style={{ color:"#ef4444", fontSize:15, fontWeight:900 }}>{fmt(totalExp)}</span>
          </div>
        </div>
      )}

      {/* INCOME */}
      {tab==="income"&&(
        <div>
          <div style={{ marginBottom:12 }}><Btn label="Add Income" onClick={()=>{ setForm({description:"External income",amount:"",date:today(),note:""}); setModal("addInc"); }} color="#06b6d4" icon="plus" full/></div>
          <ListTable items={storeData.income} nameKey="description" amtKey="amount" amtColor="#06b6d4" onEdit={()=>setModal("editInc")} onDel="income"/>
          <div style={{ ...S.row, justifyContent:"space-between", padding:"12px 14px", background:"#0d1526", borderRadius:10, marginTop:10, border:"1px solid #1a2540" }}>
            <span style={{ color:"#475569", fontSize:13 }}>Total Income</span>
            <span style={{ color:"#06b6d4", fontSize:15, fontWeight:900 }}>{fmt(totalInc)}</span>
          </div>
        </div>
      )}

      {modal==="sale"&&<Modal title="Record Sale" onClose={close}><Field label="Product" value={form.product||""} onChange={v=>F("product",v)} options={productOpts}/><Field label="Bags Sold" type="number" value={form.bags||""} onChange={v=>F("bags",v)} placeholder="e.g. 50"/><Field label="Date" value={form.date||""} onChange={v=>F("date",v)}/><Field label="Note (optional)" value={form.note||""} onChange={v=>F("note",v)} placeholder="Customer name..."/><Btn label="Confirm Sale" onClick={doSale} color="#10b981" full icon="check"/></Modal>}
      {modal==="restock"&&<Modal title="Add Stock" onClose={close}><Field label="Product" value={form.product||""} onChange={v=>F("product",v)} options={productOpts}/><Field label="Bags Added" type="number" value={form.bags||""} onChange={v=>F("bags",v)} placeholder="e.g. 200"/><Field label="Date" value={form.date||""} onChange={v=>F("date",v)}/><Btn label="Add Stock" onClick={doRestock} color="#3b82f6" full icon="check"/></Modal>}
      {modal==="editInv"&&isAdmin&&<Modal title="Edit Inventory" onClose={close}><Field label="Product" value={form.product||""} onChange={v=>{ const inv=storeData.inventory[v]||{}; setForm({product:v,stock:inv.stock,sold:inv.sold}); }} options={productOpts}/><Field label="Total Stock (bags)" type="number" value={String(form.stock??"")} onChange={v=>F("stock",v)}/><Field label="Total Sold (bags)" type="number" value={String(form.sold??"")} onChange={v=>F("sold",v)}/><Btn label="Save" onClick={doEditInv} color="#a855f7" full icon="check"/></Modal>}
      {(modal==="addDep"||modal==="editDep")&&<Modal title={modal==="addDep"?"Add Deposit":"Edit Deposit"} onClose={close}><Field label="Depositor" value={form.name||""} onChange={v=>F("name",v)} placeholder="e.g. Bank deposit"/><Field label="Amount (GHS)" type="number" value={form.amount||""} onChange={v=>F("amount",v)}/><Field label="Date" value={form.date||""} onChange={v=>F("date",v)}/><Field label="Note" value={form.note||""} onChange={v=>F("note",v)}/><Btn label={modal==="addDep"?"Save":"Update"} onClick={()=>modal==="addDep"?listAdd("deposits",{name:form.name,amount:+form.amount,date:form.date,note:form.note||""}):listEdit("deposits",editItem.id,{name:form.name,amount:+form.amount,date:form.date,note:form.note||""})} color="#a855f7" full icon="check"/></Modal>}
      {(modal==="addExp"||modal==="editExp")&&<Modal title={modal==="addExp"?"Add Expense":"Edit Expense"} onClose={close}><Field label="Description" value={form.description||""} onChange={v=>F("description",v)} placeholder="e.g. Fert transport"/><Field label="Amount (GHS)" type="number" value={form.amount||""} onChange={v=>F("amount",v)}/><Field label="Date" value={form.date||""} onChange={v=>F("date",v)}/><Field label="Note" value={form.note||""} onChange={v=>F("note",v)}/><Btn label={modal==="addExp"?"Save":"Update"} onClick={()=>modal==="addExp"?listAdd("expenditures",{description:form.description,amount:+form.amount,date:form.date,note:form.note||""}):listEdit("expenditures",editItem.id,{description:form.description,amount:+form.amount,date:form.date,note:form.note||""})} color="#ef4444" full icon="check"/></Modal>}
      {(modal==="addInc"||modal==="editInc")&&<Modal title={modal==="addInc"?"Add Income":"Edit Income"} onClose={close}><Field label="Description" value={form.description||""} onChange={v=>F("description",v)}/><Field label="Amount (GHS)" type="number" value={form.amount||""} onChange={v=>F("amount",v)}/><Field label="Date" value={form.date||""} onChange={v=>F("date",v)}/><Field label="Note" value={form.note||""} onChange={v=>F("note",v)}/><Btn label={modal==="addInc"?"Save":"Update"} onClick={()=>modal==="addInc"?listAdd("income",{description:form.description,amount:+form.amount,date:form.date,note:form.note||""}):listEdit("income",editItem.id,{description:form.description,amount:+form.amount,date:form.date,note:form.note||""})} color="#06b6d4" full icon="check"/></Modal>}
      {confirmDel&&<ConfirmModal msg="Permanently delete this entry?" onConfirm={()=>listDel(confirmDel.key,confirmDel.id)} onCancel={()=>setConfirmDel(null)}/>}
    </div>
  );
}

// ── PRODUCT PRICE MANAGER ─────────────────────────────────────────────────────
function ProductPriceManager({ products, onProducts, stores, data, showToast, onAddProduct, onDelProduct, onEditProduct }) {
  const [expandedId, setExpandedId]   = useState(null);
  const [inlinePrice, setInlinePrice] = useState({}); // {[pid]: newPrice string}
  const [priceNote, setPriceNote]     = useState({});
  const [bulkPct, setBulkPct]         = useState("");
  const [bulkMode, setBulkMode]       = useState("increase");
  const [historyId, setHistoryId]     = useState(null);
  const [showBulk, setShowBulk]       = useState(false);

  const applyPrice = (p, newPrice, note) => {
    if (!newPrice || isNaN(+newPrice) || +newPrice <= 0) { showToast("Enter a valid price","error"); return; }
    const np = +newPrice;
    const hist = [...(p.priceHistory||[]), { price:p.pricePerBag, date:today(), note: note||"Price updated" }];
    onProducts(products.map(x => x.id===p.id ? { ...x, pricePerBag:np, priceHistory:hist } : x));
    setInlinePrice(v=>({...v,[p.id]:""}));
    setPriceNote(v=>({...v,[p.id]:""}));
    setExpandedId(null);
    showToast(`${p.name} price → GHS ${np}`);
  };

  const quickAdjust = (p, delta) => {
    const np = Math.max(1, p.pricePerBag + delta);
    const hist = [...(p.priceHistory||[]), { price:p.pricePerBag, date:today(), note:`Quick adjust ${delta>0?"+":""}${delta}` }];
    onProducts(products.map(x => x.id===p.id ? { ...x, pricePerBag:np, priceHistory:hist } : x));
    showToast(`${p.name} → GHS ${np}`);
  };

  const applyBulk = () => {
    if (!bulkPct || isNaN(+bulkPct) || +bulkPct <= 0) { showToast("Enter a valid %","error"); return; }
    const pct = +bulkPct / 100;
    onProducts(products.map(p => {
      const np = bulkMode==="increase"
        ? Math.round(p.pricePerBag * (1+pct))
        : Math.round(p.pricePerBag * (1-pct));
      const hist = [...(p.priceHistory||[]), { price:p.pricePerBag, date:today(), note:`Bulk ${bulkMode} ${bulkPct}%` }];
      return { ...p, pricePerBag:Math.max(1,np), priceHistory:hist };
    }));
    setBulkPct(""); setShowBulk(false);
    showToast(`All prices ${bulkMode}d by ${bulkPct}%`);
  };

  const histProduct = products.find(p=>p.id===historyId);

  return (
    <div>
      {/* Header row */}
      <div style={{ ...S.row, justifyContent:"space-between", marginBottom:12 }}>
        <Btn label="Add Product" onClick={onAddProduct} color="#3b82f6" icon="plus" small/>
        <Btn label={showBulk?"Cancel Bulk":"Bulk Adjust"} onClick={()=>setShowBulk(v=>!v)} color="#f59e0b" variant="ghost" icon="kpi" small/>
      </div>

      {/* Bulk price update panel */}
      {showBulk && (
        <div style={{ ...S.card, marginBottom:14, border:"1px solid #f59e0b40", background:"#f59e0b08" }}>
          <p style={{ color:"#f59e0b", fontSize:12, fontWeight:800, marginBottom:12 }}>📦 Bulk Price Adjustment — All Products</p>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
            {["increase","decrease"].map(m=>(
              <button key={m} onClick={()=>setBulkMode(m)} style={{ padding:"9px", background:bulkMode===m?(m==="increase"?"#10b981":"#ef4444"):"#060b14", border:`1px solid ${bulkMode===m?(m==="increase"?"#10b981":"#ef4444"):"#1a2540"}`, borderRadius:9, color:bulkMode===m?"#fff":"#475569", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
                <I n={m==="increase"?"trend_up":"trend_dn"} s={13}/>{m==="increase"?"Increase":"Decrease"}
              </button>
            ))}
          </div>
          <Field label={`Percentage to ${bulkMode} (%)`} value={bulkPct} onChange={setBulkPct} type="number" placeholder="e.g. 10"/>
          {bulkPct && !isNaN(+bulkPct) && +bulkPct > 0 && (
            <div style={{ background:"#060b14", borderRadius:9, padding:10, marginBottom:10 }}>
              <p style={{ color:"#64748b", fontSize:10, fontWeight:700, textTransform:"uppercase", marginBottom:6 }}>Preview</p>
              {products.map(p=>{
                const np = bulkMode==="increase" ? Math.round(p.pricePerBag*(1 + +bulkPct/100)) : Math.round(p.pricePerBag*(1 - +bulkPct/100));
                const diff = np - p.pricePerBag;
                return (
                  <div key={p.id} style={{ ...S.row, justifyContent:"space-between", marginBottom:5 }}>
                    <div style={{ ...S.row, gap:6 }}>
                      <div style={{ width:7,height:7,borderRadius:"50%",background:p.color }}/>
                      <span style={{ color:"#cbd5e1", fontSize:12 }}>{p.name}</span>
                    </div>
                    <div style={{ ...S.row, gap:8 }}>
                      <span style={{ color:"#475569", fontSize:11 }}>GHS {p.pricePerBag}</span>
                      <span style={{ color:"#334155", fontSize:11 }}>→</span>
                      <span style={{ color:diff>0?"#10b981":"#ef4444", fontSize:12, fontWeight:800 }}>GHS {Math.max(1,np)}</span>
                      <span style={{ color:diff>0?"#10b981":"#ef4444", fontSize:10 }}>({diff>0?"+":""}{diff})</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <Btn label={`Apply ${bulkMode} to All`} onClick={applyBulk} color={bulkMode==="increase"?"#10b981":"#ef4444"} full icon="check"/>
        </div>
      )}

      {/* Product cards */}
      {products.map(p => {
        const expanded = expandedId===p.id;
        const totalStock = stores.reduce((a,s)=>(data[s.id]?.inventory[p.id]?.stock||0)+a,0);
        const totalSold  = stores.reduce((a,s)=>(data[s.id]?.inventory[p.id]?.sold||0)+a,0);
        const totalVal   = totalStock * p.pricePerBag;
        const prevPrice  = p.priceHistory?.length ? p.priceHistory[p.priceHistory.length-1].price : null;
        const priceDiff  = prevPrice ? p.pricePerBag - prevPrice : 0;

        return (
          <div key={p.id} style={{ ...S.card, marginBottom:10, border:`1px solid ${expanded?p.color+"60":"#1a2540"}`, transition:"border 0.2s" }}>
            {/* Top row */}
            <div style={{ ...S.row, justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ ...S.row, gap:10 }}>
                <div style={{ width:38,height:38,borderRadius:10,background:p.color+"22",display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <div style={{ width:14,height:14,borderRadius:"50%",background:p.color }}/>
                </div>
                <div>
                  <div style={{ color:"#f1f5f9", fontSize:14, fontWeight:800 }}>{p.name}</div>
                  <div style={{ ...S.row, gap:6, marginTop:2 }}>
                    <span style={{ color:p.color, fontSize:14, fontWeight:900 }}>GHS {p.pricePerBag}</span>
                    <span style={{ color:"#334155", fontSize:11 }}>/bag</span>
                    {prevPrice && priceDiff!==0 && (
                      <span style={{ color:priceDiff>0?"#10b981":"#ef4444", fontSize:10, fontWeight:700, background:priceDiff>0?"#10b98118":"#ef444418", padding:"1px 6px", borderRadius:10 }}>
                        {priceDiff>0?"+":""}{priceDiff}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ ...S.row, gap:5 }}>
                <button onClick={()=>setHistoryId(p.id)} style={{ background:"#1a2540", border:"none", borderRadius:7, padding:6, color:"#f59e0b", cursor:"pointer", display:"flex", title:"Price history" }}><I n="report" s={13}/></button>
                <button onClick={()=>onEditProduct(p)} style={{ background:"#1a2540", border:"none", borderRadius:7, padding:6, color:"#94a3b8", cursor:"pointer", display:"flex" }}><I n="edit" s={13}/></button>
                <button onClick={()=>onDelProduct(p.id)} style={{ background:"#ef444418", border:"none", borderRadius:7, padding:6, color:"#ef4444", cursor:"pointer", display:"flex" }}><I n="trash" s={13}/></button>
              </div>
            </div>

            {/* Stats row */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, marginBottom:10 }}>
              {[["Total Stock",fmtN(totalStock)+" bags","#3b82f6"],["Total Sold",fmtN(totalSold)+" bags","#10b981"],["Stock Value",fmtK(totalVal),"#f59e0b"]].map(([l,v,c])=>(
                <div key={l} style={{ background:"#060b14", borderRadius:8, padding:"7px 8px" }}>
                  <div style={{ color:c, fontSize:11, fontWeight:800 }}>{v}</div>
                  <div style={{ color:"#334155", fontSize:9 }}>{l}</div>
                </div>
              ))}
            </div>

            {/* Quick ± adjust buttons */}
            <div style={{ ...S.row, gap:6, marginBottom:10 }}>
              <span style={{ color:"#475569", fontSize:11, fontWeight:600, marginRight:4 }}>Quick adjust:</span>
              {[-50,-10,-5,+5,+10,+50].map(d=>(
                <button key={d} onClick={()=>quickAdjust(p,d)} style={{ padding:"5px 9px", background:d>0?"#10b98118":"#ef444418", border:`1px solid ${d>0?"#10b98130":"#ef444430"}`, borderRadius:7, color:d>0?"#10b981":"#ef4444", fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
                  {d>0?"+":""}{d}
                </button>
              ))}
            </div>

            {/* Expand / set exact price */}
            <button onClick={()=>setExpandedId(expanded?null:p.id)} style={{ width:"100%", padding:"8px", background:"#060b14", border:"1px solid #1a2540", borderRadius:9, color:expanded?p.color:"#475569", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
              <I n="edit" s={12}/>{expanded?"Cancel":"Set Exact Price"}
            </button>

            {expanded && (
              <div style={{ marginTop:10, padding:12, background:"#060b14", borderRadius:10, border:`1px solid ${p.color}30` }}>
                <p style={{ color:p.color, fontSize:11, fontWeight:700, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.06em" }}>Set New Price for {p.name}</p>
                <div style={{ ...S.row, gap:8, marginBottom:8 }}>
                  <div style={{ flex:1 }}>
                    <Field label="New Price (GHS)" value={inlinePrice[p.id]||""} onChange={v=>setInlinePrice(x=>({...x,[p.id]:v}))} type="number" placeholder={`Current: GHS ${p.pricePerBag}`}/>
                  </div>
                </div>
                <Field label="Reason / Note" value={priceNote[p.id]||""} onChange={v=>setPriceNote(x=>({...x,[p.id]:v}))} placeholder="e.g. Supplier increase, Season rate"/>
                {inlinePrice[p.id] && !isNaN(+inlinePrice[p.id]) && (
                  <div style={{ ...S.row, gap:8, padding:"8px 12px", background:"#1a2540", borderRadius:8, marginBottom:10 }}>
                    <span style={{ color:"#64748b", fontSize:12 }}>Change:</span>
                    <span style={{ color:"#475569", fontSize:12 }}>GHS {p.pricePerBag}</span>
                    <span style={{ color:"#334155" }}>→</span>
                    <span style={{ color:+inlinePrice[p.id]>p.pricePerBag?"#10b981":"#ef4444", fontSize:14, fontWeight:900 }}>GHS {inlinePrice[p.id]}</span>
                    <span style={{ color:+inlinePrice[p.id]>p.pricePerBag?"#10b981":"#ef4444", fontSize:11 }}>
                      ({+inlinePrice[p.id]-p.pricePerBag>0?"+":""}{+inlinePrice[p.id]-p.pricePerBag})
                    </span>
                  </div>
                )}
                <Btn label="Confirm New Price" onClick={()=>applyPrice(p, inlinePrice[p.id], priceNote[p.id])} color={p.color} full icon="check"/>
              </div>
            )}

            {/* Per-store balance grid */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:5, marginTop:10 }}>
              {stores.map(s=>{ const inv=data[s.id]?.inventory[p.id]||{balance:0};
                return <div key={s.id} style={{ background:"#060b14", borderRadius:7, padding:"5px 7px" }}><div style={{ color:s.color, fontSize:11, fontWeight:700 }}>{s.name}</div><div style={{ color:"#334155", fontSize:10 }}>{fmtN(inv.balance)} bags left</div></div>;
              })}
            </div>
          </div>
        );
      })}

      {/* Price History Modal */}
      {histProduct && (
        <Modal title={`${histProduct.name} — Price History`} onClose={()=>setHistoryId(null)}>
          <div style={{ ...S.row, justifyContent:"space-between", padding:"10px 14px", background:"#060b14", borderRadius:10, marginBottom:12 }}>
            <span style={{ color:"#94a3b8", fontSize:13 }}>Current Price</span>
            <span style={{ color:histProduct.color, fontSize:18, fontWeight:900 }}>GHS {histProduct.pricePerBag}/bag</span>
          </div>
          {(!histProduct.priceHistory||histProduct.priceHistory.length===0) && (
            <p style={{ color:"#334155", fontSize:12, textAlign:"center", padding:16 }}>No price history yet.</p>
          )}
          {[...(histProduct.priceHistory||[])].reverse().map((h,i)=>(
            <div key={i} style={{ ...S.row, gap:10, padding:"11px 14px", background:"#060b14", borderRadius:10, marginBottom:8 }}>
              <div style={{ width:8,height:8,borderRadius:"50%",background:histProduct.color,flexShrink:0,marginTop:2 }}/>
              <div style={{ flex:1 }}>
                <div style={{ ...S.row, justifyContent:"space-between" }}>
                  <span style={{ color:"#cbd5e1", fontSize:13, fontWeight:700 }}>GHS {h.price}/bag</span>
                  <span style={{ color:"#334155", fontSize:11 }}>{h.date}</span>
                </div>
                <div style={{ color:"#475569", fontSize:11, marginTop:2 }}>{h.note||"—"}</div>
              </div>
            </div>
          ))}
        </Modal>
      )}
    </div>
  );
}

// ── ADMIN PANEL ───────────────────────────────────────────────────────────────
function AdminPanel({ stores, products, data, onStores, onProducts, onData, showToast }) {
  const [section, setSection] = useState("stores");
  const [modal, setModal]     = useState(null);
  const [form, setForm]       = useState({});
  const [editId, setEditId]   = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const F = (k,v) => setForm(f=>({...f,[k]:v}));
  const close = () => { setModal(null); setForm({}); setEditId(null); };

  const saveStore = () => {
    if(!form.name?.trim()) return;
    if(editId){ onStores(stores.map(s=>s.id===editId?{...s,...form}:s)); showToast("Store updated"); }
    else {
      const ns={ id:uid(), name:form.name.trim(), location:form.location||form.name, color:STORE_COLORS[stores.length%STORE_COLORS.length], manager:form.manager||"Store Manager" };
      onStores([...stores,ns]);
      const inv={}; products.forEach(p=>{ inv[p.id]={stock:0,sold:0,balance:0}; });
      onData({...data,[ns.id]:{inventory:inv,deposits:[],expenditures:[],income:[]}});
      showToast("Store added");
    }
    close();
  };
  const delStore = id => { onStores(stores.filter(s=>s.id!==id)); const d={...data}; delete d[id]; onData(d); showToast("Deleted"); setConfirmDel(null); };

  const saveProd = () => {
    if(!form.name?.trim()||!form.pricePerBag) return;
    if(editId){ onProducts(products.map(p=>p.id===editId?{...p,name:form.name.trim(),pricePerBag:+form.pricePerBag,unit:form.unit||"50kg bag"}:p)); showToast("Product updated"); }
    else {
      const np={ id:uid(), name:form.name.trim(), pricePerBag:+form.pricePerBag, color:PRODUCT_COLORS[products.length%PRODUCT_COLORS.length], unit:form.unit||"50kg bag" };
      onProducts([...products,np]);
      const d={...data}; stores.forEach(s=>{ if(d[s.id]) d[s.id].inventory[np.id]={stock:0,sold:0,balance:0}; }); onData(d);
      showToast("Product added to all stores");
    }
    close();
  };
  const delProd = id => { onProducts(products.filter(p=>p.id!==id)); const d={...data}; stores.forEach(s=>{ if(d[s.id]?.inventory) delete d[s.id].inventory[id]; }); onData(d); showToast("Deleted"); setConfirmDel(null); };

  return (
    <div>
      <div style={{ ...S.row, gap:8, marginBottom:18 }}>
        <div style={{ width:36, height:36, borderRadius:10, background:"#a855f722", display:"flex", alignItems:"center", justifyContent:"center" }}><I n="admin" s={17} c="#a855f7"/></div>
        <div>
          <h2 style={{ color:"#f1f5f9", fontSize:18, fontWeight:900 }}>Admin Panel</h2>
          <p style={{ color:"#475569", fontSize:12 }}>Manage stores, products & settings</p>
        </div>
      </div>
      <div style={{ display:"flex", gap:6, marginBottom:16 }}>
        {[{id:"stores",label:"Stores",icon:"store"},{id:"products",label:"Products",icon:"product"},{id:"pins",label:"PINs",icon:"lock"}].map(b=>(
          <button key={b.id} onClick={()=>setSection(b.id)} style={{ flex:1, padding:"9px 6px", background:section===b.id?"#a855f7":"#0d1526", border:`1px solid ${section===b.id?"#a855f7":"#1a2540"}`, borderRadius:10, color:section===b.id?"#fff":"#475569", fontSize:11, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:5, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
            <I n={b.icon} s={13}/>{b.label}
          </button>
        ))}
      </div>

      {section==="stores"&&(
        <div>
          <Btn label="Add New Store" onClick={()=>{ setForm({name:"",location:"",manager:"Store Manager"}); setModal("store"); }} color="#10b981" full icon="plus"/>
          <div style={{ marginTop:12 }}>
            {stores.map(s=>(
              <div key={s.id} style={{ ...S.card, marginBottom:10, border:`1px solid ${s.color}30` }}>
                <div style={{ ...S.row, justifyContent:"space-between" }}>
                  <div style={{ ...S.row, gap:10 }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:s.color+"22", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <span style={{ color:s.color, fontSize:15, fontWeight:900 }}>{s.name[0]}</span>
                    </div>
                    <div><div style={{ color:"#f1f5f9", fontSize:14, fontWeight:800 }}>{s.name}</div><div style={{ color:"#475569", fontSize:11 }}>{s.location} · {s.manager}</div></div>
                  </div>
                  <div style={{ ...S.row, gap:5 }}>
                    <button onClick={()=>{ setEditId(s.id); setForm({name:s.name,location:s.location,manager:s.manager}); setModal("store"); }} style={{ background:"#1a2540", border:"none", borderRadius:7, padding:6, color:"#94a3b8", cursor:"pointer", display:"flex" }}><I n="edit" s={13}/></button>
                    <button onClick={()=>setConfirmDel({type:"store",id:s.id})} style={{ background:"#ef444418", border:"none", borderRadius:7, padding:6, color:"#ef4444", cursor:"pointer", display:"flex" }}><I n="trash" s={13}/></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section==="products"&&(
        <ProductPriceManager products={products} onProducts={onProducts} stores={stores} data={data} showToast={showToast} onAddProduct={()=>{ setForm({name:"",pricePerBag:"",unit:"50kg bag"}); setModal("product"); }} onDelProduct={id=>setConfirmDel({type:"product",id})} onEditProduct={p=>{ setEditId(p.id); setForm({name:p.name,pricePerBag:p.pricePerBag,unit:p.unit}); setModal("product"); }} />
      )}

      {section==="pins"&&(
        <div style={S.card}>
          <p style={{ color:"#a855f7", fontSize:13, fontWeight:800, marginBottom:14 }}>🔐 Access PINs</p>
          {[["Staff PIN","1234","#10b981"],["Admin PIN","0000","#a855f7"]].map(([l,v,c])=>(
            <div key={l} style={{ ...S.row, justifyContent:"space-between", padding:"12px 14px", background:"#060b14", borderRadius:10, marginBottom:8 }}>
              <span style={{ color:"#94a3b8", fontSize:13 }}>{l}</span>
              <div style={{ ...S.row, gap:8 }}><span style={{ color:c, fontSize:16, fontWeight:900, letterSpacing:"0.2em" }}>{v}</span><Badge label="ACTIVE" color={c}/></div>
            </div>
          ))}
          <div style={{ ...S.row, gap:8, marginTop:12, padding:12, background:"#f59e0b12", borderRadius:10, border:"1px solid #f59e0b25" }}>
            <I n="warn" s={15} c="#f59e0b"/><p style={{ color:"#fbbf24", fontSize:11, lineHeight:1.5 }}>PIN management will be available in a future update.</p>
          </div>
        </div>
      )}

      {modal==="store"&&<Modal title={editId?"Edit Store":"Add Store"} onClose={close}><Field label="Store Name" value={form.name||""} onChange={v=>F("name",v)} placeholder="e.g. Tumu"/><Field label="Location" value={form.location||""} onChange={v=>F("location",v)} placeholder="e.g. Tumu, Upper West"/><Field label="Manager Name" value={form.manager||""} onChange={v=>F("manager",v)} placeholder="e.g. John Doe"/><Btn label={editId?"Save Changes":"Add Store"} onClick={saveStore} color="#10b981" full icon="check"/></Modal>}
      {modal==="product"&&<Modal title={editId?"Edit Product":"Add Product"} onClose={close}><Field label="Product Name" value={form.name||""} onChange={v=>F("name",v)} placeholder="e.g. CAN, Urea"/><Field label="Price per Bag (GHS)" type="number" value={form.pricePerBag||""} onChange={v=>F("pricePerBag",v)} placeholder="e.g. 380"/><Field label="Unit" value={form.unit||""} onChange={v=>F("unit",v)} placeholder="e.g. 50kg bag"/><Btn label={editId?"Save Changes":"Add Product"} onClick={saveProd} color="#3b82f6" full icon="check"/></Modal>}
      {confirmDel&&<ConfirmModal msg={`Delete this ${confirmDel.type}? All data will be lost.`} onConfirm={()=>confirmDel.type==="store"?delStore(confirmDel.id):delProd(confirmDel.id)} onCancel={()=>setConfirmDel(null)}/>}
    </div>
  );
}

// ── AI ASSISTANT ──────────────────────────────────────────────────────────────
function AIAssistant({ stores, products, data, onClose }) {
  const [messages, setMessages] = useState([
    { role:"assistant", text:"👋 Hi! I'm your AgroTrack AI assistant. Ask me anything about your stores, sales, inventory, or finances — I'll answer using your real business data." }
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const buildContext = () => {
    const lines = ["=== AGROTRACK BUSINESS DATA ==="];
    stores.forEach(s => {
      lines.push(`\n--- Store: ${s.name} (${s.location}, Manager: ${s.manager}) ---`);
      products.forEach(p => {
        const inv = data[s.id]?.inventory[p.id] || {};
        lines.push(`  ${p.name}: stock=${inv.stock||0} bags, sold=${inv.sold||0} bags, balance=${inv.balance||0} bags, price=GHS ${p.pricePerBag}/bag, stock_value=GHS ${((inv.stock||0)*p.pricePerBag).toLocaleString()}, sales_value=GHS ${((inv.sold||0)*p.pricePerBag).toLocaleString()}`);
      });
      const dep = (data[s.id]?.deposits||[]).reduce((a,d)=>a+d.amount,0);
      const exp = (data[s.id]?.expenditures||[]).reduce((a,d)=>a+d.amount,0);
      const inc = (data[s.id]?.income||[]).reduce((a,d)=>a+d.amount,0);
      lines.push(`  Deposits: GHS ${dep.toLocaleString()}, Expenses: GHS ${exp.toLocaleString()}, Income: GHS ${inc.toLocaleString()}, Net: GHS ${(dep+inc-exp).toLocaleString()}`);
    });
    lines.push(`\n--- Products & Prices ---`);
    products.forEach(p => lines.push(`  ${p.name}: GHS ${p.pricePerBag}/bag (${p.unit})`));
    return lines.join("\n");
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(m => [...m, { role:"user", text:userMsg }]);
    setLoading(true);
    try {
      const context = buildContext();
      const history = messages.filter(m=>m.role!=="assistant"||messages.indexOf(m)>0).map(m=>({ role:m.role==="assistant"?"assistant":"user", content:m.text }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:800,
          system:`You are AgroTrack AI, a smart business assistant for a fertilizer distribution company in Ghana. You have access to the company's real-time business data below. Answer questions clearly and concisely. Use GHS currency. Be helpful, specific, and cite actual numbers from the data when relevant. Keep answers under 150 words unless a detailed breakdown is needed.\n\n${context}`,
          messages:[...history, { role:"user", content:userMsg }]
        })
      });
      const d = await res.json();
      const reply = d.content?.find(c=>c.type==="text")?.text || "Sorry, I couldn't process that. Please try again.";
      setMessages(m => [...m, { role:"assistant", text:reply }]);
    } catch(e) {
      setMessages(m => [...m, { role:"assistant", text:"⚠️ Connection error. Please check your internet and try again." }]);
    }
    setLoading(false);
  };

  const suggestions = [
    "Which store has the highest sales?",
    "What's the total value of all stock?",
    "Which product sells the most?",
    "Show me a summary of all expenses",
    "Which store has the lowest balance?",
    "What's the profit margin across stores?",
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      {/* Suggestion chips */}
      {messages.length <= 1 && (
        <div style={{ marginBottom:14 }}>
          <p style={{ color:"#475569", fontSize:11, fontWeight:700, marginBottom:8, textTransform:"uppercase", letterSpacing:"0.06em" }}>Quick questions</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {suggestions.map(s=>(
              <button key={s} onClick={()=>{ setInput(s); }} style={{ padding:"6px 10px", background:"#10b98118", border:"1px solid #10b98130", borderRadius:20, color:"#10b981", fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{s}</button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", marginBottom:12, maxHeight:380 }}>
        {messages.map((m,i) => (
          <div key={i} style={{ marginBottom:12, display:"flex", flexDirection:"column", alignItems:m.role==="user"?"flex-end":"flex-start" }}>
            <div style={{ maxWidth:"85%", padding:"10px 14px", background:m.role==="user"?"linear-gradient(135deg,#10b981,#059669)":"#0d1526", borderRadius:m.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px", border:m.role==="assistant"?"1px solid #1a2540":"none" }}>
              <p style={{ color:m.role==="user"?"#fff":"#e2e8f0", fontSize:13, lineHeight:1.6, margin:0, fontFamily:"'Plus Jakarta Sans', sans-serif", whiteSpace:"pre-wrap" }}>{m.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:"#0d1526", border:"1px solid #1a2540", borderRadius:"16px 16px 16px 4px", maxWidth:"60%" }}>
            {[0,1,2].map(i=><div key={i} style={{ width:6,height:6,borderRadius:"50%",background:"#10b981",animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite`,opacity:0.7 }}/>)}
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div style={{ ...S.row, gap:8 }}>
        <input
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&send()}
          placeholder="Ask about your business data..."
          style={{ ...S.input, flex:1 }}
        />
        <button onClick={send} disabled={loading||!input.trim()} style={{ width:42,height:42,background:input.trim()?"linear-gradient(135deg,#10b981,#059669)":"#1a2540",border:"none",borderRadius:10,color:"#fff",cursor:input.trim()?"pointer":"default",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
          <I n="send" s={16}/>
        </button>
      </div>
      <style>{`@keyframes pulse{0%,100%{transform:scale(1);opacity:0.7}50%{transform:scale(1.4);opacity:1}}`}</style>
    </div>
  );
}

// ── SEARCH ────────────────────────────────────────────────────────────────────
function SearchPage({ stores, products, data, onOpenStore }) {
  const [query, setQuery]   = useState("");
  const [filter, setFilter] = useState("all");

  const q = query.toLowerCase().trim();

  const results = [];
  if (q.length >= 1) {
    stores.forEach(s => {
      // Store match
      if (s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)) {
        results.push({ type:"store", store:s, label:s.name, sub:s.location, color:s.color });
      }
      // Product inventory match
      products.forEach(p => {
        if (p.name.toLowerCase().includes(q)) {
          const inv = data[s.id]?.inventory[p.id]||{};
          results.push({ type:"inventory", store:s, product:p, label:`${p.name} @ ${s.name}`, sub:`${inv.balance||0} bags left · GHS ${p.pricePerBag}/bag`, color:p.color });
        }
      });
      // Deposit match
      (data[s.id]?.deposits||[]).forEach(d => {
        if (d.name.toLowerCase().includes(q)||d.note?.toLowerCase().includes(q)) {
          results.push({ type:"deposit", store:s, label:d.name, sub:`${s.name} · ${d.date} · GHS ${d.amount.toLocaleString()}`, color:"#a855f7" });
        }
      });
      // Expense match
      (data[s.id]?.expenditures||[]).forEach(e => {
        if (e.description.toLowerCase().includes(q)||e.note?.toLowerCase().includes(q)) {
          results.push({ type:"expense", store:s, label:e.description, sub:`${s.name} · ${e.date} · GHS ${e.amount.toLocaleString()}`, color:"#ef4444" });
        }
      });
      // Income match
      (data[s.id]?.income||[]).forEach(inc => {
        if (inc.description.toLowerCase().includes(q)||inc.note?.toLowerCase().includes(q)) {
          results.push({ type:"income", store:s, label:inc.description, sub:`${s.name} · ${inc.date} · GHS ${inc.amount.toLocaleString()}`, color:"#06b6d4" });
        }
      });
    });
  }

  const filtered = filter==="all" ? results : results.filter(r=>r.type===filter);
  const typeIcon = { store:"store", inventory:"bag", deposit:"deposit", expense:"expense", income:"income" };
  const typeLabel = { all:"All", store:"Stores", inventory:"Inventory", deposit:"Deposits", expense:"Expenses", income:"Income" };

  return (
    <div>
      <div style={{ marginBottom:18 }}>
        <h2 style={{ color:"#f1f5f9", fontSize:20, fontWeight:900, marginBottom:2 }}>Search</h2>
        <p style={{ color:"#475569", fontSize:12 }}>Search across all stores, products & records</p>
      </div>
      {/* Search input */}
      <div style={{ ...S.row, gap:8, marginBottom:14 }}>
        <div style={{ flex:1, position:"relative" }}>
          <div style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }}><I n="search" s={16} c="#475569"/></div>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search stores, products, deposits..." style={{ ...S.input, paddingLeft:38 }} autoFocus/>
        </div>
        {query && <button onClick={()=>setQuery("")} style={{ background:"#1a2540", border:"none", borderRadius:9, padding:"10px 12px", color:"#94a3b8", cursor:"pointer", display:"flex" }}><I n="close" s={15}/></button>}
      </div>

      {/* Filter pills */}
      <div style={{ display:"flex", gap:5, marginBottom:14, overflowX:"auto", paddingBottom:2 }}>
        {Object.keys(typeLabel).map(t=>(
          <button key={t} onClick={()=>setFilter(t)} style={{ padding:"5px 12px", background:filter===t?"#10b981":"#0d1526", border:`1px solid ${filter===t?"#10b981":"#1a2540"}`, borderRadius:20, color:filter===t?"#fff":"#475569", fontSize:11, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
            {typeLabel[t]}{t!=="all"&&results.filter(r=>r.type===t).length>0&&<span style={{ marginLeft:4, background:"rgba(255,255,255,0.2)", borderRadius:10, padding:"1px 5px", fontSize:9 }}>{results.filter(r=>r.type===t).length}</span>}
          </button>
        ))}
      </div>

      {/* Results */}
      {!query && (
        <div style={{ ...S.card, textAlign:"center", padding:32 }}>
          <div style={{ marginBottom:12 }}><I n="search" s={32} c="#1a2540"/></div>
          <p style={{ color:"#334155", fontSize:14, fontWeight:600 }}>Start typing to search</p>
          <p style={{ color:"#1a2d45", fontSize:12, marginTop:4 }}>Search across stores, products, deposits, expenses & income</p>
        </div>
      )}
      {query && filtered.length===0 && (
        <div style={{ ...S.card, textAlign:"center", padding:32 }}>
          <p style={{ color:"#334155", fontSize:14 }}>No results for "{query}"</p>
        </div>
      )}
      {filtered.map((r,i) => (
        <div key={i} onClick={()=>r.store&&onOpenStore(r.store)} style={{ ...S.card, marginBottom:8, cursor:r.store?"pointer":"default", border:`1px solid ${r.color}25` }} >
          <div style={{ ...S.row, gap:10 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:r.color+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              <I n={typeIcon[r.type]||"bag"} s={16} c={r.color}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ color:"#f1f5f9", fontSize:13, fontWeight:700 }}>{r.label}</div>
              <div style={{ color:"#475569", fontSize:11, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.sub}</div>
            </div>
            <Badge label={typeLabel[r.type]} color={r.color}/>
          </div>
        </div>
      ))}
      {filtered.length>0&&<p style={{ color:"#334155", fontSize:11, textAlign:"center", marginTop:8 }}>{filtered.length} result{filtered.length!==1?"s":""}</p>}
    </div>
  );
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
function NotificationsPage({ stores, products, data }) {
  const alerts = [];

  // Low stock alerts
  stores.forEach(s => {
    products.forEach(p => {
      const inv = data[s.id]?.inventory[p.id]||{};
      if ((inv.balance||0) < 50 && (inv.stock||0) > 0) {
        alerts.push({ id:`low_${s.id}_${p.id}`, type:"warning", title:`Low Stock: ${p.name}`, body:`${s.name} has only ${inv.balance} bags remaining.`, color:"#f59e0b", icon:"warn", time:"Now" });
      }
      if ((inv.balance||0) === 0 && (inv.stock||0) > 0) {
        alerts.push({ id:`out_${s.id}_${p.id}`, type:"critical", title:`Out of Stock: ${p.name}`, body:`${s.name} is completely out of ${p.name}.`, color:"#ef4444", icon:"warn", time:"Now" });
      }
    });
  });

  // High sell-through alerts (>90%)
  stores.forEach(s => {
    products.forEach(p => {
      const inv = data[s.id]?.inventory[p.id]||{};
      const pct = inv.stock ? (inv.sold/inv.stock)*100 : 0;
      if (pct >= 90 && inv.stock > 0) {
        alerts.push({ id:`high_${s.id}_${p.id}`, type:"success", title:`High Sales: ${p.name} at ${s.name}`, body:`${Math.round(pct)}% sold — excellent performance!`, color:"#10b981", icon:"trend_up", time:"Today" });
      }
    });
  });

  // Expense vs deposit ratio
  stores.forEach(s => {
    const dep = (data[s.id]?.deposits||[]).reduce((a,d)=>a+d.amount,0);
    const exp = (data[s.id]?.expenditures||[]).reduce((a,d)=>a+d.amount,0);
    if (exp > dep * 0.6) {
      alerts.push({ id:`exp_${s.id}`, type:"warning", title:`High Expenses: ${s.name}`, body:`Expenses (GHS ${exp.toLocaleString()}) are ${Math.round((exp/dep)*100)}% of deposits.`, color:"#f59e0b", icon:"expense", time:"This week" });
    }
  });

  // General info
  const totalStores = stores.length;
  const totalProducts = products.length;
  alerts.push({ id:"info_1", type:"info", title:"System Active", body:`Monitoring ${totalStores} stores and ${totalProducts} products.`, color:"#3b82f6", icon:"kpi", time:"Always" });

  const critical = alerts.filter(a=>a.type==="critical");
  const warnings = alerts.filter(a=>a.type==="warning");
  const successes = alerts.filter(a=>a.type==="success");
  const infos     = alerts.filter(a=>a.type==="info");

  const Section = ({ title, items, color }) => items.length===0?null:(
    <div style={{ marginBottom:18 }}>
      <div style={{ ...S.row, gap:7, marginBottom:10 }}>
        <div style={{ width:8,height:8,borderRadius:"50%",background:color }}/>
        <p style={{ color:"#94a3b8", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em" }}>{title} <span style={{ color:color, fontWeight:900 }}>{items.length}</span></p>
      </div>
      {items.map(a=>(
        <div key={a.id} style={{ ...S.card, marginBottom:8, border:`1px solid ${a.color}30`, background:`${a.color}08` }}>
          <div style={{ ...S.row, gap:10 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:a.color+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              <I n={a.icon} s={16} c={a.color}/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#f1f5f9", fontSize:13, fontWeight:700 }}>{a.title}</div>
              <div style={{ color:"#64748b", fontSize:11, marginTop:2, lineHeight:1.4 }}>{a.body}</div>
            </div>
            <span style={{ color:"#334155", fontSize:10, flexShrink:0 }}>{a.time}</span>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom:18 }}>
        <h2 style={{ color:"#f1f5f9", fontSize:20, fontWeight:900, marginBottom:2 }}>Notifications</h2>
        <p style={{ color:"#475569", fontSize:12 }}>{alerts.length} active alert{alerts.length!==1?"s":""} · Auto-generated from your data</p>
      </div>
      {critical.length===0&&warnings.length===0&&(
        <div style={{ ...S.card, ...S.row, gap:10, marginBottom:14, background:"#10b98110", border:"1px solid #10b98130" }}>
          <I n="check" s={20} c="#10b981"/>
          <p style={{ color:"#10b981", fontSize:13, fontWeight:700 }}>All stores are running smoothly!</p>
        </div>
      )}
      <Section title="Critical" items={critical} color="#ef4444"/>
      <Section title="Warnings" items={warnings} color="#f59e0b"/>
      <Section title="Good News" items={successes} color="#10b981"/>
      <Section title="Info" items={infos} color="#3b82f6"/>
    </div>
  );
}

// ── EXPORT ────────────────────────────────────────────────────────────────────
function ExportPage({ stores, products, data }) {
  const [exporting, setExporting] = useState(null);
  const [done, setDone]           = useState(null);

  const buildCSV = (rows, headers) => {
    const lines = [headers.join(",")];
    rows.forEach(r => lines.push(r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")));
    return lines.join("\n");
  };

  const download = (content, filename, mime) => {
    const blob = new Blob([content], { type:mime });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const exportInventoryCSV = () => {
    setExporting("inventory");
    const rows = [];
    stores.forEach(s => {
      products.forEach(p => {
        const inv = data[s.id]?.inventory[p.id]||{};
        rows.push([s.name, s.location, p.name, p.pricePerBag, p.unit, inv.stock||0, inv.sold||0, inv.balance||0, ((inv.stock||0)*p.pricePerBag).toFixed(2), ((inv.sold||0)*p.pricePerBag).toFixed(2), (((inv.balance||0)*p.pricePerBag)).toFixed(2)]);
      });
    });
    download(buildCSV(rows,["Store","Location","Product","Price/Bag (GHS)","Unit","Stock","Sold","Balance","Stock Value","Sales Value","Balance Value"]), `AgroTrack_Inventory_${today()}.csv`, "text/csv");
    setTimeout(()=>{ setExporting(null); setDone("inventory"); setTimeout(()=>setDone(null),2500); }, 800);
  };

  const exportDepositsCSV = () => {
    setExporting("deposits");
    const rows = [];
    stores.forEach(s => (data[s.id]?.deposits||[]).forEach(d => rows.push([s.name, d.name, d.amount.toFixed(2), d.date, d.note||""])));
    download(buildCSV(rows,["Store","Depositor","Amount (GHS)","Date","Note"]), `AgroTrack_Deposits_${today()}.csv`, "text/csv");
    setTimeout(()=>{ setExporting(null); setDone("deposits"); setTimeout(()=>setDone(null),2500); }, 800);
  };

  const exportExpensesCSV = () => {
    setExporting("expenses");
    const rows = [];
    stores.forEach(s => (data[s.id]?.expenditures||[]).forEach(e => rows.push([s.name, e.description, e.amount.toFixed(2), e.date, e.note||""])));
    download(buildCSV(rows,["Store","Description","Amount (GHS)","Date","Note"]), `AgroTrack_Expenses_${today()}.csv`, "text/csv");
    setTimeout(()=>{ setExporting(null); setDone("expenses"); setTimeout(()=>setDone(null),2500); }, 800);
  };

  const exportSummaryCSV = () => {
    setExporting("summary");
    const rows = stores.map(s => {
      const sales   = products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.sold||0)*p.pricePerBag+a,0);
      const stockV  = products.reduce((a,p)=>(data[s.id]?.inventory[p.id]?.stock||0)*p.pricePerBag+a,0);
      const dep     = (data[s.id]?.deposits||[]).reduce((a,d)=>a+d.amount,0);
      const exp     = (data[s.id]?.expenditures||[]).reduce((a,d)=>a+d.amount,0);
      const inc     = (data[s.id]?.income||[]).reduce((a,d)=>a+d.amount,0);
      const net     = sales+inc-exp;
      const margin  = sales ? ((net/sales)*100).toFixed(1) : "0";
      return [s.name, s.location, s.manager, stockV.toFixed(2), sales.toFixed(2), dep.toFixed(2), exp.toFixed(2), inc.toFixed(2), net.toFixed(2), margin+"%"];
    });
    download(buildCSV(rows,["Store","Location","Manager","Stock Value","Sales","Deposits","Expenses","Income","Net Revenue","Margin"]), `AgroTrack_Summary_${today()}.csv`, "text/csv");
    setTimeout(()=>{ setExporting(null); setDone("summary"); setTimeout(()=>setDone(null),2500); }, 800);
  };

  const exportPricesCSV = () => {
    setExporting("prices");
    const rows = [];
    products.forEach(p => {
      rows.push([p.name, p.unit, p.pricePerBag, "", "", "Current price"]);
      (p.priceHistory||[]).forEach(h => rows.push([p.name, p.unit, h.price, h.date, h.note||"", "Historical"]));
    });
    download(buildCSV(rows,["Product","Unit","Price (GHS)","Date","Note","Type"]), `AgroTrack_PriceHistory_${today()}.csv`, "text/csv");
    setTimeout(()=>{ setExporting(null); setDone("prices"); setTimeout(()=>setDone(null),2500); }, 800);
  };

  const exportAll = () => {
    exportInventoryCSV(); exportDepositsCSV(); exportExpensesCSV(); exportSummaryCSV(); exportPricesCSV();
  };

  const ExportCard = ({ id, title, desc, color, icon, onClick }) => (
    <div style={{ ...S.card, marginBottom:10, border:`1px solid ${color}25` }}>
      <div style={{ ...S.row, justifyContent:"space-between" }}>
        <div style={{ ...S.row, gap:10 }}>
          <div style={{ width:38,height:38,borderRadius:10,background:color+"22",display:"flex",alignItems:"center",justifyContent:"center" }}>
            <I n={icon} s={17} c={color}/>
          </div>
          <div>
            <div style={{ color:"#f1f5f9", fontSize:13, fontWeight:800 }}>{title}</div>
            <div style={{ color:"#475569", fontSize:11, marginTop:1 }}>{desc}</div>
          </div>
        </div>
        <button onClick={onClick} disabled={exporting===id} style={{ padding:"8px 14px", background:done===id?"#10b981":exporting===id?"#1a2540":`linear-gradient(135deg,${color},${color}bb)`, border:"none", borderRadius:9, color:"#fff", fontSize:11, fontWeight:700, cursor:exporting===id?"wait":"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", gap:5, flexShrink:0 }}>
          {done===id?<><I n="check" s={13}/>Done</>:exporting===id?"...":(<><I n="download" s={13}/>CSV</>)}
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom:18 }}>
        <h2 style={{ color:"#f1f5f9", fontSize:20, fontWeight:900, marginBottom:2 }}>Export Reports</h2>
        <p style={{ color:"#475569", fontSize:12 }}>Download your data as CSV files</p>
      </div>

      <div style={{ ...S.card, marginBottom:16, background:"#10b98110", border:"1px solid #10b98130" }}>
        <div style={{ ...S.row, gap:10, marginBottom:12 }}>
          <I n="spark" s={18} c="#10b981"/>
          <p style={{ color:"#10b981", fontSize:13, fontWeight:800 }}>Export Everything</p>
        </div>
        <p style={{ color:"#64748b", fontSize:12, marginBottom:12, lineHeight:1.5 }}>Download all 5 reports at once — inventory, deposits, expenses, summary & price history.</p>
        <button onClick={exportAll} style={{ width:"100%", padding:"12px", background:"linear-gradient(135deg,#10b981,#059669)", border:"none", borderRadius:10, color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:7 }}>
          <I n="download" s={16}/>Download All Reports
        </button>
      </div>

      <p style={{ color:"#475569", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:12 }}>Individual Reports</p>
      <ExportCard id="summary"   title="Business Summary"   desc="Store-level KPIs, margins & totals"            color="#10b981" icon="kpi"     onClick={exportSummaryCSV}/>
      <ExportCard id="inventory" title="Inventory Report"   desc="All products: stock, sold, values per store"   color="#3b82f6" icon="bag"     onClick={exportInventoryCSV}/>
      <ExportCard id="deposits"  title="Deposits Report"    desc="All bank deposits & MoMo transfers"            color="#a855f7" icon="deposit" onClick={exportDepositsCSV}/>
      <ExportCard id="expenses"  title="Expenses Report"    desc="All expenditures across all stores"            color="#ef4444" icon="expense" onClick={exportExpensesCSV}/>
      <ExportCard id="prices"    title="Price History"      desc="Current prices & full price change history"    color="#f59e0b" icon="money"   onClick={exportPricesCSV}/>

      <div style={{ ...S.card, marginTop:14, background:"#3b82f608", border:"1px solid #3b82f620" }}>
        <div style={{ ...S.row, gap:8 }}>
          <I n="report" s={15} c="#3b82f6"/>
          <p style={{ color:"#64748b", fontSize:11, lineHeight:1.5 }}>CSV files open in Excel, Google Sheets, or any spreadsheet app. Files are named with today's date.</p>
        </div>
      </div>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole]         = useState(null);
  const [stores, setStores]     = useState(INIT_STORES);
  const [products, setProducts] = useState(INIT_PRODUCTS);
  const [data, setData]         = useState(()=>seedData(INIT_STORES,INIT_PRODUCTS));
  const [monthlySales]          = useState(()=>mockMonthlySales(INIT_STORES,INIT_PRODUCTS));
  const [view, setView]         = useState("dashboard");
  const [selStore, setSelStore] = useState(null);
  const [storeMenu, setStoreMenu] = useState(false);
  const [toast, setToast]       = useState(null);
  const [showAI, setShowAI]     = useState(false);
  const toastRef = useRef();

  const showToast = (msg,type="ok") => {
    setToast({msg,type});
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(()=>setToast(null),2500);
  };
  const openStore = s => { setSelStore(s); setView("store"); setStoreMenu(false); };

  // Count alerts for badge
  const alertCount = (() => {
    let n = 0;
    stores.forEach(s => products.forEach(p => {
      const inv = data[s.id]?.inventory[p.id]||{};
      if ((inv.balance||0) < 50 && (inv.stock||0) > 0) n++;
    }));
    return n;
  })();

  if(!role) return <><FontLoader/><Login onLogin={setRole}/></>;

  const NAV = [
    { id:"dashboard",      label:"Overview",  icon:"dashboard" },
    { id:"analytics",      label:"Analytics", icon:"kpi" },
    { id:"search",         label:"Search",    icon:"search" },
    { id:"notifications",  label:"Alerts",    icon:"bell" },
    { id:"export",         label:"Export",    icon:"download" },
    ...(role==="admin"?[{id:"admin",label:"Admin",icon:"admin"}]:[]),
  ];

  const viewLabel = view==="store"&&selStore?selStore.name:NAV.find(n=>n.id===view)?.label||"Overview";

  return (
    <>
      <FontLoader/>
      <div style={S.page}>
        {/* Header */}
        <div style={{ background:"#080e1c", borderBottom:"1px solid #1a2540", padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
          <div style={{ ...S.row, gap:8 }}>
            {view==="store"&&<button onClick={()=>{setView("dashboard");setSelStore(null);}} style={{ background:"none", border:"none", color:"#475569", cursor:"pointer", padding:"4px 4px 4px 0", display:"flex" }}><I n="back" s={20}/></button>}
            <div style={{ ...S.row, gap:8 }}>
              <div style={{ width:30, height:30, borderRadius:9, background:"linear-gradient(135deg,#10b981,#059669)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 12px #10b98130" }}><I n="leaf" s={16} c="#fff"/></div>
              <div><div style={{ color:"#f1f5f9", fontSize:14, fontWeight:900, letterSpacing:"-0.02em" }}>AgroTrack</div><div style={{ color:"#1a2d45", fontSize:10 }}>{viewLabel}</div></div>
            </div>
          </div>
          <div style={{ ...S.row, gap:7 }}>
            {role==="admin"&&<Badge label="ADMIN" color="#a855f7"/>}
            {/* AI button */}
            <button onClick={()=>setShowAI(true)} style={{ ...S.row, gap:4, background:"linear-gradient(135deg,#10b98122,#3b82f622)", border:"1px solid #10b98140", borderRadius:8, padding:"7px 10px", color:"#10b981", cursor:"pointer", fontSize:11, fontWeight:700, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
              <I n="spark" s={13}/>AI
            </button>
            <button onClick={()=>setStoreMenu(!storeMenu)} style={{ ...S.row, gap:4, background:"#0d1526", border:"1px solid #1a2540", borderRadius:8, padding:"7px 10px", color:"#94a3b8", cursor:"pointer", fontSize:11, fontWeight:700, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
              <I n="store" s={13}/>Stores
            </button>
            <button onClick={()=>setRole(null)} style={{ background:"#ef444418", border:"1px solid #ef444330", borderRadius:8, padding:"7px 9px", color:"#ef4444", cursor:"pointer", fontSize:10, fontWeight:700, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>Out</button>
          </div>
        </div>

        {/* Store dropdown */}
        {storeMenu&&(
          <>
            <div style={{ position:"fixed", inset:0, zIndex:150 }} onClick={()=>setStoreMenu(false)}/>
            <div style={{ position:"absolute", top:58, right:16, background:"#0d1526", border:"1px solid #1a2540", borderRadius:14, padding:8, zIndex:200, minWidth:165, boxShadow:"0 16px 40px rgba(0,0,0,0.7)" }}>
              <p style={{ color:"#1a2d45", fontSize:10, fontWeight:700, padding:"4px 8px 6px", textTransform:"uppercase", letterSpacing:"0.06em" }}>Select Store</p>
              {stores.map(s=>(
                <button key={s.id} onClick={()=>openStore(s)} style={{ width:"100%", padding:"9px 12px", background:selStore?.id===s.id?s.color+"22":"none", border:"none", borderRadius:8, color:selStore?.id===s.id?s.color:"#cbd5e1", fontSize:13, fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:selStore?.id===s.id?800:500, cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:9 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:s.color, flexShrink:0 }}/>{s.name}
                </button>
              ))}
            </div>
          </>
        )}

        {/* AI Assistant Modal */}
        {showAI && (
          <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:500, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
            <div style={{ background:"#0d1526", border:"1px solid #1a2540", borderRadius:"20px 20px 0 0", width:"100%", maxWidth:480, height:"78vh", display:"flex", flexDirection:"column", padding:20, boxShadow:"0 -20px 60px rgba(0,0,0,0.7)" }}>
              <div style={{ ...S.row, justifyContent:"space-between", marginBottom:16, flexShrink:0 }}>
                <div style={{ ...S.row, gap:9 }}>
                  <div style={{ width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#10b981,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <I n="spark" s={17} c="#fff"/>
                  </div>
                  <div>
                    <div style={{ color:"#f1f5f9", fontSize:15, fontWeight:900 }}>AgroTrack AI</div>
                    <div style={{ color:"#10b981", fontSize:10, fontWeight:600 }}>● Live · Your data loaded</div>
                  </div>
                </div>
                <button onClick={()=>setShowAI(false)} style={{ background:"#1a2540", border:"none", borderRadius:8, padding:7, color:"#64748b", cursor:"pointer", display:"flex" }}><I n="close" s={16}/></button>
              </div>
              <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }}>
                <AIAssistant stores={stores} products={products} data={data} onClose={()=>setShowAI(false)}/>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div style={{ padding:"16px 16px 88px" }}>
          {view==="dashboard"     && <Dashboard stores={stores} products={products} data={data} monthlySales={monthlySales}/>}
          {view==="store"&&selStore && <StoreDetail store={selStore} products={products} storeData={data[selStore.id]} onUpdate={u=>setData(d=>({...d,[selStore.id]:u}))} isAdmin={role==="admin"} showToast={showToast} monthlySales={monthlySales}/>}
          {view==="analytics"     && <Analytics stores={stores} products={products} data={data} monthlySales={monthlySales}/>}
          {view==="search"        && <SearchPage stores={stores} products={products} data={data} onOpenStore={openStore}/>}
          {view==="notifications" && <NotificationsPage stores={stores} products={products} data={data}/>}
          {view==="export"        && <ExportPage stores={stores} products={products} data={data}/>}
          {view==="admin"&&role==="admin" && <AdminPanel stores={stores} products={products} data={data} onStores={setStores} onProducts={setProducts} onData={setData} showToast={showToast}/>}
        </div>

        {/* Bottom nav — scrollable */}
        <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"#080e1c", borderTop:"1px solid #1a2540", display:"flex", overflowX:"auto", padding:"6px 0 10px" }}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>{setView(n.id);setSelStore(null);}} style={{ flex:"0 0 auto", minWidth:60, padding:"8px 6px", background:"none", border:"none", color:view===n.id?(n.id==="admin"?"#a855f7":n.id==="analytics"?"#f59e0b":n.id==="notifications"?(alertCount>0?"#ef4444":"#10b981"):"#10b981"):"#1e2d45", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3, position:"relative" }}>
              <I n={n.icon} s={20}/>
              {n.id==="notifications"&&alertCount>0&&<div style={{ position:"absolute", top:4, right:10, width:16,height:16,borderRadius:"50%",background:"#ef4444",color:"#fff",fontSize:9,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center" }}>{alertCount}</div>}
              <span style={{ fontSize:9, fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:700, whiteSpace:"nowrap" }}>{n.label}</span>
            </button>
          ))}
          {stores.slice(0,2).map(s=>(
            <button key={s.id} onClick={()=>openStore(s)} style={{ flex:"0 0 auto", minWidth:60, padding:"8px 6px", background:"none", border:"none", color:view==="store"&&selStore?.id===s.id?s.color:"#1e2d45", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
              <I n="store" s={20}/>
              <span style={{ fontSize:9, fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:700 }}>{s.name}</span>
            </button>
          ))}
        </div>

        {toast&&<Toast msg={toast.msg} type={toast.type}/>}
      </div>
    </>
  );
}
