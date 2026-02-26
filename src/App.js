import { useState, useRef, useEffect, useCallback } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

// ─── THEME ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#07070f",
  bgGlass: "rgba(255,255,255,0.03)",
  surface: "#0e0e1a",
  surfaceHover: "#141422",
  border: "#1c1c30",
  borderLight: "#26263d",
  accent: "#7c6aff",
  accentB: "#a78bfa",
  accentGlow: "rgba(124,106,255,0.35)",
  gold: "#f0c060",
  goldGlow: "rgba(240,192,96,0.3)",
  emerald: "#34d399",
  rose: "#f87171",
  text: "#ece8ff",
  muted: "#7878a0",
  dim: "#3a3a58",
  t1: "#7c6aff", t2: "#f0c060", t3: "#34d399", t4: "#f87171", t5: "#fb923c",
};
const TIER_COLORS = [C.t1, C.t2, C.t3, C.t4, C.t5];

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${C.dim}; border-radius: 3px; }

  @keyframes floatUp {
    from { opacity: 0; transform: translateY(30px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; } to { opacity: 1; }
  }
  @keyframes pulse {
    0%,100% { opacity: 0.4; transform: scale(1); }
    50%      { opacity: 0.7; transform: scale(1.05); }
  }
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position: 400px 0; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); } to { transform: rotate(360deg); }
  }
  @keyframes loadBar {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(400%); }
  }
  @keyframes orb {
    0%,100% { transform: translate(0,0) scale(1); }
    33%      { transform: translate(30px,-20px) scale(1.08); }
    66%      { transform: translate(-20px,15px) scale(0.94); }
  }
  @keyframes cardIn {
    from { opacity:0; transform: translateY(20px) scale(0.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  @keyframes glowPulse {
    0%,100% { box-shadow: 0 0 20px ${C.accentGlow}; }
    50%      { box-shadow: 0 0 40px ${C.accentGlow}, 0 0 80px rgba(124,106,255,0.15); }
  }
  @keyframes loginSlide {
    from { opacity:0; transform: translateY(40px) scale(0.96); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  @keyframes particleDrift {
    0%   { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
    10%  { opacity: 1; }
    90%  { opacity: 0.6; }
    100% { transform: translateY(-120vh) translateX(var(--dx)) rotate(720deg); opacity: 0; }
  }
  .float-in { animation: floatUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
  .card-in  { animation: cardIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
  .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; }
  .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.4); }
  button { cursor: pointer; border: none; outline: none; }
  textarea, input { outline: none; }
  textarea:focus, input:focus { border-color: ${C.accent} !important; }
`;

// ─── PARTICLE BACKGROUND ─────────────────────────────────────────────────────
function Particles() {
  const count = 18;
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + Math.random() * 3;
        const left = Math.random() * 100;
        const delay = Math.random() * 12;
        const duration = 10 + Math.random() * 14;
        const dx = (Math.random() - 0.5) * 200;
        const color = [C.accent, C.gold, C.emerald, "#ffffff"][Math.floor(Math.random() * 4)];
        return (
          <div key={i} style={{
            position: "absolute",
            bottom: "-10px",
            left: `${left}%`,
            width: size,
            height: size,
            borderRadius: "50%",
            background: color,
            opacity: 0,
            "--dx": `${dx}px`,
            animation: `particleDrift ${duration}s ${delay}s linear infinite`,
          }} />
        );
      })}
    </div>
  );
}

// ─── AMBIENT ORBS ────────────────────────────────────────────────────────────
function AmbientOrbs() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      {[
        { top: "10%", left: "5%",  size: 500, color: "rgba(124,106,255,0.06)", delay: "0s",   dur: "12s" },
        { top: "60%", right: "5%", size: 400, color: "rgba(240,192,96,0.05)",  delay: "4s",   dur: "15s" },
        { top: "30%", left: "50%", size: 350, color: "rgba(52,211,153,0.04)",  delay: "8s",   dur: "10s" },
      ].map((o, i) => (
        <div key={i} style={{
          position: "absolute",
          top: o.top, left: o.left, right: o.right,
          width: o.size, height: o.size,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${o.color}, transparent 70%)`,
          animation: `orb ${o.dur} ${o.delay} ease-in-out infinite`,
          filter: "blur(40px)",
        }} />
      ))}
    </div>
  );
}

// ─── GOOGLE LOGIN SCREEN ──────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    setLoading(true);
    // In production: wire up Google OAuth with your GOOGLE_CLIENT_ID
    // For demo, we simulate a login after 1.5s
    setTimeout(() => {
      onLogin({
        name: "Demo User",
        email: "demo@gmail.com",
        avatar: null,
      });
    }, 1500);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <AmbientOrbs />
      <Particles />

      <div style={{
        position: "relative",
        zIndex: 1,
        animation: "loginSlide 0.7s cubic-bezier(0.16,1,0.3,1) forwards",
        textAlign: "center",
        padding: "24px",
      }}>
        {/* Logo */}
        <div style={{
          width: 80, height: 80,
          background: `linear-gradient(135deg, ${C.accent}, ${C.gold})`,
          borderRadius: "24px",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "36px",
          margin: "0 auto 24px",
          boxShadow: `0 0 40px ${C.accentGlow}`,
          animation: "glowPulse 3s ease-in-out infinite",
        }}>🧠</div>

        <h1 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "48px",
          fontWeight: 800,
          color: C.text,
          letterSpacing: "-2px",
          marginBottom: "8px",
          background: `linear-gradient(135deg, ${C.text}, ${C.accentB})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>SuperCards</h1>

        <p style={{ color: C.muted, fontSize: "16px", marginBottom: "48px", lineHeight: 1.5 }}>
          AI-powered flashcards from your notes.<br />
          <span style={{ color: C.accent }}>Snap. Generate. Master.</span>
        </p>

        {/* Features strip */}
        <div style={{
          display: "flex", gap: "12px", justifyContent: "center",
          marginBottom: "48px", flexWrap: "wrap",
        }}>
          {[
            { icon: "📸", label: "Camera scan" },
            { icon: "🏆", label: "Multi-tier" },
            { icon: "✏️", label: "Fine-tune" },
          ].map((f, i) => (
            <div key={i} style={{
              background: C.bgGlass,
              border: `1px solid ${C.border}`,
              borderRadius: "40px",
              padding: "8px 16px",
              fontSize: "13px",
              color: C.muted,
              display: "flex", alignItems: "center", gap: "6px",
              backdropFilter: "blur(10px)",
            }}>
              <span>{f.icon}</span> {f.label}
            </div>
          ))}
        </div>

        {/* Google Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="hover-lift"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            background: "#fff",
            color: "#1a1a2e",
            border: "none",
            borderRadius: "14px",
            padding: "16px 32px",
            fontSize: "15px",
            fontWeight: "600",
            fontFamily: "'DM Sans', sans-serif",
            margin: "0 auto",
            minWidth: "240px",
            justifyContent: "center",
            opacity: loading ? 0.8 : 1,
            transition: "opacity 0.2s",
          }}
        >
          {loading ? (
            <>
              <div style={{
                width: 20, height: 20,
                border: "2px solid #e0e0e0",
                borderTopColor: C.accent,
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
              }} />
              Signing in...
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <p style={{ color: C.dim, fontSize: "12px", marginTop: "20px" }}>
          To connect real Google accounts, add your OAuth Client ID to the code
        </p>
      </div>
    </div>
  );
}

// ─── FLASHCARD COMPONENT ──────────────────────────────────────────────────────
function FlashCard({ card, tierColor, onDelete, onUpdate, index }) {
  const [editing, setEditing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [q, setQ] = useState(card.question);
  const [a, setA] = useState(card.answer);

  const save = () => { onUpdate({ ...card, question: q, answer: a }); setEditing(false); };

  return (
    <div
      className="hover-lift card-in"
      style={{
        animationDelay: `${index * 0.06}s`,
        animationFillMode: "both",
        background: C.surface,
        border: `1px solid ${editing ? tierColor : C.border}`,
        borderRadius: "16px",
        overflow: "hidden",
        transition: "border-color 0.2s",
        position: "relative",
      }}
    >
      {/* Top accent line */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${tierColor}, transparent)` }} />

      <div style={{ padding: "16px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <span style={{
            fontSize: "10px", fontWeight: 700, letterSpacing: "1px",
            textTransform: "uppercase", color: tierColor,
            background: `${tierColor}18`, padding: "3px 8px", borderRadius: "20px",
          }}>{card.type}</span>
          <span style={{ fontSize: "11px", color: C.dim }}>#{card.id}</span>
        </div>

        {editing ? (
          <>
            <textarea value={q} onChange={e => setQ(e.target.value)}
              style={{ width:"100%", background: C.bg, border:`1px solid ${C.accent}`, borderRadius:8, color: C.text, padding:"8px", fontSize:13, resize:"vertical", fontFamily:"'DM Sans',sans-serif", marginBottom:6, minHeight:60 }} />
            <textarea value={a} onChange={e => setA(e.target.value)}
              style={{ width:"100%", background: C.bg, border:`1px solid ${C.accent}`, borderRadius:8, color: C.text, padding:"8px", fontSize:13, resize:"vertical", fontFamily:"'DM Sans',sans-serif", minHeight:70 }} />
          </>
        ) : (
          <>
            <p style={{ fontSize:14, fontWeight:600, color: C.text, lineHeight:1.5, marginBottom:10 }}>{card.question}</p>
            {revealed
              ? <p style={{ fontSize:13, color: C.muted, lineHeight:1.6, borderTop:`1px solid ${C.border}`, paddingTop:10 }}>{card.answer}</p>
              : <button onClick={() => setRevealed(true)} style={{ fontSize:12, color: C.accent, background: `${C.accent}15`, border:`1px solid ${C.accent}30`, borderRadius:6, padding:"5px 12px", fontFamily:"'DM Sans',sans-serif" }}>
                  Reveal ↓
                </button>
            }
          </>
        )}
      </div>

      <div style={{ display:"flex", gap:8, padding:"10px 16px", background: C.bg }}>
        {editing ? (
          <>
            <button onClick={save} style={{ flex:1, padding:"7px", borderRadius:8, background:`linear-gradient(135deg,${C.accent},#8b5cf6)`, color:"#fff", fontSize:12, fontWeight:700, fontFamily:"'DM Sans',sans-serif" }}>Save</button>
            <button onClick={() => setEditing(false)} style={{ padding:"7px 14px", borderRadius:8, background: C.surfaceHover, color: C.muted, fontSize:12, border:`1px solid ${C.border}`, fontFamily:"'DM Sans',sans-serif" }}>Cancel</button>
          </>
        ) : (
          <>
            <button onClick={() => { setEditing(true); setRevealed(true); }} style={{ flex:1, padding:"7px", borderRadius:8, background: C.surfaceHover, color: C.text, fontSize:12, border:`1px solid ${C.border}`, fontFamily:"'DM Sans',sans-serif" }}>✏️ Edit</button>
            <button onClick={() => setRevealed(v => !v)} style={{ flex:1, padding:"7px", borderRadius:8, background: C.surfaceHover, color: C.text, fontSize:12, border:`1px solid ${C.border}`, fontFamily:"'DM Sans',sans-serif" }}>{revealed ? "Hide" : "Flip"}</button>
            <button onClick={onDelete} style={{ padding:"7px 12px", borderRadius:8, background:"transparent", color: C.rose, fontSize:12, border:`1px solid ${C.rose}30`, fontFamily:"'DM Sans',sans-serif" }}>✕</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const [imageB64, setImageB64] = useState(null);
  const [context, setContext] = useState("");
  const [numTiers, setNumTiers] = useState(3);
  const [tierLabels, setTierLabels] = useState(["Basic", "Intermediate", "Advanced"]);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [page, setPage] = useState("input"); // input | cards
  const fileRef = useRef();
  const videoRef = useRef();
  const streamRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    setImage(URL.createObjectURL(file));
    const r = new FileReader();
    r.onload = e => setImageB64(e.target.result.split(",")[1]);
    r.readAsDataURL(file);
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = s;
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s; }, 100);
    } catch { setError("Camera access denied."); setShowCamera(false); }
  };

  const capturePhoto = () => {
    const c = document.createElement("canvas");
    c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight;
    c.getContext("2d").drawImage(videoRef.current, 0, 0);
    const url = c.toDataURL("image/jpeg");
    setImage(url); setImageB64(url.split(",")[1]);
    streamRef.current?.getTracks().forEach(t => t.stop());
    setShowCamera(false);
  };

  const handleTierChange = (v) => {
    const n = Math.max(1, Math.min(5, parseInt(v) || 1));
    setNumTiers(n);
    const defaults = ["Basic","Intermediate","Advanced","Expert","Master"];
    setTierLabels(prev => Array.from({length:n}, (_,i) => prev[i] || defaults[i]));
  };

  const generate = async () => {
    if (!image) return setError("Please upload an image or take a photo.");
    setError(""); setLoading(true); setFlashcards([]);

    const tierDesc = tierLabels.slice(0, numTiers).map((l,i) => `Tier ${i+1} (${l})`).join(", ");
    const prompt = `You are a flashcard generator. Analyze the image and create flashcards organized into ${numTiers} tiers: ${tierDesc}.
Context: ${context || "No additional context."}
Rules:
- Generate 3-5 cards per tier at appropriate difficulty
- Decide per-card whether "Q&A" or "Term & Definition" format fits better
- Make questions specific to the actual image content
Return ONLY valid JSON:
{
  "tiers": [
    { "tier": 1, "label": "${tierLabels[0]}", "cards": [{ "type": "Q&A", "question": "...", "answer": "..." }] }
  ]
}`;

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type":"application/json", "Authorization":`Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: "gpt-4o", max_tokens: 3000,
          messages: [{ role:"user", content:[
            { type:"image_url", image_url:{ url:`data:image/jpeg;base64,${imageB64}` } },
            { type:"text", text: prompt }
          ]}]
        })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || "API error"); }
      const data = await res.json();
      const clean = data.choices[0].message.content.replace(/```json|```/g,"").trim();
      const parsed = JSON.parse(clean);
      let id = 1;
      setFlashcards(parsed.tiers.map(t => ({ ...t, cards: t.cards.map(c => ({...c, id: id++})) })));
      setPage("cards");
    } catch(e) { setError(e.message || "Something went wrong."); }
    finally { setLoading(false); }
  };

  const deleteCard = (ti, id) => setFlashcards(prev => prev.map((t,i) => i===ti ? {...t, cards: t.cards.filter(c=>c.id!==id)} : t));
  const updateCard = (ti, updated) => setFlashcards(prev => prev.map((t,i) => i===ti ? {...t, cards: t.cards.map(c=>c.id===updated.id?updated:c)} : t));
  const totalCards = flashcards.reduce((s,t) => s+t.cards.length, 0);

  if (!user) return (
    <div style={{ background: C.bg, minHeight:"100vh" }}>
      <style>{GLOBAL_CSS}</style>
      <LoginScreen onLogin={setUser} />
    </div>
  );

  return (
    <div style={{ background: C.bg, minHeight:"100vh", color: C.text, fontFamily:"'DM Sans',sans-serif", position:"relative" }}>
      <style>{GLOBAL_CSS}</style>
      <AmbientOrbs />
      <Particles />

      {/* Header */}
      <header style={{
        position:"sticky", top:0, zIndex:100,
        borderBottom:`1px solid ${C.border}`,
        background:"rgba(7,7,15,0.85)",
        backdropFilter:"blur(20px)",
        padding:"0 40px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        height:64,
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{
            width:36, height:36, borderRadius:10,
            background:`linear-gradient(135deg,${C.accent},${C.gold})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18, boxShadow:`0 0 16px ${C.accentGlow}`,
          }}>🧠</div>
          <span style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, letterSpacing:"-0.5px",
            background:`linear-gradient(135deg,${C.text},${C.accentB})`,
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          }}>SuperCards</span>
        </div>

        <nav style={{ display:"flex", gap:4 }}>
          {["input","cards"].map(p => (
            <button key={p} onClick={() => setPage(p)} style={{
              padding:"7px 16px", borderRadius:8, fontSize:13, fontWeight:600,
              background: page===p ? `${C.accent}22` : "transparent",
              color: page===p ? C.accent : C.muted,
              border: page===p ? `1px solid ${C.accent}44` : "1px solid transparent",
              fontFamily:"'DM Sans',sans-serif", transition:"all 0.2s",
            }}>{p === "input" ? "📝 Create" : `🗂 Cards ${totalCards > 0 ? `(${totalCards})` : ""}`}</button>
          ))}
        </nav>

        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{
            width:32, height:32, borderRadius:"50%",
            background:`linear-gradient(135deg,${C.accent},${C.accentB})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:14, fontWeight:700, color:"#fff",
          }}>{user.name[0]}</div>
          <div>
            <div style={{ fontSize:13, fontWeight:600, color: C.text }}>{user.name}</div>
            <div style={{ fontSize:11, color: C.muted }}>{user.email}</div>
          </div>
          <button onClick={() => setUser(null)} style={{
            marginLeft:8, padding:"5px 12px", borderRadius:6, fontSize:12,
            background:"transparent", color: C.muted, border:`1px solid ${C.border}`,
            fontFamily:"'DM Sans',sans-serif",
          }}>Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth:1100, margin:"0 auto", padding:"40px 24px", position:"relative", zIndex:1 }}>

        {/* ── INPUT PAGE ── */}
        {page === "input" && (
          <div className="float-in">
            <div style={{ textAlign:"center", marginBottom:48 }}>
              <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:36, fontWeight:800, letterSpacing:"-1.5px",
                background:`linear-gradient(135deg,${C.text},${C.accentB})`,
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
                marginBottom:8,
              }}>Create Flashcards</h2>
              <p style={{ color: C.muted, fontSize:15 }}>Upload your notes or snap a photo — AI does the rest</p>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, marginBottom:24 }}>

              {/* Image Upload */}
              <div style={{ background: C.surface, border:`1px solid ${C.border}`, borderRadius:20, padding:28 }}>
                <div style={{ fontSize:12, fontWeight:700, letterSpacing:"1.5px", textTransform:"uppercase", color: C.muted, marginBottom:18, display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ color: C.accent }}>◆</span> Image Input
                </div>

                {showCamera ? (
                  <div style={{ textAlign:"center" }}>
                    <video ref={videoRef} autoPlay playsInline style={{ width:"100%", borderRadius:12, marginBottom:12, maxHeight:200, objectFit:"cover" }} />
                    <div style={{ display:"flex", gap:10 }}>
                      <button onClick={capturePhoto} className="hover-lift" style={{ flex:1, padding:"10px", borderRadius:10, background:`linear-gradient(135deg,${C.accent},#8b5cf6)`, color:"#fff", fontWeight:700, fontFamily:"'DM Sans',sans-serif" }}>📷 Capture</button>
                      <button onClick={() => { streamRef.current?.getTracks().forEach(t=>t.stop()); setShowCamera(false); }} style={{ padding:"10px 16px", borderRadius:10, background: C.surfaceHover, color: C.muted, border:`1px solid ${C.border}`, fontFamily:"'DM Sans',sans-serif" }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {image && <img src={image} alt="Preview" style={{ width:"100%", maxHeight:180, objectFit:"contain", borderRadius:10, marginBottom:12 }} />}
                    <div
                      onDragOver={e=>{e.preventDefault();setDragging(true)}}
                      onDragLeave={()=>setDragging(false)}
                      onDrop={e=>{e.preventDefault();setDragging(false);handleFile(e.dataTransfer.files[0])}}
                      onClick={()=>fileRef.current.click()}
                      style={{
                        border:`2px dashed ${dragging ? C.accent : C.borderLight}`,
                        borderRadius:12, padding:"28px 20px", textAlign:"center", cursor:"pointer",
                        background: dragging ? `${C.accent}10` : "transparent",
                        transition:"all 0.2s",
                      }}
                    >
                      <div style={{ fontSize:28, marginBottom:8 }}>📁</div>
                      <div style={{ fontSize:14, color: C.muted, marginBottom:4 }}>Drop image or click to upload</div>
                      <div style={{ fontSize:12, color: C.dim }}>PNG, JPG, JPEG</div>
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])} />
                    <button onClick={startCamera} className="hover-lift" style={{ marginTop:12, padding:"9px 18px", borderRadius:10, background: C.surfaceHover, color: C.text, border:`1px solid ${C.border}`, fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                      📷 Use Camera
                    </button>
                  </>
                )}
              </div>

              {/* Right column */}
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {/* Context */}
                <div style={{ background: C.surface, border:`1px solid ${C.border}`, borderRadius:20, padding:28, flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:700, letterSpacing:"1.5px", textTransform:"uppercase", color: C.muted, marginBottom:18, display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ color: C.gold }}>◆</span> Context
                  </div>
                  <textarea
                    value={context} onChange={e=>setContext(e.target.value)}
                    placeholder="Subject, chapter, exam focus, special instructions..."
                    style={{ width:"100%", background: C.bg, border:`1px solid ${C.border}`, borderRadius:10, color: C.text, padding:"12px 14px", fontSize:14, lineHeight:1.6, resize:"vertical", minHeight:100, fontFamily:"'DM Sans',sans-serif" }}
                  />
                </div>

                {/* Tiers */}
                <div style={{ background: C.surface, border:`1px solid ${C.border}`, borderRadius:20, padding:28 }}>
                  <div style={{ fontSize:12, fontWeight:700, letterSpacing:"1.5px", textTransform:"uppercase", color: C.muted, marginBottom:18, display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ color: C.emerald }}>◆</span> Tiers
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                    <span style={{ fontSize:14, color: C.muted }}>Number of tiers</span>
                    <input type="number" min={1} max={5} value={numTiers} onChange={e=>handleTierChange(e.target.value)}
                      style={{ width:60, background: C.bg, border:`1px solid ${C.border}`, borderRadius:8, color: C.text, padding:"6px 10px", fontSize:14, textAlign:"center", fontFamily:"'DM Sans',sans-serif" }} />
                  </div>
                  {tierLabels.slice(0,numTiers).map((label,i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", background: TIER_COLORS[i], flexShrink:0 }} />
                      <span style={{ fontSize:12, color: C.dim, width:48 }}>Tier {i+1}</span>
                      <input value={label} onChange={e=>setTierLabels(prev=>prev.map((l,j)=>j===i?e.target.value:l))}
                        style={{ flex:1, background: C.bg, border:`1px solid ${C.border}`, borderRadius:8, color: C.text, padding:"6px 10px", fontSize:13, fontFamily:"'DM Sans',sans-serif" }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div style={{ background:"#f8717120", border:`1px solid #f8717140`, borderRadius:10, padding:"12px 16px", marginBottom:16, fontSize:14, color: C.rose }}>
                ⚠️ {error}
              </div>
            )}

            {/* Generate */}
            <button onClick={generate} disabled={loading} className="hover-lift" style={{
              width:"100%", padding:"18px", borderRadius:14,
              background: loading ? C.surfaceHover : `linear-gradient(135deg, ${C.accent}, #8b5cf6)`,
              color: loading ? C.muted : "#fff",
              fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:700, letterSpacing:"-0.3px",
              display:"flex", alignItems:"center", justifyContent:"center", gap:10,
              border: loading ? `1px solid ${C.border}` : "none",
              boxShadow: loading ? "none" : `0 8px 32px ${C.accentGlow}`,
              transition:"all 0.3s",
            }}>
              {loading ? (
                <>
                  <div style={{ width:18, height:18, border:`2px solid ${C.dim}`, borderTopColor: C.accent, borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
                  Analyzing image & generating cards...
                </>
              ) : "✨ Generate Flashcards"}
            </button>

            {loading && (
              <div style={{ height:3, background: C.border, borderRadius:2, overflow:"hidden", marginTop:16 }}>
                <div style={{ height:"100%", width:"35%", background:`linear-gradient(90deg,${C.accent},${C.gold})`, animation:"loadBar 1.5s ease-in-out infinite", borderRadius:2 }} />
              </div>
            )}
          </div>
        )}

        {/* ── CARDS PAGE ── */}
        {page === "cards" && (
          <div className="float-in">
            {flashcards.length === 0 ? (
              <div style={{ textAlign:"center", padding:"80px 20px" }}>
                <div style={{ fontSize:56, marginBottom:16 }}>🗂</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:700, color: C.text, marginBottom:8 }}>No cards yet</div>
                <div style={{ color: C.muted, fontSize:15, marginBottom:24 }}>Go to Create, upload an image and generate your first set</div>
                <button onClick={() => setPage("input")} style={{ padding:"12px 28px", borderRadius:12, background:`linear-gradient(135deg,${C.accent},#8b5cf6)`, color:"#fff", fontWeight:700, fontFamily:"'DM Sans',sans-serif", fontSize:15, boxShadow:`0 6px 24px ${C.accentGlow}` }}>
                  Create flashcards →
                </button>
              </div>
            ) : (
              <>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:36 }}>
                  <div>
                    <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, letterSpacing:"-1px", marginBottom:4 }}>Your Flashcards</h2>
                    <p style={{ color: C.muted, fontSize:14 }}>{totalCards} cards across {flashcards.length} tiers</p>
                  </div>
                  <button onClick={() => { setPage("input"); }} className="hover-lift" style={{ padding:"10px 20px", borderRadius:10, background: C.surfaceHover, color: C.text, border:`1px solid ${C.border}`, fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
                    + New set
                  </button>
                </div>

                {flashcards.map((tier, ti) => (
                  <div key={ti} style={{ marginBottom:40 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18 }}>
                      <div style={{ height:1, flex:1, background:`linear-gradient(90deg,${TIER_COLORS[ti]}44,transparent)` }} />
                      <span style={{
                        padding:"5px 16px", borderRadius:20, fontSize:12, fontWeight:700, letterSpacing:"0.5px",
                        background:`${TIER_COLORS[ti]}18`, color: TIER_COLORS[ti], border:`1px solid ${TIER_COLORS[ti]}44`,
                      }}>Tier {tier.tier} · {tier.label}</span>
                      <span style={{ fontSize:12, color: C.dim }}>{tier.cards.length} cards</span>
                      <div style={{ height:1, flex:1, background:`linear-gradient(90deg,transparent,${TIER_COLORS[ti]}44)` }} />
                    </div>

                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))", gap:16 }}>
                      {tier.cards.map((card, ci) => (
                        <FlashCard key={card.id} card={card} tierColor={TIER_COLORS[ti]} index={ci}
                          onDelete={() => deleteCard(ti, card.id)}
                          onUpdate={updated => updateCard(ti, updated)} />
                      ))}
                      {/* Add card */}
                      <div
                        className="hover-lift"
                        onClick={() => {
                          const nc = { id: Date.now(), type:"Q&A", question:"New question", answer:"Answer" };
                          setFlashcards(prev => prev.map((t,i) => i===ti ? {...t, cards:[...t.cards,nc]} : t));
                        }}
                        style={{
                          border:`2px dashed ${C.borderLight}`, borderRadius:16, minHeight:140,
                          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                          cursor:"pointer", gap:8, transition:"border-color 0.2s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = TIER_COLORS[ti]}
                        onMouseLeave={e => e.currentTarget.style.borderColor = C.borderLight}
                      >
                        <span style={{ fontSize:28, color: C.dim }}>+</span>
                        <span style={{ fontSize:12, color: C.dim }}>Add card</span>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}