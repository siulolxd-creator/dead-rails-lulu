"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LULU_IMAGE_DATA_URL } from "./luluImage";
import { SOHEL_IMAGE_DATA_URL } from "./sohelImage";

interface LuluSohelModeProps {
  onBackToSelect: () => void;
  onPlayArena: () => void;
}

interface SceneInfo {
  id: number;
  title: string;
  location: string;
  start: number;
  end: number;
  accent: string;
}

interface ScriptCue {
  time: number;
  speaker: string;
  speakerColor: string;
  text: string;
  voiceRole?: "narrator" | "wolf" | "sohel" | "lulu" | "sharwil" | "apex";
  sfx?:
    | "thunder"
    | "horn"
    | "clash"
    | "crunch"
    | "fire"
    | "crash"
    | "strings"
    | "bell";
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface FogBand {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
}

const CANVAS_W = 1100;
const CANVAS_H = 600;
const TOTAL_DURATION = 120; // Exact 2:00 cinematic runtime

const SCENES: SceneInfo[] = [
  {
    id: 0,
    title: "SCENE 1 • THE CONFRONTATION",
    location: "EXT. PATNA RIVERSIDE PIER – DUSK",
    start: 0,
    end: 25,
    accent: "#f59e0b",
  },
  {
    id: 1,
    title: "SCENE 2 • THE RESCUE & CLASH",
    location: "EXT. RIVERSIDE PIER / HARBOR – CONTINUOUS",
    start: 25,
    end: 55,
    accent: "#38bdf8",
  },
  {
    id: 2,
    title: "SCENE 3 • BYSTANDER CUTAWAY",
    location: "EXT. STREET-FOOD STALL NEAR DOCK – CONTINUOUS",
    start: 55,
    end: 75,
    accent: "#a3e635",
  },
  {
    id: 3,
    title: "SCENE 4 • THE FIRE AMBUSH",
    location: "EXT. WOODEN PIER PLATFORM – CONTINUOUS",
    start: 75,
    end: 100,
    accent: "#fb923c",
  },
  {
    id: 4,
    title: "SCENE 5 • THE SACRIFICE & ESCAPE",
    location: "EXT. BURNING PIER / DEPARTING GALLEON – NIGHT",
    start: 100,
    end: 120,
    accent: "#ef4444",
  },
];

const SCRIPT_CUES: ScriptCue[] = [
  // SCENE 1 (0:00 - 0:25)
  {
    time: 1.0,
    speaker: "THE PIER AT DUSK",
    speakerColor: "#f59e0b",
    text: "Thick river fog rolls across a weathered wooden pier along the Ganges...",
    voiceRole: "narrator",
    sfx: "thunder",
  },
  {
    time: 7.5,
    speaker: "WEREWOLF FATHER",
    speakerColor: "#ef4444",
    text: "You don't walk away from this dock until the work is done, Lulu.",
    voiceRole: "wolf",
  },
  {
    time: 14.5,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "He raises a heavy leather strap overhead. Lulu braces himself...",
    voiceRole: "narrator",
  },
  {
    time: 18.8,
    speaker: "HARBOR FOG",
    speakerColor: "#38bdf8",
    text: "A deep, resonant SHIP HORN cuts through the mist as twin brass lanterns appear!",
    voiceRole: "narrator",
    sfx: "horn",
  },

  // SCENE 2 (0:25 - 0:55)
  {
    time: 26.2,
    speaker: "CAPTAIN SOHEL",
    speakerColor: "#facc15",
    text: "Drop the lines! Clear the deck!",
    voiceRole: "sohel",
    sfx: "horn",
  },
  {
    time: 32.0,
    speaker: "ACTION",
    speakerColor: "#38bdf8",
    text: "Captain Sohel and his crew swing onto the pier, intercepting the Werewolf Father and rival mercenaries!",
    voiceRole: "narrator",
    sfx: "clash",
  },
  {
    time: 40.5,
    speaker: "DUEL ON THE PLANKS",
    speakerColor: "#fde047",
    text: "Steel sabers clash against iron-tipped staffs—Sohel parries a heavy strike in a shower of sparks!",
    voiceRole: "narrator",
    sfx: "clash",
  },
  {
    time: 48.0,
    speaker: "CAPTAIN SOHEL",
    speakerColor: "#facc15",
    text: "Get to the gangplank, Lulu! I've got them!",
    voiceRole: "sohel",
    sfx: "clash",
  },

  // SCENE 3 (0:55 - 1:15)
  {
    time: 56.5,
    speaker: "EMBANKMENT STALL",
    speakerColor: "#a3e635",
    text: "Twenty feet away, completely unbothered by the chaos, Sharwil gets a crisp pani puri.",
    voiceRole: "narrator",
  },
  {
    time: 63.0,
    speaker: "SFX • CRUNCH",
    speakerColor: "#fde047",
    text: "*CRUNCH!* Sharwil chews thoughtfully as a pirate vaults over a barrel behind him...",
    sfx: "crunch",
  },
  {
    time: 68.0,
    speaker: "SHARWIL",
    speakerColor: "#a3e635",
    text: "Man, what is going on today?",
    voiceRole: "sharwil",
  },

  // SCENE 4 (1:15 - 1:40)
  {
    time: 76.5,
    speaker: "THE FIRE AMBUSH",
    speakerColor: "#fb923c",
    text: "Smoke billows as Apex leaps from a high cargo crane, cutting off Lulu's path to the ship!",
    voiceRole: "narrator",
    sfx: "thunder",
  },
  {
    time: 82.0,
    speaker: "APEX",
    speakerColor: "#10b981",
    text: "ALL HAIL GT SCANS!",
    voiceRole: "apex",
    sfx: "fire",
  },
  {
    time: 87.5,
    speaker: "THEATRICAL INFERNO",
    speakerColor: "#fb923c",
    text: "Apex slams a glowing gauntlet onto the timber—a blazing wall of fire erupts across the pier!",
    voiceRole: "narrator",
    sfx: "fire",
  },
  {
    time: 93.5,
    speaker: "LULU",
    speakerColor: "#c084fc",
    text: "Sohel! The pier's going down!",
    voiceRole: "lulu",
    sfx: "crash",
  },

  // SCENE 5 (1:40 - 2:00)
  {
    time: 101.2,
    speaker: "SLOW MOTION",
    speakerColor: "#f87171",
    text: "The flaming overhead beam snaps! Sohel sprints through the smoke and shoves Lulu onto the gangplank!",
    voiceRole: "narrator",
    sfx: "crash",
  },
  {
    time: 107.2,
    speaker: "LULU",
    speakerColor: "#c084fc",
    text: "Sohel! Grab my hand!",
    voiceRole: "lulu",
    sfx: "strings",
  },
  {
    time: 111.0,
    speaker: "CAPTAIN SOHEL",
    speakerColor: "#facc15",
    text: "Set sail! Don't look back!",
    voiceRole: "sohel",
    sfx: "bell",
  },
  {
    time: 115.2,
    speaker: "FINALE",
    speakerColor: "#94a3b8",
    text: "The galleon glides into the open fog as Lulu kneels in tears, watching the orange glow disappear...",
    voiceRole: "narrator",
    sfx: "strings",
  },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? "0" : ""}${rem}`;
}

export default function LuluSohelMode({
  onBackToSelect,
  onPlayArena,
}: LuluSohelModeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const luluImgRef = useRef<HTMLImageElement | null>(null);
  const sohelImgRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(true);

  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const speedRef = useRef<1 | 1.5 | 2>(1);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const voiceEnabledRef = useRef(true);

  const [currentTime, setCurrentTime] = useState(0);
  const [finished, setFinished] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<{
    speaker: string;
    color: string;
    text: string;
  } | null>(null);

  const timeRef = useRef(0);
  const firedCuesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (
      !voiceEnabled &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
    }
  }, [voiceEnabled]);

  useEffect(() => {
    const lImg = new Image();
    lImg.src = LULU_IMAGE_DATA_URL;
    lImg.onload = () => {
      luluImgRef.current = lImg;
    };

    const sImg = new Image();
    sImg.src = SOHEL_IMAGE_DATA_URL;
    sImg.onload = () => {
      sohelImgRef.current = sImg;
    };
  }, []);

  const speakLine = useCallback(
    (text: string, role: NonNullable<ScriptCue["voiceRole"]>) => {
      if (!voiceEnabledRef.current || typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.replace(/\*/g, ""));
        utter.rate =
          role === "wolf"
            ? 0.92
            : role === "sohel"
              ? 1.04
              : role === "sharwil"
                ? 0.95
                : role === "apex"
                  ? 1.08
                  : role === "narrator"
                    ? 0.98
                    : 1.12;
        utter.pitch =
          role === "wolf"
            ? 0.48
            : role === "sohel"
              ? 0.82
              : role === "apex"
                ? 0.88
                : role === "sharwil"
                  ? 1.0
                  : role === "lulu"
                    ? 1.32
                    : 0.92;
        utter.volume = 0.92;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore TTS errors
      }
    },
    []
  );

  const playSfx = useCallback((type: NonNullable<ScriptCue["sfx"]>) => {
    if (!soundEnabledRef.current || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      const now = ctx.currentTime;

      if (type === "horn") {
        // Deep resonant pirate galleon ship horn
        [73.42, 110.0, 146.83].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.linearRampToValueAtTime(freq * 0.97, now + 1.35);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(420, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.12, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 1.45);
        });
      } else if (type === "thunder" || type === "crash") {
        const dur = type === "crash" ? 0.9 : 0.7;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 1.3);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(type === "crash" ? 520 : 240, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.42, now);
        g.gain.exponentialRampToValueAtTime(0.005, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "clash") {
        // Metallic saber clash
        [1420, 2180, 3190].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? "triangle" : "square";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.24);
          g.gain.setValueAtTime(0.11, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.28);
        });
      } else if (type === "crunch") {
        // Crisp pani puri crunch!
        const dur = 0.14;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 1.6);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.setValueAtTime(3600, now);
        f.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "fire") {
        const dur = 0.85;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          const env = Math.sin((i / size) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.setValueAtTime(420, now);
        f.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
        f.frequency.exponentialRampToValueAtTime(280, now + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "bell") {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.55);
      } else if (type === "strings") {
        // Swelling emotional minor chord (D minor)
        [293.66, 349.23, 440.0, 587.33].forEach((freq) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1100, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.065, now + 0.65);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
          osc.connect(filter);
          filter.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 2.25);
        });
      }
    } catch {
      // Ignore audio errors
    }
  }, []);

  const seekTo = useCallback((targetSec: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, targetSec));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    setFinished(clamped >= TOTAL_DURATION);

    const nextFired = new Set<number>();
    let latest: ScriptCue | null = null;
    for (let idx = 0; idx < SCRIPT_CUES.length; idx++) {
      const cue = SCRIPT_CUES[idx];
      if (cue.time <= clamped) {
        nextFired.add(idx);
        latest = cue;
      }
    }
    firedCuesRef.current = nextFired;

    if (latest !== null) {
      setActiveSubtitle({
        speaker: latest.speaker,
        color: latest.speakerColor,
        text: latest.text,
      });
    } else {
      setActiveSubtitle(null);
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const handleReplay = useCallback(() => {
    seekTo(0);
    setIsPlaying(true);
    setFinished(false);
  }, [seekTo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fogBands: FogBand[] = Array.from({ length: 12 }, (_, i) => ({
      x: (i * 170) % (CANVAS_W + 300),
      y: 260 + (i % 5) * 48,
      w: 280 + (i % 3) * 110,
      h: 48 + (i % 2) * 24,
      speed: 18 + (i % 4) * 9,
      alpha: 0.1 + (i % 3) * 0.05,
    }));

    const embers: Ember[] = Array.from({ length: 75 }, () => ({
      x: Math.random() * CANVAS_W,
      y: 280 + Math.random() * 280,
      vx: -30 + Math.random() * 60,
      vy: -55 - Math.random() * 110,
      size: 2 + Math.random() * 4,
      alpha: 0.4 + Math.random() * 0.6,
      color: Math.random() > 0.4 ? "#fb923c" : "#fde047",
    }));

    let animId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const drawRoundedRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const drawDuskRiverBackdrop = (t: number, nightFactor = 0, fireGlow = 0) => {
      // Moody anime dusk sky -> night
      const sky = ctx.createLinearGradient(0, 0, 0, 390);
      if (nightFactor > 0.5) {
        sky.addColorStop(0, "#050712");
        sky.addColorStop(0.55, "#111827");
        sky.addColorStop(1, fireGlow > 0.2 ? "#451a03" : "#1e1b4b");
      } else {
        sky.addColorStop(0, "#0f1028");
        sky.addColorStop(0.45, "#3b1d45");
        sky.addColorStop(0.8, "#9a3412");
        sky.addColorStop(1, "#f59e0b");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, 400);

      // Setting sun / dusk glow or fire haze
      if (nightFactor < 0.7) {
        const sun = ctx.createRadialGradient(840, 330, 15, 840, 330, 220);
        sun.addColorStop(0, "rgba(254, 240, 138, 0.72)");
        sun.addColorStop(0.45, "rgba(249, 115, 22, 0.35)");
        sun.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = sun;
        ctx.beginPath();
        ctx.arc(840, 330, 220, 0, Math.PI * 2);
        ctx.fill();
      }

      if (fireGlow > 0.05) {
        const fg = ctx.createRadialGradient(560, 420, 30, 560, 420, 460);
        fg.addColorStop(0, `rgba(249, 115, 22, ${0.42 * fireGlow})`);
        fg.addColorStop(0.6, `rgba(220, 38, 38, ${0.2 * fireGlow})`);
        fg.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Distant Patna riverbank silhouette
      ctx.fillStyle = "#110d1c";
      ctx.beginPath();
      ctx.moveTo(0, 385);
      ctx.lineTo(90, 355);
      ctx.lineTo(185, 362);
      ctx.lineTo(280, 342);
      ctx.lineTo(410, 365);
      ctx.lineTo(540, 352);
      ctx.lineTo(680, 368);
      ctx.lineTo(860, 355);
      ctx.lineTo(CANVAS_W, 372);
      ctx.lineTo(CANVAS_W, 405);
      ctx.lineTo(0, 405);
      ctx.closePath();
      ctx.fill();

      // Ganges river surface with animated ripples
      const water = ctx.createLinearGradient(0, 385, 0, CANVAS_H);
      water.addColorStop(0, nightFactor > 0.5 ? "#0b132b" : "#1e1b38");
      water.addColorStop(0.5, "#0f172a");
      water.addColorStop(1, "#020617");
      ctx.fillStyle = water;
      ctx.fillRect(0, 385, CANVAS_W, CANVAS_H - 385);

      for (let i = 0; i < 26; i++) {
        const wy = 400 + i * 8;
        const wx = ((i * 97 + t * (22 + (i % 3) * 10)) % (CANVAS_W + 120)) - 60;
        ctx.fillStyle =
          fireGlow > 0.2
            ? "rgba(251, 146, 60, 0.25)"
            : "rgba(251, 191, 36, 0.16)";
        ctx.fillRect(wx, wy, 48 + (i % 4) * 20, 2);
      }
    };

    const drawWoodenPier = (
      xStart: number,
      xEnd: number,
      yTop: number,
      t: number,
      burning = false
    ) => {
      // Pier support pilings
      ctx.fillStyle = "#291810";
      for (let px = xStart + 24; px < xEnd; px += 92) {
        ctx.fillRect(px, yTop + 14, 18, CANVAS_H - yTop);
      }

      // Main weathered wooden deck
      ctx.fillStyle = "#452414";
      ctx.fillRect(xStart, yTop, xEnd - xStart, 22);
      ctx.strokeStyle = "#1c0f08";
      ctx.lineWidth = 2;
      for (let bx = xStart; bx < xEnd; bx += 32) {
        ctx.beginPath();
        ctx.moveTo(bx, yTop);
        ctx.lineTo(bx, yTop + 22);
        ctx.stroke();
      }

      // Lantern posts along pier
      const posts = [xStart + 70, xStart + 320, xEnd - 70];
      for (const px of posts) {
        if (px < xStart || px > xEnd) continue;
        ctx.fillStyle = "#291810";
        ctx.fillRect(px - 4, yTop - 108, 8, 108);
        ctx.fillRect(px - 4, yTop - 108, 22, 5);
        // Flickering amber lantern
        const flick = 0.8 + Math.sin(t * 13 + px) * 0.2;
        const glow = ctx.createRadialGradient(px + 14, yTop - 92, 4, px + 14, yTop - 92, 52);
        glow.addColorStop(0, `rgba(254, 240, 138, ${0.85 * flick})`);
        glow.addColorStop(0.45, `rgba(245, 158, 11, ${0.32 * flick})`);
        glow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px + 14, yTop - 92, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.fillRect(px + 9, yTop - 99, 10, 14);
      }

      if (burning) {
        // Animated anime fire tongues across the planks
        for (let fx = xStart + 40; fx < xEnd - 30; fx += 28) {
          const fh = 38 + Math.sin(t * 14 + fx * 0.2) * 20;
          ctx.fillStyle = "rgba(239, 68, 68, 0.82)";
          ctx.beginPath();
          ctx.moveTo(fx - 18, yTop + 4);
          ctx.quadraticCurveTo(fx - 4, yTop - fh, fx + 4, yTop - fh - 14);
          ctx.quadraticCurveTo(fx + 14, yTop - fh * 0.6, fx + 18, yTop + 4);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "rgba(253, 224, 71, 0.88)";
          ctx.beginPath();
          ctx.moveTo(fx - 9, yTop + 4);
          ctx.quadraticCurveTo(fx, yTop - fh * 0.65, fx + 9, yTop + 4);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    const drawPirateGalleon = (x: number, y: number, scale: number, t: number) => {
      const bob = Math.sin(t * 2.2) * 5;
      ctx.save();
      ctx.translate(x, y + bob);
      ctx.scale(scale, scale);

      // Masts & tattered sails
      ctx.fillStyle = "#3b2011";
      ctx.fillRect(-10, -235, 12, 210);
      ctx.fillRect(72, -195, 10, 175);

      // Billowing dark cream sails
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(-6, -220);
      ctx.quadraticCurveTo(-75, -165, -48, -95);
      ctx.lineTo(42, -105);
      ctx.quadraticCurveTo(22, -165, 2, -220);
      ctx.closePath();
      ctx.fill();

      // Jolly Roger Flag at top of mainmast!
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-4, -264, 52, 32);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(22, -248, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(12, -256, 20, 4); // Straw hat brim nod

      // Wooden ship hull
      ctx.fillStyle = "#2b160c";
      ctx.beginPath();
      ctx.moveTo(-135, -38);
      ctx.lineTo(135, -38);
      ctx.lineTo(105, 22);
      ctx.lineTo(-105, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Twin brass bow lanterns piercing the fog!
      const lanternXs = [-115, -75];
      for (const lx of lanternXs) {
        const g = ctx.createRadialGradient(lx, -44, 5, lx, -44, 65);
        g.addColorStop(0, "rgba(254, 240, 138, 0.95)");
        g.addColorStop(0.4, "rgba(245, 158, 11, 0.4)");
        g.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, -44, 65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(lx, -44, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawCaptainSohel = (
      x: number,
      y: number,
      scale = 1,
      facing: 1 | -1 = -1,
      saberAngle = -0.5,
      t = 0
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * facing, scale);

      // Boots & pants
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-16, -62, 13, 62);
      ctx.fillRect(5, -62, 13, 62);

      // High-collar Captain's Coat (dark navy/black + gold trim + crimson inner lining)
      const capeWave = Math.sin(t * 7) * 8;
      ctx.fillStyle = "#7f1d1d"; // Crimson inner lining
      ctx.beginPath();
      ctx.moveTo(-36, -158);
      ctx.lineTo(36, -158);
      ctx.lineTo(44 + capeWave, -22);
      ctx.lineTo(-44 + capeWave, -22);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#111827"; // Dark coat
      drawRoundedRect(-30, -152, 60, 96, 10);
      ctx.fill();
      ctx.strokeStyle = "#facc15"; // Gold trim
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Dramatic Gold-trimmed high collar behind head
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.moveTo(-38, -148);
      ctx.lineTo(-46, -186);
      ctx.lineTo(46, -186);
      ctx.lineTo(38, -148);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Muscular chest + Giant Gold Bead Necklace (matching uploaded portrait!)
      ctx.fillStyle = "#8c5230";
      ctx.beginPath();
      ctx.moveTo(-16, -150);
      ctx.lineTo(16, -150);
      ctx.lineTo(10, -108);
      ctx.lineTo(-10, -108);
      ctx.closePath();
      ctx.fill();

      for (let b = 0; b < 5; b++) {
        const ang = 0.25 * Math.PI + (b / 4) * 0.5 * Math.PI;
        const bx = Math.cos(ang) * 20;
        const by = -148 + Math.sin(ang) * 22;
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#713f12";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Saber Arm + Gleaming Curved Pirate Saber
      ctx.save();
      ctx.translate(22, -132);
      ctx.rotate(saberAngle);
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(28, 12);
      ctx.stroke();
      // Gold handguard
      ctx.fillStyle = "#facc15";
      ctx.fillRect(26, 4, 8, 16);
      // Curved steel saber blade
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 6;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(34, 10);
      ctx.quadraticCurveTo(75, 2, 108, -20);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Embedded Captain Sohel Anime Head Portrait!
      const headY = -182;
      const headR = 34;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (sohelImgRef.current && sohelImgRef.current.complete) {
        ctx.drawImage(
          sohelImgRef.current,
          -headR,
          headY - headR,
          headR * 2,
          headR * 2
        );
      } else {
        ctx.fillStyle = "#8c5230";
        ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
      }
      ctx.restore();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    };

    const drawLuluTraveler = (
      x: number,
      y: number,
      scale = 1,
      facing: 1 | -1 = 1,
      opts?: { crying?: boolean; kneeling?: boolean; reaching?: boolean; t?: number }
    ) => {
      const t = opts?.t ?? 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * facing, scale);

      if (opts?.kneeling) {
        ctx.translate(0, 28);
      }

      // Worn traveler's cloak
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(-18, -94);
      ctx.lineTo(18, -94);
      ctx.lineTo(28, -14);
      ctx.lineTo(-28, -14);
      ctx.closePath();
      ctx.fill();

      // Legs
      if (!opts?.kneeling) {
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-8, -32);
        ctx.lineTo(-10, -2);
        ctx.moveTo(8, -32);
        ctx.lineTo(10, -2);
        ctx.stroke();
      }

      // Torso
      ctx.fillStyle = "#475569";
      drawRoundedRect(-16, -92, 32, 58, 8);
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Reaching arm
      if (opts?.reaching) {
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(14, -80);
        ctx.lineTo(48, -96);
        ctx.stroke();
      }

      // Head with Lulu portrait
      const headY = -124;
      const headR = 32;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (luluImgRef.current && luluImgRef.current.complete) {
        ctx.drawImage(
          luluImgRef.current,
          -headR,
          headY - headR,
          headR * 2,
          headR * 2
        );
      } else {
        ctx.fillStyle = "#2b1d45";
        ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
      }
      ctx.restore();
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.stroke();

      if (opts?.crying) {
        const drop = (t * 42) % 24;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-10, headY + 6 + drop, 3.8, 0, Math.PI * 2);
        ctx.arc(10, headY + 10 + ((drop + 11) % 24), 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawWerewolfFather = (
      x: number,
      y: number,
      scale = 1,
      facing: 1 | -1 = 1,
      armAngle = -2.0,
      t = 0
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * facing, scale);

      // Tattered dark coat
      ctx.fillStyle = "#18151f";
      ctx.beginPath();
      ctx.moveTo(-42, -162);
      ctx.lineTo(42, -162);
      ctx.lineTo(54, -12);
      ctx.lineTo(-54, -12);
      ctx.closePath();
      ctx.fill();

      // Broad werewolf torso
      ctx.fillStyle = "#2e2a38";
      drawRoundedRect(-36, -162, 72, 96, 12);
      ctx.fill();

      // Head + glowing amber eyes (per script!)
      ctx.save();
      ctx.translate(6, -182);
      ctx.fillStyle = "#26222e";
      ctx.beginPath();
      ctx.moveTo(-22, -18);
      ctx.lineTo(-30, -52);
      ctx.lineTo(-4, -28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(14, -54);
      ctx.lineTo(24, -20);
      ctx.closePath();
      ctx.fill();
      drawRoundedRect(-26, -30, 52, 42, 9);
      ctx.fill();
      drawRoundedRect(12, -14, 34, 18, 5);
      ctx.fill();

      // Glowing amber eyes
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(4, -16);
      ctx.lineTo(20, -13);
      ctx.lineTo(8, -7);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Raised arm with heavy leather strap
      ctx.save();
      ctx.translate(28, -142);
      ctx.rotate(armAngle);
      ctx.fillStyle = "#373242";
      drawRoundedRect(-10, -4, 22, 58, 7);
      ctx.fill();
      ctx.translate(0, 52);
      ctx.rotate(-armAngle * 0.5);
      ctx.strokeStyle = "#6b381b";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(45, 22 + Math.sin(t * 10) * 12, 95, 8);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(88, 0, 14, 16);
      ctx.restore();

      ctx.restore();
    };

    const drawApexVillain = (
      x: number,
      y: number,
      scale = 1,
      gauntletGlow = 1,
      armsUp = false,
      t = 0
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Flowing embroidered shawl fluttering in the wind
      const flutter = Math.sin(t * 9) * 14;
      ctx.fillStyle = "#14532d";
      ctx.beginPath();
      ctx.moveTo(-26, -158);
      ctx.quadraticCurveTo(-78, -120 + flutter, -92, -32 + flutter);
      ctx.lineTo(-34, -26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Traditional dark embroidered Shalwar Kameez
      ctx.fillStyle = "#0f172a";
      drawRoundedRect(-26, -158, 52, 132, 10);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Tailored embroidered Waistcoat (dark emerald & gold trim)
      ctx.fillStyle = "#064e3b";
      drawRoundedRect(-28, -156, 56, 74, 8);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Gold embroidery vertical motif
      ctx.fillStyle = "#fde047";
      for (let m = 0; m < 4; m++) {
        ctx.fillRect(-3, -146 + m * 14, 6, 6);
      }

      // Arms + Glowing Fire Gauntlet
      const armRot = armsUp ? -2.35 : -0.45;
      ctx.save();
      ctx.translate(24, -142);
      ctx.rotate(armRot);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 42);
      ctx.stroke();
      // Glowing fire gauntlet
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 24 * gauntletGlow;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(16, 48, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      ctx.save();
      ctx.translate(-24, -142);
      ctx.rotate(armsUp ? 2.35 : 0.45);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, 42);
      ctx.stroke();
      ctx.restore();

      // Head + Full Beard
      ctx.fillStyle = "#d99b6c";
      ctx.beginPath();
      ctx.arc(0, -184, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1310";
      ctx.beginPath();
      ctx.arc(0, -179, 23, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.fill();
      // Dramatic hair + eyes
      ctx.beginPath();
      ctx.arc(0, -190, 24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-8, -186, 3, 0, Math.PI * 2);
      ctx.arc(8, -186, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawFogLayer = (intensity = 1) => {
      for (const f of fogBands) {
        ctx.fillStyle = `rgba(203, 213, 225, ${f.alpha * intensity})`;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.w * 0.5, f.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawEmbersLayer = (intensity = 1) => {
      for (const e of embers) {
        ctx.fillStyle = e.color;
        ctx.globalAlpha = e.alpha * intensity;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const renderScene = (t: number) => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const sc =
        SCENES.find((s) => t >= s.start && t < s.end) ??
        SCENES[SCENES.length - 1];
      const localT = t - sc.start;
      const scLen = sc.end - sc.start;

      ctx.save();

      // ================================================================
      // SCENE 1 (0:00 - 0:25): THE CONFRONTATION AT PATNA PIER
      // ================================================================
      if (sc.id === 0) {
        // Whip-pan toward the river at 18.8s when ship horn blasts!
        const whipPan = smoothstep(18.6, 20.2, localT) * -210;
        const zoom = 1 + 0.05 * smoothstep(0, 18, localT);
        ctx.translate(CANVAS_W / 2 + whipPan, CANVAS_H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);

        drawDuskRiverBackdrop(t, 0.1, 0);
        drawWoodenPier(60, 740, 455, t, false);

        // Twin brass ship lanterns piercing the fog on the right!
        if (localT > 18.5) {
          const shipX = 1160 - smoothstep(18.5, 25, localT) * 180;
          drawPirateGalleon(shipX, 415, 0.85, t);
        }

        // Werewolf Father advancing & raising leather strap
        const wolfX = 240 + smoothstep(0, 15, localT) * 190;
        const armAngle = -0.6 - smoothstep(12, 16, localT) * 1.85;
        drawWerewolfFather(wolfX, 455, 1.1, 1, armAngle, t);

        // Lulu backing toward the edge of the pier
        const luluX = 560 + smoothstep(0, 14, localT) * 115;
        drawLuluTraveler(luluX, 455, 1.0, -1, { crying: localT > 13, t });

        drawFogLayer(1.1);
      }

      // ================================================================
      // SCENE 2 (0:25 - 0:55): THE RESCUE & SWASHBUCKLING CLASH
      // ================================================================
      else if (sc.id === 1) {
        const clashShake =
          Math.sin(localT * 9) > 0.72 ? (Math.random() - 0.5) * 10 : 0;
        ctx.translate(clashShake, clashShake * 0.5);

        drawDuskRiverBackdrop(t, 0.25, 0.1);
        // Pirate galleon docked right beside the pier
        const shipX = 940 - smoothstep(0, 4, localT) * 60;
        drawPirateGalleon(shipX, 415, 1.05, t);

        // Gangplank connecting pier to ship
        ctx.fillStyle = "#5c341d";
        ctx.save();
        ctx.translate(690, 455);
        ctx.rotate(-0.14);
        ctx.fillRect(0, 0, 125, 14);
        ctx.restore();

        drawWoodenPier(40, 710, 455, t, false);

        // Rigging ropes swinging from ship mast!
        if (localT < 9) {
          ctx.strokeStyle = "#d6b28d";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(860, 180);
          ctx.quadraticCurveTo(680, 310, 520 + (1 - smoothstep(0, 7, localT)) * 280, 350);
          ctx.stroke();
        }

        // Rival mercenaries & pirate crew dueling in background
        ctx.fillStyle = "#1e293b";
        for (let m = 0; m < 2; m++) {
          const mx = 150 + m * 125 + Math.sin(t * 7 + m) * 14;
          ctx.fillRect(mx - 12, 375, 24, 80);
          ctx.beginPath();
          ctx.arc(mx, 360, 14, 0, Math.PI * 2);
          ctx.fill();
        }

        // Werewolf Father vs Captain Sohel dynamic saber clash!
        const wolfX = 330 + Math.sin(t * 5) * 18;
        const sohelX =
          localT < 6
            ? 840 - smoothstep(0, 6, localT) * 330
            : 510 + Math.cos(t * 5) * 18;
        const sohelY =
          localT < 6 ? 330 + smoothstep(0, 6, localT) * 125 : 455;

        drawWerewolfFather(
          wolfX,
          455,
          1.08,
          1,
          -1.6 + Math.sin(t * 14) * 1.1,
          t
        );
        drawCaptainSohel(
          sohelX,
          sohelY,
          1.06,
          -1,
          -1.2 + Math.cos(t * 14) * 1.0,
          t
        );

        // Flying steel clash sparks between them!
        if (localT > 6 && Math.sin(t * 14) > 0.25) {
          for (let sp = 0; sp < 10; sp++) {
            const ang = (sp / 10) * Math.PI * 2 + t * 8;
            const r = 14 + ((t * 90 + sp * 7) % 45);
            ctx.fillStyle = sp % 2 === 0 ? "#fde047" : "#38bdf8";
            ctx.beginPath();
            ctx.arc(430 + Math.cos(ang) * r, 365 + Math.sin(ang) * r, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Lulu scrambling toward the gangplank!
        const luluX = 590 + smoothstep(10, 26, localT) * 135;
        drawLuluTraveler(luluX, 455, 0.96, 1, { t });

        drawFogLayer(0.65);
      }

      // ================================================================
      // SCENE 3 (0:55 - 1:15): SHARWIL EATING PANI PURI (DEADPAN CUTAWAY)
      // ================================================================
      else if (sc.id === 2) {
        drawDuskRiverBackdrop(t, 0.3, 0.08);

        // Distant pier chaos in the background (tiny pirate vaulting over a barrel!)
        drawWoodenPier(40, 420, 415, t, false);
        const vaultX = 160 + ((localT * 65) % 180);
        const vaultY = 395 - Math.abs(Math.sin(localT * 4.5)) * 52;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(230, 385, 24, 30); // Barrel
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(vaultX, vaultY, 10, 0, Math.PI * 2); // Tiny vaulting pirate silhouette
        ctx.fill();

        // Foreground Stone Embankment
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 448, CANVAS_W, 160);
        ctx.fillStyle = "#475569";
        ctx.fillRect(0, 448, CANVAS_W, 14);

        // Glowing Pani Puri Street-Food Cart!
        const cartX = 640;
        ctx.fillStyle = "#78350f";
        drawRoundedRect(cartX, 315, 250, 128, 8);
        ctx.fill();
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Warm canopy & glowing bulb
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(cartX - 14, 210, 278, 34);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 18px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PATNA SPECIAL PANI PURI", cartX + 125, 233);
        ctx.fillStyle = "#fef08a";
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(cartX + 125, 254, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Glass jar of crisp puris & tamarind water matka
        ctx.fillStyle = "rgba(226, 232, 240, 0.35)";
        ctx.fillRect(cartX + 26, 265, 62, 50);
        ctx.fillStyle = "#d97706";
        for (let p = 0; p < 9; p++) {
          ctx.beginPath();
          ctx.arc(cartX + 38 + (p % 3) * 18, 304 - Math.floor(p / 3) * 14, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#9a3412";
        ctx.beginPath();
        ctx.arc(cartX + 195, 294, 24, 0, Math.PI * 2);
        ctx.fill();

        // Cart wheels
        ctx.strokeStyle = "#1c1917";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cartX + 48, 450, 26, 0, Math.PI * 2);
        ctx.arc(cartX + 202, 450, 26, 0, Math.PI * 2);
        ctx.stroke();

        // Vendor behind cart
        ctx.fillStyle = "#f8fafc";
        drawRoundedRect(cartX + 95, 268, 46, 48, 8);
        ctx.fill();
        ctx.fillStyle = "#c98f63";
        ctx.beginPath();
        ctx.arc(cartX + 118, 252, 18, 0, Math.PI * 2);
        ctx.fill();

        // SHARWIL (casual hoodie, relaxed posture, popping a pani puri!)
        const sx = 545;
        const sy = 450;
        const chewing = localT > 7.5 && localT < 13.5;
        ctx.save();
        ctx.translate(sx, sy);
        // Jeans
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-14, -64, 12, 64);
        ctx.fillRect(4, -64, 12, 64);
        // Casual olive/slate hoodie
        ctx.fillStyle = "#4d7c0f";
        drawRoundedRect(-24, -138, 48, 76, 12);
        ctx.fill();
        ctx.strokeStyle = "#a3e635";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Hand raising crisp pani puri to mouth
        const handLift = smoothstep(5.5, 7.6, localT) * (1 - smoothstep(8.2, 9.2, localT));
        ctx.strokeStyle = "#4d7c0f";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(20, -124);
        ctx.lineTo(36 - handLift * 24, -96 - handLift * 46);
        ctx.stroke();
        if (localT < 8.0) {
          ctx.fillStyle = "#f59e0b";
          ctx.beginPath();
          ctx.arc(38 - handLift * 24, -98 - handLift * 46, 7.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Head (deadpan expression)
        ctx.fillStyle = "#d99b6c";
        ctx.beginPath();
        ctx.arc(0, -162, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(0, -168, 24, Math.PI, 0);
        ctx.fill();
        // Unbothered half-lidded eyes
        ctx.fillRect(-11, -166, 8, 3);
        ctx.fillRect(4, -166, 8, 3);
        // Mouth (chewing vs deadpan line)
        ctx.fillStyle = "#451a03";
        if (chewing) {
          ctx.beginPath();
          ctx.ellipse(0, -148, 5, 2.5 + Math.abs(Math.sin(t * 14)) * 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-7, -149, 14, 2.5);
        }
        ctx.restore();

        // Nameplate for Sharwil
        ctx.fillStyle = "rgba(12, 10, 20, 0.85)";
        drawRoundedRect(sx - 44, sy - 216, 88, 24, 8);
        ctx.fill();
        ctx.fillStyle = "#a3e635";
        ctx.font = "900 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SHARWIL", sx, sy - 200);
      }

      // ================================================================
      // SCENE 4 (1:15 - 1:40): APEX'S THEATRICAL FIRE AMBUSH!
      // ================================================================
      else if (sc.id === 3) {
        const fireStarted = localT >= 9.5;
        const slamShake =
          localT > 9.3 && localT < 10.6 ? (Math.random() - 0.5) * 20 : 0;
        ctx.translate(slamShake, slamShake * 0.6);

        drawDuskRiverBackdrop(t, 0.55, fireStarted ? 1.0 : 0.25);

        // High cargo crane silhouette on left
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(110, 455);
        ctx.lineTo(155, 85);
        ctx.lineTo(540, 115);
        ctx.stroke();

        // Overhead timber support beam (cracks & ignites at end of Scene 4!)
        ctx.fillStyle = fireStarted ? "#7c2d12" : "#3b2011";
        ctx.fillRect(380, 150, 320, 24);
        if (localT > 18) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(520, 150);
          ctx.lineTo(535, 162);
          ctx.lineTo(522, 174);
          ctx.stroke();
        }

        drawPirateGalleon(965, 420, 0.95, t);
        drawWoodenPier(40, 820, 455, t, fireStarted);

        // Apex leaps from high cargo crane onto center of wooden pier!
        const leapP = smoothstep(0.5, 4.2, localT);
        const apexX = 320 + leapP * 240;
        const apexY = 140 + leapP * 315 - Math.sin(leapP * Math.PI) * 90;
        drawApexVillain(
          apexX,
          apexY,
          1.12,
          fireStarted ? 1.5 : 1.0,
          localT > 5.0 && localT < 9.3,
          t
        );

        // Theatrical blazing fire wall between Lulu and the galleon!
        if (fireStarted) {
          const wallH = smoothstep(9.5, 11.2, localT) * 210;
          const fireGrad = ctx.createLinearGradient(680, 455, 680, 455 - wallH);
          fireGrad.addColorStop(0, "rgba(239, 68, 68, 0.92)");
          fireGrad.addColorStop(0.55, "rgba(249, 115, 22, 0.85)");
          fireGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.fillStyle = fireGrad;
          ctx.fillRect(640, 455 - wallH, 92, wallH);
        }

        // Lulu trapped by smoke & flames
        drawLuluTraveler(370, 455, 1.0, 1, { crying: true, t });

        drawEmbersLayer(fireStarted ? 1.15 : 0.3);
      }

      // ================================================================
      // SCENE 5 (1:40 - 2:00): SLOW-MO SACRIFICE & EMOTIONAL ESCAPE
      // ================================================================
      else {
        const isFinalShot = localT >= 13.5;

        if (!isFinalShot) {
          // Part A: Slow-motion falling beam, Sohel shoves Lulu onto gangplank!
          const beamDrop = smoothstep(1.2, 6.2, localT);
          const collapseOffset = smoothstep(10.2, 13.4, localT) * 140;

          drawDuskRiverBackdrop(t, 0.85, 1.1);
          drawPirateGalleon(920, 420, 1.05, t);

          // Gangplank (kicked free at 10.2s!)
          ctx.save();
          ctx.translate(685, 455 + collapseOffset * 0.4);
          ctx.rotate(-0.14 + smoothstep(10.2, 12.2, localT) * 0.55);
          ctx.fillStyle = "#5c341d";
          ctx.fillRect(0, 0, 135, 15);
          ctx.restore();

          drawWoodenPier(40, 710, 455 + collapseOffset, t, true);

          // Flaming overhead beam plummeting in slow motion!
          ctx.save();
          ctx.translate(490, 155 + beamDrop * 265);
          ctx.rotate(0.18 + beamDrop * 0.35);
          ctx.fillStyle = "#7c2d12";
          ctx.fillRect(-140, -14, 280, 28);
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 4;
          ctx.strokeRect(-140, -14, 280, 28);
          ctx.restore();

          // Sohel lunges through smoke, shoving Lulu clear onto the galleon!
          const sohelX = 360 + smoothstep(0, 5.2, localT) * 210;
          drawCaptainSohel(
            sohelX,
            455 + collapseOffset,
            1.08,
            1,
            -0.3,
            t
          );

          const luluX = 520 + smoothstep(2.0, 6.2, localT) * 270;
          const luluY = 455 - smoothstep(5.0, 7.0, localT) * 32;
          drawLuluTraveler(luluX, luluY, 1.0, -1, {
            crying: true,
            reaching: localT > 6.5,
            t,
          });

          drawEmbersLayer(1.25);
          drawFogLayer(0.6);
        } else {
          // Part B (Final Shot): Galleon sails into open fog, Lulu kneels in tears!
          const finalT = localT - 13.5;
          drawDuskRiverBackdrop(t, 0.95, Math.max(0, 0.7 - finalT * 0.1));

          // Distant orange glow of the burning pier disappearing into the mist
          const glowAlpha = Math.max(0, 0.75 - finalT * 0.12);
          const distGlow = ctx.createRadialGradient(140, 395, 10, 140, 395, 180);
          distGlow.addColorStop(0, `rgba(251, 146, 60, ${glowAlpha})`);
          distGlow.addColorStop(1, "rgba(251, 146, 60, 0)");
          ctx.fillStyle = distGlow;
          ctx.beginPath();
          ctx.arc(140, 395, 180, 0, Math.PI * 2);
          ctx.fill();

          // Close-up of Galleon stern railing gliding away right
          const deckX = 540 + smoothstep(0, 6.5, finalT) * 140;
          ctx.fillStyle = "#2b160c";
          ctx.fillRect(deckX - 180, 410, 460, 190);
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 4;
          ctx.strokeRect(deckX - 180, 365, 460, 45);

          // Lulu kneeling at stern railing, tears streaming down his face
          drawLuluTraveler(deckX - 40, 445, 1.12, -1, {
            crying: true,
            kneeling: true,
            t,
          });

          drawFogLayer(1.3);
          drawEmbersLayer(0.45);

          // Fade to black + Title Card
          const fadeOut = smoothstep(4.0, 6.2, finalT);
          if (fadeOut > 0.01) {
            ctx.fillStyle = `rgba(3, 4, 10, ${fadeOut})`;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
            ctx.fillStyle = `rgba(253, 224, 71, ${fadeOut})`;
            ctx.font = "900 40px Impact, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("THE PIER AT DUSK • FIN", CANVAS_W / 2, 270);
            ctx.fillStyle = `rgba(203, 213, 225, ${fadeOut})`;
            ctx.font = "700 17px system-ui, sans-serif";
            ctx.fillText(
              "\"Set sail! Don't look back!\" — Captain Sohel",
              CANVAS_W / 2,
              318
            );
          }
        }
      }

      ctx.restore();

      // Smooth cross-fade transition between scenes
      const fadeIn = 1 - smoothstep(0, 0.7, localT);
      const fadeOut =
        sc.id === 4 ? 0 : smoothstep(scLen - 0.7, scLen, localT);
      const curtain = Math.max(fadeIn, fadeOut);
      if (curtain > 0.01) {
        ctx.fillStyle = `rgba(4, 4, 10, ${curtain})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Widescreen anime letterbox bars
      ctx.fillStyle = "rgba(4, 4, 10, 0.94)";
      ctx.fillRect(0, 0, CANVAS_W, 44);
      ctx.fillRect(0, CANVAS_H - 44, CANVAS_W, 44);

      // Scene Title Card (first 3.0s of each scene)
      const cardAlpha =
        smoothstep(0.2, 0.75, localT) * (1 - smoothstep(2.4, 3.1, localT));
      if (cardAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = cardAlpha;
        ctx.fillStyle = "rgba(8, 7, 16, 0.85)";
        drawRoundedRect(CANVAS_W / 2 - 300, 56, 600, 72, 12);
        ctx.fill();
        ctx.strokeStyle = sc.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = sc.accent;
        ctx.font = "900 22px Impact, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sc.title, CANVAS_W / 2, 85);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 13px monospace";
        ctx.fillText(sc.location, CANVAS_W / 2, 111);
        ctx.restore();
      }
    };

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      // Drift fog & embers continuously
      for (const f of fogBands) {
        f.x -= f.speed * dt;
        if (f.x + f.w < -40) f.x = CANVAS_W + f.w * 0.5;
      }
      for (const e of embers) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.y < 30) {
          e.y = 480 + Math.random() * 80;
          e.x = Math.random() * CANVAS_W;
        }
      }

      if (isPlayingRef.current && timeRef.current < TOTAL_DURATION) {
        timeRef.current = Math.min(
          TOTAL_DURATION,
          timeRef.current + dt * speedRef.current
        );

        for (let idx = 0; idx < SCRIPT_CUES.length; idx++) {
          const cue = SCRIPT_CUES[idx];
          if (!firedCuesRef.current.has(idx) && timeRef.current >= cue.time) {
            firedCuesRef.current.add(idx);
            setActiveSubtitle({
              speaker: cue.speaker,
              color: cue.speakerColor,
              text: cue.text,
            });
            if (cue.sfx) playSfx(cue.sfx);
            if (cue.voiceRole) speakLine(cue.text, cue.voiceRole);
          }
        }

        if (timeRef.current >= TOTAL_DURATION) {
          setFinished(true);
          setIsPlaying(false);
        }
      }

      renderScene(timeRef.current);

      uiAccum += dt;
      if (uiAccum >= 0.12) {
        uiAccum = 0;
        setCurrentTime(timeRef.current);
      }

      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(animId);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [playSfx, speakLine]);

  const currentScene =
    SCENES.find((s) => currentTime >= s.start && currentTime < s.end) ??
    SCENES[SCENES.length - 1];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #271530 0%, #06060c 72%)",
        padding: "16px 16px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        color: "#f8fafc",
      }}
    >
      {/* Header */}
      <header
        style={{
          width: "100%",
          maxWidth: "1100px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          background: "rgba(15, 12, 26, 0.9)",
          border: `1.5px solid ${currentScene.accent}`,
          borderRadius: "14px",
          padding: "12px 18px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "11px",
              fontWeight: 900,
              letterSpacing: "0.14em",
              color: currentScene.accent,
            }}
          >
            THE PIER AT DUSK • {currentScene.title}
          </div>
          <h1 style={{ fontSize: "21px", fontWeight: 900, marginTop: "2px" }}>
            Lulu sad past with Sohel{" "}
            <span style={{ fontSize: "14px", color: "#94a3b8" }}>
              ({formatTime(currentTime)} / {formatTime(TOTAL_DURATION)})
            </span>
          </h1>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            style={sohelBtnStyle("#dc2626", "#ffffff")}
          >
            {isPlaying ? "⏸ Pause" : finished ? "▶ Replay" : "▶ Play"}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            style={sohelBtnStyle("#334155", "#f8fafc")}
          >
            ↺ Restart
          </button>
          <button
            type="button"
            onClick={() =>
              setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))
            }
            style={sohelBtnStyle("#4338ca", "#e0e7ff")}
          >
            Speed: {speed}x
          </button>
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            style={sohelBtnStyle(voiceEnabled ? "#0f766e" : "#1e293b", "#f0fdfa")}
          >
            Voice: {voiceEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            style={sohelBtnStyle(soundEnabled ? "#0369a1" : "#1e293b", "#e0f2fe")}
          >
            SFX: {soundEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={onBackToSelect}
            style={sohelBtnStyle("#6d28d9", "#f5f3ff")}
          >
            Characters
          </button>
          <button
            type="button"
            onClick={onPlayArena}
            style={sohelBtnStyle("#d97706", "#fef3c7")}
          >
            Play Arena →
          </button>
        </div>
      </header>

      {/* Main Anime Stage Canvas */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1100px",
          aspectRatio: "1100 / 600",
          borderRadius: "16px",
          overflow: "hidden",
          border: `2px solid ${currentScene.accent}`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.75)",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", display: "block" }}
        />

        {activeSubtitle && (
          <div
            style={{
              position: "absolute",
              bottom: "54px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "min(860px, 92%)",
              background: "rgba(8, 7, 16, 0.88)",
              border: `1.5px solid ${activeSubtitle.color}`,
              borderRadius: "12px",
              padding: "10px 18px",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                fontWeight: 900,
                letterSpacing: "0.08em",
                color: activeSubtitle.color,
                marginBottom: "2px",
              }}
            >
              {activeSubtitle.speaker.toUpperCase()}
            </div>
            <div style={{ fontSize: "17px", fontWeight: 800, color: "#ffffff" }}>
              {activeSubtitle.text}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Timeline Scrubber & 5 Scene Jump Buttons */}
      <section
        style={{
          width: "100%",
          maxWidth: "1100px",
          background: "rgba(15, 12, 26, 0.9)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "14px",
          padding: "14px 18px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "12px", fontWeight: 800, minWidth: "42px" }}>
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={TOTAL_DURATION}
            step={0.5}
            value={currentTime}
            onChange={(e) => seekTo(Number(e.target.value))}
            style={{ flex: 1, accentColor: currentScene.accent, cursor: "pointer" }}
          />
          <span style={{ fontSize: "12px", fontWeight: 800, minWidth: "42px" }}>
            {formatTime(TOTAL_DURATION)}
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {SCENES.map((s) => {
            const active = s.id === currentScene.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  seekTo(s.start + 0.1);
                  setIsPlaying(true);
                }}
                style={{
                  background: active ? s.accent : "rgba(255,255,255,0.06)",
                  color: active ? "#09070f" : "#e2e8f0",
                  border: `1px solid ${active ? "#fde047" : "rgba(255,255,255,0.14)"}`,
                  borderRadius: "10px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {s.id + 1}. {s.title.split("•")[1]?.trim() ?? s.title} (
                {formatTime(s.start)})
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function sohelBtnStyle(bg: string, color: string): React.CSSProperties {
  return {
    background: bg,
    color,
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: "10px",
    padding: "8px 13px",
    fontSize: "13px",
    fontWeight: 800,
    cursor: "pointer",
  };
}
