import React, { useEffect, useRef, useState } from 'react';

export function isNewYearDay(date = new Date()) {
  return date.getMonth() === 0 && date.getDate() === 1;
}

const FIREWORK_PALETTES = {
  gold: ['#FFD700', '#FFF3B0', '#F59E0B', '#FEF08A'],
  sakura: ['#FF69B4', '#F472B6', '#FBCFE8', '#FFF1F2'],
  cyan: ['#38BDF8', '#7DD3FC', '#BAE6FD', '#E0F2FE'],
  violet: ['#C084FC', '#A855F7', '#E9D5FF', '#F5D0FE'],
  crimson: ['#FB7185', '#F43F5E', '#FDA4AF', '#FFE4E6'],
  emerald: ['#34D399', '#6EE7B7', '#A7F3D0', '#FEF08A'],
  pearl: ['#FFFFFF', '#FDE68A', '#F9A8D4', '#BAE6FD']
};

let sharedAudioEngine = null;

function makeDistortionCurve(amount = 30) {
  const samples = 256;
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

export function unlockNewYearAudio() {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioEngine) {
    sharedAudioEngine = createWebAudioEngine();
  }
  sharedAudioEngine?.resume();
  return sharedAudioEngine;
}

function createWebAudioEngine() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  const rfiCurve = makeDistortionCurve(24);
  const zxCurve = makeDistortionCurve(45);

  // Preload REAL recorded motorcycle rev MP3s (CC-BY-3.0 Wikimedia Commons, trimmed cleanly)
  const buffers = { rfi: null, zx: null };
  let activeRfiNode = null;
  let activeZxNode = null;

  const loadSample = (key, path) => {
    try {
      fetch(path)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
        .then((decoded) => {
          if (decoded) buffers[key] = decoded;
        })
        .catch(() => {});
    } catch {}
  };
  const pubUrl = process.env.PUBLIC_URL || '';
  loadSample('rfi', `${pubUrl}/sfx/rfi-rev.mp3`);
  loadSample('zx', `${pubUrl}/sfx/zx-rev.mp3`);

  const stopNode = (nodeRef) => {
    if (!nodeRef) return;
    try {
      nodeRef.source.stop();
    } catch {}
    try {
      nodeRef.source.disconnect();
      nodeRef.gain.disconnect();
    } catch {}
  };

  return {
    ctx,
    isRunning: () => ctx.state === 'running',
    hasRealRfi: () => Boolean(buffers.rfi),
    hasRealZx: () => Boolean(buffers.zx),
    resume: () => {
      if (ctx.state === 'suspended') {
        return ctx.resume().catch(() => {});
      }
      return Promise.resolve();
    },
    startRfiTrack: () => {
      try {
        if (ctx.state !== 'running' || !buffers.rfi) return false;
        if (activeRfiNode) return true;
        const source = ctx.createBufferSource();
        source.buffer = buffers.rfi;
        source.loop = true;
        source.playbackRate.value = 1.12; // Crisp 150cc DOHC Raider Fi pitch
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.36, ctx.currentTime + 0.18); // Modest vs Big Bike!
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0, 0.2);
        activeRfiNode = { source, gain };
        return true;
      } catch {
        return false;
      }
    },
    stopRfiTrack: () => {
      if (activeRfiNode) {
        stopNode(activeRfiNode);
        activeRfiNode = null;
      }
    },
    startZxTrack: () => {
      try {
        if (ctx.state !== 'running' || !buffers.zx) return false;
        if (activeZxNode) return true;
        const source = ctx.createBufferSource();
        source.buffer = buffers.zx;
        source.loop = true;
        source.loopStart = 5.4;
        source.loopEnd = Math.min(15.6, buffers.zx.duration || 15.6);
        source.playbackRate.value = 1.15; // High-revving 15,500 RPM ZX-4RR inline-4 scream!
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 0.14); // MASSIVELY LOUD!
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0, 5.4); // Jumps straight into the screaming rev-limiter buildup!
        activeZxNode = { source, gain };
        return true;
      } catch {
        return false;
      }
    },
    stopZxTrack: () => {
      if (activeZxNode) {
        stopNode(activeZxNode);
        activeZxNode = null;
      }
    },
    stopAllBikes: () => {
      if (activeRfiNode) {
        stopNode(activeRfiNode);
        activeRfiNode = null;
      }
      if (activeZxNode) {
        stopNode(activeZxNode);
        activeZxNode = null;
      }
    },
    playWhistle: () => {
      try {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(780 + Math.random() * 250, now);
        osc.frequency.exponentialRampToValueAtTime(2150 + Math.random() * 450, now + 0.42);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.035, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      } catch {}
    },
    playBoom: (intensity = 1, withCrackle = false) => {
      try {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;

        // 1. Sub-bass chest-thump shell burst
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(118, now);
        sub.frequency.exponentialRampToValueAtTime(28, now + 0.36);
        subGain.gain.setValueAtTime(0.32 * intensity, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        sub.connect(subGain);
        subGain.connect(ctx.destination);
        sub.start(now);
        sub.stop(now + 0.42);

        // 2. Wide low-pass explosion rumble
        const bufferSize = Math.floor(ctx.sampleRate * 0.65);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.85);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(65, now + 0.6);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3 * intensity, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);

        // 3. Sparkling crackle tail (for Willow / Crown / Palm)
        if (withCrackle) {
          const snaps = 9;
          for (let s = 0; s < snaps; s++) {
            const delay = 0.22 + Math.random() * 0.48;
            const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.025), ctx.sampleRate);
            const sd = snapBuf.getChannelData(0);
            for (let j = 0; j < sd.length; j++) {
              sd[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / sd.length, 4);
            }
            const src = ctx.createBufferSource();
            src.buffer = snapBuf;
            const hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 2200 + Math.random() * 1400;
            const sg = ctx.createGain();
            sg.gain.setValueAtTime(0.08 + Math.random() * 0.06, now + delay);
            sg.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.025);
            src.connect(hp);
            hp.connect(sg);
            sg.connect(ctx.destination);
            src.start(now + delay);
          }
        }
      } catch {}
    },
    playRev: (isInline4 = false) => {
      try {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;

        if (!isInline4) {
          // === SUZUKI RAIDER R150 Fi OPEN PIPE (Single-Cylinder 4-stroke DOHC) ===
          // Real firing freq: RPM/120 (~28Hz -> 88Hz @ 10,500 RPM) + dry metallic open-pipe rasp + decel snaps
          const dur = 0.46;
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const shaper = ctx.createWaveShaper();
          const formant = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc1.type = 'sawtooth';
          osc2.type = 'square';
          osc1.frequency.setValueAtTime(34, now);
          osc1.frequency.exponentialRampToValueAtTime(88, now + 0.19);
          osc1.frequency.exponentialRampToValueAtTime(42, now + dur);

          osc2.frequency.setValueAtTime(68, now);
          osc2.frequency.exponentialRampToValueAtTime(176, now + 0.19);
          osc2.frequency.exponentialRampToValueAtTime(84, now + dur);

          shaper.curve = rfiCurve;
          formant.type = 'bandpass';
          formant.frequency.setValueAtTime(520, now);
          formant.frequency.linearRampToValueAtTime(980, now + 0.19);
          formant.frequency.linearRampToValueAtTime(440, now + dur);
          formant.Q.value = 1.9;

          // Modest volume so the ZX-4RR totally overpowers it!
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
          gain.gain.linearRampToValueAtTime(0.09, now + 0.22);
          gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

          osc1.connect(shaper);
          osc2.connect(shaper);
          shaper.connect(formant);
          formant.connect(gain);
          gain.connect(ctx.destination);
          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + dur + 0.02);
          osc2.stop(now + dur + 0.02);

          // Crisp 150cc decel "tik-tik-pop" after rolling off throttle
          for (let d = 0; d < 2; d++) {
            const dt = now + 0.26 + d * 0.075;
            const popBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate);
            const pd = popBuf.getChannelData(0);
            for (let j = 0; j < pd.length; j++) {
              pd[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / pd.length, 3.8);
            }
            const ps = ctx.createBufferSource();
            ps.buffer = popBuf;
            const pf = ctx.createBiquadFilter();
            pf.type = 'bandpass';
            pf.frequency.value = 1300;
            const pg = ctx.createGain();
            pg.gain.setValueAtTime(0.1, dt);
            pg.gain.exponentialRampToValueAtTime(0.001, dt + 0.04);
            ps.connect(pf);
            pf.connect(pg);
            pg.connect(ctx.destination);
            ps.start(dt);
          }
          return;
        }

        // === KAWASAKI NINJA ZX-4RR (399cc Flat-Plane 180° Inline-4 @ 15,500 RPM!) ===
        // Real firing freq: RPM/30 -> 170Hz up to 520Hz fundamental + F1-like 2x/3x/4x scream harmonics + gas tear!
        const dur = 0.68;
        const freqs = [1, 2, 3, 4];
        const weights = [0.45, 0.34, 0.24, 0.16];
        const shaper = ctx.createWaveShaper();
        shaper.curve = zxCurve;

        const peakFilter = ctx.createBiquadFilter();
        peakFilter.type = 'peaking';
        peakFilter.frequency.setValueAtTime(2400, now);
        peakFilter.Q.value = 1.4;
        peakFilter.gain.value = 7;

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.001, now);
        masterGain.gain.linearRampToValueAtTime(0.32, now + 0.07);
        // Rev-limiter bounce flutter at peak 15,500 RPM!
        masterGain.gain.setValueAtTime(0.34, now + 0.24);
        masterGain.gain.setValueAtTime(0.22, now + 0.29);
        masterGain.gain.setValueAtTime(0.36, now + 0.34);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        shaper.connect(peakFilter);
        peakFilter.connect(masterGain);
        masterGain.connect(ctx.destination);

        freqs.forEach((mult, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 0 ? 'sawtooth' : idx === 1 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(175 * mult, now);
          osc.frequency.exponentialRampToValueAtTime(525 * mult, now + 0.25);
          osc.frequency.setValueAtTime(540 * mult, now + 0.34);
          osc.frequency.exponentialRampToValueAtTime(230 * mult, now + dur);
          g.gain.value = weights[idx];
          osc.connect(g);
          g.connect(shaper);
          osc.start(now);
          osc.stop(now + dur + 0.02);
        });

        // High-velocity 4-into-1 exhaust air tear noise (2.2kHz–4.5kHz)
        const tearBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const td = tearBuf.getChannelData(0);
        for (let i = 0; i < td.length; i++) {
          td[i] = (Math.random() * 2 - 1);
        }
        const tearSrc = ctx.createBufferSource();
        tearSrc.buffer = tearBuf;
        const tearBp = ctx.createBiquadFilter();
        tearBp.type = 'bandpass';
        tearBp.frequency.setValueAtTime(1800, now);
        tearBp.frequency.exponentialRampToValueAtTime(3800, now + 0.28);
        tearBp.Q.value = 1.2;
        const tearGain = ctx.createGain();
        tearGain.gain.setValueAtTime(0.001, now);
        tearGain.gain.linearRampToValueAtTime(0.14, now + 0.12);
        tearGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        tearSrc.connect(tearBp);
        tearBp.connect(tearGain);
        tearGain.connect(ctx.destination);
        tearSrc.start(now);
      } catch {}
    },
    playPop: (isBigBike = false) => {
      try {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const dur = isBigBike ? 0.19 : 0.07;
        const bufferSize = Math.floor(ctx.sampleRate * dur);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, isBigBike ? 1.9 : 3.6);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(isBigBike ? 640 : 1250, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(isBigBike ? 0.48 : 0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);

        // Extra punchy bass cannon thump for ZX-4RR backfire gunshot!
        if (isBigBike) {
          const punch = ctx.createOscillator();
          const pg = ctx.createGain();
          punch.type = 'sine';
          punch.frequency.setValueAtTime(150, now);
          punch.frequency.exponentialRampToValueAtTime(42, now + 0.13);
          pg.gain.setValueAtTime(0.32, now);
          pg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          punch.connect(pg);
          pg.connect(ctx.destination);
          punch.start(now);
          punch.stop(now + 0.16);
        }
      } catch {}
    },
    close: () => {
      // Keep sharedAudioEngine alive across Home replays so audio stays unlocked!
    }
  };
}

/**
 * Authentic 2D Suzuki Raider R150 Fi (Hyper-Underbone King)
 * Key unmistakable Raider Fi silhouette details:
 * - Long exposed chrome telescopic front forks with twin triple clamps & low clip-on bars
 * - Floating pointed Predator LED headlamp (clear open gap underneath above front fender!)
 * - Deep U-shaped underbone step-through dip (NO scooter apron!)
 * - Prominent vertical front liquid radiator + exposed silver/bronze DOHC 150cc engine
 * - Sleek angular Ecstar Blue wing fairings sweeping back into a razor-thin upswept tail (patulis)
 * - Slim flat racing seat + silver rear grab bar + super-skinny 17" Raider Y-spoke wheels
 * - Burnt-titanium Daeng/Kou open pipe sweeping from front cylinder head under engine & up!
 */
function drawRealisticRaiderFi(ctx, x, y, scale, wheelAngle, revIntensity, wheelieAngle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (wheelieAngle !== 0) {
    ctx.translate(-36, 0);
    ctx.rotate(-wheelieAngle);
    ctx.translate(36, 0);
  }

  const vibY = revIntensity > 0 ? Math.sin(performance.now() * 0.095) * 1.3 * revIntensity : 0;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(2, 2.5, 58, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Super-skinny 17" Raider Fi cast alloy wheels (60/80 & 70/90 slim profile!)
  const drawRaiderWheel = (wx, wy, r, discR) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelAngle);

    // Slim street tire (noticeably thinner tire wall than a big bike!)
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#18181b';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#09090b';
    ctx.stroke();

    // Inner open-spoke space (gives light, skinny hyper-underbone wheel look!)
    ctx.beginPath();
    ctx.arc(0, 0, r - 3.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#38bdf8'; // Ecstar blue rim accent
    ctx.stroke();

    // Signature thin 5-pair Raider Fi Y-spokes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.25;
    for (let i = 0; i < 5; i++) {
      const base = (i * Math.PI * 2) / 5;
      for (const offset of [-0.15, 0.15]) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(base) * 3.8, Math.sin(base) * 3.8);
        ctx.lineTo(Math.cos(base + offset) * (r - 3.8), Math.sin(base + offset) * (r - 3.8));
        ctx.stroke();
      }
    }

    // Large front / slim rear petal brake rotor
    ctx.beginPath();
    ctx.arc(0, 0, discR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = '#64748b';
    ctx.stroke();

    // Axle hub
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.restore();

    // Gold Nissin-style brake caliper
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(wx - 4, wy - discR - 1, 5.5, 4, 1.5);
    ctx.fill();
  };

  drawRaiderWheel(-37, -20.5, 20.5, 7.2);
  drawRaiderWheel(39, -20.5, 20.5, 9.2);

  ctx.save();
  ctx.translate(0, vibY);

  // Slim long Raider box-section swingarm + bright red center monoshock
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(-37, -22);
  ctx.lineTo(-4, -24.5);
  ctx.lineTo(-4, -19.5);
  ctx.lineTo(-37, -18.8);
  ctx.closePath();
  ctx.fill();
  // Red center monoshock spring clearly visible under the slim tail!
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(-10, -40);
  ctx.stroke();

  // Exposed Vertical 150cc DOHC Engine Block (standing upright in open belly!)
  const engGrad = ctx.createLinearGradient(-7, -41, 13, -18);
  engGrad.addColorStop(0, '#cbd5e1');
  engGrad.addColorStop(0.45, '#64748b');
  engGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = engGrad;
  ctx.beginPath();
  ctx.roundRect(-7, -34, 20, 17, 3);
  ctx.fill();
  // Upright twin-cam DOHC cylinder & head leaning slightly forward
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.lineTo(6, -44);
  ctx.lineTo(15, -42);
  ctx.lineTo(11, -32);
  ctx.closePath();
  ctx.fill();
  // Signature bronze-gold SUZUKI clutch side cover
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(1, -23.5, 6.8, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Prominent Upright Liquid-Cooled Radiator (classic Raider Fi signature behind front tire!)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(16, -44, 6.5, 19, 1.5);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Exposed Twin-Spar Underbone Frame Spine (visible U-dip!)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -41);
  ctx.lineTo(10, -43);
  ctx.lineTo(24, -55);
  ctx.stroke();

  // === AUTHENTIC DAENG / KOU TITANIUM OPEN PIPE EXHAUST ===
  // Curved rainbow burnt-titanium header exiting FRONT of DOHC head, under belly & up!
  const headerGrad = ctx.createLinearGradient(15, -39, -28, -16);
  headerGrad.addColorStop(0, '#2563eb'); // blue burnt exhaust port
  headerGrad.addColorStop(0.25, '#9333ea'); // purple titanium weld
  headerGrad.addColorStop(0.55, '#f59e0b'); // gold bronze curve
  headerGrad.addColorStop(1, '#e2e8f0'); // stainless mid-pipe
  ctx.strokeStyle = headerGrad;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -38);
  ctx.quadraticCurveTo(21, -24, 10, -14.5);
  ctx.lineTo(-15, -14.5);
  ctx.quadraticCurveTo(-27, -16, -37, -25);
  ctx.stroke();

  // Sleek Upswept Tapered Open Pipe Canister parallel to the sharp tail
  ctx.save();
  ctx.translate(-45, -31);
  ctx.rotate(0.5);
  const canGrad = ctx.createLinearGradient(-18, 0, 14, 0);
  canGrad.addColorStop(0, '#2563eb');
  canGrad.addColorStop(0.18, '#9333ea');
  canGrad.addColorStop(0.32, '#f59e0b');
  canGrad.addColorStop(0.52, '#e2e8f0');
  canGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = canGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -4.4);
  ctx.lineTo(13, -3.0);
  ctx.lineTo(13, 3.0);
  ctx.lineTo(-18, 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = revIntensity > 0.2 ? '#fef08a' : '#09090b';
  ctx.beginPath();
  ctx.ellipse(-18, 0, 1.8, 4.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // === EXPOSED LONG SPORT TELESCOPIC FORKS (THE #1 RAIDER 150 SIGNATURE!) ===
  // Chrome upper stanchions going all the way up to the clip-on handlebar clamp!
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(39, -20.5);
  ctx.lineTo(22, -62);
  ctx.stroke();
  // Matte black lower fork sliders
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(38, -23);
  ctx.lineTo(31.5, -39);
  ctx.stroke();
  // Twin Aluminum Triple Clamps (upper & lower) + low clip-on bars
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(20, -61);
  ctx.lineTo(26, -60);
  ctx.moveTo(25, -49);
  ctx.lineTo(31, -48);
  ctx.stroke();

  // Slim Sharp Front Fender (hugging skinny tire with clean OPEN AIR GAP above it!)
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(27, -36);
  ctx.quadraticCurveTo(40, -42, 50, -35);
  ctx.lineTo(44, -33.5);
  ctx.quadraticCurveTo(38, -36.5, 29, -33.5);
  ctx.closePath();
  ctx.fill();

  // === ICONIC FLOATING RAIDER Fi PREDATOR / INSECT HEADLAMP (NO SCOOTER APRON!) ===
  const cowlGrad = ctx.createLinearGradient(22, -63, 41, -46);
  cowlGrad.addColorStop(0, '#0284c7');
  cowlGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = cowlGrad;
  ctx.beginPath();
  ctx.moveTo(22, -60); // meter visor top
  ctx.lineTo(36, -57); // sharp angular top brow
  ctx.lineTo(42, -49); // signature pointed Raider Fi beak!
  ctx.lineTo(31, -45); // tucked chin leaving OPEN AIR above front fender!
  ctx.lineTo(24, -52);
  ctx.closePath();
  ctx.fill();
  // Mini dark meter visor screen on top of headlamp
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(21, -60);
  ctx.lineTo(31, -62);
  ctx.lineTo(34, -57);
  ctx.lineTo(24, -58);
  ctx.closePath();
  ctx.fill();
  // Crisp Angular Raider Fi LED Headlight & Beam
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.moveTo(35, -56);
  ctx.lineTo(42, -49);
  ctx.lineTo(35, -47);
  ctx.closePath();
  ctx.fill();
  const beamGrad = ctx.createLinearGradient(40, -51, 130, -24);
  beamGrad.addColorStop(0, 'rgba(224, 242, 254, 0.36)');
  beamGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(40, -55);
  ctx.lineTo(130, -30);
  ctx.lineTo(130, -5);
  ctx.lineTo(36, -47);
  ctx.closePath();
  ctx.fill();

  // === SLIM SWEPT-BACK RAIDER Fi WING FAIRING + RAZOR-THIN POINTED TAIL ("PATULIS") ===
  const wingGrad = ctx.createLinearGradient(-52, -52, 24, -34);
  wingGrad.addColorStop(0, '#0369a1');
  wingGrad.addColorStop(0.55, '#0284c7');
  wingGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = wingGrad;
  // Side radiator wing shroud (leaves U-dip cleanly visible!)
  ctx.beginPath();
  ctx.moveTo(10, -43);
  ctx.lineTo(23, -47);
  ctx.lineTo(26, -38);
  ctx.lineTo(15, -31);
  ctx.lineTo(5, -36);
  ctx.closePath();
  ctx.fill();
  // Razor-thin upswept Raider tail side panel
  ctx.beginPath();
  ctx.moveTo(-53, -51); // ultra-sharp pointed tail tip!
  ctx.lineTo(-14, -42);
  ctx.lineTo(6, -40);
  ctx.lineTo(2, -35);
  ctx.lineTo(-18, -36);
  ctx.closePath();
  ctx.fill();
  // Signature Suzuki Ecstar neon-yellow & white racing slash
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-45, -48);
  ctx.lineTo(-16, -40);
  ctx.moveTo(12, -41);
  ctx.lineTo(23, -43);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-38, -45);
  ctx.lineTo(-12, -38.5);
  ctx.stroke();

  // Silver Rear Pillion Grab Rail + Slim Flat Racing Seat ("Flat Seat" Raider look!)
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-46, -50);
  ctx.lineTo(-55, -53);
  ctx.lineTo(-51, -49);
  ctx.stroke();
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(-45, -50);
  ctx.lineTo(-16, -44);
  ctx.lineTo(7, -43); // flat slim underbone saddle
  ctx.lineTo(6, -39.5);
  ctx.lineTo(-42, -46.5);
  ctx.closePath();
  ctx.fill();

  // Sharp Red LED Taillight
  ctx.fillStyle = '#ef4444';
  ctx.shadowColor = '#ef4444';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(-53, -50, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // === REALISTIC 2D RIDER (Streetwear Hoodie + Full-Face Helmet on Clip-On Bars) ===
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -47);
  ctx.lineTo(3, -39);
  ctx.lineTo(-7, -21);
  ctx.stroke();
  // Sneaker on alloy rearset
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-11, -22.5, 11, 4.6, 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-9, -20.5, 6, 1.6);

  // Rider torso leaning sporty over the U-dip
  const jacketGrad = ctx.createLinearGradient(-21, -74, 9, -46);
  jacketGrad.addColorStop(0, '#334155');
  jacketGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = jacketGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -47);
  ctx.lineTo(-10, -75);
  ctx.lineTo(7, -71);
  ctx.lineTo(-2, -46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-10, -69);
  ctx.lineTo(3, -66);
  ctx.stroke();

  // Arm & gloved hand gripping low Raider clip-on throttle!
  const twist = revIntensity > 0 ? Math.sin(performance.now() * 0.11) * 1.7 : 0;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(-2, -67);
  ctx.lineTo(12, -61);
  ctx.lineTo(23, -59 + twist);
  ctx.stroke();
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(23, -59 + twist, 3.1, 0, Math.PI * 2);
  ctx.fill();

  // Full-face sport helmet (Matte Black + Ecstar Blue Graphic + Iridium Visor)
  ctx.save();
  ctx.translate(2, -82);
  ctx.rotate(0.16);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 11.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, 0, 9.6, -Math.PI * 0.88, -Math.PI * 0.12);
  ctx.stroke();
  const visorGrad = ctx.createLinearGradient(4, -6, 12, 4);
  visorGrad.addColorStop(0, '#38bdf8');
  visorGrad.addColorStop(1, '#818cf8');
  ctx.fillStyle = visorGrad;
  ctx.beginPath();
  ctx.moveTo(4, -5.8);
  ctx.quadraticCurveTo(13, -2, 11, 4.5);
  ctx.lineTo(4, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();

  // World coordinates of the Daeng/Kou open pipe outlet mouth
  return {
    pipeX: x - 60 * scale,
    pipeY: y - 39 * scale + vibY * scale
  };
}

/**
 * Realistic 2D Kawasaki Ninja ZX-4RR (KRT Edition: Lime Green / Ebony Black / Pearl White / Red)
 * with authentic wide 160 rear tire, KRT green rim tape, Showa gold/black USD forks,
 * dual front petal discs, sculpted side air ducts, green trellis frame peek,
 * shorty titanium/carbon open megaphone pipe, and tucked sportbike rider.
 */
function drawRealisticZx4rr(ctx, x, y, scale, wheelAngle, revIntensity, wheelieAngle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (wheelieAngle !== 0) {
    ctx.translate(-38, 0);
    ctx.rotate(-wheelieAngle);
    ctx.translate(38, 0);
  }

  const vibY = revIntensity > 0 ? Math.sin(performance.now() * 0.14) * 1.15 * revIntensity : 0;

  // Heavy sportbike ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.ellipse(4, 3, 66, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wide supersport 17" wheels (fat 160 rear, 120 front + KRT lime green rim tape)
  const drawSupersportWheel = (wx, wy, r, isFront) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelAngle);

    // Wide sport rubber tire
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#141417';
    ctx.fill();
    ctx.lineWidth = isFront ? 4.8 : 5.6;
    ctx.strokeStyle = '#09090b';
    ctx.stroke();

    // Signature KRT Lime Green Rim Tape!
    ctx.beginPath();
    ctx.arc(0, 0, r - 5.2, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#65d019';
    ctx.stroke();

    // 5-spoke split supersport cast alloy rim
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.3;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 5.5), Math.sin(a) * (r - 5.5));
      ctx.stroke();
    }

    // Large dual front / rear brake discs
    const discR = isFront ? 10.5 : 8.2;
    ctx.beginPath();
    ctx.arc(0, 0, discR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Gold anodized brake carrier ring
    ctx.beginPath();
    ctx.arc(0, 0, discR * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = '#b45309';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.restore();

    // Radial monobloc brake caliper
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(wx - (isFront ? 9 : 4), wy - (isFront ? 10 : 8), 6.5, 8, 2);
    ctx.fill();
  };

  drawSupersportWheel(-41, -21, 21, false);
  drawSupersportWheel(44, -20.5, 20.5, true);

  ctx.save();
  ctx.translate(0, vibY);

  // Curved cast supersport banana swingarm
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-41, -23);
  ctx.quadraticCurveTo(-24, -28, -8, -25);
  ctx.lineTo(-8, -17);
  ctx.lineTo(-41, -18);
  ctx.closePath();
  ctx.fill();

  // Horizontal Back-Link Rear Shock (Lime Green KRT spring!)
  ctx.strokeStyle = '#65d019';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-17, -27);
  ctx.lineTo(-5, -31);
  ctx.stroke();

  // === SHORTY RACING OPEN EXHAUST (SC-Project / Megaphone style low right-side) ===
  // 4-into-1 underbelly titanium mid-pipe
  const midGrad = ctx.createLinearGradient(8, -14, -24, -18);
  midGrad.addColorStop(0, '#f59e0b');
  midGrad.addColorStop(0.6, '#94a3b8');
  midGrad.addColorStop(1, '#3b82f6');
  ctx.strokeStyle = midGrad;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(8, -15);
  ctx.quadraticCurveTo(-8, -13, -24, -18);
  ctx.stroke();

  // Shorty Megaphone Carbon + Titanium Tip Canister
  ctx.save();
  ctx.translate(-34, -22);
  ctx.rotate(0.38);
  const megaGrad = ctx.createLinearGradient(-16, 0, 12, 0);
  megaGrad.addColorStop(0, '#3b82f6'); // burnt titanium blue lip
  megaGrad.addColorStop(0.2, '#f59e0b'); // gold heat tint
  megaGrad.addColorStop(0.38, '#1e293b'); // carbon fiber weave body
  megaGrad.addColorStop(0.8, '#334155');
  megaGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = megaGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -6.2); // wider megaphone exit
  ctx.lineTo(12, -3.8);
  ctx.lineTo(12, 3.8);
  ctx.lineTo(-16, 6.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Glowing hot pipe mouth when screaming at 15k RPM
  ctx.fillStyle = revIntensity > 0.25 ? '#93c5fd' : '#09090b';
  ctx.beginPath();
  ctx.ellipse(-16, 0, 2.2, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Showa SFF-BP Inverted USD Front Forks (Gold outer tubes + chrome stanchions)
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(37, -34);
  ctx.lineTo(28, -56);
  ctx.stroke();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(44, -20.5);
  ctx.lineTo(36, -36);
  ctx.stroke();

  // Aerodynamic Front Fender (KRT Lime Green)
  ctx.fillStyle = '#65d019';
  ctx.beginPath();
  ctx.moveTo(32, -36);
  ctx.quadraticCurveTo(46, -42, 55, -34);
  ctx.lineTo(48, -32);
  ctx.quadraticCurveTo(42, -35, 34, -33);
  ctx.closePath();
  ctx.fill();

  // === FULL KAWASAKI NINJA ZX-4RR KRT EDITION FAIRINGS ===
  // Ebony Black Belly Pan (4-cylinder under-cowl)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-14, -15);
  ctx.lineTo(28, -16);
  ctx.lineTo(36, -31);
  ctx.lineTo(-4, -35);
  ctx.closePath();
  ctx.fill();

  // Signature KRT Lime Green Full Fairing + Aggressive Ram-Air Ninja Nose
  const krtGreen = ctx.createLinearGradient(0, -56, 48, -24);
  krtGreen.addColorStop(0, '#84e11f');
  krtGreen.addColorStop(0.55, '#65d019');
  krtGreen.addColorStop(1, '#4ca60e');
  ctx.fillStyle = krtGreen;
  ctx.beginPath();
  ctx.moveTo(-6, -40);
  ctx.lineTo(14, -52);
  ctx.lineTo(33, -56); // upper nose cowl
  ctx.lineTo(52, -45); // sharp Ninja ZX-4RR snout & center ram-air intake
  ctx.lineTo(44, -31);
  ctx.lineTo(24, -22);
  ctx.lineTo(-2, -26);
  ctx.closePath();
  ctx.fill();

  // Sculpted Side Air Duct + KRT Ebony/White/Red Racing Livery Slash
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.moveTo(6, -44);
  ctx.lineTo(37, -43);
  ctx.lineTo(29, -32);
  ctx.lineTo(4, -35);
  ctx.closePath();
  ctx.fill();
  // Pearl Blizzard White KRT racing stripe
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(9, -42);
  ctx.lineTo(34, -41);
  ctx.stroke();
  // KRT Crimson Red accent slash
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(11, -37);
  ctx.lineTo(29, -36);
  ctx.stroke();

  // Exposed High-Tensile Steel Trellis Frame peek (Kawasaki signature!)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -42);
  ctx.lineTo(2, -37);
  ctx.lineTo(10, -45);
  ctx.stroke();

  // Muscular Sculpted Fuel Tank (KRT Lime Green + Black Knee Grip)
  ctx.fillStyle = krtGreen;
  ctx.beginPath();
  ctx.moveTo(-12, -44);
  ctx.quadraticCurveTo(3, -61, 22, -53);
  ctx.lineTo(13, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.ellipse(2, -47, 7, 3.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Slim Upswept Supersport Tail Cowl (KRT Green + Black Aero Vent)
  ctx.fillStyle = krtGreen;
  ctx.beginPath();
  ctx.moveTo(-56, -59);
  ctx.lineTo(-26, -50);
  ctx.lineTo(-12, -42);
  ctx.lineTo(-30, -43);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-45, -53);
  ctx.lineTo(-31, -48);
  ctx.lineTo(-34, -46);
  ctx.closePath();
  ctx.fill();

  // Tinted Double-Bubble Racing Windscreen + Winglet Mirror
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.moveTo(25, -55);
  ctx.quadraticCurveTo(38, -66, 48, -49);
  ctx.lineTo(35, -53);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Two-Piece Split Supersport Seat
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(-32, -49);
  ctx.quadraticCurveTo(-20, -44, -9, -45);
  ctx.lineTo(-11, -41);
  ctx.lineTo(-31, -45);
  ctx.closePath();
  ctx.fill();

  // Fierce Dual-Eye LED Ninja Headlight & Long Projection Beam
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(43, -47);
  ctx.lineTo(52, -44);
  ctx.lineTo(47, -39);
  ctx.closePath();
  ctx.fill();
  const beamGrad = ctx.createLinearGradient(50, -44, 155, -20);
  beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(50, -46);
  ctx.lineTo(155, -26);
  ctx.lineTo(155, -2);
  ctx.lineTo(47, -38);
  ctx.closePath();
  ctx.fill();

  // Sharp LED Supersport Taillight
  ctx.fillStyle = '#ef4444';
  ctx.shadowColor = '#ef4444';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.arc(-55, -57, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // === REALISTIC 2D BIG BIKE RIDER (Full Racing Jacket, Boots & Aero Helmet) ===
  // Leg tucked tight on rearsets
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -47);
  ctx.lineTo(2, -37);
  ctx.lineTo(-10, -24);
  ctx.stroke();
  // KRT Green/Black sport riding boot
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.roundRect(-15, -25.5, 13, 5.4, 2);
  ctx.fill();
  ctx.fillStyle = '#65d019';
  ctx.fillRect(-13, -23.5, 6, 2);

  // Tucked Sportbike Leather/Mesh Jacket (Black + KRT Green Shoulder + Aero Speed Hump)
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(-25, -48);
  ctx.quadraticCurveTo(-18, -68, -6, -72); // speed hump
  ctx.lineTo(13, -67);
  ctx.lineTo(4, -48);
  ctx.closePath();
  ctx.fill();
  // KRT Lime Green shoulder accent
  ctx.fillStyle = '#65d019';
  ctx.beginPath();
  ctx.moveTo(-2, -69);
  ctx.lineTo(11, -66);
  ctx.lineTo(8, -59);
  ctx.lineTo(-4, -62);
  ctx.closePath();
  ctx.fill();

  // Arm reaching forward onto low clip-ons (twisting throttle during bomba!)
  const twist = revIntensity > 0 ? Math.sin(performance.now() * 0.16) * 1.6 : 0;
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 5.8;
  ctx.beginPath();
  ctx.moveTo(5, -63);
  ctx.lineTo(18, -56);
  ctx.lineTo(29, -54 + twist);
  ctx.stroke();
  ctx.fillStyle = '#65d019';
  ctx.beginPath();
  ctx.arc(29, -54 + twist, 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Aero Full-Face Racing Helmet (Rear Spoiler + KRT Graphic + Gold/Green Visor)
  ctx.save();
  ctx.translate(12, -77);
  ctx.rotate(0.24);
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Aero track spoiler on back of helmet
  ctx.fillStyle = '#65d019';
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(-18, -9);
  ctx.lineTo(-12, 1.5);
  ctx.closePath();
  ctx.fill();
  // Helmet stripe
  ctx.strokeStyle = '#65d019';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 10.2, -Math.PI * 0.85, -Math.PI * 0.1);
  ctx.stroke();
  // Iridescent gold-lime visor
  const visorGrad = ctx.createLinearGradient(4, -6, 13, 5);
  visorGrad.addColorStop(0, '#bef264');
  visorGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = visorGrad;
  ctx.beginPath();
  ctx.moveTo(4.5, -6);
  ctx.quadraticCurveTo(14, -2, 12, 5);
  ctx.lineTo(4.5, 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();

  // World coordinates of the shorty open pipe exit
  return {
    pipeX: x - 50 * scale,
    pipeY: y - 28 * scale + vibY * scale
  };
}

export default function NewYearCelebrationOverlay({ replayTrigger = 0 }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (!isNewYearDay()) return false;
    return window.innerWidth <= 820;
  });
  const [runId, setRunId] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [showAnniversary, setShowAnniversary] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const annivTimerRef = useRef(null);
  const soundEnabledRef = useRef(true);
  const lastTriggerRef = useRef(replayTrigger);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Auto-init & unlock Web Audio immediately on first tap/click anywhere (and when Home is tapped)
  useEffect(() => {
    if (!visible) return undefined;
    const eng = unlockNewYearAudio();
    audioRef.current = eng;
    if (eng?.isRunning()) {
      setAudioUnlocked(true);
    }
    const handleGesture = () => {
      const active = unlockNewYearAudio();
      audioRef.current = active;
      active?.resume().then(() => {
        if (active?.isRunning()) setAudioUnlocked(true);
      });
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
    };
  }, [visible, runId]);

  // Re-trigger whenever user taps "Home" on January 1 (mobile)
  useEffect(() => {
    if (replayTrigger === lastTriggerRef.current) return;
    lastTriggerRef.current = replayTrigger;
    if (typeof window === 'undefined') return;
    if (!isNewYearDay()) return;
    if (window.innerWidth > 820) return;
    const active = unlockNewYearAudio();
    audioRef.current = active;
    if (active?.isRunning()) setAudioUnlocked(true);
    setFadingOut(false);
    setShowAnniversary(false);
    setVisible(true);
    setRunId((n) => n + 1);
  }, [replayTrigger]);

  const toggleSound = () => {
    const active = unlockNewYearAudio();
    audioRef.current = active;
    active?.resume().then(() => {
      if (active?.isRunning()) setAudioUnlocked(true);
    });
    setSoundEnabled((prev) => {
      if (prev) active?.stopAllBikes();
      return !prev;
    });
  };

  const dismiss = () => {
    audioRef.current?.stopAllBikes();
    setFadingOut(true);
    setTimeout(() => setVisible(false), 420);
  };

  useEffect(() => {
    if (!visible) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets = [];
    const sparks = [];
    const burstBlooms = [];
    const exhaustParticles = [];
    const shockwaves = [];
    const popTexts = [];
    let skyFlash = 0;

    const launchRocket = (startXFrac, targetXFrac, targetYFrac, style, paletteKey) => {
      const sx = width * startXFrac;
      const tx = width * targetXFrac;
      const ty = height * targetYFrac;
      const palette = FIREWORK_PALETTES[paletteKey] || FIREWORK_PALETTES.gold;
      const flightFrames = 34 + Math.random() * 10;
      if (soundEnabledRef.current && audioRef.current && Math.random() < 0.55) {
        audioRef.current.playWhistle();
      }
      rockets.push({
        x: sx,
        y: height - 86,
        vx: (tx - sx) / flightFrames,
        vy: (ty - (height - 86)) / flightFrames - 0.5 * 0.08 * flightFrames,
        targetY: ty,
        palette,
        style,
        trail: []
      });
    };

    const explodeRocket = (r) => {
      const isGrand = r.style === 'willow' || r.style === 'crown' || r.style === 'palm';
      skyFlash = Math.min(0.32, skyFlash + (isGrand ? 0.18 : 0.12));
      burstBlooms.push({
        x: r.x,
        y: r.y,
        r: 10,
        maxR: isGrand ? 95 : 68,
        alpha: 0.78,
        color: r.palette[0]
      });
      if (soundEnabledRef.current && audioRef.current) {
        audioRef.current.playBoom(isGrand ? 1.15 : 0.88, isGrand || r.style === 'heart');
      }

      if (r.style === 'heart') {
        // Extra-lush Double-Layered Sakura & Gold Heart burst!
        const pts = 72;
        for (let i = 0; i < pts; i++) {
          const t = (i / pts) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          sparks.push({
            x: r.x,
            y: r.y,
            vx: hx * 0.28,
            vy: hy * 0.28,
            drag: 0.962,
            gravity: 0.028,
            alpha: 1,
            decay: 0.009 + Math.random() * 0.004,
            color: r.palette[i % r.palette.length],
            size: 2.6,
            twinkle: true,
            prevX: r.x,
            prevY: r.y
          });
          if (i % 2 === 0) {
            sparks.push({
              x: r.x,
              y: r.y,
              vx: hx * 0.16,
              vy: hy * 0.16,
              drag: 0.96,
              gravity: 0.025,
              alpha: 1,
              decay: 0.01 + Math.random() * 0.004,
              color: '#fde047',
              size: 2.0,
              twinkle: true,
              prevX: r.x,
              prevY: r.y
            });
          }
        }
        // Reveal glowing "Happy Anniversary!" right after the Heart firework explodes!
        setShowAnniversary(true);
        if (annivTimerRef.current) clearTimeout(annivTimerRef.current);
        annivTimerRef.current = setTimeout(() => setShowAnniversary(false), 3800);
        return;
      }

      if (r.style === 'doubleRing') {
        // Outer Cyan Halo + Inner Gold Star Core
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(a) * 4.4,
            vy: Math.sin(a) * 4.4,
            drag: 0.96,
            gravity: 0.036,
            alpha: 1,
            decay: 0.011,
            color: r.palette[0],
            size: 2.2,
            twinkle: false,
            prevX: r.x,
            prevY: r.y
          });
        }
        for (let i = 0; i < 36; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 1.1 + Math.random() * 1.9;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.955,
            gravity: 0.04,
            alpha: 1,
            decay: 0.013,
            color: '#FFD700',
            size: 2.0,
            twinkle: true,
            prevX: r.x,
            prevY: r.y
          });
        }
        return;
      }

      if (r.style === 'palm') {
        // Thick arching Palm fronds (9 bold arms with heavy gold tails)
        const arms = 11;
        for (let aIdx = 0; aIdx < arms; aIdx++) {
          const baseA = (aIdx / arms) * Math.PI * 2;
          for (let j = 0; j < 6; j++) {
            const sp = 1.9 + j * 0.65;
            sparks.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(baseA + (Math.random() - 0.5) * 0.08) * sp,
              vy: Math.sin(baseA + (Math.random() - 0.5) * 0.08) * sp,
              drag: 0.965,
              gravity: 0.068,
              alpha: 1,
              decay: 0.009 + Math.random() * 0.005,
              color: r.palette[j % r.palette.length],
              size: 2.6 - j * 0.2,
              twinkle: true,
              prevX: r.x,
              prevY: r.y
            });
          }
        }
        return;
      }

      // Willow / Peony / Crown / Strobe
      const isWillow = r.style === 'willow';
      const isCrown = r.style === 'crown';
      const count = isWillow ? 88 : isCrown ? 94 : 68;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = isWillow
          ? 1.5 + Math.random() * 4.4
          : isCrown
            ? (i % 3 === 0 ? 5.1 + Math.random() * 1.1 : 1.6 + Math.random() * 2.8)
            : 1.4 + Math.random() * 4.5;

        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: isWillow ? 0.972 : 0.955,
          gravity: isWillow ? 0.082 : 0.048,
          alpha: 1,
          decay: isWillow ? 0.0075 + Math.random() * 0.004 : 0.012 + Math.random() * 0.008,
          color: r.palette[Math.floor(Math.random() * r.palette.length)],
          size: isWillow ? 2.2 : 1.8 + Math.random() * 1.5,
          twinkle: isCrown || isWillow || Math.random() > 0.45,
          prevX: r.x,
          prevY: r.y
        });
      }
    };

    // === NON-REPETITIVE CHOREOGRAPHED FIREWORKS SCRIPT ===
    // Act 1 (0s – 10.0s): 10 full seconds of unique, escalating fireworks!
    // Act 2 & 3 (10.2s – 20.4s): Ongoing celebratory sky bursts while RFi & ZX-4RR rev & ride!
    const scheduledFireworks = [
      // Wave 1 (0.25s): Symmetric Twin Gold Palms
      { t: 0.25, sx: 0.25, tx: 0.24, ty: 0.24, style: 'palm', pal: 'gold' },
      { t: 0.35, sx: 0.75, tx: 0.76, ty: 0.24, style: 'palm', pal: 'gold' },

      // Wave 2 (1.65s): Giant Solyminx Sakura Peony centerpiece
      { t: 1.65, sx: 0.50, tx: 0.50, ty: 0.19, style: 'crown', pal: 'sakura' },

      // Wave 3 (3.0s): 5-Rocket Fan-Sweep Volley across the sky (Left -> Right!)
      { t: 2.95, sx: 0.50, tx: 0.16, ty: 0.28, style: 'peony', pal: 'cyan' },
      { t: 3.18, sx: 0.50, tx: 0.33, ty: 0.22, style: 'peony', pal: 'violet' },
      { t: 3.41, sx: 0.50, tx: 0.50, ty: 0.17, style: 'peony', pal: 'gold' },
      { t: 3.64, sx: 0.50, tx: 0.67, ty: 0.22, style: 'peony', pal: 'crimson' },
      { t: 3.87, sx: 0.50, tx: 0.84, ty: 0.28, style: 'peony', pal: 'emerald' },

      // Wave 4 (4.95s): Double-Ring Cyan/Gold Halo + Companion Pearl Burst
      { t: 4.95, sx: 0.34, tx: 0.32, ty: 0.20, style: 'doubleRing', pal: 'cyan' },
      { t: 5.35, sx: 0.68, tx: 0.70, ty: 0.25, style: 'doubleRing', pal: 'violet' },

      // Wave 5 (6.2s): Sakura & Gold Heart Centerpiece -> reveals "Happy Anniversary!"
      { t: 6.20, sx: 0.50, tx: 0.50, ty: 0.36, style: 'heart', pal: 'sakura' },

      // Wave 6 (7.55s): Grand Golden Weeping Willow (slow cascading gold curtain!)
      { t: 7.55, sx: 0.38, tx: 0.36, ty: 0.16, style: 'willow', pal: 'gold' },
      { t: 7.85, sx: 0.62, tx: 0.64, ty: 0.17, style: 'willow', pal: 'gold' },

      // Wave 7 (9.15s): Pre-Bike Triple Crown Finale!
      { t: 9.10, sx: 0.24, tx: 0.22, ty: 0.23, style: 'crown', pal: 'crimson' },
      { t: 9.25, sx: 0.50, tx: 0.50, ty: 0.15, style: 'crown', pal: 'pearl' },
      { t: 9.40, sx: 0.76, tx: 0.78, ty: 0.23, style: 'crown', pal: 'cyan' },

      // Ongoing Fireworks during Extended Bike Comedy Show (10.5s – 31.5s)
      { t: 11.4, sx: 0.28, tx: 0.26, ty: 0.22, style: 'palm', pal: 'sakura' },
      { t: 13.6, sx: 0.74, tx: 0.74, ty: 0.20, style: 'doubleRing', pal: 'gold' },
      { t: 16.0, sx: 0.50, tx: 0.48, ty: 0.18, style: 'willow', pal: 'emerald' },
      { t: 18.4, sx: 0.22, tx: 0.24, ty: 0.23, style: 'crown', pal: 'cyan' },
      { t: 21.0, sx: 0.76, tx: 0.74, ty: 0.20, style: 'heart', pal: 'sakura' },
      { t: 23.6, sx: 0.30, tx: 0.28, ty: 0.19, style: 'doubleRing', pal: 'violet' },
      { t: 26.2, sx: 0.50, tx: 0.52, ty: 0.18, style: 'crown', pal: 'gold' },
      { t: 28.8, sx: 0.24, tx: 0.26, ty: 0.21, style: 'palm', pal: 'cyan' },
      { t: 30.2, sx: 0.34, tx: 0.32, ty: 0.16, style: 'willow', pal: 'gold' },
      { t: 30.45, sx: 0.66, tx: 0.68, ty: 0.16, style: 'willow', pal: 'sakura' },
      { t: 30.9, sx: 0.50, tx: 0.50, ty: 0.13, style: 'crown', pal: 'pearl' }
    ];
    let nextFwIdx = 0;

    const emitExhaustFlame = (px, py, intensity, isBigBike = false) => {
      // RFi: modest gentle flame pops vs ZX-4RR: MONSTER roaring flamethrower jet!
      const count = isBigBike
        ? Math.ceil(16 + intensity * 26)
        : Math.ceil(3 + intensity * 5);
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * (isBigBike ? 0.52 : 0.28);
        const angle = Math.PI + (isBigBike ? 0.26 : 0.42) + spread;
        const speed = isBigBike
          ? 7.2 + Math.random() * 10.5 * intensity
          : 2.2 + Math.random() * 2.4 * intensity;
        const roll = Math.random();
        const color = isBigBike
          ? (roll < 0.36 ? '#60a5fa' : roll < 0.56 ? '#ffffff' : roll < 0.82 ? '#f97316' : '#fde047')
          : (roll < 0.18 ? '#38bdf8' : roll < 0.62 ? '#f97316' : '#fde047');

        exhaustParticles.push({
          x: px + (Math.random() - 0.5) * (isBigBike ? 5 : 2),
          y: py + (Math.random() - 0.5) * (isBigBike ? 5 : 2),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * (isBigBike ? 1.1 : 0.4),
          alpha: 1,
          decay: isBigBike ? 0.03 + Math.random() * 0.028 : 0.065 + Math.random() * 0.045,
          size: isBigBike
            ? 8.5 + Math.random() * 8.5 * intensity
            : 2.8 + Math.random() * 2.6 * intensity,
          color,
          isSmoke: false
        });
      }
      // Flying glowing embers (way heavier for big bike!)
      if (Math.random() < (isBigBike ? 0.95 : 0.35)) {
        const emberCount = isBigBike ? 3 : 1;
        for (let e = 0; e < emberCount; e++) {
          const angle = Math.PI + (isBigBike ? 0.24 : 0.4) + (Math.random() - 0.5) * 0.65;
          exhaustParticles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * ((isBigBike ? 9 : 4) + Math.random() * (isBigBike ? 8 : 3)),
            vy: Math.sin(angle) * ((isBigBike ? 7 : 3) + Math.random() * 4) - 1,
            alpha: 1,
            decay: isBigBike ? 0.02 : 0.038,
            size: isBigBike ? 2.8 : 1.5,
            color: isBigBike ? '#ffffff' : '#fef08a',
            isSmoke: false
          });
        }
      }
      // Smoke wisps
      if (Math.random() < (isBigBike ? 0.7 : 0.25)) {
        exhaustParticles.push({
          x: px - 8,
          y: py - 2,
          vx: -(isBigBike ? 3.2 : 1.3) - Math.random() * 1.5,
          vy: -0.9 - Math.random() * 0.9,
          alpha: isBigBike ? 0.42 : 0.2,
          decay: 0.014,
          size: (isBigBike ? 10 : 5) + Math.random() * 6,
          color: '#94a3b8',
          isSmoke: true
        });
      }
    };

    const emitBackfirePop = (px, py, label, accentColor, isBigBike = false) => {
      shockwaves.push({
        x: px,
        y: py,
        r: isBigBike ? 7 : 3,
        maxR: isBigBike ? 68 : 22,
        alpha: isBigBike ? 0.95 : 0.6,
        color: accentColor,
        lineWidth: isBigBike ? 3.4 : 1.6
      });
      popTexts.push({
        x: px - (isBigBike ? 26 : 12),
        y: py - (isBigBike ? 26 : 14),
        vy: isBigBike ? -1.1 : -0.7,
        text: label,
        color: accentColor,
        alpha: 1,
        fontSize: isBigBike ? 16 : 10
      });
      if (soundEnabledRef.current && audioRef.current) {
        audioRef.current.playPop(isBigBike);
      }
    };

    const startTime = performance.now();
    let lastRfiBurst = -1000;
    let lastZxBurst = -1000;
    let rfiPanicShown = false;
    let rfiFleeShown = false;
    let fadeTriggered = false;

    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.62),
      r: 0.65 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2
    }));

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
    const easeInCubic = (t) => Math.pow(clamp01(t), 3);

    const render = (now) => {
      const elapsedSec = (now - startTime) / 1000;

      // Auto fade-out smoothly after chase + final golden burst (~32.6s)
      if (elapsedSec > 32.4 && !fadeTriggered) {
        fadeTriggered = true;
        setFadingOut(true);
        setTimeout(() => setVisible(false), 550);
      }

      // Trigger choreographed non-repetitive fireworks on schedule
      while (nextFwIdx < scheduledFireworks.length && elapsedSec >= scheduledFireworks[nextFwIdx].t) {
        const fw = scheduledFireworks[nextFwIdx++];
        launchRocket(fw.sx, fw.tx, fw.ty, fw.style, fw.pal);
      }

      // Screen shake tremor whenever ZX-4RR unleashes monster bomba!
      const isZxMonsterRev = elapsedSec >= 25.0 && elapsedSec <= 30.8;
      const shakePower = isZxMonsterRev
        ? (elapsedSec < 28.0 ? 3.8 : 2.6)
        : 0;
      const shakeX = shakePower > 0 ? (Math.random() - 0.5) * shakePower * 2 : 0;
      const shakeY = shakePower > 0 ? (Math.random() - 0.5) * shakePower * 2 : 0;

      // 1. Transparent canvas so frosted blurred Home screen stays clearly visible underneath!
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      ctx.save();
      if (shakePower > 0) ctx.translate(shakeX, shakeY);

      if (skyFlash > 0.004) {
        ctx.fillStyle = `rgba(255, 224, 178, ${skyFlash * 0.65})`;
        ctx.fillRect(0, 0, width, height * 0.74);
        skyFlash *= 0.87;
      }

      // Subtle twinkling stars over frosted glass sky
      for (const s of stars) {
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(now * 0.0022 + s.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${tw * 0.8})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Fireworks rockets & glowing particle trails (with vivid glow over translucent glass)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        ctx.shadowColor = r.palette[0];
        ctx.shadowBlur = 10;
        ctx.strokeStyle = r.palette[0];
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          explodeRocket(r);
          rockets.splice(i, 1);
        }
      }

      for (let i = burstBlooms.length - 1; i >= 0; i--) {
        const b = burstBlooms[i];
        b.r += 4.2;
        b.alpha *= 0.87;
        if (b.alpha <= 0.02) {
          burstBlooms.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(255, 255, 255, ${b.alpha})`);
        g.addColorStop(0.35, b.color);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        if (!p.trail) p.trail = [{ x: p.x, y: p.y }];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? (0.48 + 0.52 * Math.sin(now * 0.042 + i)) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 11;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        p.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.restore();

      // 3. Lower-section 2D Street Strip (Translucent Asphalt Road so Home shows cleanly above)
      const roadHeight = 96;
      const roadTop = height - roadHeight;
      const roadY = height - 26;

      const roadGrad = ctx.createLinearGradient(0, roadTop, 0, height);
      roadGrad.addColorStop(0, 'rgba(24, 29, 44, 0.72)');
      roadGrad.addColorStop(0.22, 'rgba(18, 22, 34, 0.86)');
      roadGrad.addColorStop(1, 'rgba(10, 13, 22, 0.94)');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, roadTop, width, roadHeight);

      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.fillRect(0, roadTop, width, 2);

      // Dashed yellow lane lines
      ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
      for (let lx = 12; lx < width; lx += 52) {
        ctx.fillRect(lx, roadTop + 42, 26, 3.5);
      }

      // 4. Comedy Chase Bike Choreography!
      // 10.0s–20.0s: RFi enters & solo bomba (10s, modest fire)
      // 20.0s–25.0s: Green ZX-4RR arrives & idles quietly while RFi keeps revving (5s)
      // 25.0s–28.0s: ZX-4RR unleashes MONSTER BOMBA (3s) -> RFi gets scared (😱 HALA!!)
      // 28.0s–29.6s: RFi flees in panic ("TAKBO!! 💨")
      // 28.8s–30.8s: ZX-4RR keeps roaring loudly & CHASES RFi off-screen!
      const bikeScale = Math.min(1.06, Math.max(0.84, width / 385));

      // --- BIKE 1: SUZUKI RAIDER R150 Fi (Modest Open Pipe -> Scared -> Flees!) ---
      const rfiStopX = width * 0.68;
      let rfiX = -120;
      let rfiWheel = 0;
      let rfiRev = 0;
      let rfiWheelie = 0;
      let rfiScared = false;
      let rfiVisible = false;

      if (elapsedSec >= 10.0 && elapsedSec <= 30.0) {
        rfiVisible = true;
        if (elapsedSec < 11.5) {
          const t = easeOutCubic((elapsedSec - 10.0) / 1.5);
          rfiX = -120 + (rfiStopX + 120) * t;
          rfiWheel = (elapsedSec - 10.0) * 15;
        } else if (elapsedSec < 25.0) {
          // 10s solo + 5s showing off after big bike arrives!
          rfiX = rfiStopX;
          rfiWheel = 1.5 * 15;
          const cycle = (elapsedSec - 11.5) % 1.15;
          if (cycle < 0.48) {
            rfiRev = Math.sin((cycle / 0.48) * Math.PI) * 0.65;
          }
        } else if (elapsedSec < 28.0) {
          // ZX-4RR screams -> RFi stops revving & shivers in panic!
          rfiScared = true;
          const jumpOffset = elapsedSec < 25.4 ? Math.sin(((elapsedSec - 25.0) / 0.4) * Math.PI) * 10 : 0;
          rfiX = rfiStopX + jumpOffset + Math.sin(now * 0.09) * 2.2;
          rfiWheel = 1.5 * 15;
          rfiRev = 0;
        } else {
          // RFi panics and bolts off to the right!
          const t = easeInCubic((elapsedSec - 28.0) / 1.6);
          rfiX = rfiStopX + (width + 200 - rfiStopX) * t;
          rfiWheel = 1.5 * 15 + (elapsedSec - 28.0) * 38;
          rfiRev = 0.6;
          rfiWheelie = Math.sin(Math.min(1, (elapsedSec - 28.0) / 0.5) * Math.PI) * 0.24;
        }
      }

      // --- BIKE 2: GREEN KAWASAKI NINJA ZX-4RR (Idles -> MONSTER BOMBA -> CHASES RFi!) ---
      const zxStopX = width * 0.28;
      let zxX = -145;
      let zxWheel = 0;
      let zxRev = 0;
      let zxWheelie = 0;
      let zxVisible = false;

      if (elapsedSec >= 20.0 && elapsedSec <= 31.3) {
        zxVisible = true;
        if (elapsedSec < 21.8) {
          const t = easeOutCubic((elapsedSec - 20.0) / 1.8);
          zxX = -145 + (zxStopX + 145) * t;
          zxWheel = (elapsedSec - 20.0) * 13;
        } else if (elapsedSec < 25.0) {
          // Quietly idling while watching RFi show off for 5 seconds...
          zxX = zxStopX;
          zxWheel = 1.8 * 13;
          zxRev = 0;
        } else if (elapsedSec < 28.9) {
          // 3+ seconds of ABSOLUTE MONSTER BOMBA!
          zxX = zxStopX;
          zxWheel = 1.8 * 13;
          const cycle = (elapsedSec - 25.0) % 0.72;
          zxRev = 0.95 + Math.sin((cycle / 0.72) * Math.PI) * 0.95;
        } else {
          // Rockets after RFi while STILL blasting monster flames!
          const t = easeInCubic((elapsedSec - 28.9) / 1.75);
          zxX = zxStopX + (width + 240 - zxStopX) * t;
          zxWheel = 1.8 * 13 + (elapsedSec - 28.9) * 46;
          zxRev = 1.75;
          zxWheelie = Math.sin(Math.min(1, (elapsedSec - 28.9) / 0.55) * Math.PI) * 0.2;
        }
      }

      // Sync REAL recorded motorcycle MP3 tracks to the exact comedy timeline!
      const eng = audioRef.current;
      const rfiAudioActive = Boolean(soundEnabledRef.current && eng && elapsedSec >= 11.4 && elapsedSec < 25.0);
      const zxAudioActive = Boolean(soundEnabledRef.current && eng && elapsedSec >= 25.0 && elapsedSec < 30.8);

      if (eng) {
        if (rfiAudioActive) eng.startRfiTrack();
        else eng.stopRfiTrack();

        if (zxAudioActive) eng.startZxTrack();
        else eng.stopZxTrack();
      }

      // Draw Raider Fi + modest open-pipe pops + panic bubble when scared!
      if (rfiVisible) {
        const { pipeX, pipeY } = drawRealisticRaiderFi(ctx, rfiX, roadY - 14, bikeScale * 0.95, rfiWheel, rfiRev, rfiWheelie);
        if (rfiRev > 0.18) {
          emitExhaustFlame(pipeX, pipeY, rfiRev, false);
          const glow = ctx.createRadialGradient(pipeX - 8, pipeY + 14, 2, pipeX - 8, pipeY + 14, 28);
          glow.addColorStop(0, `rgba(251, 146, 60, ${0.28 * rfiRev})`);
          glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pipeX - 8, pipeY + 14, 28, 0, Math.PI * 2);
          ctx.fill();

          if (now - lastRfiBurst > 880) {
            lastRfiBurst = now;
            if (soundEnabledRef.current && eng && !eng.hasRealRfi()) eng.playRev(false);
            const words = ['braap!', 'pap-pap!', 'pop!'];
            emitBackfirePop(pipeX, pipeY, words[Math.floor(Math.random() * words.length)], '#fdba74', false);
          }
        }

        // Scared panic reaction above RFi rider!
        if (rfiScared) {
          if (!rfiPanicShown) {
            rfiPanicShown = true;
            popTexts.push({
              x: rfiX - 24,
              y: roadY - 104 * bikeScale,
              vy: -0.35,
              text: '😱 HALA!!',
              color: '#fef08a',
              alpha: 1.5,
              fontSize: 15
            });
          }
          // Persistent comic sweat drop + shock lines over helmet
          ctx.save();
          ctx.font = '900 13px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText('💧', rfiX + 12 * bikeScale, roadY - 94 * bikeScale);
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = 'rgba(0,0,0,0.85)';
          ctx.lineWidth = 3;
          ctx.strokeText('!!', rfiX - 6 * bikeScale, roadY - 100 * bikeScale);
          ctx.fillText('!!', rfiX - 6 * bikeScale, roadY - 100 * bikeScale);
          ctx.restore();
        }
        if (elapsedSec >= 28.0 && !rfiFleeShown) {
          rfiFleeShown = true;
          popTexts.push({
            x: rfiX - 26,
            y: roadY - 96 * bikeScale,
            vy: -0.7,
            text: 'TAKBO!! 💨',
            color: '#fde047',
            alpha: 1.3,
            fontSize: 14
          });
        }
      }

      // Draw Green ZX-4RR + ABSOLUTE MONSTER inline-4 flamethrower!
      if (zxVisible) {
        const { pipeX, pipeY } = drawRealisticZx4rr(ctx, zxX, roadY + 7, bikeScale, zxWheel, zxRev, zxWheelie);
        if (zxRev > 0.22) {
          emitExhaustFlame(pipeX, pipeY, zxRev, true);
          const glow = ctx.createRadialGradient(pipeX - 22, pipeY + 14, 4, pipeX - 22, pipeY + 14, 88);
          glow.addColorStop(0, `rgba(147, 197, 253, ${0.65 * Math.min(1.2, zxRev)})`);
          glow.addColorStop(0.45, `rgba(249, 115, 22, ${0.42 * Math.min(1.2, zxRev)})`);
          glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pipeX - 22, pipeY + 14, 88, 0, Math.PI * 2);
          ctx.fill();

          if (now - lastZxBurst > 460) {
            lastZxBurst = now;
            if (soundEnabledRef.current && eng && !eng.hasRealZx()) eng.playRev(true);
            const words = ['WAAAAAAAP!!', 'BOOOOM!!', 'RATATATAT!!'];
            emitBackfirePop(pipeX, pipeY, words[Math.floor(Math.random() * words.length)], '#84e11f', true);
          }
        }
      }

      // 5. Render Exhaust Fire, Smoke, Shockwaves & Rev Popups
      for (let i = exhaustParticles.length - 1; i >= 0; i--) {
        const p = exhaustParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.isSmoke ? 0.96 : 0.92;
        p.alpha -= p.decay;
        if (p.isSmoke) p.size += 0.34;
        else p.size *= 0.94;

        if (p.alpha <= 0 || p.size <= 0.4) {
          exhaustParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalCompositeOperation = p.isSmoke ? 'source-over' : 'lighter';
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += sw.maxR > 40 ? 3.4 : 1.8;
        sw.alpha -= 0.048;
        if (sw.alpha <= 0 || sw.r >= sw.maxR) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.lineWidth || 2.2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = popTexts.length - 1; i >= 0; i--) {
        const pt = popTexts[i];
        pt.y += pt.vy;
        pt.alpha -= 0.018;
        if (pt.alpha <= 0) {
          popTexts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.alpha));
        ctx.font = `900 ${pt.fontSize || 12}px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = 3.2;
        ctx.strokeText(pt.text, pt.x, pt.y);
        ctx.fillText(pt.text, pt.x, pt.y);
        ctx.restore();
      }

      ctx.restore(); // End screen-shake transform

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (annivTimerRef.current) {
        clearTimeout(annivTimerRef.current);
        annivTimerRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.stopAllBikes();
        audioRef.current.close();
        audioRef.current = null;
      }
    };
  }, [visible, runId]);

  if (!visible) return null;

  return (
    <div
      className={`ny-celebration-overlay ${fadingOut ? 'ny-fade-out' : ''}`}
      role="dialog"
      aria-label="Happy New Year 2027 Celebration"
    >
      <canvas ref={canvasRef} className="ny-celebration-canvas" />

      <div className="ny-celebration-top">
        <button
          type="button"
          className="ny-ctrl-btn"
          onClick={toggleSound}
        >
          {!soundEnabled ? '🔇 Muted' : audioUnlocked ? '🔊 Sound ON' : '🔊 Tap for Sound'}
        </button>
        <button
          type="button"
          className="ny-ctrl-btn ny-skip-btn"
          onClick={dismiss}
        >
          ✕ Skip
        </button>
      </div>

      <div className="ny-celebration-banner">
        <div className="ny-year-pill">✨ JANUARY 1, 2027 ✨</div>
        <h1 className="ny-title">Happy New Year!</h1>
        <p className="ny-sub">Solyminx Flowers • Wishing you blooming orders all year! 🎆🏍️🔥</p>
      </div>

      {showAnniversary && (
        <div className="ny-anniversary-reveal" aria-live="polite">
          <div className="ny-anniv-hearts">✨ 💖 ✨</div>
          <div className="ny-anniv-text">Happy Anniversary!</div>
        </div>
      )}
    </div>
  );
}
