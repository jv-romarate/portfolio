'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Download,
  ExternalLink,
  Facebook,
  FileText,
  Flame,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_DATA,
  type LookbookDrop,
  type ProfileData,
} from '@/lib/data';

interface ToastItem {
  id: string;
  text: string;
}

// ============================================================================
// 1. CENTERFOLD FEATURE: "CENTERFOLD HOOPS" BASKETBALL SHOOTOUT (CANVAS)
// ============================================================================

const HOOPS_BEST_KEY = 'jvr_magazine_hoops_best_v1';

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  active: boolean;
  scoredThisShot: boolean;
  touchedRim: boolean;
}

interface FloatingCallout {
  id: number;
  text: string;
  x: number;
  y: number;
  alpha: number;
  accent: boolean;
}

function MagazineHoopsCenterfold({ onNotify }: { onNotify: (msg: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlayingTimed, setIsPlayingTimed] = useState(false);
  const [lastCallout, setLastCallout] = useState('DRAG & RELEASE TO SHOOT');

  const gameRef = useRef({
    width: 800,
    height: 430,
    hoopX: 620,
    hoopY: 165,
    hoopDir: 1,
    rimRadius: 34,
    netSway: 0,
    ball: {
      x: 170,
      y: 315,
      vx: 0,
      vy: 0,
      radius: 20,
      rotation: 0,
      active: false,
      scoredThisShot: false,
      touchedRim: false,
    } as BallState,
    spawnX: 170,
    spawnY: 315,
    isDragging: false,
    dragStart: { x: 0, y: 0 },
    dragCurrent: { x: 0, y: 0 },
    score: 0,
    streak: 0,
    bestScore: 0,
    isPlayingTimed: false,
    callouts: [] as FloatingCallout[],
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HOOPS_BEST_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed > 0) {
          setBestScore(parsed);
          gameRef.current.bestScore = parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!isPlayingTimed) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsPlayingTimed(false);
          gameRef.current.isPlayingTimed = false;
          setLastCallout(`FINAL BUZZER // ${gameRef.current.score} PTS`);
          onNotify(`BUZZER! FINAL SCORE: ${gameRef.current.score} PTS`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlayingTimed, onNotify]);

  const resetBallPosition = useCallback(() => {
    const g = gameRef.current;
    const offset = g.streak > 0 ? ((g.streak % 3) - 1) * 28 : 0;
    g.spawnX = Math.max(95, Math.min(g.width * 0.34, g.width * 0.22 + offset));
    g.spawnY = g.height * 0.74;
    g.ball = {
      x: g.spawnX,
      y: g.spawnY,
      vx: 0,
      vy: 0,
      radius: Math.max(15, Math.min(22, g.width * 0.025)),
      rotation: 0,
      active: false,
      scoredThisShot: false,
      touchedRim: false,
    };
  }, []);

  const startTimedShootout = () => {
    const g = gameRef.current;
    g.score = 0;
    g.streak = 0;
    g.isPlayingTimed = true;
    g.hoopX = g.width * 0.78;
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setIsPlayingTimed(true);
    setLastCallout('30S SHOT CLOCK LIVE — SHOOT!');
    resetBallPosition();
    onNotify('30-SECOND SHOOTOUT STARTED!');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(290, Math.min(440, Math.floor(width * 0.54)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const g = gameRef.current;
      g.width = width;
      g.height = height;
      g.hoopX = width * 0.78;
      g.hoopY = height * 0.38;
      g.rimRadius = Math.max(24, Math.min(36, width * 0.043));
      if (!g.ball.active) {
        g.spawnX = width * 0.22;
        g.spawnY = height * 0.74;
        g.ball.x = g.spawnX;
        g.ball.y = g.spawnY;
        g.ball.radius = Math.max(15, Math.min(22, width * 0.025));
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    let animId = 0;
    const gravity = 0.44;

    const pushCallout = (text: string, x: number, y: number, accent = false) => {
      gameRef.current.callouts.push({
        id: Date.now() + Math.random(),
        text,
        x,
        y,
        alpha: 1,
        accent,
      });
      setLastCallout(text);
    };

    const render = () => {
      const g = gameRef.current;
      const { width, height } = g;

      if (g.streak >= 3) {
        const minX = width * 0.66;
        const maxX = width * 0.85;
        g.hoopX += g.hoopDir * Math.min(2.2, 0.7 + g.streak * 0.15);
        if (g.hoopX > maxX) {
          g.hoopX = maxX;
          g.hoopDir = -1;
        } else if (g.hoopX < minX) {
          g.hoopX = minX;
          g.hoopDir = 1;
        }
      }

      g.netSway *= 0.92;

      const b = g.ball;
      if (b.active) {
        const prevY = b.y;
        b.vy += gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.rotation += b.vx * 0.035;

        const boardX = g.hoopX + g.rimRadius + 8;
        const boardTop = g.hoopY - 68;
        const boardBottom = g.hoopY + 18;
        if (
          b.x + b.radius > boardX &&
          b.x - b.radius < boardX + 10 &&
          b.y > boardTop &&
          b.y < boardBottom
        ) {
          b.x = boardX - b.radius;
          b.vx = -Math.abs(b.vx) * 0.68;
          b.touchedRim = true;
        }

        const rimPoints = [
          { rx: g.hoopX - g.rimRadius, ry: g.hoopY },
          { rx: g.hoopX + g.rimRadius, ry: g.hoopY },
        ];
        for (const pt of rimPoints) {
          const dx = b.x - pt.rx;
          const dy = b.y - pt.ry;
          const dist = Math.hypot(dx, dy);
          const minDist = b.radius + 4;
          if (dist < minDist && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = pt.rx + nx * minDist;
            b.y = pt.ry + ny * minDist;
            const dot = b.vx * nx + b.vy * ny;
            b.vx = (b.vx - 2 * dot * nx) * 0.72;
            b.vy = (b.vy - 2 * dot * ny) * 0.72;
            b.touchedRim = true;
          }
        }

        if (
          !b.scoredThisShot &&
          b.vy > 0 &&
          prevY <= g.hoopY &&
          b.y >= g.hoopY &&
          Math.abs(b.x - g.hoopX) < g.rimRadius - b.radius * 0.25
        ) {
          b.scoredThisShot = true;
          g.netSway = 14;
          const isCleanSwish = !b.touchedRim;
          const pts = isCleanSwish ? 3 : 2;
          g.score += pts;
          g.streak += 1;
          setScore(g.score);
          setStreak(g.streak);

          if (g.score > g.bestScore) {
            g.bestScore = g.score;
            setBestScore(g.score);
            try {
              localStorage.setItem(HOOPS_BEST_KEY, String(g.score));
            } catch {
              // ignore
            }
          }

          const label = isCleanSwish
            ? `SWISH! +${pts}${g.streak > 1 ? ` (${g.streak}X)` : ''}`
            : `BUCKET! +${pts}${g.streak > 1 ? ` (${g.streak}X)` : ''}`;
          pushCallout(label, g.hoopX, g.hoopY - 36, isCleanSwish);
        }

        if (b.y > height + 40 || b.x > width + 50 || b.x < -50) {
          if (!b.scoredThisShot) {
            g.streak = 0;
            setStreak(0);
            pushCallout('BRICK — TRY AGAIN', Math.min(width - 90, Math.max(90, b.x)), height - 55);
          }
          resetBallPosition();
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#151515';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(244, 241, 234, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(width * 0.22, height * 0.86, Math.min(130, width * 0.18), Math.PI, 0);
      ctx.stroke();

      const floorY = height * 0.86;
      ctx.strokeStyle = 'rgba(244, 241, 234, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, floorY);
      ctx.lineTo(width - 24, floorY);
      ctx.stroke();

      const boardX = g.hoopX + g.rimRadius + 8;
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(boardX + 16, g.hoopY - 25);
      ctx.lineTo(boardX + 16, floorY);
      ctx.stroke();

      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(boardX, g.hoopY - 68, 8, 86);
      ctx.fillStyle = '#D92323';
      ctx.fillRect(boardX - 1, g.hoopY - 30, 4, 24);

      const netTopY = g.hoopY + 2;
      const netBottomY = g.hoopY + 42;
      const topLeft = g.hoopX - g.rimRadius + 4;
      const topRight = g.hoopX + g.rimRadius - 4;
      const botLeft = g.hoopX - g.rimRadius * 0.58 + g.netSway;
      const botRight = g.hoopX + g.rimRadius * 0.58 + g.netSway;

      ctx.strokeStyle = 'rgba(244, 241, 234, 0.55)';
      ctx.lineWidth = 1.5;
      const strands = 6;
      for (let i = 0; i <= strands; i++) {
        const t = i / strands;
        const tx = topLeft + (topRight - topLeft) * t;
        const bx = botLeft + (botRight - botLeft) * t;
        ctx.beginPath();
        ctx.moveTo(tx, netTopY);
        ctx.lineTo(bx, netBottomY);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo((topLeft + botLeft) * 0.5, (netTopY + netBottomY) * 0.5);
      ctx.lineTo((topRight + botRight) * 0.5, (netTopY + netBottomY) * 0.5);
      ctx.stroke();

      if (g.isDragging && !b.active) {
        const pullX = g.dragStart.x - g.dragCurrent.x;
        const pullY = g.dragStart.y - g.dragCurrent.y;
        const launchVx = Math.max(-4, Math.min(24, pullX * 0.14));
        const launchVy = Math.max(-24, Math.min(-4, pullY * 0.14));

        for (let stepIdx = 1; stepIdx <= 18; stepIdx++) {
          const t = stepIdx * 2.1;
          const px = b.x + launchVx * t;
          const py = b.y + launchVy * t + 0.5 * gravity * t * t;
          if (py > floorY) break;
          ctx.fillStyle = stepIdx % 2 === 0 ? '#D92323' : 'rgba(244, 241, 234, 0.75)';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2, 4.5 - stepIdx * 0.16), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rotation);
      ctx.fillStyle = '#D92323';
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-b.radius, 0);
      ctx.lineTo(b.radius, 0);
      ctx.moveTo(0, -b.radius);
      ctx.lineTo(0, b.radius);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#D92323';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(g.hoopX - g.rimRadius, g.hoopY);
      ctx.lineTo(g.hoopX + g.rimRadius, g.hoopY);
      ctx.stroke();

      g.callouts = g.callouts
        .map((c) => ({ ...c, y: c.y - 0.8, alpha: c.alpha - 0.018 }))
        .filter((c) => c.alpha > 0);

      for (const c of g.callouts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.font = '700 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = c.accent ? '#D92323' : '#F4F1EA';
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
    };
  }, [resetBallPosition]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gameRef.current;
    if (g.ball.active) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    g.isDragging = true;
    g.dragStart = pos;
    g.dragCurrent = pos;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gameRef.current;
    if (!g.isDragging) return;
    g.dragCurrent = getPointerPos(e);
  };

  const handlePointerUp = () => {
    const g = gameRef.current;
    if (!g.isDragging) return;
    g.isDragging = false;

    const pullX = g.dragStart.x - g.dragCurrent.x;
    const pullY = g.dragStart.y - g.dragCurrent.y;
    const distance = Math.hypot(pullX, pullY);

    if (distance < 10) {
      g.ball.vx = (g.hoopX - g.ball.x) * 0.0265;
      g.ball.vy = -14.8;
      g.ball.active = true;
      return;
    }

    g.ball.vx = Math.max(-4, Math.min(24, pullX * 0.14));
    g.ball.vy = Math.max(-24, Math.min(-4, pullY * 0.14));
    g.ball.active = true;
  };

  return (
    <div className="border-2 border-[#111111] bg-[#111111] p-6 text-[#F4F1EA] sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F4F1EA]/20 pb-6">
        <div className="min-w-0 max-w-full space-y-1">
          <p className="break-words font-mono text-[11px] uppercase tracking-[0.25em] text-[#D92323]">
            PAGE 06 // INTERACTIVE CENTERFOLD
          </p>
          <h2 className="break-words font-editorial text-3xl font-extrabold uppercase tracking-tight text-[#F4F1EA] sm:text-5xl">
            CENTERFOLD HOOPS
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startTimedShootout}
            className={`inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-widest transition ${
              isPlayingTimed
                ? 'bg-[#D92323] text-white'
                : 'bg-[#F4F1EA] text-[#111111] hover:bg-[#D92323] hover:text-white'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isPlayingTimed ? `CLOCK: ${timeLeft}S` : 'START 30S SHOOTOUT'}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 border border-[#F4F1EA]/20 bg-[#181818] p-4 font-mono sm:grid-cols-4">
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-[#F4F1EA]/50">
            SCORE
          </span>
          <span className="text-2xl font-bold text-[#F4F1EA]">{score}</span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-[#F4F1EA]/50">
            HOT STREAK
          </span>
          <span className="inline-flex items-center gap-1.5 text-2xl font-bold text-[#D92323]">
            {streak} <Flame className="h-4 w-4" />
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-[#F4F1EA]/50">
            RECORD
          </span>
          <span className="inline-flex items-center gap-1.5 text-2xl font-bold text-[#F4F1EA]">
            {bestScore} <Trophy className="h-4 w-4 text-[#D92323]" />
          </span>
        </div>
        <div className="flex flex-col justify-center">
          <span className="block text-[10px] uppercase tracking-widest text-[#F4F1EA]/50">
            TELEMETRY
          </span>
          <span className="truncate text-xs font-bold uppercase text-[#D92323]">
            {lastCallout}
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="mt-4 w-full overflow-hidden border border-[#F4F1EA]/25 bg-[#151515]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="block w-full cursor-grab touch-none active:cursor-grabbing"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-[#F4F1EA]/60">
        <span>PULL BACK &amp; RELEASE TO AIM (OR QUICK-TAP TO SHOOT)</span>
        <span>SWISH = +3 PTS // RIM BUCKET = +2 PTS</span>
      </div>
    </div>
  );
}

// ============================================================================
// 2. EDITORIAL MAGAZINE BARCODE COMPONENT
// ============================================================================

function MagazineBarcode({ code }: { code: string }) {
  const bars = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2];
  return (
    <div className="inline-flex flex-col items-start select-none">
      <div className="flex h-8 items-stretch gap-[2px] border border-[#111111] bg-[#F4F1EA] px-2 py-1">
        {bars.map((width, idx) => (
          <span
            key={idx}
            className="bg-[#111111]"
            style={{ width: `${width}px` }}
          />
        ))}
      </div>
      <span className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#111111]/75">
        ISSN {code}
      </span>
    </div>
  );
}

// ============================================================================
// 3. MAGAZINE COVER PORTRAIT (COVER A / COVER B SWITCHER)
// ============================================================================

function MagazineCoverPortrait({ profile }: { profile: ProfileData }) {
  const [slot, setSlot] = useState<'primaryPhoto' | 'secondaryPhoto'>('primaryPhoto');
  const [imgError, setImgError] = useState<{ primaryPhoto: boolean; secondaryPhoto: boolean }>({
    primaryPhoto: false,
    secondaryPhoto: false,
  });

  const src = profile[slot];
  const hasErr = imgError[slot];

  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="absolute -right-3 -top-3 z-20 rotate-6 bg-[#D92323] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-md">
        {profile.edition}
      </div>

      <div className="border-2 border-[#111111] bg-[#EAE6DC] p-2.5 shadow-[8px_8px_0px_#111111]">
        <div className="group relative aspect-[3/4] w-full overflow-hidden border border-[#111111] bg-[#161616]">
          {!hasErr && src ? (
            <img
              src={src}
              alt={`${profile.fullName} magazine cover`}
              onError={() => setImgError((prev) => ({ ...prev, [slot]: true }))}
              className="h-full w-full object-cover contrast-105 transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#181818] p-6 text-center text-[#F4F1EA]">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#D92323]">
                COVER SHOOT // 2026
              </p>
              <p className="font-editorial mt-3 text-6xl font-black italic tracking-tighter text-[#F4F1EA]">
                JVR
              </p>
              <div className="my-4 h-px w-16 bg-[#F4F1EA]/30" />
              <p className="max-w-[230px] font-mono text-[11px] leading-relaxed text-[#F4F1EA]/70">
                Add <span className="text-white">jvr.jpg</span> &amp;{' '}
                <span className="text-white">jvr-alt.jpg</span> to the public folder
              </p>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111] via-[#111111]/75 to-transparent p-4 pt-16 text-[#F4F1EA]">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D92323]">
              STARRING
            </p>
            <p className="font-editorial text-2xl font-black uppercase leading-none tracking-tight">
              {profile.fullName}
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 pt-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#111111]/70">
            PHOTOGRAPHY // STUDIO
          </span>
          <div className="flex border border-[#111111] font-mono text-[10px] font-bold uppercase">
            <button
              type="button"
              onClick={() => setSlot('primaryPhoto')}
              className={`px-3 py-1 transition ${
                slot === 'primaryPhoto'
                  ? 'bg-[#111111] text-[#F4F1EA]'
                  : 'bg-transparent text-[#111111] hover:bg-[#111111]/10'
              }`}
            >
              COVER A
            </button>
            <button
              type="button"
              onClick={() => setSlot('secondaryPhoto')}
              className={`border-l border-[#111111] px-3 py-1 transition ${
                slot === 'secondaryPhoto'
                  ? 'bg-[#111111] text-[#F4F1EA]'
                  : 'bg-transparent text-[#111111] hover:bg-[#111111]/10'
              }`}
            >
              COVER B
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. MAIN EDITORIAL MAGAZINE PORTFOLIO — JOHN VINCENT ROMARATE
// ============================================================================

export default function JohnVincentRomarateMagazine() {
  const data = PORTFOLIO_DATA;
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedDrop, setSelectedDrop] = useState<LookbookDrop | null>(null);
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const navLinks = [
    ['cover', '01 COVER'],
    ['feature', '02 PROFILE'],
    ['lookbook', '03 LOOKBOOK'],
    ['centerfold', '04 HOOPS'],
    ['credits', '05 CREDITS'],
    ['backcover', '06 BOOKING'],
  ] as const;

  const notify = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.profile.socials.email);
      notify(`COPIED ${data.profile.socials.email}`);
    } catch {
      notify(data.profile.socials.email);
    }
  };

  const submitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.name.trim() || !contact.email.trim() || !contact.message.trim()) {
      notify('COMPLETE ALL INQUIRY FIELDS FIRST.');
      return;
    }
    notify(`INQUIRY SENT — THANK YOU, ${contact.name.toUpperCase()}!`);
    setContact({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#111111] selection:bg-[#D92323] selection:text-white">
      {/* STICKY MAGAZINE MASTHEAD / TABLE OF CONTENTS BAR */}
      <header className="sticky top-0 z-40 border-b-2 border-[#111111] bg-[#F4F1EA]/95 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => scrollToSection('cover')}
            className="flex items-baseline gap-2.5 text-left"
          >
            <span className="font-editorial text-xl font-black tracking-tighter text-[#111111] sm:text-2xl">
              {data.profile.masthead}
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#D92323] lg:inline">
              {data.profile.issueNumber}
            </span>
          </button>

          <nav className="hidden items-center gap-6 font-mono text-[11px] font-bold uppercase tracking-widest lg:flex">
            {navLinks.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="transition hover:text-[#D92323]"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] transition hover:bg-[#111111] hover:text-[#F4F1EA] lg:hidden"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] p-0 transition hover:bg-[#111111] hover:text-[#F4F1EA] lg:h-auto lg:w-auto lg:gap-1.5 lg:px-3 lg:py-1.5"
              title="View Resume"
              aria-label="Open resume in a new tab"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden font-mono text-[10px] font-bold uppercase tracking-widest lg:inline">
                RESUME
              </span>
            </a>
          </div>
        </div>

        <nav
          id="mobile-navigation"
          className={`${isMenuOpen ? 'grid' : 'hidden'} grid-cols-2 border-t border-[#111111]/20 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest lg:hidden sm:px-6`}
          aria-label="Mobile navigation"
        >
          {navLinks.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                scrollToSection(id);
                setIsMenuOpen(false);
              }}
              className="border-b border-[#111111]/10 px-2 py-3 text-left transition hover:text-[#D92323]"
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="h-[3px] w-full bg-[#111111]/10">
          <div
            className="h-full bg-[#D92323] transition-all duration-75"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* PAGE 01: THE MAGAZINE COVER (HERO) */}
      <section
        id="cover"
        className="mx-auto max-w-6xl border-b-2 border-[#111111] px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-3 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
          <span>{data.profile.issueNumber}</span>
          <span className="text-[#D92323]">★ {data.profile.status}</span>
          <span>{data.profile.location}</span>
        </div>

        <div className="py-4 text-center sm:py-6">
          <h1 className="font-editorial text-[clamp(1.7rem,9vw,6.75rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[#111111]">
            {data.profile.masthead}
          </h1>
          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.35em] text-[#111111]/75 sm:text-sm">
            {data.profile.fullName} — {data.profile.role}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="order-2 space-y-8 lg:order-1 lg:col-span-3">
            {data.coverCalloutsLeft.map((item, idx) => (
              <div key={idx} className="border-t-2 border-[#111111] pt-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D92323]">
                  {item.kicker}
                </p>
                <p className="mt-1.5 text-sm font-bold uppercase leading-snug tracking-tight">
                  {item.text}
                </p>
              </div>
            ))}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('lookbook')}
                className="inline-flex w-full items-center justify-between border-2 border-[#111111] bg-[#111111] px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#F4F1EA] transition hover:bg-[#D92323] hover:border-[#D92323]"
              >
                <span>OPEN LOOKBOOK</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <MagazineCoverPortrait profile={data.profile} />
          </div>

          <div className="order-3 space-y-8 lg:col-span-3">
            {data.coverCalloutsRight.map((item, idx) => (
              <div key={idx} className="border-t-2 border-[#111111] pt-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D92323]">
                  {item.kicker}
                </p>
                <p className="mt-1.5 text-sm font-bold uppercase leading-snug tracking-tight">
                  {item.text}
                </p>
              </div>
            ))}

            <div className="flex items-end justify-between border-t border-[#111111]/30 pt-4">
              <MagazineBarcode code="JVR-2026-01" />
              <button
                type="button"
                onClick={() => scrollToSection('centerfold')}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#D92323] hover:underline"
              >
                <Trophy className="h-3.5 w-3.5" /> SHOOT HOOPS
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PAGE 02: COVER STORY & TECHNICAL INDEX */}
      <section
        id="feature"
        className="mx-auto max-w-6xl border-b-2 border-[#111111] px-4 py-20 sm:px-6"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#D92323]">
                PAGE 02 // COVER STORY
              </p>
              <h2 className="font-editorial text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl">
                {data.profile.coverHeadline}
              </h2>
            </div>

            <blockquote className="border-l-4 border-[#D92323] bg-[#EAE6DC] p-5 font-editorial text-lg font-bold italic leading-snug text-[#111111] sm:text-xl">
              {data.profile.pullQuote}
            </blockquote>

            <p className="text-base font-bold leading-relaxed text-[#111111]">
              {data.profile.bioLead}
            </p>

            <p className="drop-cap text-sm leading-relaxed text-[#111111]/85 sm:text-base">
              {data.profile.bioBody}
            </p>

            <div className="flex flex-wrap items-center gap-4 border-t border-[#111111]/25 pt-4 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D92323]" />
                {data.profile.location}
              </span>
              <span>// {data.profile.alias}</span>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="border-2 border-[#111111] bg-[#EAE6DC] p-6 shadow-[6px_6px_0px_#111111]">
              <p className="border-b-2 border-[#111111] pb-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#D92323]">
                TECHNICAL SPEC // INDEX
              </p>
              <div className="mt-5 space-y-6">
                {data.skills.map((group) => (
                  <div key={group.id} className="space-y-2.5">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111]">
                      {group.category}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="border border-[#111111] bg-[#F4F1EA] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#111111]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PAGE 03: LOOKBOOK ARCHIVE (SELECTED DROPS) */}
      <section
        id="lookbook"
        className="mx-auto max-w-6xl border-b-2 border-[#111111] px-4 py-20 sm:px-6"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-5">
          <div className="min-w-0 max-w-full">
            <p className="break-words font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#D92323]">
              PAGE 03 // DIGITAL ARCHIVE
            </p>
            <h2 className="font-editorial mt-1 break-words text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
              SELECTED LOOKBOOK
            </h2>
          </div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111]/70">
            CLICK ANY SPREAD TO INSPECT
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {data.projects.map((drop) => (
            <article
              key={drop.id}
              onClick={() => setSelectedDrop(drop)}
              className="group cursor-pointer border-2 border-[#111111] bg-[#EAE6DC] p-6 shadow-[6px_6px_0px_#111111] transition-all hover:-translate-y-1 hover:shadow-[10px_10px_0px_#D92323]"
            >
              <div className="flex min-w-0 items-start justify-between gap-4 border-b border-[#111111]/30 pb-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#D92323]">
                    {drop.issueTag} // {drop.year}
                  </p>
                  <h3 className="font-editorial mt-1.5 break-words text-2xl font-extrabold uppercase leading-tight tracking-tight group-hover:text-[#D92323]">
                    {drop.title}
                  </h3>
                </div>
                <span className="font-editorial text-4xl font-extrabold leading-none text-[#111111]/20 group-hover:text-[#D92323]">
                  {drop.pageNo}
                </span>
              </div>

              <p className="mt-4 text-sm font-semibold leading-relaxed text-[#111111]/85">
                {drop.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {drop.tech.map((t) => (
                  <span
                    key={t}
                    className="border border-[#111111] bg-[#F4F1EA] px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#111111]/30 pt-3 font-mono text-[11px] font-bold uppercase">
                <span className="text-[#D92323]">{drop.highlight}</span>
                <span className="inline-flex items-center gap-1 group-hover:underline">
                  READ FEATURE <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PAGE 06: INTERACTIVE CENTERFOLD (CENTERFOLD HOOPS SHOOTOUT) */}
      <section id="centerfold" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 no-print">
        <MagazineHoopsCenterfold onNotify={notify} />
      </section>

      {/* PAGE 08: PRESS & CREDITS (EXPERIENCE) */}
      <section
        id="credits"
        className="mx-auto max-w-6xl border-y-2 border-[#111111] px-4 py-20 sm:px-6"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-5">
          <div className="min-w-0 max-w-full">
            <p className="break-words font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#D92323]">
              PAGE 08 // THE COME UP
            </p>
            <h2 className="font-editorial mt-1 break-words text-3xl font-black uppercase tracking-tight sm:text-5xl">
              CREDITS &amp; CHAPTERS
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <a
              href="/resume.pdf"
              download="John-Vincent-Romarate-Resume.pdf"
              className="inline-flex items-center gap-2 border-2 border-[#111111] px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest transition hover:bg-[#111111] hover:text-[#F4F1EA]"
            >
              <Download className="h-4 w-4" /> DOWNLOAD RESUME
            </a>
          </div>
        </div>

        <div className="divide-y divide-[#111111]">
          {data.credits.map((cr) => (
            <div
              key={cr.id}
              className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12"
            >
              <div className="md:col-span-4">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D92323]">
                  {cr.period}
                </p>
                <p className="mt-1 font-mono text-xs uppercase text-[#111111]/70">
                  {cr.org} // {cr.location}
                </p>
              </div>
              <div className="space-y-3 md:col-span-8">
                <h3 className="font-editorial break-words text-2xl font-black uppercase tracking-tight">
                  {cr.role}
                </h3>
                <p className="text-sm leading-relaxed text-[#111111]/80">{cr.summary}</p>
                <ul className="space-y-1.5 pt-1 text-xs font-medium text-[#111111]/90">
                  {cr.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D92323]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BACK COVER: BOOKINGS, SOCIALS & COLOPHON */}
      <section id="backcover" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 no-print">
        <div className="grid grid-cols-1 gap-10 border-2 border-[#111111] bg-[#EAE6DC] p-6 shadow-[10px_10px_0px_#111111] sm:p-12 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between space-y-6 lg:col-span-5">
            <div className="space-y-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#D92323]">
                BACK COVER // BOOKINGS
              </p>
              <h2 className="font-editorial break-words text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
                LET&apos;S CREATE THE NEXT ISSUE.
              </h2>
              <p className="text-sm leading-relaxed text-[#111111]/80">
                Available for creative full-stack roles, freelance builds, and high-impact web
                collaborations.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={data.profile.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[#111111] bg-[#F4F1EA] p-3 transition hover:bg-[#111111] hover:text-[#F4F1EA]"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href={data.profile.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[#111111] bg-[#F4F1EA] p-3 transition hover:bg-[#111111] hover:text-[#F4F1EA]"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
          
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#F4F1EA] px-4 py-3 font-mono text-xs font-bold uppercase transition hover:bg-[#111111] hover:text-[#F4F1EA]"
                >
                  <Mail className="h-4 w-4" /> COPY EMAIL
                </button>
              </div>
              <MagazineBarcode code="BOOKING-2026" />
            </div>
          </div>

          <form onSubmit={submitContact} className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest">
                  YOUR NAME *
                </label>
                <input
                  type="text"
                  placeholder="E.G. ALEX RIVERA"
                  value={contact.name}
                  onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  className="w-full border-2 border-[#111111] bg-[#F4F1EA] px-4 py-3 font-mono text-xs text-[#111111] placeholder-[#111111]/40 focus:border-[#D92323] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest">
                  YOUR EMAIL *
                </label>
                <input
                  type="email"
                  placeholder="YOU@DOMAIN.COM"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="w-full border-2 border-[#111111] bg-[#F4F1EA] px-4 py-3 font-mono text-xs text-[#111111] placeholder-[#111111]/40 focus:border-[#D92323] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest">
                PROJECT BRIEF OR MESSAGE *
              </label>
              <textarea
                rows={4}
                placeholder="TELL JOHN VINCENT ABOUT THE VISION..."
                value={contact.message}
                onChange={(e) => setContact({ ...contact, message: e.target.value })}
                className="w-full border-2 border-[#111111] bg-[#F4F1EA] px-4 py-3 font-mono text-xs text-[#111111] placeholder-[#111111]/40 focus:border-[#D92323] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 border-2 border-[#111111] bg-[#111111] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#F4F1EA] transition hover:border-[#D92323] hover:bg-[#D92323]"
            >
              <Send className="h-3.5 w-3.5" /> SEND INQUIRY
            </button>
          </form>
        </div>

        <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t-2 border-[#111111] pt-6 font-mono text-[11px] font-bold uppercase tracking-widest sm:flex-row">
          <span>
            © {new Date().getFullYear()} {data.profile.fullName} — {data.profile.issueNumber}
          </span>
          <button
            type="button"
            onClick={() => scrollToSection('cover')}
            className="text-[#D92323] hover:underline"
          >
            BACK TO COVER ↑
          </button>
        </footer>
      </section>

      {/* MAGAZINE FEATURE SHEET MODAL (PROJECT DETAILS) */}
      {selectedDrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDrop(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-5 border-2 border-[#111111] bg-[#F4F1EA] p-6 text-[#111111] shadow-[10px_10px_0px_#D92323] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#111111] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#D92323]">
                  LOOKBOOK {selectedDrop.pageNo} // {selectedDrop.issueTag} // {selectedDrop.year}
                </p>
                <h3 className="font-editorial mt-1 text-3xl font-black uppercase leading-none">
                  {selectedDrop.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDrop(null)}
                className="border border-[#111111] p-1.5 transition hover:bg-[#111111] hover:text-[#F4F1EA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#111111]/85 sm:text-base">
              {selectedDrop.description}
            </p>

            <div className="border-2 border-[#111111] bg-[#EAE6DC] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-widest">
              KEY METRIC // {selectedDrop.highlight}
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedDrop.tech.map((t) => (
                <span
                  key={t}
                  className="border border-[#111111] px-2.5 py-1 font-mono text-[11px] font-bold uppercase"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <a
                href={selectedDrop.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-[#111111] bg-[#111111] py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#F4F1EA] transition hover:border-[#D92323] hover:bg-[#D92323]"
              >
                <ExternalLink className="h-4 w-4" /> LIVE PREVIEW
              </a>
              <a
                href={selectedDrop.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-[#111111] bg-[#F4F1EA] py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#111111] transition hover:bg-[#111111] hover:text-[#F4F1EA]"
              >
                <Code2 className="h-4 w-4" /> SOURCE CODE
              </a>
            </div>
          </div>
        </div>
      )}

      {/* EDITORIAL TOAST NOTIFICATIONS */}
      <div className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 border-2 border-[#111111] bg-[#111111] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F4F1EA] shadow-[4px_4px_0px_#D92323]"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D92323]" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
