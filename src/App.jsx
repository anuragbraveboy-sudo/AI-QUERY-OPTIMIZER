import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Zap, AlertTriangle, CheckCircle, Clock, Database, Loader, Flame, Sun, Moon, Download, History, X, Share2, Lightbulb } from "lucide-react";

const GROQ_KEY = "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";

const SAMPLE_QUERIES = [
  { label: "Slow JOIN", query: `SELECT u.name, u.email, o.total, p.name as product\nFROM users u\nJOIN orders o ON u.id = o.user_id\nJOIN products p ON o.product_id = p.id\nWHERE o.total > 100\nORDER BY o.total DESC;` },
  { label: "Missing Index", query: `SELECT * FROM employees\nWHERE department = 'Engineering'\nAND salary > 50000\nAND join_date > '2020-01-01';` },
  { label: "N+1 Problem", query: `SELECT * FROM posts;\nSELECT * FROM comments WHERE post_id = 1;\nSELECT * FROM comments WHERE post_id = 2;\nSELECT * FROM comments WHERE post_id = 3;` }
];

const COMPLEXITY_CONFIG = {
  Beginner: { color: "#00ff88", glow: "0 0 10px #00ff88", label: "🟢 BEGINNER" },
  Intermediate: { color: "#ffcc00", glow: "0 0 10px #ffcc00", label: "🟡 INTERMEDIATE" },
  Expert: { color: "#ff4466", glow: "0 0 10px #ff4466", label: "🔴 EXPERT" }
};

const SQL_TIPS = [
  "⚡ Always index foreign key columns used in JOINs!",
  "⚡ Use SELECT specific_columns instead of SELECT * to reduce data transfer.",
  "⚡ EXPLAIN your queries to see the execution plan.",
  "⚡ Avoid functions on indexed columns in WHERE clauses.",
  "⚡ Use LIMIT when you only need a subset of results.",
  "⚡ Composite indexes work great for multi-column WHERE conditions.",
  "⚡ Avoid N+1 queries — use JOINs or batch fetching instead.",
  "⚡ Use connection pooling to reduce database overhead.",
];

function AnimatedCounter({ value, color }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (1000 / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span style={{ color, textShadow: `0 0 20px ${color}` }}>{display}</span>;
}

function Confetti({ show }) {
  const colors = ["#00ffff", "#0088ff", "#ff00ff", "#00ff88", "#ffcc00"];
  if (!show) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {[...Array(100)].map((_, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${Math.random() * 100}%`,
          top: "-10px",
          width: `${Math.random() * 8 + 4}px`,
          height: `${Math.random() * 8 + 4}px`,
          backgroundColor: colors[Math.floor(Math.random() * colors.length)],
          boxShadow: `0 0 6px ${colors[Math.floor(Math.random() * colors.length)]}`,
          borderRadius: Math.random() > 0.5 ? "50%" : "0",
          animation: `fall ${Math.random() * 2 + 2}s linear ${Math.random() * 2}s forwards`,
        }} />
      ))}
    </div>
  );
}

function CyberpunkBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
      color: Math.random() > 0.5 ? "#00ffff" : "#0088ff",
      opacity: Math.random() * 0.6 + 0.2
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Grid lines
      ctx.strokeStyle = "rgba(0, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 60) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      // Particles
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(")", `, ${p.opacity})`).replace("rgb", "rgba").replace("#00ffff", `rgba(0,255,255,${p.opacity})`).replace("#0088ff", `rgba(0,136,255,${p.opacity})`);
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      // Connections
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(0, 255, 255, ${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }
        });
      });
    };
    const interval = setInterval(draw, 30);
    return () => clearInterval(interval);
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

function ScoreRing({ value, color, label }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
          <circle cx="48" cy="48" r={radius} fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={`${progress} ${circumference}`} strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: "stroke-dasharray 1.2s ease" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold" style={{ fontFamily: "monospace" }}>
            <AnimatedCounter value={value} color={color} />
          </span>
        </div>
      </div>
      <span style={{ color, fontSize: "11px", textTransform: "uppercase", letterSpacing: "2px", textShadow: `0 0 8px ${color}` }}>{label}</span>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState(SAMPLE_QUERIES[0].query);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [roast, setRoast] = useState(null);
  const [roastLoading, setRoastLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [displayedRoast, setDisplayedRoast] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [currentTip, setCurrentTip] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("issues");
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const handler = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") analyzeQuery(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [query]);

  const playSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.setValueAtTime(440, ctx.currentTime);
      o.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      o.frequency.setValueAtTime(1320, ctx.currentTime + 0.2);
      g.gain.setValueAtTime(0.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      o.start(ctx.currentTime); o.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  };

  const analyzeQuery = async () => {
    setLoading(true); setError(null); setResult(null);
    setRoast(null); setDisplayedRoast(""); setExplanation(null);
    setCurrentTip(SQL_TIPS[Math.floor(Math.random() * SQL_TIPS.length)]);
    const prompt = `You are an expert database query optimizer. Analyze this SQL query and respond ONLY with valid JSON (no markdown, no backticks):
Query: ${query}
Return: {"score":30,"optimizedScore":85,"complexity":"Beginner","issues":[{"type":"performance","severity":"high","description":"Issue here"}],"optimizedQuery":"SELECT ...","recommendations":["rec1","rec2","rec3"],"indexes":["CREATE INDEX ..."],"estimatedSpeedup":"3x faster"}
complexity must be: Beginner, Intermediate, or Expert`;
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }], temperature: 0.1 })
      });
      const data = await res.json();
      if (!data.choices) throw new Error(data.error?.message || "API Error");
      const parsed = JSON.parse(data.choices[0].message.content.replace(/```json|```/g, "").trim());
      setResult(parsed); playSound();
      if (parsed.optimizedScore >= 85) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 4000); }
      setHistory(prev => [{ query: query.slice(0, 45) + "...", score: parsed.score, optimizedScore: parsed.optimizedScore, timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 5));
      setActiveTab("issues");
    } catch (err) { setError("SYSTEM ERROR: " + err.message); }
    finally { setLoading(false); }
  };

  const getRoast = async () => {
    setRoastLoading(true); setDisplayedRoast(""); setRoast(null);
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: `Roast this SQL query funny, savage, educational in 2-3 sentences like a senior dev. Use GenZ slang. Query: ${query}` }], temperature: 0.9 })
      });
      const data = await res.json();
      const text = data.choices[0].message.content;
      setRoast(text);
      let i = 0;
      const interval = setInterval(() => { setDisplayedRoast(text.slice(0, i++)); if (i > text.length) clearInterval(interval); }, 18);
    } catch (e) { setRoast("ROAST.EXE FAILED 😅"); }
    finally { setRoastLoading(false); }
  };

  const getExplanation = async () => {
    setExplainLoading(true); setExplanation(null);
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: `Explain this SQL query like I'm 5 years old. Simple, fun, under 4 sentences. Query: ${query}` }], temperature: 0.7 })
      });
      const data = await res.json();
      setExplanation(data.choices[0].message.content);
    } catch (e) { setExplanation("EXPLAIN.EXE FAILED 😅"); }
    finally { setExplainLoading(false); }
  };

  const exportReport = () => {
    if (!result) return;
    const report = `╔══════════════════════════════════════╗\n║     AI QUERY OPTIMIZER REPORT        ║\n╚══════════════════════════════════════╝\nGenerated: ${new Date().toLocaleString()}\n\n▸ ORIGINAL QUERY:\n${query}\n\n▸ SCORES:\nBefore: ${result.score}/100\nAfter:  ${result.optimizedScore}/100\nSpeedup: ${result.estimatedSpeedup}\nComplexity: ${result.complexity}\n\n▸ ISSUES:\n${result.issues.map(i => `  [${i.severity.toUpperCase()}] ${i.description}`).join("\n")}\n\n▸ RECOMMENDATIONS:\n${result.recommendations.map(r => `  → ${r}`).join("\n")}\n\n▸ INDEX SUGGESTIONS:\n${result.indexes.join("\n")}\n\n▸ OPTIMIZED QUERY:\n${result.optimizedQuery}`;
    const blob = new Blob([report], { type: "text/plain" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "query-report.txt"; a.click();
  };

  const shareResults = () => {
    const text = `🤖 AI Query Optimizer Results\n⚡ Score: ${result?.score} → ${result?.optimizedScore}/100\n🚀 Speedup: ${result?.estimatedSpeedup}\n🧠 Complexity: ${result?.complexity}\n\nBuilt with AI Query Optimizer`;
    navigator.clipboard.writeText(text).then(() => { setShared(true); setTimeout(() => setShared(false), 2000); });
  };

  const C = { cyan: "#00ffff", blue: "#0088ff", pink: "#ff00ff", green: "#00ff88", yellow: "#ffcc00", red: "#ff4466", bg: "#020818", card: "rgba(0,20,50,0.8)" };
  const severityColor = (s) => s === "high" ? C.red : s === "medium" ? C.yellow : C.green;
  const chartData = result ? [{ name: "BEFORE", score: result.score, fill: C.red }, { name: "AFTER", score: result.optimizedScore, fill: C.cyan }] : [];
  const tabs = ["issues", "recs", "indexes", "compare"];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: "#e0f0ff", fontFamily: "'Courier New', monospace", position: "relative", overflowX: "hidden" }}>
      <style>{`
        @keyframes fall{0%{transform:translateY(-10px) rotate(0deg);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}
        @keyframes neon-pulse{0%,100%{opacity:1}50%{opacity:0.7}}
        @keyframes scan{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes flicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.4}94%{opacity:1}96%{opacity:0.6}97%{opacity:1}}
        .neon-text{animation:neon-pulse 3s infinite}
        .spin{animation:spin 8s linear infinite}
        .fade-in{animation:fadeIn 0.4s ease forwards}
        .flicker{animation:flicker 4s infinite}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:#00ffff;border-radius:4px}
        .cyber-btn{position:relative;overflow:hidden;transition:all 0.3s}
        .cyber-btn:hover{transform:translateY(-1px)}
        .cyber-btn::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(0,255,255,0.1),transparent);transition:left 0.4s}
        .cyber-btn:hover::before{left:100%}
      `}</style>

      <CyberpunkBackground />
      <Confetti show={showConfetti} />

      {/* Scan line effect */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, transparent, #00ffff, transparent)", animation: "scan 4s linear infinite", zIndex: 5, opacity: 0.3, pointerEvents: "none" }} />

      {/* Header */}
      <div style={{ position: "relative", zIndex: 10, borderBottom: "1px solid rgba(0,255,255,0.15)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(2,8,24,0.9)", backdropFilter: "blur(20px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Database size={24} style={{ color: C.cyan, filter: `drop-shadow(0 0 8px ${C.cyan})` }} className="spin" />
          <div>
            <h1 className="flicker" style={{ fontSize: "18px", fontWeight: "bold", letterSpacing: "4px", textTransform: "uppercase", background: `linear-gradient(90deg, ${C.cyan}, ${C.blue}, ${C.pink})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: 0 }}>
              AI_QUERY_OPTIMIZER
            </h1>
            <p style={{ fontSize: "10px", color: C.cyan, opacity: 0.6, letterSpacing: "3px", margin: 0 }}>POWERED BY GROQ + LLAMA3 // CYBERPUNK EDITION</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "10px", color: C.cyan, opacity: 0.5, letterSpacing: "2px" }}>CTRL+ENTER</span>
          <button onClick={() => setShowHistory(!showHistory)} className="cyber-btn"
            style={{ fontSize: "11px", padding: "6px 14px", borderRadius: "4px", border: `1px solid rgba(0,255,255,0.3)`, background: "transparent", color: C.cyan, cursor: "pointer", letterSpacing: "1px" }}>
            ◈ HISTORY [{history.length}]
          </button>
        </div>
      </div>

      {/* History Panel */}
      {showHistory && (
        <div className="fade-in" style={{ position: "relative", zIndex: 10, borderBottom: `1px solid rgba(0,255,255,0.15)`, padding: "16px 24px", background: "rgba(0,10,30,0.95)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ color: C.cyan, fontSize: "12px", letterSpacing: "2px" }}>◈ QUERY HISTORY</span>
            <button onClick={() => setShowHistory(false)} style={{ background: "none", border: "none", color: C.red, cursor: "pointer" }}><X size={16} /></button>
          </div>
          {history.length === 0 ? <p style={{ color: "rgba(0,255,255,0.4)", fontSize: "12px" }}>NO HISTORY LOGGED YET</p> :
            history.map((h, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", marginBottom: "6px", border: `1px solid rgba(0,255,255,0.1)`, borderRadius: "4px", fontSize: "11px" }}>
                <span style={{ color: "rgba(0,255,255,0.5)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.query}</span>
                <span style={{ color: "rgba(255,255,255,0.3)" }}>{h.timestamp}</span>
                <span style={{ color: C.red, fontWeight: "bold" }}>{h.score}</span>
                <span style={{ color: "rgba(255,255,255,0.3)" }}>→</span>
                <span style={{ color: C.cyan, fontWeight: "bold" }}>{h.optimizedScore}</span>
              </div>
            ))
          }
        </div>
      )}

      {/* Tip Banner */}
      {currentTip && (
        <div className="fade-in" style={{ position: "relative", zIndex: 10, padding: "8px 24px", background: "rgba(0,136,255,0.05)", borderBottom: `1px solid rgba(0,136,255,0.1)`, fontSize: "11px", color: C.blue, letterSpacing: "1px" }}>
          {currentTip}
        </div>
      )}

      {/* Main Grid */}
      <div style={{ position: "relative", zIndex: 10, maxWidth: "1400px", margin: "0 auto", padding: "24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>

        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Sample Queries */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {SAMPLE_QUERIES.map(s => (
              <button key={s.label} onClick={() => setQuery(s.query)} className="cyber-btn"
                style={{ fontSize: "11px", padding: "6px 14px", borderRadius: "4px", border: `1px solid rgba(0,255,255,0.2)`, background: "transparent", color: "rgba(0,255,255,0.7)", cursor: "pointer", letterSpacing: "1px" }}>
                ▸ {s.label}
              </button>
            ))}
          </div>

          {/* Editor */}
          <div style={{ borderRadius: "8px", overflow: "hidden", border: `1px solid rgba(0,255,255,0.2)`, boxShadow: `0 0 30px rgba(0,255,255,0.05), inset 0 0 30px rgba(0,0,50,0.5)` }}>
            <div style={{ background: "rgba(0,10,30,0.9)", padding: "8px 16px", borderBottom: `1px solid rgba(0,255,255,0.1)`, display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.red, boxShadow: `0 0 6px ${C.red}` }}></div>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.yellow, boxShadow: `0 0 6px ${C.yellow}` }}></div>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.green, boxShadow: `0 0 6px ${C.green}` }}></div>
              <span style={{ marginLeft: "8px", fontSize: "11px", color: "rgba(0,255,255,0.5)", letterSpacing: "2px" }}>QUERY.SQL</span>
            </div>
            <Editor height="260px" language="sql" value={query} onChange={(v) => setQuery(v)} theme="vs-dark"
              options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 12 }, fontFamily: "'Courier New', monospace" }} />
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={analyzeQuery} disabled={loading} className="cyber-btn"
              style={{ flex: 1, padding: "14px", borderRadius: "6px", border: `1px solid ${C.cyan}`, background: loading ? "rgba(0,255,255,0.05)" : "rgba(0,255,255,0.1)", color: C.cyan, fontWeight: "bold", fontSize: "13px", cursor: loading ? "not-allowed" : "pointer", letterSpacing: "3px", boxShadow: loading ? "none" : `0 0 20px rgba(0,255,255,0.2), inset 0 0 20px rgba(0,255,255,0.05)`, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              {loading ? <><Loader size={16} style={{ animation: "spin 1s linear infinite" }} /> ANALYZING...</> : <><Zap size={16} /> ANALYZE & OPTIMIZE</>}
            </button>
            <button onClick={getRoast} disabled={roastLoading || loading} className="cyber-btn"
              style={{ padding: "14px 16px", borderRadius: "6px", border: `1px solid ${C.red}`, background: "rgba(255,68,102,0.1)", color: C.red, fontWeight: "bold", fontSize: "12px", cursor: "pointer", letterSpacing: "2px", boxShadow: `0 0 15px rgba(255,68,102,0.15)`, display: "flex", alignItems: "center", gap: "6px" }}>
              {roastLoading ? <Loader size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Flame size={14} />} ROAST
            </button>
            <button onClick={getExplanation} disabled={explainLoading || loading} className="cyber-btn"
              style={{ padding: "14px 16px", borderRadius: "6px", border: `1px solid ${C.pink}`, background: "rgba(255,0,255,0.08)", color: C.pink, fontWeight: "bold", fontSize: "12px", cursor: "pointer", letterSpacing: "2px", boxShadow: `0 0 15px rgba(255,0,255,0.1)`, display: "flex", alignItems: "center", gap: "6px" }}>
              {explainLoading ? <Loader size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Lightbulb size={14} />} ELI5
            </button>
          </div>

          {/* Roast */}
          {(roast || roastLoading) && (
            <div className="fade-in" style={{ borderRadius: "6px", padding: "16px", border: `1px solid rgba(255,68,102,0.3)`, background: "rgba(255,68,102,0.05)", boxShadow: `0 0 20px rgba(255,68,102,0.1)` }}>
              <p style={{ color: C.red, fontSize: "11px", fontWeight: "bold", marginBottom: "8px", letterSpacing: "2px" }}>▸ ROAST.EXE 🔥</p>
              <p style={{ color: "#ffaaaa", fontSize: "13px", lineHeight: "1.6" }}>
                {roastLoading ? "LOADING ROAST.EXE... 👨‍💻" : displayedRoast}
                {!roastLoading && roast && displayedRoast.length < roast.length && <span style={{ animation: "neon-pulse 0.5s infinite" }}>█</span>}
              </p>
            </div>
          )}

          {/* ELI5 */}
          {(explanation || explainLoading) && (
            <div className="fade-in" style={{ borderRadius: "6px", padding: "16px", border: `1px solid rgba(255,0,255,0.3)`, background: "rgba(255,0,255,0.05)", boxShadow: `0 0 20px rgba(255,0,255,0.1)` }}>
              <p style={{ color: C.pink, fontSize: "11px", fontWeight: "bold", marginBottom: "8px", letterSpacing: "2px" }}>▸ ELI5.EXE 🧒</p>
              <p style={{ color: "#ffaaff", fontSize: "13px", lineHeight: "1.6" }}>
                {explainLoading ? "SIMPLIFYING... 🧠" : explanation}
              </p>
            </div>
          )}

          {error && (
            <div className="fade-in" style={{ borderRadius: "6px", padding: "12px 16px", border: `1px solid rgba(255,68,102,0.4)`, background: "rgba(255,68,102,0.08)", color: C.red, fontSize: "12px", letterSpacing: "1px" }}>
              ⚠ {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[120, 80, 80].map((h, i) => (
                <div key={i} style={{ height: `${h}px`, borderRadius: "8px", background: "linear-gradient(90deg, rgba(0,20,50,0.8) 25%, rgba(0,40,80,0.8) 50%, rgba(0,20,50,0.8) 75%)", backgroundSize: "200% 100%", animation: "fadeIn 1.5s infinite" }} />
              ))}
            </div>
          )}

          {/* Score Rings */}
          {result && (
            <div className="fade-in" style={{ borderRadius: "8px", padding: "20px", border: `1px solid rgba(0,255,255,0.15)`, background: "rgba(0,20,50,0.7)", backdropFilter: "blur(10px)", boxShadow: `0 0 40px rgba(0,255,255,0.05)` }}>
              {result.complexity && COMPLEXITY_CONFIG[result.complexity] && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "4px 14px", borderRadius: "4px", border: `1px solid ${COMPLEXITY_CONFIG[result.complexity].color}`, color: COMPLEXITY_CONFIG[result.complexity].color, fontSize: "11px", letterSpacing: "2px", boxShadow: COMPLEXITY_CONFIG[result.complexity].glow, marginBottom: "16px" }}>
                  {COMPLEXITY_CONFIG[result.complexity].label}
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", marginBottom: "16px" }}>
                <ScoreRing value={result.score} color={C.red} label="BEFORE" />
                <div style={{ color: "rgba(0,255,255,0.3)", fontSize: "28px" }}>⟶</div>
                <ScoreRing value={result.optimizedScore} color={C.cyan} label="AFTER" />
              </div>
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={chartData} barSize={36}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(0,255,255,0.5)", fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "rgba(0,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#020818", border: `1px solid rgba(0,255,255,0.2)`, borderRadius: "6px", fontFamily: "monospace" }} />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {chartData.map((e, i) => <Cell key={i} fill={e.fill} style={{ filter: `drop-shadow(0 0 6px ${e.fill})` }} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <p style={{ textAlign: "center", color: C.cyan, fontWeight: "bold", fontSize: "13px", marginTop: "8px", letterSpacing: "2px", textShadow: `0 0 10px ${C.cyan}` }}>
                ⚡ {result.estimatedSpeedup} IMPROVEMENT
              </p>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {!result && !loading && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px", padding: "80px 0", opacity: 0.3 }}>
              <Database size={64} style={{ color: C.cyan }} strokeWidth={0.8} />
              <p style={{ fontSize: "12px", letterSpacing: "3px", color: C.cyan }}>PASTE SQL // PRESS CTRL+ENTER</p>
              <p style={{ fontSize: "11px", color: C.blue, letterSpacing: "2px" }}>OR SELECT SAMPLE QUERY ABOVE</p>
            </div>
          )}

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[140, 120, 120].map((h, i) => (
                <div key={i} style={{ height: `${h}px`, borderRadius: "8px", background: "rgba(0,20,50,0.8)", border: `1px solid rgba(0,255,255,0.05)` }} />
              ))}
            </div>
          )}

          {result && (
            <>
              {/* Export + Share */}
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={exportReport} className="cyber-btn"
                  style={{ flex: 1, padding: "10px", borderRadius: "6px", border: `1px solid rgba(0,255,136,0.3)`, background: "rgba(0,255,136,0.05)", color: C.green, fontSize: "11px", cursor: "pointer", letterSpacing: "2px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <Download size={13} /> EXPORT.TXT
                </button>
                <button onClick={shareResults} className="cyber-btn"
                  style={{ flex: 1, padding: "10px", borderRadius: "6px", border: `1px solid rgba(0,136,255,0.3)`, background: "rgba(0,136,255,0.05)", color: C.blue, fontSize: "11px", cursor: "pointer", letterSpacing: "2px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <Share2 size={13} /> {shared ? "COPIED ✓" : "SHARE"}
                </button>
              </div>

              {/* Tabs */}
              <div style={{ display: "flex", borderRadius: "6px", overflow: "hidden", border: `1px solid rgba(0,255,255,0.15)` }}>
                {tabs.map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    style={{ flex: 1, padding: "10px 4px", fontSize: "10px", fontWeight: "bold", letterSpacing: "1px", textTransform: "uppercase", cursor: "pointer", border: "none", background: activeTab === tab ? "rgba(0,255,255,0.15)" : "transparent", color: activeTab === tab ? C.cyan : "rgba(0,255,255,0.4)", borderBottom: activeTab === tab ? `2px solid ${C.cyan}` : "2px solid transparent", boxShadow: activeTab === tab ? `0 0 10px rgba(0,255,255,0.1)` : "none", transition: "all 0.2s", fontFamily: "monospace" }}>
                    {tab === "recs" ? "RECS" : tab === "compare" ? "DIFF" : tab.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="fade-in" style={{ borderRadius: "8px", border: `1px solid rgba(0,255,255,0.12)`, background: "rgba(0,15,40,0.8)", backdropFilter: "blur(10px)", padding: "16px", minHeight: "200px" }}>

                {activeTab === "issues" && (
                  <>
                    <p style={{ color: C.yellow, fontSize: "11px", letterSpacing: "2px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <AlertTriangle size={13} /> ISSUES DETECTED [{result.issues.length}]
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {result.issues.map((issue, i) => (
                        <div key={i} style={{ padding: "10px 14px", borderRadius: "4px", border: `1px solid ${severityColor(issue.severity)}33`, background: `${severityColor(issue.severity)}08`, fontSize: "12px" }}>
                          <span style={{ color: severityColor(issue.severity), fontWeight: "bold", marginRight: "10px", textShadow: `0 0 8px ${severityColor(issue.severity)}` }}>
                            [{issue.severity.toUpperCase()}]
                          </span>
                          <span style={{ color: "#cce8ff" }}>{issue.description}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === "recs" && (
                  <>
                    <p style={{ color: C.green, fontSize: "11px", letterSpacing: "2px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <CheckCircle size={13} /> OPTIMIZATION PROTOCOLS
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {result.recommendations.map((r, i) => (
                        <div key={i} style={{ display: "flex", gap: "10px", fontSize: "12px", color: "#aaddcc", lineHeight: "1.5" }}>
                          <span style={{ color: C.cyan, marginTop: "2px", flexShrink: 0 }}>▸</span> {r}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === "indexes" && (
                  <>
                    <p style={{ color: C.blue, fontSize: "11px", letterSpacing: "2px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Clock size={13} /> INDEX INJECTION PROTOCOLS
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {result.indexes.map((idx, i) => (
                        <code key={i} style={{ display: "block", padding: "10px 14px", borderRadius: "4px", background: "rgba(0,136,255,0.08)", border: `1px solid rgba(0,136,255,0.2)`, color: C.cyan, fontSize: "12px", letterSpacing: "0.5px", textShadow: `0 0 6px rgba(0,255,255,0.3)` }}>
                          {idx}
                        </code>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === "compare" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1px", background: "rgba(0,255,255,0.1)", borderRadius: "6px", overflow: "hidden" }}>
                    <div>
                      <div style={{ padding: "8px 12px", background: "rgba(255,68,102,0.1)", fontSize: "11px", color: C.red, letterSpacing: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: C.red, boxShadow: `0 0 6px ${C.red}` }}></div> ORIGINAL
                      </div>
                      <Editor height="180px" language="sql" value={query} theme="vs-dark"
                        options={{ fontSize: 11, minimap: { enabled: false }, readOnly: true, scrollBeyondLastLine: false, padding: { top: 8 } }} />
                    </div>
                    <div>
                      <div style={{ padding: "8px 12px", background: "rgba(0,255,255,0.08)", fontSize: "11px", color: C.cyan, letterSpacing: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: C.cyan, boxShadow: `0 0 6px ${C.cyan}` }}></div> OPTIMIZED
                      </div>
                      <Editor height="180px" language="sql" value={result.optimizedQuery} theme="vs-dark"
                        options={{ fontSize: 11, minimap: { enabled: false }, readOnly: true, scrollBeyondLastLine: false, padding: { top: 8 } }} />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}