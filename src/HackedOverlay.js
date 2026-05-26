import React, { useEffect, useRef, useState, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════════
// HIDDEN RESTORE SECRETS:
//
// 🖥️  DESKTOP : Konami Code → ↑ ↑ ↓ ↓ ← → ← → B A
// 📱  MOBILE  : Long-press the ☠ skull icon for 3 seconds
//
// Both write 'hackOverrideDismissed' = 'true' to localStorage
// so the restore persists across page refreshes.
// ═══════════════════════════════════════════════════════════════

const KONAMI = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a'
];

const LONG_PRESS_MS = 10000; // 10 seconds hold on skull

const HACK_LINES = [
  '> Initializing breach protocol...',
  '> Bypassing firewall layer 1... [DONE]',
  '> Bypassing firewall layer 2... [DONE]',
  '> Bypassing firewall layer 3... [DONE]',
  '> Injecting payload to /sys/kernel/core...',
  '> Extracting database credentials...',
  '> DATABASE DUMP: users_table [████████████] 100%',
  '> DATABASE DUMP: orders_table [████████████] 100%',
  '> DATABASE DUMP: payments_table [████████████] 100%',
  '> Uploading exfiltrated data to remote server...',
  '> Remote: 185.220.101.47 — ACK received',
  '> Wiping access logs...',
  '> Disabling intrusion detection...',
  '> Installing persistent backdoor...',
  '> Deploying ransomware module...',
  '> ██████████████████████ 100% COMPLETE',
  '> ALL YOUR DATA ARE BELONG TO US',
  '> Contact: d4rkn3t@protonmail.com for recovery key',
];

const restore = (onRestore) => {
  localStorage.setItem('hackOverrideDismissed', 'true');
  onRestore();
};

export default function HackedOverlay({ onRestore }) {
  const canvasRef = useRef(null);
  const konamiBufferRef = useRef([]);
  const [termLines, setTermLines] = useState([]);
  const [glitchActive, setGlitchActive] = useState(false);
  const [showContactFlash, setShowContactFlash] = useState(false);
  const animFrameRef = useRef(null);

  // ── Live Countdown Timer (72h from first load) ──────────────
  const [countdown] = useState(() => {
    const stored = localStorage.getItem('hackCountdownEnd');
    if (stored) return parseInt(stored, 10);
    const end = Date.now() + 72 * 60 * 60 * 1000;
    localStorage.setItem('hackCountdownEnd', String(end));
    return end;
  });
  const [countdownStr, setCountdownStr] = useState('72:00:00');

  useEffect(() => {
    const tick = () => {
      const remaining = countdown - Date.now();
      if (remaining <= 0) { setCountdownStr('00:00:00'); return; }
      const h = Math.floor(remaining / 3600000);
      const m = Math.floor((remaining % 3600000) / 60000);
      const s = Math.floor((remaining % 60000) / 1000);
      setCountdownStr(
        `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [countdown]);

  // ── Matrix Rain Canvas ──────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const cols = Math.floor(window.innerWidth / 16);
    const drops = Array(cols).fill(1);
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[]|/\\';

    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '14px monospace';
      drops.forEach((y, i) => {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const brightness = Math.random() > 0.05 ? '0, 255, 70' : '180, 255, 180';
        ctx.fillStyle = `rgba(${brightness}, 0.9)`;
        ctx.fillText(char, i * 16, y * 16);
        if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // ── Terminal Lines Typewriter ───────────────────────────────
  useEffect(() => {
    let i = 0;
    const addLine = () => {
      if (i < HACK_LINES.length) {
        setTermLines(prev => [...prev, HACK_LINES[i]]);
        i++;
        setTimeout(addLine, 280 + Math.random() * 400);
      }
    };
    const timeout = setTimeout(addLine, 800);
    return () => clearTimeout(timeout);
  }, []);

  // ── Glitch Pulse every ~4s ──────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 400);
    }, 4000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  // ── Contact Flash every ~7s ─────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setShowContactFlash(true);
      setTimeout(() => setShowContactFlash(false), 1200);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  // ── DESKTOP: Konami Code Listener ──────────────────────────
  const handleKey = useCallback((e) => {
    const buf = konamiBufferRef.current;
    buf.push(e.key);
    if (buf.length > KONAMI.length) buf.shift();
    if (buf.length === KONAMI.length && buf.every((k, i) => k === KONAMI[i])) {
      restore(onRestore);
    }
  }, [onRestore]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // ── MOBILE: Long-Press Skull (3 seconds) ───────────────────
  const longPressTimerRef = useRef(null);

  const startLongPress = useCallback(() => {
    longPressTimerRef.current = setTimeout(() => {
      restore(onRestore);
    }, LONG_PRESS_MS);
  }, [onRestore]);

  const cancelLongPress = useCallback(() => {
    clearTimeout(longPressTimerRef.current);
  }, []);

  return (
    <div className="hack-overlay">
      {/* Matrix Rain Background */}
      <canvas ref={canvasRef} className="hack-canvas" />

      {/* Dark overlay tint */}
      <div className="hack-tint" />

      {/* Scanlines effect */}
      <div className="hack-scanlines" />

      {/* Main content */}
      <div className={`hack-content ${glitchActive ? 'hack-glitch' : ''}`}>

        {/* ⚠ WARNING HEADER — skull: long-press 10s on mobile to restore */}
        <div
          className="hack-skull"
          onMouseDown={startLongPress}
          onMouseUp={cancelLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={(e) => { e.preventDefault(); startLongPress(); }}
          onTouchEnd={cancelLongPress}
          onTouchCancel={cancelLongPress}
          style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
        >☠</div>

        <div className="hack-title">SYSTEM COMPROMISED</div>
        <div className="hack-subtitle">YOUR SECURITY HAS BEEN BREACHED</div>

        {/* Fake IP / timestamp bar */}
        <div className="hack-info-bar">
          <span className="hack-info-item">
            <span className="hack-info-label">ORIGIN IP</span>
            <span className="hack-info-value">185.220.101.47</span>
          </span>
          <span className="hack-info-sep">|</span>
          <span className="hack-info-item">
            <span className="hack-info-label">TARGET</span>
            <span className="hack-info-value">solyminxorders.pages.dev</span>
          </span>
          <span className="hack-info-sep">|</span>
          <span className="hack-info-item">
            <span className="hack-info-label">TIMESTAMP</span>
            <span className="hack-info-value hack-blink">{new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC</span>
          </span>
        </div>

        {/* Terminal window */}
        <div className="hack-terminal">
          <div className="hack-term-header">
            <span className="hack-term-dot hack-term-dot-r" />
            <span className="hack-term-dot hack-term-dot-y" />
            <span className="hack-term-dot hack-term-dot-g" />
            <span className="hack-term-title">root@d4rkn3t:~# intrusion_suite v4.2.0</span>
          </div>
          <div className="hack-term-body">
            {termLines.map((line, idx) => (
              <div
                key={idx}
                className={`hack-term-line ${(line && line.includes('COMPLETE')) || (line && line.includes('BELONG')) ? 'hack-term-danger' : ''}`}
              >
                {line}
              </div>
            ))}
            <span className="hack-term-cursor">█</span>
          </div>
        </div>

        {/* Ransom message */}
        <div className="hack-ransom-box">
          <div className="hack-ransom-title">⚠ DATA HELD HOSTAGE ⚠</div>
          <div className="hack-ransom-text">
            All order records, customer data, and payment information
            have been encrypted and exfiltrated to our servers.
          </div>
          <div className="hack-ransom-text" style={{ marginTop: '8px' }}>
            To receive your decryption key, transfer <strong>0.05 BTC</strong> to:
          </div>
          <div className="hack-btc-address">
            bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
          </div>
          <div className="hack-ransom-text" style={{ marginTop: '8px', fontSize: '0.7rem', opacity: 0.7 }}>
            Failure to comply within <span className="hack-blink hack-timer">{countdownStr}</span> will result in permanent data deletion.
          </div>
        </div>

        {/* Flashing exfiltration message */}
        {showContactFlash && (
          <div className="hack-flash-msg">
            ⚡ ATTEMPTING SECONDARY EXFILTRATION... ⚡
          </div>
        )}
      </div>

      {/* Corner decorations */}
      <div className="hack-corner hack-corner-tl" />
      <div className="hack-corner hack-corner-tr" />
      <div className="hack-corner hack-corner-bl" />
      <div className="hack-corner hack-corner-br" />
    </div>
  );
}
