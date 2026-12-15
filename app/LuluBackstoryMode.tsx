"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LULU_IMAGE_DATA_URL } from "./luluImage";

interface LuluBackstoryModeProps {
  onBackToSelect: () => void;
  onPlayArena: () => void;
}

interface ChapterInfo {
  id: number;
  title: string;
  subtitle: string;
  start: number;
  end: number;
  accent: string;
}

interface StoryCue {
  time: number;
  speaker: string;
  speakerColor: string;
  text: string;
  voiceRole?: "narrator" | "lulu" | "wolf" | "friend" | "teacher" | "tuition";
  sfx?:
    | "ping"
    | "thunder"
    | "whip"
    | "slap"
    | "stamp"
    | "error"
    | "laugh"
    | "ruler"
    | "piano";
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface TearDrop {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
}

const CANVAS_W = 1100;
const CANVAS_H = 600;
const TOTAL_DURATION = 126; // 2 minutes 6 seconds

const CHAPTERS: ChapterInfo[] = [
  {
    id: 0,
    title: "CHAPTER 1 • MUMBAI MONSOON",
    subtitle: "Rainy Chawl, Discord Call & Slacking on Roblox",
    start: 0,
    end: 24,
    accent: "#38bdf8",
  },
  {
    id: 1,
    title: "CHAPTER 2 • CAUGHT SLACKING",
    subtitle: "Lulu's Papa Enters & Forces Him to School",
    start: 24,
    end: 45,
    accent: "#ef4444",
  },
  {
    id: 2,
    title: "CHAPTER 3 • FORCED INTO COMPUTER SCIENCE",
    subtitle: "Dad Picks CS • Syntax Errors Begin",
    start: 45,
    end: 68,
    accent: "#f59e0b",
  },
  {
    id: 3,
    title: "CHAPTER 4 • ROASTED IN CLASS",
    subtitle: "Teachers Make Fun of Lulu's Code",
    start: 68,
    end: 88,
    accent: "#a855f7",
  },
  {
    id: 4,
    title: "CHAPTER 5 • EVENING TUITION CHAOS",
    subtitle: "Caught Slacking Again — Ruler & Duster Discipline",
    start: 88,
    end: 108,
    accent: "#fb7185",
  },
  {
    id: 5,
    title: "CHAPTER 6 • RAINY WALK HOME",
    subtitle: "Crying Himself to Sleep in the Monsoon",
    start: 108,
    end: 126,
    accent: "#60a5fa",
  },
];

const STORY_CUES: StoryCue[] = [
  // Chapter 1: Mumbai slums, raining, Discord & Roblox
  {
    time: 1.0,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "Mumbai. Monsoon season. Rain pours over the tin roofs of the slums...",
    voiceRole: "narrator",
    sfx: "thunder",
  },
  {
    time: 6.2,
    speaker: "Discord • GamerBro99",
    speakerColor: "#818cf8",
    text: "Bro Lulu hop on Dead Rails!! Forget homework, the server is full!",
    voiceRole: "friend",
    sfx: "ping",
  },
  {
    time: 11.4,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "Heh... homework can wait. I'm queueing Roblox right now, boys!",
    voiceRole: "lulu",
    sfx: "ping",
  },
  {
    time: 16.8,
    speaker: "Discord • Apex_GT",
    speakerColor: "#34d399",
    text: "Lulu your mic has rain noises lol, isn't your dad home??",
    voiceRole: "friend",
    sfx: "ping",
  },
  {
    time: 21.0,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "Relax, Papa is asleep... wait—why do I hear footsteps?!",
    voiceRole: "lulu",
  },

  // Chapter 2: Caught playing Roblox, beaten & forced to school
  {
    time: 25.0,
    speaker: "lulu's papa",
    speakerColor: "#ef4444",
    text: "HAP BHOSDIKE!! PLAYING ROBLOX & DISCORD IN THIS RAIN?!",
    voiceRole: "wolf",
    sfx: "thunder",
  },
  {
    time: 29.8,
    speaker: "lulu's papa",
    speakerColor: "#ef4444",
    text: "TIME FOR THE BELT!! YOU ARE GOING TO SCHOOL RIGHT NOW!!",
    voiceRole: "wolf",
    sfx: "whip",
  },
  {
    time: 33.4,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "SORRY PAPA!! *SOB* DONT BEAT MY GAND!! IM PACKING MY BAG!!",
    voiceRole: "lulu",
    sfx: "slap",
  },
  {
    time: 38.2,
    speaker: "lulu's papa",
    speakerColor: "#ef4444",
    text: "HAP BC!! PUT ON YOUR UNIFORM AND MOVE!!",
    voiceRole: "wolf",
    sfx: "whip",
  },
  {
    time: 41.8,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "*SOB* OKAY PAPA... IM GOING TO SCHOOL...",
    voiceRole: "lulu",
    sfx: "slap",
  },

  // Chapter 3: Forced to take Computer Science by his dad
  {
    time: 46.2,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "At school, Lulu's papa marched straight to the subject selection desk.",
    voiceRole: "narrator",
  },
  {
    time: 50.8,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "Papa please... I want Arts or Chess Club! I hate coding!",
    voiceRole: "lulu",
  },
  {
    time: 55.2,
    speaker: "lulu's papa",
    speakerColor: "#ef4444",
    text: "SILENCE!! HE TAKES COMPUTER SCIENCE!! FUTURE SOFTWARE ENGINEER!!",
    voiceRole: "wolf",
    sfx: "stamp",
  },
  {
    time: 60.8,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "In the CS lab, Lulu stared at the screen. Every line threw an error.",
    voiceRole: "narrator",
    sfx: "error",
  },
  {
    time: 64.5,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "Why won't my Python code run?! I wrote 'geass.win()'!!",
    voiceRole: "lulu",
    sfx: "error",
  },

  // Chapter 4: Teachers make fun of him
  {
    time: 69.2,
    speaker: "CS Teacher",
    speakerColor: "#f59e0b",
    text: "Class, look at Lulu's code! He forgot semicolons AND indentation!",
    voiceRole: "teacher",
    sfx: "laugh",
  },
  {
    time: 74.8,
    speaker: "Math Teacher",
    speakerColor: "#f59e0b",
    text: "Hahaha! Zero marks for 'Zero'! Even the toaster compiles better!",
    voiceRole: "teacher",
    sfx: "laugh",
  },
  {
    time: 80.5,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "*SOB* Stop laughing... I didn't even choose Computer Science...",
    voiceRole: "lulu",
  },
  {
    time: 84.8,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "The bell rang... but Lulu's day was not over. Next stop: Tuition.",
    voiceRole: "narrator",
  },

  // Chapter 5: Tuition teacher beats him (with wooden ruler & duster)
  {
    time: 89.2,
    speaker: "Tuition Teacher",
    speakerColor: "#fb7185",
    text: "LULU! ARE YOU CHECKING DISCORD UNDER THE DESK IN MY TUITION?!",
    voiceRole: "tuition",
    sfx: "ruler",
  },
  {
    time: 94.0,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "NO SIR!! IT WAS JUST MY C++ NOTES—OWWW!!",
    voiceRole: "lulu",
    sfx: "slap",
  },
  {
    time: 98.4,
    speaker: "Tuition Teacher",
    speakerColor: "#fb7185",
    text: "YOU STILL DON'T KNOW RECURSION?! TAKE THIS WOODEN RULER & DUSTER!!",
    voiceRole: "tuition",
    sfx: "ruler",
  },
  {
    time: 103.5,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "*SOB* SORRY SIR!! IM KENYATI!! MY HANDS HURT!!",
    voiceRole: "lulu",
    sfx: "slap",
  },

  // Chapter 6: Rainy walk home & cries himself to sleep
  {
    time: 109.2,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "Night fell over Mumbai. Soaked in monsoon rain, Lulu walked home alone.",
    voiceRole: "narrator",
    sfx: "piano",
  },
  {
    time: 114.6,
    speaker: "Lulu",
    speakerColor: "#c084fc",
    text: "*sob* ...Everyone yells at me... Dad, CS teachers, tuition sir...",
    voiceRole: "lulu",
    sfx: "piano",
  },
  {
    time: 119.5,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "Listening to rain on the tin roof, Lulu cried himself to sleep...",
    voiceRole: "narrator",
    sfx: "piano",
  },
  {
    time: 123.0,
    speaker: "LULU'S BACKSTORY",
    speakerColor: "#fde047",
    text: "One day, he swore he would escape the belt... (To be continued in Dead Rails)",
    voiceRole: "narrator",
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

export default function LuluBackstoryMode({
  onBackToSelect,
  onPlayArena,
}: LuluBackstoryModeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const luluImgRef = useRef<HTMLImageElement | null>(null);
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
  const [activeSubtitle, setActiveSubtitle] = useState<{
    speaker: string;
    color: string;
    text: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);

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
    const img = new Image();
    img.src = LULU_IMAGE_DATA_URL;
    img.onload = () => {
      luluImgRef.current = img;
    };
  }, []);

  const speakLine = useCallback(
    (
      text: string,
      role: NonNullable<StoryCue["voiceRole"]>
    ) => {
      if (!voiceEnabledRef.current || typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const cleaned = text.replace(/\*/g, "").trim();
        const utter = new SpeechSynthesisUtterance(cleaned);
        utter.rate =
          role === "wolf"
            ? 1.08
            : role === "tuition"
              ? 1.15
              : role === "narrator"
                ? 0.96
                : 1.12;
        utter.pitch =
          role === "wolf"
            ? 0.52
            : role === "lulu"
              ? 1.35
              : role === "friend"
                ? 1.15
                : role === "teacher"
                  ? 0.88
                  : role === "tuition"
                    ? 0.78
                    : 0.92;
        utter.volume = 0.92;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore TTS issues
      }
    },
    []
  );

  const playSfx = useCallback((type: NonNullable<StoryCue["sfx"]>) => {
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

      if (type === "ping") {
        [660, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.07);
          g.gain.setValueAtTime(0.14, now + i * 0.07);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.07);
          osc.stop(now + i * 0.07 + 0.18);
        });
      } else if (type === "thunder") {
        const dur = 0.75;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 1.4);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(240, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.42, now);
        g.gain.exponentialRampToValueAtTime(0.005, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "whip" || type === "ruler") {
        const dur = 0.18;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.2);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.setValueAtTime(type === "ruler" ? 2100 : 3000, now);
        f.frequency.exponentialRampToValueAtTime(520, now + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "slap" || type === "stamp") {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(type === "stamp" ? 160 : 270, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (type === "error") {
        [310, 220].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          g.gain.setValueAtTime(0.14, now + i * 0.11);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.12);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.14);
        });
      } else if (type === "laugh") {
        [520, 440, 560, 420].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.09);
          g.gain.setValueAtTime(0.13, now + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.09);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.09);
          osc.stop(now + i * 0.09 + 0.1);
        });
      } else if (type === "piano") {
        // Sad minor piano arpeggio (A minor)
        [440, 523.25, 659.25, 329.63].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.34);
          g.gain.setValueAtTime(0.13, now + i * 0.34);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.34 + 0.85);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.34);
          osc.stop(now + i * 0.34 + 0.88);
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

    // Mark cues before clamped as already fired so scrubbing feels clean
    const nextFired = new Set<number>();
    let latestCue: StoryCue | null = null;
    STORY_CUES.forEach((cue, idx) => {
      if (cue.time <= clamped) {
        nextFired.add(idx);
        latestCue = cue;
      }
    });
    firedCuesRef.current = nextFired;

    if (latestCue) {
      const lc = latestCue as StoryCue;
      setActiveSubtitle({
        speaker: lc.speaker,
        color: lc.speakerColor,
        text: lc.text,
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

    const rainDrops: RainDrop[] = Array.from({ length: 135 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      len: 14 + Math.random() * 18,
      speed: 520 + Math.random() * 340,
      alpha: 0.25 + Math.random() * 0.45,
    }));

    const tears: TearDrop[] = Array.from({ length: 14 }, (_, i) => ({
      x: 560 + (i % 2 === 0 ? -12 : 12) + (Math.random() - 0.5) * 6,
      y: 355 + Math.random() * 40,
      vy: 45 + Math.random() * 35,
      r: 3 + Math.random() * 2.5,
      alpha: Math.random(),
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

    const drawLuluAvatar = (
      x: number,
      y: number,
      scale = 1,
      opts?: {
        crying?: boolean;
        uniform?: boolean;
        hurt?: boolean;
        sitting?: boolean;
        facing?: 1 | -1;
        lying?: boolean;
        time?: number;
      }
    ) => {
      const t = opts?.time ?? 0;
      const facing = opts?.facing ?? 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      if (opts?.lying) {
        ctx.rotate(-Math.PI / 2);
      } else {
        ctx.scale(facing, 1);
      }

      // Legs
      if (!opts?.sitting) {
        ctx.strokeStyle = opts?.uniform ? "#1e3a8a" : "#1f1930";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-8, -32);
        ctx.lineTo(-10, -2);
        ctx.moveTo(8, -32);
        ctx.lineTo(10, -2);
        ctx.stroke();
      }

      // Torso (school uniform white shirt + tie or dark hoodie)
      ctx.fillStyle = opts?.uniform ? "#f8fafc" : "#1e1b2e";
      drawRoundedRect(-17, -86, 34, 54, 9);
      ctx.fill();
      ctx.strokeStyle = opts?.uniform ? "#1e3a8a" : "#eab308";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (opts?.uniform) {
        // School tie
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(-4, -84);
        ctx.lineTo(4, -84);
        ctx.lineTo(6, -58);
        ctx.lineTo(0, -52);
        ctx.lineTo(-6, -58);
        ctx.closePath();
        ctx.fill();
      }

      // Arms
      const armWave = opts?.hurt ? Math.sin(t * 32) * 18 : 0;
      ctx.strokeStyle = opts?.uniform ? "#e2e8f0" : "#1e1b2e";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-16, -78);
      ctx.lineTo(-30, -56 + armWave);
      ctx.moveTo(16, -78);
      ctx.lineTo(30, -56 - armWave);
      ctx.stroke();

      // Head with Lelouch image
      const headY = -118;
      const headR = 34;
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
      if (opts?.hurt) {
        ctx.fillStyle = "rgba(255, 45, 75, 0.42)";
        ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
      }
      ctx.restore();

      ctx.strokeStyle = opts?.hurt ? "#ff3b5c" : "#eab308";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.stroke();

      if (opts?.crying) {
        const dropOffset = (t * 48) % 24;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-11, headY + 4 + dropOffset, 4, 0, Math.PI * 2);
        ctx.arc(11, headY + 8 + ((dropOffset + 10) % 24), 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawPapaWolf = (
      x: number,
      y: number,
      scale = 1,
      facing: 1 | -1 = 1,
      swingAngle = 0,
      t = 0
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * facing, scale);

      // Legs
      ctx.fillStyle = "#25212d";
      drawRoundedRect(-22, -62, 18, 60, 6);
      ctx.fill();
      drawRoundedRect(6, -62, 18, 60, 6);
      ctx.fill();

      // Torso
      ctx.fillStyle = "#353040";
      ctx.beginPath();
      ctx.moveTo(-36, -150);
      ctx.lineTo(38, -150);
      ctx.lineTo(28, -62);
      ctx.lineTo(-28, -62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#120f17";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Head + snout + ears + glowing red eye
      ctx.save();
      ctx.translate(4, -166);
      ctx.fillStyle = "#292530";
      ctx.beginPath();
      ctx.moveTo(-20, -18);
      ctx.lineTo(-28, -48);
      ctx.lineTo(-4, -26);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(14, -50);
      ctx.lineTo(22, -20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#373242";
      drawRoundedRect(-24, -28, 48, 40, 8);
      ctx.fill();
      drawRoundedRect(12, -14, 30, 18, 5);
      ctx.fill();

      ctx.shadowColor = "#ff1e3c";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#ff2442";
      ctx.beginPath();
      ctx.moveTo(4, -15);
      ctx.lineTo(18, -12);
      ctx.lineTo(7, -6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Belt Arm
      ctx.save();
      ctx.translate(24, -134);
      ctx.rotate(swingAngle);
      ctx.fillStyle = "#383344";
      drawRoundedRect(-10, -4, 22, 56, 7);
      ctx.fill();

      // Leather belt + gold buckle
      ctx.translate(0, 50);
      ctx.rotate(-swingAngle * 0.4);
      ctx.strokeStyle = "#6b381b";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        48,
        24 + Math.sin(t * 14) * 14,
        102,
        12 + Math.cos(t * 14) * 18
      );
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      drawRoundedRect(96, 2 + Math.cos(t * 14) * 18, 16, 18, 3);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    };

    const drawTeacher = (
      x: number,
      y: number,
      opts: {
        shirt: string;
        facing?: 1 | -1;
        laughing?: boolean;
        holdingRuler?: boolean;
        rulerSwing?: number;
        label: string;
        t: number;
      }
    ) => {
      const f = opts.facing ?? -1;
      const bounce = opts.laughing ? Math.abs(Math.sin(opts.t * 12)) * -7 : 0;
      ctx.save();
      ctx.translate(x, y + bounce);
      ctx.scale(f, 1);

      // Legs
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-14, -56, 11, 56);
      ctx.fillRect(4, -56, 11, 56);

      // Shirt/Suit
      ctx.fillStyle = opts.shirt;
      drawRoundedRect(-22, -128, 44, 74, 8);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Head
      ctx.fillStyle = "#d99b6c";
      ctx.beginPath();
      ctx.arc(0, -152, 23, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = "#1f2937";
      ctx.beginPath();
      ctx.arc(0, -156, 23, Math.PI, 0);
      ctx.fill();

      // Glasses
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(-14, -158, 12, 9);
      ctx.strokeRect(2, -158, 12, 9);
      ctx.beginPath();
      ctx.moveTo(-2, -154);
      ctx.lineTo(2, -154);
      ctx.stroke();

      // Mustache
      ctx.fillStyle = "#111827";
      ctx.fillRect(-10, -142, 20, 4);

      // Arm (with wooden ruler or pointing)
      ctx.save();
      ctx.translate(16, -116);
      ctx.rotate(
        opts.holdingRuler
          ? (opts.rulerSwing ?? 0)
          : opts.laughing
            ? -0.8 + Math.sin(opts.t * 14) * 0.25
            : -0.35
      );
      ctx.strokeStyle = opts.shirt;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(28, 18);
      ctx.stroke();

      if (opts.holdingRuler) {
        // Giant wooden ruler!
        ctx.fillStyle = "#d97706";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.fillRect(24, 10, 76, 11);
        ctx.strokeRect(24, 10, 76, 11);
        ctx.fillStyle = "#451a03";
        for (let m = 0; m < 7; m++) {
          ctx.fillRect(30 + m * 10, 10, 2, 5);
        }
      }
      ctx.restore();

      ctx.restore();

      // Name label
      ctx.save();
      ctx.font = "800 13px system-ui, sans-serif";
      const w = ctx.measureText(opts.label).width + 16;
      ctx.fillStyle = "rgba(15, 10, 24, 0.85)";
      drawRoundedRect(x - w / 2, y - 200, w, 24, 7);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.label, x, y - 188);
      ctx.restore();
    };

    const drawRainOverlay = (intensity = 1, tint = "rgba(147, 197, 253, ") => {
      ctx.save();
      ctx.lineWidth = 1.6;
      for (const r of rainDrops) {
        ctx.strokeStyle = `${tint}${r.alpha * intensity})`;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.28, r.y + r.len);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderScene = (t: number) => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Determine active chapter
      const ch =
        CHAPTERS.find((c) => t >= c.start && t < c.end) ??
        CHAPTERS[CHAPTERS.length - 1];
      const localT = t - ch.start;
      const chLen = ch.end - ch.start;

      // Subtle cinematic camera pan/zoom
      const zoom = 1 + 0.04 * smoothstep(0, chLen, localT);
      const panX = (smoothstep(0, chLen, localT) - 0.5) * -28;

      ctx.save();
      ctx.translate(CANVAS_W / 2 + panX, CANVAS_H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);

      // ================================================================
      // CHAPTER 1 (0 - 24s): MUMBAI SLUMS IN MONSOON + DISCORD + ROBLOX
      // ================================================================
      if (ch.id === 0) {
        // Stormy Mumbai monsoon night sky outside window
        const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        sky.addColorStop(0, "#0b1120");
        sky.addColorStop(0.5, "#172554");
        sky.addColorStop(1, "#0f172a");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Chawl / Slum room interior walls (weathered blue-grey plaster + corrugated tin roof)
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, 75, CANVAS_W, CANVAS_H - 75);

        // Corrugated tin roof ridges
        for (let rx = 0; rx < CANVAS_W; rx += 34) {
          ctx.fillStyle = rx % 68 === 0 ? "#334155" : "#475569";
          ctx.fillRect(rx, 0, 34, 82);
        }

        // Hanging flickering tube light
        const flicker = Math.sin(t * 23) > -0.82 ? 1 : 0.45;
        ctx.fillStyle = `rgba(224, 242, 254, ${flicker})`;
        ctx.shadowColor = "#7dd3fc";
        ctx.shadowBlur = 26 * flicker;
        ctx.fillRect(390, 96, 280, 10);
        ctx.shadowBlur = 0;

        // Open Monsoon Window showing Mumbai slum rooftops & pouring rain!
        const wx = 78;
        const wy = 135;
        const ww = 310;
        const wh = 210;
        ctx.fillStyle = "#091326";
        ctx.fillRect(wx, wy, ww, wh);
        // Distant Mumbai skyline & tin roofs
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(wx + 12, wy + 120, 68, 90);
        ctx.fillRect(wx + 90, wy + 85, 58, 125);
        ctx.fillRect(wx + 162, wy + 130, 82, 80);
        ctx.fillRect(wx + 248, wy + 102, 54, 108);
        // Warm distant slum windows
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(wx + 28, wy + 142, 12, 14);
        ctx.fillRect(wx + 108, wy + 110, 12, 14);
        ctx.fillRect(wx + 190, wy + 150, 14, 12);
        // Rain inside window
        ctx.save();
        ctx.beginPath();
        ctx.rect(wx, wy, ww, wh);
        ctx.clip();
        drawRainOverlay(1.1);
        ctx.restore();
        // Window bars & frame
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 6;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.lineWidth = 3;
        for (let bx = wx + 52; bx < wx + ww; bx += 52) {
          ctx.beginPath();
          ctx.moveTo(bx, wy);
          ctx.lineTo(bx, wy + wh);
          ctx.stroke();
        }

        // "MUMBAI MONSOON • 2:45 AM" wall calendar / sign
        ctx.fillStyle = "#0f172a";
        drawRoundedRect(104, 365, 250, 44, 8);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.font = "900 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText("MUMBAI CHAWL • MONSOON NIGHT", 229, 392);

        // Wooden Desk + Glowing PC Monitor (Roblox + Discord!)
        ctx.fillStyle = "#451a03";
        ctx.fillRect(520, 395, 480, 18);
        ctx.fillRect(545, 413, 18, 130);
        ctx.fillRect(960, 413, 18, 130);

        // PC Monitor
        ctx.fillStyle = "#0f172a";
        drawRoundedRect(565, 195, 390, 196, 12);
        ctx.fill();
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Left half of monitor: ROBLOX Dead Rails
        ctx.fillStyle = "#1e1b4b";
        ctx.fillRect(576, 206, 178, 174);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText("ROBLOX • DEAD RAILS", 665, 230);
        // Tiny animated blocky train in Roblox window
        const rbxX = 590 + ((t * 50) % 130);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(rbxX, 290, 34, 22);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(580, 314, 170, 5);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "800 11px monospace";
        ctx.fillText("PLAYING INSTEAD OF HW", 665, 355);

        // Right half of monitor: DISCORD Voice & Chat
        ctx.fillStyle = "#313338";
        ctx.fillRect(760, 206, 184, 174);
        ctx.fillStyle = "#5865f2";
        ctx.fillRect(760, 206, 184, 24);
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 11px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("# general-vc (4 Online)", 768, 222);

        const chatMsgs = [
          { at: 2.5, user: "GamerBro99", msg: "hop on roblox!!" },
          { at: 6.5, user: "Lulu", msg: "im slacking lol" },
          { at: 12.0, user: "Apex_GT", msg: "ur dad coming??" },
          { at: 17.5, user: "Lulu", msg: "nah ez dubs" },
        ];
        chatMsgs.forEach((m, idx) => {
          if (localT >= m.at) {
            ctx.fillStyle = idx % 2 === 0 ? "#818cf8" : "#c084fc";
            ctx.font = "800 10px system-ui, sans-serif";
            ctx.fillText(m.user + ":", 768, 248 + idx * 32);
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "600 10px system-ui, sans-serif";
            ctx.fillText(m.msg, 768, 261 + idx * 32);
          }
        });

        // Lulu sitting on stool wearing glowing headset, slacking!
        drawLuluAvatar(650, 510, 1.05, {
          sitting: true,
          facing: 1,
          time: t,
        });
        // Gaming headset band
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(650, 386, 39, Math.PI, 0);
        ctx.stroke();

        // Floor puddle leak from roof
        ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
        ctx.beginPath();
        ctx.ellipse(290, 535, 85, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle atmospheric rain across entire frame
        drawRainOverlay(0.45);
      }

      // ================================================================
      // CHAPTER 2 (24 - 45s): CAUGHT SLACKING & BELTED OFF TO SCHOOL
      // ================================================================
      else if (ch.id === 1) {
        const shake =
          (localT > 5.5 && localT < 6.4) ||
          (localT > 9.2 && localT < 10.1) ||
          (localT > 14.0 && localT < 14.9)
            ? (Math.random() - 0.5) * 18
            : 0;
        ctx.translate(shake, shake * 0.6);

        // Dark stormy room with dramatic red lighting
        const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        bg.addColorStop(0, "#1f0810");
        bg.addColorStop(1, "#0c0712");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Floor
        ctx.fillStyle = "#29181d";
        ctx.fillRect(0, 495, CANVAS_W, 120);

        // Kicked-open wooden door on left
        ctx.fillStyle = "#451a03";
        ctx.fillRect(42, 165, 110, 330);
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(130, 335, 7, 0, Math.PI * 2);
        ctx.fill();

        // Desk & PC still showing Roblox
        ctx.fillStyle = "#3b1d0c";
        ctx.fillRect(790, 400, 260, 16);
        ctx.fillStyle = "#0f172a";
        drawRoundedRect(830, 255, 180, 138, 10);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.font = "900 15px monospace";
        ctx.textAlign = "center";
        ctx.fillText("ROBLOX CAUGHT!", 920, 326);

        // Papa Wolf storms in from left and swings belt!
        const papaX = 160 + smoothstep(0, 5.0, localT) * 290;
        const isSwinging =
          (localT > 5.2 && localT < 10.5) || (localT > 13.5 && localT < 18.0);
        const swingAngle = isSwinging
          ? -1.8 + Math.sin(localT * 15) * 1.4
          : -0.4;
        drawPapaWolf(papaX, 495, 1.15, 1, swingAngle, t);

        // Lulu scrambling toward school bag on the right!
        const luluX = 640 + smoothstep(10, 20, localT) * 280;
        const luluHurt = isSwinging;
        drawLuluAvatar(luluX, 495, 1.05, {
          hurt: luluHurt,
          crying: true,
          uniform: localT > 14,
          facing: 1,
          time: t,
        });

        // Comic impact burst
        if (isSwinging) {
          ctx.save();
          ctx.font = "900 42px Impact, sans-serif";
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#7f1d1d";
          ctx.lineWidth = 7;
          ctx.textAlign = "center";
          const txt = localT > 13.5 ? "GO TO SCHOOL!!" : "WHACK!!";
          ctx.strokeText(txt, luluX - 25, 290 + Math.sin(t * 25) * 8);
          ctx.fillText(txt, luluX - 25, 290 + Math.sin(t * 25) * 8);
          ctx.restore();
        }

        drawRainOverlay(0.35);
      }

      // ================================================================
      // CHAPTER 3 (45 - 68s): FORCED TO TAKE COMPUTER SCIENCE BY DAD
      // ================================================================
      else if (ch.id === 2) {
        // School Computer Lab background
        const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        bg.addColorStop(0, "#1e293b");
        bg.addColorStop(1, "#0f172a");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Classroom floor
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 495, CANVAS_W, 110);

        // Banner on wall: "MUMBAI HIGH SCHOOL • COMPUTER SCIENCE LAB"
        ctx.fillStyle = "#0284c7";
        drawRoundedRect(230, 52, 640, 56, 10);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 22px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("MUMBAI HIGH SCHOOL • COMPUTER SCIENCE LAB", 550, 88);

        if (localT < 13.5) {
          // Part A: Dad forces Subject Form -> COMPUTER SCIENCE stamp!
          ctx.fillStyle = "#f8fafc";
          drawRoundedRect(410, 155, 280, 260, 12);
          ctx.fill();
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.fillStyle = "#0f172a";
          ctx.font = "900 18px monospace";
          ctx.fillText("SUBJECT FORM", 550, 195);
          ctx.font = "700 15px monospace";
          ctx.fillText("[ ] Arts & Chess", 550, 240);
          ctx.fillText("[ ] Gaming Club", 550, 272);
          ctx.fillStyle = "#dc2626";
          ctx.font = "900 16px monospace";
          ctx.fillText("[X] COMPUTER SCIENCE", 550, 312);

          // Red stamped seal after 9.8s
          if (localT >= 9.8) {
            const stampScale = 1 + (1 - smoothstep(9.8, 10.3, localT)) * 0.8;
            ctx.save();
            ctx.translate(550, 360);
            ctx.rotate(-0.18);
            ctx.scale(stampScale, stampScale);
            ctx.strokeStyle = "#dc2626";
            ctx.lineWidth = 5;
            ctx.strokeRect(-110, -24, 220, 48);
            ctx.fillStyle = "#dc2626";
            ctx.font = "900 22px Impact, sans-serif";
            ctx.fillText("APPROVED BY PAPA!", 0, 8);
            ctx.restore();
          }

          drawPapaWolf(260, 495, 1.1, 1, localT > 9.5 ? -0.9 : -0.3, t);
          drawLuluAvatar(820, 495, 1.05, {
            uniform: true,
            crying: localT > 9.8,
            facing: -1,
            time: t,
          });
        } else {
          // Part B: Lulu stuck at CS computer getting SYNTAX ERROR popups!
          ctx.fillStyle = "#475569";
          ctx.fillRect(290, 385, 520, 22);
          ctx.fillStyle = "#020617";
          drawRoundedRect(350, 145, 400, 235, 12);
          ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.fillStyle = "#22c55e";
          ctx.font = "700 15px monospace";
          ctx.textAlign = "left";
          ctx.fillText("1  def pass_exam():", 375, 190);
          ctx.fillText('2      geass.command("A+")', 375, 220);
          ctx.fillText("3      return roblox", 375, 250);

          // Flashing red SyntaxError box
          if (Math.sin(t * 10) > -0.4) {
            ctx.fillStyle = "#991b1b";
            drawRoundedRect(390, 275, 320, 74, 8);
            ctx.fill();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.font = "900 18px monospace";
            ctx.textAlign = "center";
            ctx.fillText("SYNTAX ERROR (LINE 2)!", 550, 308);
            ctx.font = "700 13px monospace";
            ctx.fillStyle = "#fef08a";
            ctx.fillText("NameError: 'geass' is not defined", 550, 333);
          }

          drawLuluAvatar(240, 495, 1.05, {
            uniform: true,
            crying: true,
            facing: 1,
            time: t,
          });
        }
      }

      // ================================================================
      // CHAPTER 4 (68 - 88s): TEACHERS MAKE FUN OF LULU
      // ================================================================
      else if (ch.id === 3) {
        // Classroom wall + giant green chalkboard
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(0, 495, CANVAS_W, 115);

        // Chalkboard
        ctx.fillStyle = "#14532d";
        ctx.fillRect(140, 82, 820, 240);
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 10;
        ctx.strokeRect(140, 82, 820, 240);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 22px monospace";
        ctx.textAlign = "center";
        ctx.fillText("LULU'S CS EXAM SCORE:  0 / 100", 550, 145);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "700 18px monospace";
        ctx.fillText("if (coding == hard): cry()", 550, 200);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 24px system-ui, sans-serif";
        ctx.fillText("HAHAHA!! 'ZERO' MARKS!!", 550, 265);

        // Two teachers laughing & pointing at Lulu
        drawTeacher(310, 495, {
          shirt: "#0284c7",
          facing: 1,
          laughing: true,
          label: "CS Teacher",
          t,
        });
        drawTeacher(790, 495, {
          shirt: "#7c3aed",
          facing: -1,
          laughing: true,
          label: "Math Teacher",
          t: t + 0.5,
        });

        // Floating "HAHAHA!" text clouds
        ctx.font = "900 26px Impact, sans-serif";
        ctx.fillStyle = "#dc2626";
        ctx.fillText("HAHAHA!!", 250, 240 + Math.sin(t * 9) * 10);
        ctx.fillText("LOL 0/100!", 845, 245 + Math.cos(t * 9) * 10);

        // Lulu shrinking in the middle with gloom lines
        drawLuluAvatar(550, 495, 0.96, {
          uniform: true,
          crying: true,
          facing: 1,
          time: t,
        });

        // Anime gloom vertical lines over Lulu's head
        ctx.strokeStyle = "rgba(30, 41, 59, 0.55)";
        ctx.lineWidth = 3;
        for (let g = 0; g < 6; g++) {
          ctx.beginPath();
          ctx.moveTo(510 + g * 16, 300);
          ctx.lineTo(510 + g * 16, 350);
          ctx.stroke();
        }
      }

      // ================================================================
      // CHAPTER 5 (88 - 108s): EVENING TUITION CHAOS (RULER & DUSTER!)
      // ================================================================
      else if (ch.id === 4) {
        const hitBeat = Math.sin(localT * 6.5) > 0.65;
        if (hitBeat) {
          ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
        }

        // Warm-lit cramped Indian tuition room at evening
        const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        bg.addColorStop(0, "#3b2316");
        bg.addColorStop(1, "#1c120d");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Spinning ceiling fan
        ctx.save();
        ctx.translate(550, 70);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(-5, -35, 10, 35);
        const bladeW = 135 * Math.cos(t * 10);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(-bladeW, -4, bladeW * 2, 8);
        ctx.restore();

        // Tuition signboard
        ctx.fillStyle = "#fef08a";
        drawRoundedRect(290, 95, 520, 48, 8);
        ctx.fill();
        ctx.fillStyle = "#7c2d12";
        ctx.font = "900 20px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SHARMA SIR'S C++ & CS TUITION CENTER", 550, 126);

        // Floor & wooden tuition bench
        ctx.fillStyle = "#2b1912";
        ctx.fillRect(0, 495, CANVAS_W, 120);
        ctx.fillStyle = "#78350f";
        ctx.fillRect(610, 405, 220, 18);
        ctx.fillRect(628, 423, 14, 72);
        ctx.fillRect(796, 423, 14, 72);

        // Strict Tuition Teacher swinging wooden ruler!
        const teacherX = 360 + smoothstep(0, 6, localT) * 140;
        const rulerSwing = -1.6 + Math.sin(localT * 12) * 1.15;
        drawTeacher(teacherX, 495, {
          shirt: "#be123c",
          facing: 1,
          holdingRuler: true,
          rulerSwing,
          label: "Tuition Sir",
          t,
        });

        // Lulu dodging & getting whacked with ruler/duster
        drawLuluAvatar(695 + Math.sin(localT * 10) * 24, 495, 1.02, {
          uniform: true,
          hurt: hitBeat,
          crying: true,
          facing: -1,
          time: t,
        });

        if (hitBeat) {
          ctx.save();
          ctx.font = "900 40px Impact, sans-serif";
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#881337";
          ctx.lineWidth = 7;
          ctx.textAlign = "center";
          ctx.strokeText("WHACK!! STUDY C++!!", 680, 265);
          ctx.fillText("WHACK!! STUDY C++!!", 680, 265);
          ctx.restore();
        }
      }

      // ================================================================
      // CHAPTER 6 (108 - 126s): RAINY WALK HOME & CRYING TO SLEEP
      // ================================================================
      else {
        if (localT < 7.5) {
          // Part A: Lonely rainy walk home in Mumbai under streetlight
          const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
          sky.addColorStop(0, "#020617");
          sky.addColorStop(1, "#0f172a");
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Wet road
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(0, 485, CANVAS_W, 120);

          // Flickering streetlight cone
          ctx.fillStyle = "#475569";
          ctx.fillRect(760, 110, 12, 375);
          ctx.fillRect(710, 110, 62, 10);
          const cone = ctx.createRadialGradient(720, 125, 10, 720, 320, 260);
          cone.addColorStop(0, "rgba(254, 240, 138, 0.42)");
          cone.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(720, 120);
          ctx.lineTo(540, 490);
          ctx.lineTo(900, 490);
          ctx.closePath();
          ctx.fill();

          const walkX = 240 + smoothstep(0, 7.5, localT) * 520;
          drawLuluAvatar(walkX, 485, 1.0, {
            uniform: true,
            crying: true,
            facing: 1,
            time: t,
          });
          drawRainOverlay(1.25);
        } else {
          // Part B: Back in his dim Mumbai room, crying himself to sleep on bed
          const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
          bg.addColorStop(0, "#050711");
          bg.addColorStop(1, "#111827");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Rainy window on right
          ctx.fillStyle = "#091326";
          ctx.fillRect(770, 125, 220, 175);
          ctx.save();
          ctx.beginPath();
          ctx.rect(770, 125, 220, 175);
          ctx.clip();
          drawRainOverlay(1.1);
          ctx.restore();
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 6;
          ctx.strokeRect(770, 125, 220, 175);

          // Simple wooden cot / bed
          ctx.fillStyle = "#451a03";
          drawRoundedRect(240, 410, 450, 32, 8);
          ctx.fill();
          ctx.fillRect(256, 442, 18, 70);
          ctx.fillRect(654, 442, 18, 70);

          // Pillow
          ctx.fillStyle = "#e2e8f0";
          drawRoundedRect(585, 368, 92, 40, 14);
          ctx.fill();

          // Lulu lying on bed under blanket
          drawLuluAvatar(485, 388, 0.95, {
            crying: true,
            lying: true,
            time: t,
          });

          // Blanket pulled up over Lulu
          ctx.fillStyle = "#312e81";
          drawRoundedRect(255, 345, 305, 76, 20);
          ctx.fill();
          ctx.strokeStyle = "#6366f1";
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Animated falling teardrops onto pillow
          for (const td of tears) {
            ctx.fillStyle = `rgba(56, 189, 248, ${td.alpha})`;
            ctx.beginPath();
            ctx.arc(td.x, td.y, td.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Closing title card fade-in near the end
          const endAlpha = smoothstep(13.2, 16.5, localT);
          if (endAlpha > 0) {
            ctx.fillStyle = `rgba(4, 6, 14, ${endAlpha * 0.78})`;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
            ctx.fillStyle = `rgba(253, 224, 71, ${endAlpha})`;
            ctx.font = "900 38px Impact, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("LULU'S BACKSTORY • FIN", CANVAS_W / 2, 265);
            ctx.fillStyle = `rgba(226, 232, 240, ${endAlpha})`;
            ctx.font = "700 18px system-ui, sans-serif";
            ctx.fillText(
              "Now return to Dead Rails Arena or Dihadi Mode!",
              CANVAS_W / 2,
              312
            );
          }
        }
      }

      ctx.restore(); // end camera transform

      // Smooth cross-fade black curtain at chapter boundaries (0.75s in / 0.75s out)
      const fadeIn = 1 - smoothstep(0, 0.75, localT);
      const fadeOut = smoothstep(chLen - 0.75, chLen, localT);
      const curtain = Math.max(fadeIn, fadeOut);
      if (curtain > 0.01) {
        ctx.fillStyle = `rgba(5, 4, 10, ${curtain})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Cinematic top & bottom letterbox bars
      ctx.fillStyle = "rgba(5, 4, 10, 0.92)";
      ctx.fillRect(0, 0, CANVAS_W, 44);
      ctx.fillRect(0, CANVAS_H - 44, CANVAS_W, 44);

      // Chapter Title Card overlay (first 3.2s of each chapter)
      const titleAlpha =
        smoothstep(0.2, 0.85, localT) * (1 - smoothstep(2.4, 3.2, localT));
      if (titleAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.fillStyle = "rgba(9, 7, 18, 0.82)";
        drawRoundedRect(CANVAS_W / 2 - 290, 58, 580, 74, 12);
        ctx.fill();
        ctx.strokeStyle = ch.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = ch.accent;
        ctx.font = "900 22px Impact, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ch.title, CANVAS_W / 2, 88);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 14px system-ui, sans-serif";
        ctx.fillText(ch.subtitle, CANVAS_W / 2, 114);
        ctx.restore();
      }
    };

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      // Animate rain & tears continuously
      for (const r of rainDrops) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.25 * dt;
        if (r.y > CANVAS_H + 20) {
          r.y = -20;
          r.x = Math.random() * (CANVAS_W + 200);
        }
      }
      for (const td of tears) {
        td.y += td.vy * dt;
        td.alpha -= dt * 0.65;
        if (td.alpha <= 0) {
          td.y = 352;
          td.alpha = 0.95;
        }
      }

      if (isPlayingRef.current && timeRef.current < TOTAL_DURATION) {
        timeRef.current = Math.min(
          TOTAL_DURATION,
          timeRef.current + dt * speedRef.current
        );

        // Fire story cues in order
        STORY_CUES.forEach((cue, idx) => {
          if (
            !firedCuesRef.current.has(idx) &&
            timeRef.current >= cue.time
          ) {
            firedCuesRef.current.add(idx);
            setActiveSubtitle({
              speaker: cue.speaker,
              color: cue.speakerColor,
              text: cue.text,
            });
            if (cue.sfx) playSfx(cue.sfx);
            if (cue.voiceRole) speakLine(cue.text, cue.voiceRole);
          }
        });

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

  const currentChapter =
    CHAPTERS.find((c) => currentTime >= c.start && currentTime < c.end) ??
    CHAPTERS[CHAPTERS.length - 1];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #171530 0%, #06060c 72%)",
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
          border: `1.5px solid ${currentChapter.accent}`,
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
              color: currentChapter.accent,
            }}
          >
            STORY MODE • {currentChapter.title}
          </div>
          <h1 style={{ fontSize: "21px", fontWeight: 900, marginTop: "2px" }}>
            Lulu&apos;s Backstory{" "}
            <span style={{ fontSize: "14px", color: "#94a3b8" }}>
              ({formatTime(currentTime)} / {formatTime(TOTAL_DURATION)})
            </span>
          </h1>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            style={storyBtnStyle("#dc2626", "#ffffff")}
          >
            {isPlaying ? "⏸ Pause" : finished ? "▶ Replay" : "▶ Play"}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            style={storyBtnStyle("#334155", "#f8fafc")}
          >
            ↺ Restart
          </button>
          <button
            type="button"
            onClick={() =>
              setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))
            }
            style={storyBtnStyle("#4338ca", "#e0e7ff")}
          >
            Speed: {speed}x
          </button>
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            style={storyBtnStyle(voiceEnabled ? "#0f766e" : "#1e293b", "#f0fdfa")}
          >
            Voice: {voiceEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            style={storyBtnStyle(soundEnabled ? "#0369a1" : "#1e293b", "#e0f2fe")}
          >
            SFX: {soundEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={onBackToSelect}
            style={storyBtnStyle("#6d28d9", "#f5f3ff")}
          >
            Characters
          </button>
          <button
            type="button"
            onClick={onPlayArena}
            style={storyBtnStyle("#d97706", "#fef3c7")}
          >
            Play Arena →
          </button>
        </div>
      </header>

      {/* Main Story Stage Canvas */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1100px",
          aspectRatio: "1100 / 600",
          borderRadius: "16px",
          overflow: "hidden",
          border: `2px solid ${currentChapter.accent}`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", display: "block" }}
        />

        {/* Subtitle Overlay */}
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

      {/* Interactive Timeline Scrubber & Chapter Jump Buttons */}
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
            style={{ flex: 1, accentColor: currentChapter.accent, cursor: "pointer" }}
          />
          <span style={{ fontSize: "12px", fontWeight: 800, minWidth: "42px" }}>
            {formatTime(TOTAL_DURATION)}
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {CHAPTERS.map((c) => {
            const active = c.id === currentChapter.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  seekTo(c.start + 0.1);
                  setIsPlaying(true);
                }}
                style={{
                  background: active ? c.accent : "rgba(255,255,255,0.06)",
                  color: active ? "#09070f" : "#e2e8f0",
                  border: `1px solid ${active ? "#fde047" : "rgba(255,255,255,0.14)"}`,
                  borderRadius: "10px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {c.id + 1}. {c.title.split("•")[1]?.trim() ?? c.title} (
                {formatTime(c.start)})
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function storyBtnStyle(bg: string, color: string): React.CSSProperties {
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
