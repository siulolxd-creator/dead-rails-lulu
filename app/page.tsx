"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LULU_IMAGE_DATA_URL } from "./luluImage";
import IntroCutscene3D from "./IntroCutscene3D";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: "circle" | "spark" | "star" | "dust";
  rotation: number;
  vRot: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  stroke: string;
  scale: number;
  life: number;
  maxLife: number;
}

interface SpeechBubble {
  target: "wolf" | "lulu" | "apex";
  text: string;
  timer: number;
}

interface BeltTrail {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  alpha: number;
  mega: boolean;
}

interface Bullet {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vx: number;
  vy: number;
}

interface GameStats {
  whoops: number;
  combo: number;
  bestCombo: number;
  dignity: number;
  maxDignity: number;
  groundedCount: number;
  rage: number;
  bloodMoon: boolean;
  bloodMoonTimer: number;
  hypeActive: boolean;
  hypeTimer: number;
  chargePercent: number;
  inRange: boolean;
}

const CANVAS_W = 1100;
const CANVAS_H = 600;
const GROUND_Y = 492;

const WOLF_LINES = [
  "HAP BHOSDIKE",
  "HAP BC",
  "GET OVER HERE LULU!",
  "TIME FOR THE BELT!",
  "COME TO PAPA!",
  "HAP BHOSDIKE!!",
  "HAP BC!!",
];

const LULU_HIT_LINES = [
  "SORRY PAPA",
  "*SOB* *SOB*",
  "DONT BEAT MY GAND",
  "IM KENYATI",
  "SORRY PAPA!!",
  "DONT BEAT MY GAND!!",
  "IM KENYATI!! *SOB*",
];

const LULU_TAUNT_LINES = [
  "Heh... all according to plan.",
  "You'll never catch Zero!",
  "I command you to—",
  "Too slow, Papa!",
];

const APEX_LINES = [
  "COME TO PAPA APEX!",
  "ALL HAIL GT SCANS!",
];

const HIT_WORDS = [
  "WHACK!",
  "SMACK!",
  "CRACK!",
  "POW!",
  "WHOOP!",
  "SLAP!",
  "BELTED!",
];

export default function DeadRailsLuluPage() {
  const [showIntro, setShowIntro] = useState(true);

  if (showIntro) {
    return <IntroCutscene3D onComplete={() => setShowIntro(false)} />;
  }

  return <DeadRails2DGame onReplayIntro={() => setShowIntro(true)} />;
}

function DeadRails2DGame({ onReplayIntro }: { onReplayIntro: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const luluImgRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const voiceEnabledRef = useRef(true);
  const lastVoiceTimeRef = useRef(0);

  const [autoChase, setAutoChase] = useState(false);
  const autoChaseRef = useRef(false);

  const [stats, setStats] = useState<GameStats>({
    whoops: 0,
    combo: 0,
    bestCombo: 0,
    dignity: 100,
    maxDignity: 100,
    groundedCount: 0,
    rage: 0,
    bloodMoon: false,
    bloodMoonTimer: 0,
    hypeActive: false,
    hypeTimer: 0,
    chargePercent: 0,
    inRange: false,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const pointerDownRef = useRef(false);
  const pointerXRef = useRef<number | null>(null);

  // Mutable simulation state stored in ref for smooth 60fps Canvas loop
  const gameRef = useRef({
    time: 0,
    hitStop: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    flashAlpha: 0,
    flashColor: "#ffffff",
    lightningAlpha: 0,
    roundBannerTimer: 0,
    roundBannerText: "",

    // Train background animation
    trainX: -260,
    smokePuffs: [] as SmokePuff[],
    stars: Array.from({ length: 58 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * 260,
      r: 0.8 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    })) as Star[],

    // Werewolf ("lulu's papa") state
    wolf: {
      x: 280,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      walkPhase: 0,
      onGround: true,
      slowTimer: 0,

      // Belt attack state
      state: "idle" as "idle" | "charging" | "swinging" | "recover",
      chargeTime: 0,
      swingProgress: 0,
      swingDuration: 0.22,
      swingHitApplied: false,
      swingPower: 1,
      recoverTimer: 0,
      beltWhipAngle: 0,
    },

    // Lulu (Lelouch) state
    lulu: {
      x: 780,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: -1 as 1 | -1,
      walkPhase: 0,
      onGround: true,
      rotation: 0,
      vRot: 0,
      hurtTimer: 0,
      stunTimer: 0,
      squashX: 1,
      squashY: 1,
      aiTimer: 0.8,
      aiAction: "flee" as "flee" | "taunt" | "dash" | "geass",
      geassCharge: 0,
      dignity: 100,
      maxDignity: 100,
      groundedCount: 0,
    },

    // Score & Blood Moon state
    whoops: 0,
    combo: 0,
    bestCombo: 0,
    comboTimer: 0,
    rage: 0,
    bloodMoon: false,
    bloodMoonTimer: 0,

    // Dead Rails Frontier Shooter Sidekick Apex state
    apex: {
      x: 135,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      walkPhase: 0,
      onGround: true,
      cheerTimer: 0,
      hypeTimer: 0,
      muzzleFlashTimer: 0,
      recoilTimer: 0,
      shootCooldown: 0,
      lineIndex: 0,
    },

    // Visual effects & bullets
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    beltTrails: [] as BeltTrail[],
    speech: null as SpeechBubble | null,
  });

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [voiceEnabled]);

  const speakVoiceline = useCallback(
    (text: string, who: "wolf" | "lulu" | "apex", force = false) => {
      if (!voiceEnabledRef.current || typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      const now = performance.now();
      if (!force && now - lastVoiceTimeRef.current < 850) return;
      lastVoiceTimeRef.current = now;
      try {
        window.speechSynthesis.cancel();
        const spoken = text.replace(/\*/g, "").trim();
        const utter = new SpeechSynthesisUtterance(spoken);
        utter.rate = who === "wolf" ? 1.05 : who === "apex" ? 1.12 : 1.2;
        utter.pitch = who === "wolf" ? 0.52 : who === "apex" ? 0.96 : 1.38;
        utter.volume = 0.95;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors on unsupported browsers
      }
    },
    []
  );

  useEffect(() => {
    autoChaseRef.current = autoChase;
  }, [autoChase]);

  // Preload uploaded Lelouch image from embedded data URL
  useEffect(() => {
    const img = new Image();
    img.src = LULU_IMAGE_DATA_URL;
    img.onload = () => {
      luluImgRef.current = img;
    };
  }, []);

  // Synthesized retro arcade Web Audio effects (zero external assets required)
  const playSound = useCallback(
    (
      type:
        | "whip"
        | "slap"
        | "mega"
        | "boing"
        | "bloodmoon"
        | "geass"
        | "hype"
        | "shoot"
    ) => {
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

        if (type === "whip" || type === "mega") {
          const dur = type === "mega" ? 0.28 : 0.16;
          const bufferSize = Math.floor(ctx.sampleRate * dur);
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const env = Math.pow(1 - i / bufferSize, type === "mega" ? 1.5 : 2.3);
            data[i] = (Math.random() * 2 - 1) * env;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(type === "mega" ? 2400 : 3200, now);
          filter.frequency.exponentialRampToValueAtTime(550, now + dur);
          filter.Q.value = 1.6;

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(type === "mega" ? 0.5 : 0.34, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          noise.start(now);

          if (type === "mega") {
            const osc = ctx.createOscillator();
            const g2 = ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(145, now);
            osc.frequency.exponentialRampToValueAtTime(42, now + 0.3);
            g2.gain.setValueAtTime(0.32, now);
            g2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.connect(g2);
            g2.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.31);
          }
        } else if (type === "slap") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(280, now);
          osc.frequency.exponentialRampToValueAtTime(70, now + 0.11);
          gain.gain.setValueAtTime(0.38, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        } else if (type === "boing") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(460, now + 0.14);
          osc.frequency.exponentialRampToValueAtTime(210, now + 0.25);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.27);
        } else if (type === "bloodmoon") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
          osc.frequency.exponentialRampToValueAtTime(240, now + 0.72);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 900;
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.24, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.76);
        } else if (type === "geass") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.23);
        } else if (type === "hype") {
          const notes = [440, 554.37, 659.25];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, now + idx * 0.06);
            gain.gain.setValueAtTime(0.18, now + idx * 0.06);
            gain.gain.exponentialRampToValueAtTime(
              0.001,
              now + idx * 0.06 + 0.25
            );
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.06);
            osc.stop(now + idx * 0.06 + 0.26);
          });
        } else if (type === "shoot") {
          const dur = 0.14;
          const bufferSize = Math.floor(ctx.sampleRate * dur);
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(1900, now);
          filter.frequency.exponentialRampToValueAtTime(380, now + dur);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.38, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          noise.start(now);

          const osc = ctx.createOscillator();
          const g2 = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
          g2.gain.setValueAtTime(0.22, now);
          g2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.connect(g2);
          g2.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.11);
        }
      } catch {
        // Ignore audio errors on restricted devices
      }
    },
    []
  );

  const startCharge = useCallback(() => {
    const wolf = gameRef.current.wolf;
    if (wolf.state === "idle") {
      wolf.state = "charging";
      wolf.chargeTime = 0;
    }
  }, []);

  const releaseSwing = useCallback(() => {
    const g = gameRef.current;
    const wolf = g.wolf;
    if (wolf.state === "charging" || wolf.state === "idle") {
      const power =
        wolf.state === "charging"
          ? Math.min(2.2, 1 + wolf.chargeTime * 1.15)
          : 1;
      wolf.state = "swinging";
      wolf.swingProgress = 0;
      wolf.swingDuration = power >= 1.65 ? 0.26 : 0.19;
      wolf.swingHitApplied = false;
      wolf.swingPower = power;
      wolf.chargeTime = 0;
      playSound(power >= 1.65 ? "mega" : "whip");
      if (Math.random() < 0.45) {
        const line = WOLF_LINES[Math.floor(Math.random() * WOLF_LINES.length)];
        g.speech = { target: "wolf", text: line, timer: 1.5 };
        speakVoiceline(line, "wolf");
      }
    }
  }, [playSound, speakVoiceline]);

  const triggerTauntVoiceline = useCallback(() => {
    const g = gameRef.current;
    const isWolf = Math.random() < 0.55;
    const pool = isWolf ? WOLF_LINES : LULU_HIT_LINES;
    const line = pool[Math.floor(Math.random() * pool.length)];
    g.speech = {
      target: isWolf ? "wolf" : "lulu",
      text: line,
      timer: 1.9,
    };
    speakVoiceline(line, isWolf ? "wolf" : "lulu", true);
  }, [speakVoiceline]);

  const triggerApexHype = useCallback(() => {
    const g = gameRef.current;
    const a = g.apex;
    const line = APEX_LINES[a.lineIndex % APEX_LINES.length];
    a.lineIndex += 1;
    a.cheerTimer = 1.4;
    a.hypeTimer = 6.5;
    if (a.onGround) {
      a.vy = -420;
      a.onGround = false;
    }
    if (!g.bloodMoon) {
      g.rage = Math.min(100, g.rage + 28);
    }
    g.speech = {
      target: "apex",
      text: line,
      timer: 2.3,
    };
    g.floatingTexts.push({
      x: g.wolf.x,
      y: g.wolf.y - 210,
      vy: -75,
      text: "APEX HYPE BOOST! +SPEED & +RAGE",
      color: "#34d399",
      stroke: "#091711",
      scale: 0.95,
      life: 1.15,
      maxLife: 1.15,
    });
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const mag = 160 + Math.random() * 210;
      const colors = ["#10b981", "#f59e0b", "#ef4444", "#ffffff"];
      g.particles.push({
        x: a.x,
        y: a.y - 110,
        vx: Math.cos(ang) * mag,
        vy: Math.sin(ang) * mag - 110,
        size: 6 + Math.random() * 5,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0.65,
        maxLife: 0.65,
        shape: "star",
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
    playSound("hype");
    speakVoiceline(line, "apex", true);
  }, [playSound, speakVoiceline]);

  const triggerApexShoot = useCallback(() => {
    const g = gameRef.current;
    const a = g.apex;
    const l = g.lulu;
    if (a.shootCooldown > 0) return;

    a.facing = l.x >= a.x ? 1 : -1;
    a.shootCooldown = 0.22;
    a.muzzleFlashTimer = 0.09;
    a.recoilTimer = 0.14;

    const muzzleX = a.x + a.facing * 72;
    const muzzleY = a.y - 137;
    const dx = l.x - muzzleX;
    const dy = l.y - 88 - muzzleY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = 1120;

    g.bullets.push({
      x: muzzleX,
      y: muzzleY,
      prevX: muzzleX,
      prevY: muzzleY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      life: 1.4,
    });

    for (let i = 0; i < 8; i++) {
      g.particles.push({
        x: muzzleX,
        y: muzzleY,
        vx: a.facing * (120 + Math.random() * 200),
        vy: (Math.random() - 0.5) * 180,
        size: 3 + Math.random() * 3,
        color: i % 2 === 0 ? "#fde047" : "#fb923c",
        alpha: 1,
        life: 0.22,
        maxLife: 0.22,
        shape: "spark",
        rotation: 0,
        vRot: 0,
      });
    }

    g.shakeTime = Math.max(g.shakeTime, 0.07);
    g.shakeIntensity = Math.max(g.shakeIntensity, 4);
    playSound("shoot");

    if (Math.random() < 0.45) {
      const line = APEX_LINES[a.lineIndex % APEX_LINES.length];
      a.lineIndex += 1;
      g.speech = {
        target: "apex",
        text: line,
        timer: 1.8,
      };
      speakVoiceline(line, "apex");
    }
  }, [playSound, speakVoiceline]);

  const triggerBloodMoon = useCallback(() => {
    const g = gameRef.current;
    if (g.bloodMoon) {
      g.bloodMoon = false;
      g.bloodMoonTimer = 0;
      return;
    }
    g.bloodMoon = true;
    g.bloodMoonTimer = 14;
    g.rage = 0;
    g.lightningAlpha = 0.75;
    g.shakeTime = 0.35;
    g.shakeIntensity = 12;
    g.speech = {
      target: "wolf",
      text: "BLOOD MOON!! BELT MODE x2!!",
      timer: 2.3,
    };
    playSound("bloodmoon");
  }, [playSound]);

  const triggerWolfJump = useCallback(() => {
    const wolf = gameRef.current.wolf;
    if (wolf.onGround) {
      wolf.vy = -560;
      wolf.onGround = false;
    }
  }, []);

  const resetGame = useCallback(() => {
    const g = gameRef.current;
    g.whoops = 0;
    g.combo = 0;
    g.comboTimer = 0;
    g.rage = 0;
    g.bloodMoon = false;
    g.bloodMoonTimer = 0;
    g.wolf.x = 280;
    g.wolf.y = GROUND_Y;
    g.wolf.vx = 0;
    g.wolf.vy = 0;
    g.wolf.facing = 1;
    g.wolf.state = "idle";
    g.wolf.chargeTime = 0;
    g.lulu.x = 780;
    g.lulu.y = GROUND_Y;
    g.lulu.vx = 0;
    g.lulu.vy = 0;
    g.lulu.rotation = 0;
    g.lulu.vRot = 0;
    g.lulu.dignity = 100;
    g.lulu.maxDignity = 100;
    g.lulu.groundedCount = 0;
    g.lulu.hurtTimer = 0;
    g.lulu.stunTimer = 0;
    g.apex.x = 135;
    g.apex.y = GROUND_Y;
    g.apex.vx = 0;
    g.apex.vy = 0;
    g.apex.onGround = true;
    g.apex.cheerTimer = 0;
    g.apex.hypeTimer = 0;
    g.apex.muzzleFlashTimer = 0;
    g.apex.recoilTimer = 0;
    g.apex.shootCooldown = 0;
    g.bullets = [];
    g.particles = [];
    g.floatingTexts = [];
    g.beltTrails = [];
    g.speech = {
      target: "wolf",
      text: "GET OVER HERE LULU!",
      timer: 2.0,
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      if (e.code === "Space" && !e.repeat) {
        startCharge();
      }
      if ((e.code === "KeyW" || e.code === "ArrowUp") && !e.repeat) {
        triggerWolfJump();
      }
      if (e.code === "KeyR" && !e.repeat) {
        triggerBloodMoon();
      }
      if (e.code === "KeyC" && !e.repeat) {
        setAutoChase((prev) => !prev);
      }
      if (e.code === "KeyV" && !e.repeat) {
        triggerTauntVoiceline();
      }
      if (e.code === "KeyH" && !e.repeat) {
        triggerApexHype();
      }
      if (e.code === "KeyF") {
        triggerApexShoot();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
      if (e.code === "Space") {
        releaseSwing();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    releaseSwing,
    startCharge,
    triggerApexHype,
    triggerApexShoot,
    triggerBloodMoon,
    triggerTauntVoiceline,
    triggerWolfJump,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      colors: string[],
      shape: Particle["shape"],
      speed = 260
    ) => {
      const g = gameRef.current;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.9);
        const maxLife = 0.35 + Math.random() * 0.45;
        g.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 90,
          size: shape === "star" ? 6 + Math.random() * 6 : 3 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          life: maxLife,
          maxLife,
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
        });
      }
    };

    const addFloatingText = (
      x: number,
      y: number,
      text: string,
      color: string,
      scale = 1
    ) => {
      gameRef.current.floatingTexts.push({
        x,
        y,
        vy: -85,
        text,
        color,
        stroke: "#130a18",
        scale,
        life: 0.9,
        maxLife: 0.9,
      });
    };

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

    const drawNameplate = (
      x: number,
      y: number,
      title: string,
      accent: string,
      glow: string
    ) => {
      ctx.save();
      ctx.font = "900 18px system-ui, -apple-system, sans-serif";
      const metrics = ctx.measureText(title);
      const padX = 14;
      const boxW = metrics.width + padX * 2;
      const boxH = 30;
      const bx = x - boxW / 2;
      const by = y - boxH / 2;

      ctx.shadowColor = glow;
      ctx.shadowBlur = 14;
      ctx.fillStyle = "rgba(12, 8, 18, 0.88)";
      drawRoundedRect(bx, by, boxW, boxH, 9);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = accent;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(title, x, y + 0.5);
      ctx.restore();
    };

    const drawSpeechBubble = (
      x: number,
      y: number,
      text: string,
      speaker: "wolf" | "lulu" | "apex"
    ) => {
      ctx.save();
      ctx.font = "800 14px system-ui, sans-serif";
      const textW = ctx.measureText(text).width;
      const w = Math.min(320, textW + 24);
      const h = 34;
      const bx = Math.max(16, Math.min(CANVAS_W - w - 16, x - w / 2));
      const by = Math.max(18, y - h);

      ctx.fillStyle =
        speaker === "wolf"
          ? "#1d0d13"
          : speaker === "apex"
            ? "#092117"
            : "#faf5ff";
      ctx.strokeStyle =
        speaker === "wolf"
          ? "#ff3b5c"
          : speaker === "apex"
            ? "#10b981"
            : "#8b5cf6";
      ctx.lineWidth = 2.5;
      drawRoundedRect(bx, by, w, h, 10);
      ctx.fill();
      ctx.stroke();

      const tailX = Math.max(bx + 16, Math.min(bx + w - 16, x));
      ctx.beginPath();
      ctx.moveTo(tailX - 7, by + h - 1);
      ctx.lineTo(tailX + 7, by + h - 1);
      ctx.lineTo(tailX, by + h + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle =
        speaker === "wolf"
          ? "#ffe4e9"
          : speaker === "apex"
            ? "#d1fae5"
            : "#1f1235";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, bx + w / 2, by + h / 2 + 1);
      ctx.restore();
    };

    const drawBackground = () => {
      const g = gameRef.current;
      const isBlood = g.bloodMoon;

      const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      if (isBlood) {
        sky.addColorStop(0, "#1c040b");
        sky.addColorStop(0.55, "#460a18");
        sky.addColorStop(1, "#2a0c12");
      } else {
        sky.addColorStop(0, "#080915");
        sky.addColorStop(0.58, "#161a30");
        sky.addColorStop(1, "#271f2e");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      for (const s of g.stars) {
        const tw = 0.45 + 0.55 * Math.sin(g.time * 2.5 + s.phase);
        ctx.fillStyle = isBlood
          ? `rgba(255, 175, 175, ${tw * 0.7})`
          : `rgba(235, 240, 255, ${tw * 0.85})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const moonX = 875;
      const moonY = 122;
      const moonR = isBlood ? 74 : 66;
      const moonAura = ctx.createRadialGradient(
        moonX,
        moonY,
        moonR * 0.4,
        moonX,
        moonY,
        moonR * 2.7
      );
      if (isBlood) {
        moonAura.addColorStop(0, "rgba(255, 45, 70, 0.55)");
        moonAura.addColorStop(0.5, "rgba(200, 15, 45, 0.2)");
        moonAura.addColorStop(1, "rgba(200, 15, 45, 0)");
      } else {
        moonAura.addColorStop(0, "rgba(255, 245, 210, 0.35)");
        moonAura.addColorStop(0.5, "rgba(180, 200, 255, 0.12)");
        moonAura.addColorStop(1, "rgba(180, 200, 255, 0)");
      }
      ctx.fillStyle = moonAura;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 2.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBlood ? "#e11d48" : "#f6eed9";
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBlood
        ? "rgba(110, 8, 28, 0.38)"
        : "rgba(160, 150, 130, 0.28)";
      ctx.beginPath();
      ctx.arc(moonX - 18, moonY - 12, 13, 0, Math.PI * 2);
      ctx.arc(moonX + 20, moonY + 14, 17, 0, Math.PI * 2);
      ctx.arc(moonX + 8, moonY - 26, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBlood ? "#23080e" : "#151422";
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y - 30);
      ctx.lineTo(0, 340);
      ctx.lineTo(95, 340);
      ctx.lineTo(130, 282);
      ctx.lineTo(255, 282);
      ctx.lineTo(295, 348);
      ctx.lineTo(445, 348);
      ctx.lineTo(490, 310);
      ctx.lineTo(615, 310);
      ctx.lineTo(660, 362);
      ctx.lineTo(820, 362);
      ctx.lineTo(865, 296);
      ctx.lineTo(990, 296);
      ctx.lineTo(1035, 350);
      ctx.lineTo(CANVAS_W, 350);
      ctx.lineTo(CANVAS_W, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isBlood ? "#3a121b" : "#221e30";
      ctx.lineWidth = 3;
      const poleXs = [140, 410, 680, 950];
      for (const px of poleXs) {
        ctx.fillStyle = isBlood ? "#2c0d14" : "#1d1828";
        ctx.fillRect(px - 4, 285, 8, GROUND_Y - 285);
        ctx.fillRect(px - 22, 300, 44, 5);
      }
      ctx.beginPath();
      for (let i = 0; i < poleXs.length - 1; i++) {
        const x1 = poleXs[i];
        const x2 = poleXs[i + 1];
        ctx.moveTo(x1, 302);
        ctx.quadraticCurveTo((x1 + x2) / 2, 324, x2, 302);
      }
      ctx.stroke();

      const drawCactus = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = isBlood ? "#260a10" : "#181d22";
        ctx.fillRect(cx - 5 * s, cy - 52 * s, 10 * s, 52 * s);
        ctx.fillRect(cx - 20 * s, cy - 34 * s, 16 * s, 7 * s);
        ctx.fillRect(cx - 20 * s, cy - 48 * s, 7 * s, 18 * s);
        ctx.fillRect(cx + 5 * s, cy - 26 * s, 15 * s, 7 * s);
        ctx.fillRect(cx + 13 * s, cy - 42 * s, 7 * s, 20 * s);
      };
      drawCactus(80, GROUND_Y - 12, 0.9);
      drawCactus(540, GROUND_Y - 14, 0.72);
      drawCactus(1015, GROUND_Y - 12, 0.85);

      const tx = g.trainX;
      const ty = GROUND_Y - 38;
      for (const puff of g.smokePuffs) {
        ctx.fillStyle = isBlood
          ? `rgba(180, 70, 80, ${puff.alpha})`
          : `rgba(190, 195, 215, ${puff.alpha})`;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isBlood ? "#19060a" : "#11101a";
      ctx.fillRect(tx - 150, ty - 26, 72, 26);
      ctx.fillRect(tx - 70, ty - 34, 64, 34);
      ctx.fillRect(tx, ty - 30, 86, 30);
      ctx.fillRect(tx + 6, ty - 48, 30, 20);
      ctx.fillRect(tx + 64, ty - 48, 12, 20);

      const beam = ctx.createLinearGradient(tx + 86, ty - 18, tx + 210, ty - 8);
      beam.addColorStop(0, "rgba(255, 232, 130, 0.42)");
      beam.addColorStop(1, "rgba(255, 232, 130, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(tx + 86, ty - 22);
      ctx.lineTo(tx + 210, ty - 42);
      ctx.lineTo(tx + 210, ty + 6);
      ctx.lineTo(tx + 86, ty - 10);
      ctx.closePath();
      ctx.fill();

      const groundGrad = ctx.createLinearGradient(0, GROUND_Y - 16, 0, CANVAS_H);
      if (isBlood) {
        groundGrad.addColorStop(0, "#3a1718");
        groundGrad.addColorStop(0.45, "#230e10");
        groundGrad.addColorStop(1, "#120608");
      } else {
        groundGrad.addColorStop(0, "#3d2d23");
        groundGrad.addColorStop(0.45, "#241914");
        groundGrad.addColorStop(1, "#120c0a");
      }
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, GROUND_Y - 16, CANVAS_W, CANVAS_H - (GROUND_Y - 16));

      for (let rx = -10; rx < CANVAS_W + 40; rx += 38) {
        ctx.fillStyle = "#3b2316";
        ctx.fillRect(rx, GROUND_Y + 4, 22, 14);
        ctx.fillStyle = "#523220";
        ctx.fillRect(rx + 2, GROUND_Y + 5, 18, 4);
      }
      ctx.fillStyle = "#6c7080";
      ctx.fillRect(0, GROUND_Y + 1, CANVAS_W, 5);
      ctx.fillStyle = "#aeb5c8";
      ctx.fillRect(0, GROUND_Y + 1, CANVAS_W, 2);

      ctx.fillStyle = "#525666";
      ctx.fillRect(0, GROUND_Y + 14, CANVAS_W, 6);
      ctx.fillStyle = "#8a91a8";
      ctx.fillRect(0, GROUND_Y + 14, CANVAS_W, 2);

      ctx.fillStyle = "#3f2618";
      ctx.fillRect(28, GROUND_Y - 82, 8, 84);
      ctx.save();
      ctx.translate(32, GROUND_Y - 68);
      ctx.rotate(-0.07);
      ctx.fillStyle = "#523320";
      ctx.fillRect(-20, -14, 96, 26);
      ctx.strokeStyle = "#26150c";
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, -14, 96, 26);
      ctx.fillStyle = "#f5d7a1";
      ctx.font = "900 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("DEAD RAILS", 28, 3);
      ctx.restore();
    };

    const drawApex = () => {
      const g = gameRef.current;
      const a = g.apex;
      const isCheering = a.cheerTimer > 0 || a.hypeTimer > 0;

      ctx.save();
      ctx.translate(a.x, a.y);

      const shadowScale = Math.max(0.45, 1 - (GROUND_Y - a.y) / 240);
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(
        0,
        GROUND_Y - a.y + 6,
        48 * shadowScale,
        12 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (a.hypeTimer > 0) {
        const auraR = 88 + Math.sin(g.time * 10) * 8;
        const grad = ctx.createRadialGradient(0, -118, 16, 0, -118, auraR);
        grad.addColorStop(0, "rgba(16, 185, 129, 0.38)");
        grad.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, -118, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.scale(a.facing, 1);
      const walkSwing = Math.abs(a.vx) > 15 ? Math.sin(a.walkPhase) * 18 : 0;
      const cheerBob = isCheering
        ? Math.sin(g.time * 14) * 5
        : Math.sin(g.time * 4) * 2;
      const recoilKick =
        a.recoilTimer > 0
          ? -Math.sin((a.recoilTimer / 0.14) * Math.PI) * 8
          : 0;

      ctx.strokeStyle = "#26212e";
      ctx.lineWidth = 16;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-14, -76);
      ctx.lineTo(-16 - walkSwing, -7);
      ctx.moveTo(14, -76);
      ctx.lineTo(16 + walkSwing, -7);
      ctx.stroke();

      ctx.fillStyle = "#4a2715";
      ctx.beginPath();
      ctx.ellipse(-16 - walkSwing, -2, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.ellipse(16 + walkSwing, -2, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(0, cheerBob);

      ctx.fillStyle = "#2e2421";
      drawRoundedRect(-31, -164, 62, 102, 11);
      ctx.fill();
      ctx.strokeStyle = "#161110";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#1b262c";
      drawRoundedRect(-33, -164, 66, 74, 10);
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.strokeStyle = "#6b381b";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-26, -162);
      ctx.lineTo(26, -98);
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-14, -142, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#3f2e24";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-26, -146);
      ctx.lineTo(4 + recoilKick, -130);
      ctx.stroke();

      ctx.save();
      ctx.translate(6 + recoilKick, -134);
      ctx.fillStyle = "#6b381b";
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.lineTo(28, -5);
      ctx.lineTo(28, 5);
      ctx.lineTo(-24, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2b160c";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = "#475569";
      drawRoundedRect(6, -8, 22, 11, 2);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(28, -6, 36, 5);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(28, 0, 30, 3.5);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(10, 6, 4.5, 0, Math.PI);
      ctx.stroke();

      ctx.strokeStyle = "#4f3a2e";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(18, -12);
      ctx.lineTo(30, 3);
      ctx.stroke();
      ctx.fillStyle = "#d9a074";
      ctx.beginPath();
      ctx.arc(31, 3, 7.5, 0, Math.PI * 2);
      ctx.fill();

      if (a.muzzleFlashTimer > 0) {
        ctx.save();
        ctx.translate(66, -3);
        ctx.fillStyle = "#fde047";
        ctx.shadowColor = "#fb923c";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(24, -14);
        ctx.lineTo(15, -3);
        ctx.lineTo(32, 0);
        ctx.lineTo(15, 4);
        ctx.lineTo(24, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      ctx.fillStyle = "#c98f63";
      ctx.fillRect(-10, -174, 20, 14);

      ctx.fillStyle = "#dfa578";
      ctx.beginPath();
      ctx.arc(0, -192, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7c4a26";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#1a1310";
      ctx.beginPath();
      ctx.moveTo(-26, -193);
      ctx.quadraticCurveTo(-28, -166, -16, -155);
      ctx.quadraticCurveTo(0, -146, 16, -155);
      ctx.quadraticCurveTo(28, -166, 26, -193);
      ctx.lineTo(20, -187);
      ctx.quadraticCurveTo(15, -176, 0, -175);
      ctx.quadraticCurveTo(-15, -176, -20, -187);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#332620";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -170);
      ctx.lineTo(-10, -158);
      ctx.moveTo(0, -169);
      ctx.lineTo(0, -154);
      ctx.moveTo(11, -170);
      ctx.lineTo(10, -158);
      ctx.stroke();

      ctx.fillStyle = "#16100d";
      ctx.beginPath();
      ctx.ellipse(-6, -182, 9, 4, -0.18, 0, Math.PI * 2);
      ctx.ellipse(6, -182, 9, 4, 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1a1310";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -203);
      ctx.lineTo(-4, -200);
      ctx.moveTo(4, -200);
      ctx.lineTo(14, -203);
      ctx.stroke();

      ctx.fillStyle = "#141013";
      ctx.beginPath();
      ctx.arc(-8, -196, 3.3, 0, Math.PI * 2);
      ctx.arc(9, -196, 3.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(1, -181, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = "#3b2316";
      ctx.beginPath();
      ctx.ellipse(0, -214, 42, 9, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1f110a";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#4d2e1d";
      drawRoundedRect(-22, -237, 44, 24, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#10b981";
      ctx.fillRect(-22, -221, 44, 6);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-5, -222, 10, 8);

      ctx.restore();
      ctx.restore();

      drawNameplate(
        a.x,
        a.y - 252 + Math.sin(g.time * 4 + 2) * 3,
        "Apex",
        a.hypeTimer > 0 ? "#34d399" : "#10b981",
        a.hypeTimer > 0 ? "#10b981" : "rgba(16, 185, 129, 0.8)"
      );
    };

    const drawWerewolf = () => {
      const g = gameRef.current;
      const w = g.wolf;
      const isBlood = g.bloodMoon;

      ctx.save();
      ctx.translate(w.x, w.y);

      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 56, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(w.facing, 1);

      const walkSwing = Math.abs(w.vx) > 15 ? Math.sin(w.walkPhase) * 16 : 0;
      const breathe = Math.sin(g.time * 4.5) * 3;
      const chargeShake =
        w.state === "charging"
          ? Math.sin(g.time * 48) * Math.min(4.5, w.chargeTime * 3.5)
          : 0;

      ctx.save();
      ctx.translate(-34, -76 + breathe);
      ctx.rotate(-0.55 + Math.sin(g.time * 6) * 0.14);
      ctx.fillStyle = isBlood ? "#2b141a" : "#25222b";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-36, -12, -52, 8);
      ctx.quadraticCurveTo(-28, 22, 0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(-16, -64);
      ctx.rotate(-walkSwing * 0.03);
      ctx.fillStyle = isBlood ? "#231015" : "#1e1b24";
      drawRoundedRect(-14, 0, 28, 56, 7);
      ctx.fill();
      ctx.fillStyle = "#141118";
      drawRoundedRect(-12, 48, 34, 15, 5);
      ctx.fill();
      ctx.fillStyle = "#e6dfd5";
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.moveTo(18 + c * 4, 60);
        ctx.lineTo(25 + c * 4, 63);
        ctx.lineTo(18 + c * 4, 54);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(16, -64);
      ctx.rotate(walkSwing * 0.03);
      ctx.fillStyle = isBlood ? "#33161d" : "#2d2936";
      drawRoundedRect(-14, 0, 29, 56, 7);
      ctx.fill();
      ctx.fillStyle = "#1a1720";
      drawRoundedRect(-12, 48, 35, 15, 5);
      ctx.fill();
      ctx.fillStyle = "#ece6dd";
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.moveTo(19 + c * 4, 60);
        ctx.lineTo(27 + c * 4, 63);
        ctx.lineTo(19 + c * 4, 54);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(chargeShake, breathe);

      ctx.fillStyle = "#3a251d";
      drawRoundedRect(-32, -82, 64, 24, 5);
      ctx.fill();

      const torsoGrad = ctx.createLinearGradient(-44, -162, 44, -76);
      if (isBlood) {
        torsoGrad.addColorStop(0, "#4b1824");
        torsoGrad.addColorStop(1, "#240d13");
      } else {
        torsoGrad.addColorStop(0, "#3f394a");
        torsoGrad.addColorStop(1, "#221f29");
      }
      ctx.fillStyle = torsoGrad;
      ctx.beginPath();
      ctx.moveTo(-42, -158);
      ctx.lineTo(44, -158);
      ctx.lineTo(32, -74);
      ctx.lineTo(-32, -74);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isBlood ? "#7f1d32" : "#14111a";
      ctx.stroke();

      ctx.fillStyle = isBlood ? "#5e202e" : "#4e485c";
      ctx.beginPath();
      ctx.moveTo(-18, -148);
      ctx.lineTo(0, -114);
      ctx.lineTo(20, -148);
      ctx.lineTo(10, -124);
      ctx.lineTo(0, -104);
      ctx.lineTo(-10, -124);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isBlood ? "#3f141e" : "#322d3b";
      ctx.beginPath();
      ctx.moveTo(-42, -156);
      ctx.lineTo(-56, -166);
      ctx.lineTo(-44, -142);
      ctx.lineTo(-54, -138);
      ctx.lineTo(-40, -126);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(-34, -144);
      ctx.rotate(0.32 - walkSwing * 0.015);
      ctx.fillStyle = isBlood ? "#2b1118" : "#25212d";
      drawRoundedRect(-12, 0, 26, 62, 8);
      ctx.fill();
      ctx.fillStyle = "#f1ece4";
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.moveTo(-6 + c * 8, 59);
        ctx.lineTo(-2 + c * 8, 72);
        ctx.lineTo(2 + c * 8, 59);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(6, -172);
      const headTilt =
        w.state === "charging"
          ? -0.15
          : w.state === "swinging"
            ? 0.22
            : 0.04;
      ctx.rotate(headTilt);

      ctx.fillStyle = isBlood ? "#35111a" : "#292530";
      ctx.beginPath();
      ctx.moveTo(-24, -22);
      ctx.lineTo(-34, -56);
      ctx.lineTo(-6, -32);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -26);
      ctx.lineTo(14, -58);
      ctx.lineTo(24, -26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#6e2535";
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.lineTo(-29, -46);
      ctx.lineTo(-12, -32);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isBlood ? "#471722" : "#373242";
      drawRoundedRect(-28, -32, 54, 46, 10);
      ctx.fill();
      ctx.strokeStyle = "#120f17";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = isBlood ? "#3b131c" : "#2f2b38";
      drawRoundedRect(14, -16, 36, 22, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0e0c12";
      drawRoundedRect(42, -16, 10, 9, 3);
      ctx.fill();

      ctx.fillStyle = "#200b11";
      drawRoundedRect(12, 4, 34, 13, 4);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(20, 4);
      ctx.lineTo(23, 13);
      ctx.lineTo(27, 4);
      ctx.moveTo(34, 4);
      ctx.lineTo(38, 14);
      ctx.lineTo(42, 4);
      ctx.fill();

      ctx.save();
      const eyeGlow = w.state === "charging" || isBlood ? 26 : 16;
      ctx.shadowColor = "#ff1e3c";
      ctx.shadowBlur = eyeGlow;
      ctx.fillStyle = "#ff2442";
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(20, -14);
      ctx.lineTo(8, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd6dc";
      ctx.beginPath();
      ctx.arc(11, -13, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

      let armAngle = -0.35;
      let beltCurveX = 25;
      let beltCurveY = 58;
      let beltEndX = 52;
      let beltEndY = 102;

      if (w.state === "charging") {
        const c = Math.min(1, w.chargeTime / 1.0);
        armAngle = -2.35 - c * 0.45 + Math.sin(g.time * 40) * 0.06;
        beltCurveX = -58;
        beltCurveY = -28;
        beltEndX = -98;
        beltEndY = 18 + Math.sin(g.time * 32) * 10;
      } else if (w.state === "swinging") {
        const p = w.swingProgress;
        const ease = 1 - Math.pow(1 - p, 3);
        armAngle = -2.35 + ease * 2.75;
        const reach = 165 + (w.swingPower - 1) * 65 + (isBlood ? 32 : 0);
        beltCurveX = reach * 0.55;
        beltCurveY = Math.sin(p * Math.PI) * -54;
        beltEndX = reach;
        beltEndY = Math.sin(p * Math.PI) * -12;
      } else if (w.state === "recover") {
        armAngle = 0.25 - (1 - w.recoverTimer / 0.16) * 0.6;
        beltCurveX = 45;
        beltCurveY = 50;
        beltEndX = 88;
        beltEndY = 74;
      } else {
        armAngle = -0.25 + Math.sin(g.time * 3.8) * 0.08;
        beltCurveX = 28 + Math.sin(g.time * 4.2) * 14;
        beltCurveY = 62;
        beltEndX = 46 + Math.sin(g.time * 4.2 - 0.7) * 20;
        beltEndY = 106;
      }

      ctx.save();
      ctx.translate(30, -142);
      ctx.rotate(armAngle);

      ctx.fillStyle = isBlood ? "#441721" : "#383344";
      drawRoundedRect(-12, -6, 28, 66, 9);
      ctx.fill();
      ctx.strokeStyle = "#120f17";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = isBlood ? "#2d0e15" : "#25212d";
      ctx.beginPath();
      ctx.arc(2, 60, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(2, 60);
      ctx.rotate(-armAngle);

      const isMegaCharge = w.state === "charging" && w.chargeTime > 0.55;
      const isMegaSwing = w.state === "swinging" && w.swingPower >= 1.65;

      if (isMegaCharge || isMegaSwing || isBlood) {
        ctx.shadowColor = isMegaSwing || isBlood ? "#ff2a4b" : "#fbbf24";
        ctx.shadowBlur = 18;
      }

      ctx.lineCap = "round";
      ctx.strokeStyle = "#2b160c";
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(beltCurveX, beltCurveY, beltEndX, beltEndY);
      ctx.stroke();

      ctx.strokeStyle = "#6b381b";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(beltCurveX, beltCurveY, beltEndX, beltEndY);
      ctx.stroke();

      ctx.strokeStyle = "#c98b55";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(8, 4);
      ctx.quadraticCurveTo(beltCurveX, beltCurveY, beltEndX - 10, beltEndY);
      ctx.stroke();
      ctx.setLineDash([]);

      const tipAngle = Math.atan2(beltEndY - beltCurveY, beltEndX - beltCurveX);
      ctx.save();
      ctx.translate(beltEndX, beltEndY);
      ctx.rotate(tipAngle);
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.5;
      drawRoundedRect(-8, -12, 22, 24, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3b1d0f";
      ctx.fillRect(-2, -6, 10, 12);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.restore();

      ctx.shadowBlur = 0;

      if (w.state === "swinging") {
        const handWorldX =
          w.x + w.facing * (30 + Math.cos(armAngle + Math.PI / 2) * 60);
        const handWorldY =
          w.y + breathe - 142 + Math.sin(armAngle + Math.PI / 2) * 60;
        g.beltTrails.push({
          x1: handWorldX,
          y1: handWorldY,
          cx: handWorldX + w.facing * beltCurveX,
          cy: handWorldY + beltCurveY,
          x2: handWorldX + w.facing * beltEndX,
          y2: handWorldY + beltEndY,
          alpha: 0.72,
          mega: isMegaSwing || isBlood,
        });
      }

      ctx.restore();
      ctx.restore();
      ctx.restore();

      if (w.state === "charging") {
        const pct = Math.min(1, w.chargeTime / 1.0);
        const barW = 94;
        const barH = 10;
        const bx = w.x - barW / 2;
        const by = w.y + 18;
        ctx.fillStyle = "rgba(10, 6, 16, 0.85)";
        drawRoundedRect(bx, by, barW, barH, 5);
        ctx.fill();
        ctx.fillStyle = pct > 0.7 ? "#ff2a4b" : "#f59e0b";
        drawRoundedRect(bx + 1, by + 1, (barW - 2) * pct, barH - 2, 4);
        ctx.fill();
      }

      drawNameplate(
        w.x,
        w.y - 246 + Math.sin(g.time * 3.5) * 3,
        "lulu's papa",
        isBlood ? "#ff2442" : "#ef4444",
        isBlood ? "#ff1e3c" : "rgba(239, 68, 68, 0.8)"
      );
    };

    const drawLulu = () => {
      const g = gameRef.current;
      const l = g.lulu;

      ctx.save();
      ctx.translate(l.x, l.y);

      const shadowScale = Math.max(0.4, 1 - (GROUND_Y - l.y) / 260);
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.ellipse(
        0,
        GROUND_Y - l.y + 6,
        36 * shadowScale,
        10 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.translate(0, -68);
      ctx.rotate(l.rotation);
      ctx.scale(l.squashX, l.squashY);
      ctx.translate(0, 68);

      const runSwing = Math.abs(l.vx) > 20 ? Math.sin(l.walkPhase) * 18 : 0;
      const capeFlutter = Math.sin(g.time * 12) * 8 - l.vx * 0.08;

      ctx.save();
      ctx.fillStyle = "#14101f";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, -92);
      ctx.lineTo(16, -92);
      ctx.quadraticCurveTo(24 + capeFlutter, -44, 34 + capeFlutter, -12);
      ctx.lineTo(-34 + capeFlutter * 0.7, -10);
      ctx.quadraticCurveTo(-24 + capeFlutter * 0.4, -44, -16, -92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = "#1f1930";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -36);
      ctx.lineTo(-10 - runSwing, -4);
      ctx.moveTo(8, -36);
      ctx.lineTo(10 + runSwing, -4);
      ctx.stroke();

      ctx.fillStyle = "#0e0b16";
      ctx.beginPath();
      ctx.ellipse(-10 - runSwing, -2, 10, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(10 + runSwing, -2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1c162b";
      drawRoundedRect(-17, -92, 34, 58, 9);
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#8b7ec8";
      ctx.beginPath();
      ctx.moveTo(-10, -90);
      ctx.lineTo(10, -90);
      ctx.lineTo(7, -64);
      ctx.lineTo(0, -58);
      ctx.lineTo(-7, -64);
      ctx.closePath();
      ctx.fill();

      const armWave =
        l.hurtTimer > 0
          ? Math.sin(g.time * 40) * 1.1
          : Math.sin(g.time * 9) * 0.4;
      ctx.strokeStyle = "#1c162b";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-16, -82);
      ctx.lineTo(-34, -64 + Math.sin(armWave) * 22);
      ctx.moveTo(16, -82);
      ctx.lineTo(34, -64 - Math.cos(armWave) * 22);
      ctx.stroke();

      if (l.aiAction === "geass" && l.geassCharge > 0) {
        const gr = 32 + l.geassCharge * 58;
        ctx.save();
        ctx.strokeStyle = `rgba(216, 48, 255, ${0.85 - l.geassCharge * 0.35})`;
        ctx.lineWidth = 4;
        ctx.shadowColor = "#d946ef";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(0, -124, gr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const headY = -128;
      const headR = 39;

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

      if (l.hurtTimer > 0) {
        ctx.fillStyle = `rgba(255, 40, 75, ${Math.min(0.55, l.hurtTimer * 1.4)})`;
        ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
      }
      ctx.restore();

      ctx.save();
      ctx.shadowColor = l.hurtTimer > 0 ? "#ff2a4b" : "#a855f7";
      ctx.shadowBlur = 14;
      ctx.strokeStyle = l.hurtTimer > 0 ? "#ff3b5c" : "#eab308";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (l.hurtTimer > 0 || Math.abs(g.wolf.x - l.x) < 220) {
        const dropY = headY - 22 + ((g.time * 36) % 14);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(32, dropY - 9);
        ctx.quadraticCurveTo(39, dropY + 2, 32, dropY + 7);
        ctx.quadraticCurveTo(25, dropY + 2, 32, dropY - 9);
        ctx.fill();
      }

      if (l.stunTimer > 0) {
        for (let i = 0; i < 3; i++) {
          const ang = g.time * 6 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(ang) * 34;
          const sy = headY - 42 + Math.sin(ang) * 9;
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      drawNameplate(
        l.x,
        l.y - 196 + Math.sin(g.time * 4.2 + 1) * 3,
        "Lulu",
        l.hurtTimer > 0 ? "#ff3b5c" : "#a855f7",
        l.hurtTimer > 0 ? "#ff2a4b" : "rgba(168, 85, 247, 0.85)"
      );
    };

    const applyLuluDignityDamage = (dmg: number) => {
      const g = gameRef.current;
      const l = g.lulu;
      l.dignity = Math.max(0, l.dignity - dmg);
      if (l.dignity <= 0) {
        l.groundedCount += 1;
        l.maxDignity = 100 + l.groundedCount * 25;
        l.dignity = l.maxDignity;
        g.roundBannerTimer = 2.4;
        g.roundBannerText = `LULU GROUNDED! (x${l.groundedCount})`;
        g.speech = {
          target: "lulu",
          text: "SORRY PAPA!! *SOB* DONT BEAT MY GAND!!",
          timer: 2.3,
        };
        speakVoiceline("SORRY PAPA! SOB! DONT BEAT MY GAND!", "lulu", true);
        spawnParticles(
          l.x,
          l.y - 100,
          42,
          ["#fde047", "#ff2442", "#a855f7", "#38bdf8", "#ffffff"],
          "star",
          480
        );
        playSound("bloodmoon");
      }
    };

    const applyBulletHit = (b: Bullet) => {
      const g = gameRef.current;
      const l = g.lulu;
      const dmg = Math.round(
        9 * (g.bloodMoon ? 1.5 : 1) * (g.apex.hypeTimer > 0 ? 1.3 : 1)
      );
      g.whoops += 1;
      g.combo += 1;
      g.comboTimer = 2.6;
      if (g.combo > g.bestCombo) g.bestCombo = g.combo;
      if (!g.bloodMoon) {
        g.rage = Math.min(100, g.rage + 7);
      }

      const dir = b.vx >= 0 ? 1 : -1;
      l.vx = dir * 270;
      l.vy = -170;
      l.onGround = false;
      l.vRot = dir * 6;
      l.hurtTimer = 0.28;
      l.stunTimer = Math.max(l.stunTimer, 0.25);
      l.squashX = 1.24;
      l.squashY = 0.78;
      l.aiAction = "flee";
      l.geassCharge = 0;

      g.shakeTime = Math.max(g.shakeTime, 0.1);
      g.shakeIntensity = Math.max(g.shakeIntensity, 5.5);
      playSound("slap");

      spawnParticles(
        b.x,
        b.y,
        12,
        ["#34d399", "#fde047", "#ffffff"],
        "star",
        240
      );
      addFloatingText(l.x, l.y - 165, `BANG! -${dmg}`, "#34d399", 1.0);

      if (Math.random() < 0.55) {
        const text =
          LULU_HIT_LINES[Math.floor(Math.random() * LULU_HIT_LINES.length)];
        g.speech = { target: "lulu", text, timer: 1.65 };
        speakVoiceline(text, "lulu");
      }

      applyLuluDignityDamage(dmg);
    };

    const applyBeltHit = (power: number) => {
      const g = gameRef.current;
      const w = g.wolf;
      const l = g.lulu;

      const isBlood = g.bloodMoon;
      const isHyped = g.apex.hypeTimer > 0;
      const isMega = power >= 1.65;
      const isCounter = l.aiAction === "geass" && l.geassCharge > 0.15;

      const dmg = Math.round(
        (12 + (power - 1) * 18) *
          (isBlood ? 1.7 : 1) *
          (isHyped ? 1.35 : 1) *
          (isCounter ? 1.5 : 1)
      );

      g.whoops += 1;
      g.combo += 1;
      g.comboTimer = 2.6;
      if (g.combo > g.bestCombo) g.bestCombo = g.combo;

      if (!isBlood) {
        g.rage = Math.min(100, g.rage + (isMega ? 24 : 13));
      }

      const dir = l.x >= w.x ? 1 : -1;
      l.vx = dir * (410 + (power - 1) * 360 + (isBlood ? 160 : 0));
      l.vy = -(250 + (power - 1) * 220);
      l.onGround = false;
      l.vRot = dir * (9 + power * 5);
      l.hurtTimer = 0.45;
      l.stunTimer = isMega ? 0.95 : 0.45;
      l.squashX = 1.38;
      l.squashY = 0.68;
      l.aiAction = "flee";
      l.geassCharge = 0;

      g.hitStop = isMega ? 0.065 : 0.032;
      g.shakeTime = isMega ? 0.34 : 0.16;
      g.shakeIntensity = isMega ? 15 : 7.5;
      g.flashAlpha = isMega ? 0.32 : 0.14;
      g.flashColor = isBlood ? "#ff1e3c" : isMega ? "#fde047" : "#ffffff";

      playSound("slap");

      const impactX = l.x - dir * 18;
      const impactY = l.y - 90;
      spawnParticles(
        impactX,
        impactY,
        isMega ? 26 : 14,
        isBlood
          ? ["#ff2442", "#fbbf24", "#ffffff", "#f43f5e"]
          : ["#fde047", "#ff4d6d", "#c084fc", "#ffffff"],
        "star",
        isMega ? 420 : 280
      );
      spawnParticles(impactX, impactY, 10, ["#d6b28d", "#a8835c"], "dust", 180);

      const word = isCounter
        ? "GEASS DENIED!!"
        : isMega
          ? "MEGA BELT WHOOP!!"
          : HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)];
      addFloatingText(
        l.x,
        l.y - 165,
        `${word} -${dmg}`,
        isCounter ? "#e879f9" : isMega ? "#fde047" : "#ff4d6d",
        isMega || isCounter ? 1.35 : 1.05
      );

      if (Math.random() < 0.85 || isMega || isCounter) {
        if (Math.random() < 0.6) {
          const text = isCounter
            ? "SORRY PAPA!! MY GEASS!!"
            : LULU_HIT_LINES[Math.floor(Math.random() * LULU_HIT_LINES.length)];
          g.speech = {
            target: "lulu",
            text,
            timer: 1.85,
          };
          speakVoiceline(text, "lulu");
        } else {
          const text =
            WOLF_LINES[Math.floor(Math.random() * WOLF_LINES.length)];
          g.speech = {
            target: "wolf",
            text,
            timer: 1.85,
          };
          speakVoiceline(text, "wolf");
        }
      }

      applyLuluDignityDamage(dmg);
    };

    const update = (dt: number) => {
      const g = gameRef.current;
      g.time += dt;

      if (g.hitStop > 0) {
        g.hitStop = Math.max(0, g.hitStop - dt);
        return;
      }

      const w = g.wolf;
      const l = g.lulu;

      if (g.bloodMoon) {
        g.bloodMoonTimer -= dt;
        if (Math.random() < dt * 0.45) {
          g.lightningAlpha = 0.42;
        }
        if (g.bloodMoonTimer <= 0) {
          g.bloodMoon = false;
          g.bloodMoonTimer = 0;
        }
      }

      g.trainX += dt * 42;
      if (g.trainX > CANVAS_W + 260) {
        g.trainX = -260;
      }
      if (Math.random() < dt * 7) {
        g.smokePuffs.push({
          x: g.trainX + 70,
          y: GROUND_Y - 88,
          r: 6 + Math.random() * 5,
          alpha: 0.45,
          vx: -18 - Math.random() * 14,
          vy: -22 - Math.random() * 18,
        });
      }
      for (let i = g.smokePuffs.length - 1; i >= 0; i--) {
        const sp = g.smokePuffs[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.r += dt * 11;
        sp.alpha -= dt * 0.28;
        if (sp.alpha <= 0) g.smokePuffs.splice(i, 1);
      }

      if (g.combo > 0) {
        g.comboTimer -= dt;
        if (g.comboTimer <= 0) g.combo = 0;
      }

      const moveLeft = keysRef.current["KeyA"] || keysRef.current["ArrowLeft"];
      const moveRight = keysRef.current["KeyD"] || keysRef.current["ArrowRight"];
      const baseSpeed =
        (g.bloodMoon ? 470 : 350) * (g.apex.hypeTimer > 0 ? 1.32 : 1);
      const speedMult =
        (w.state === "charging" ? 0.52 : 1) * (w.slowTimer > 0 ? 0.45 : 1);
      const speed = baseSpeed * speedMult;

      if (w.slowTimer > 0) w.slowTimer = Math.max(0, w.slowTimer - dt);

      let inputDir = 0;
      if (moveLeft) inputDir -= 1;
      if (moveRight) inputDir += 1;

      if (inputDir === 0 && autoChaseRef.current) {
        const dx = l.x - w.x;
        if (Math.abs(dx) > 125) {
          inputDir = dx > 0 ? 1 : -1;
        }
      } else if (
        inputDir === 0 &&
        pointerDownRef.current &&
        pointerXRef.current !== null
      ) {
        const dx = pointerXRef.current - w.x;
        if (Math.abs(dx) > 30) {
          inputDir = dx > 0 ? 1 : -1;
        }
      }

      if (inputDir !== 0) {
        w.vx = inputDir * speed;
        w.facing = inputDir > 0 ? 1 : -1;
        w.walkPhase += dt * (g.bloodMoon ? 16 : 12);
        if (w.onGround && Math.random() < dt * 14) {
          spawnParticles(w.x, w.y, 1, ["#7c5e47", "#9a7659"], "dust", 70);
        }
      } else {
        w.vx *= Math.pow(0.001, dt);
        if (Math.abs(w.vx) < 8) w.vx = 0;
        if (w.state === "idle" || w.state === "charging") {
          w.facing = l.x >= w.x ? 1 : -1;
        }
      }

      w.x += w.vx * dt;
      w.x = Math.max(76, Math.min(CANVAS_W - 76, w.x));

      if (!w.onGround) {
        w.vy += 1550 * dt;
        w.y += w.vy * dt;
        if (w.y >= GROUND_Y) {
          w.y = GROUND_Y;
          w.vy = 0;
          w.onGround = true;
          spawnParticles(w.x, GROUND_Y, 8, ["#8c6b50", "#b08a6a"], "dust", 140);
        }
      }

      if (w.state === "charging") {
        w.chargeTime = Math.min(1.2, w.chargeTime + dt);
        if (w.chargeTime > 0.45 && Math.random() < dt * 16) {
          spawnParticles(
            w.x - w.facing * 45,
            w.y - 165,
            1,
            ["#fde047", "#ff3b5c"],
            "spark",
            140
          );
        }
      } else if (w.state === "swinging") {
        w.swingProgress += dt / w.swingDuration;
        if (!w.swingHitApplied && w.swingProgress >= 0.42 && w.swingProgress <= 0.85) {
          const reach = 195 + (w.swingPower - 1) * 70 + (g.bloodMoon ? 38 : 0);
          const dx = (l.x - w.x) * w.facing;
          const dy = Math.abs(l.y - w.y);
          if (dx >= -45 && dx <= reach && dy < 155) {
            w.swingHitApplied = true;
            applyBeltHit(w.swingPower);
          }
        }
        if (w.swingProgress >= 1) {
          w.state = "recover";
          w.recoverTimer = 0.14;
        }
      } else if (w.state === "recover") {
        w.recoverTimer -= dt;
        if (w.recoverTimer <= 0) {
          w.state = "idle";
        }
      }

      if (l.hurtTimer > 0) l.hurtTimer = Math.max(0, l.hurtTimer - dt);
      if (l.stunTimer > 0) l.stunTimer = Math.max(0, l.stunTimer - dt);

      l.squashX += (1 - l.squashX) * Math.min(1, dt * 14);
      l.squashY += (1 - l.squashY) * Math.min(1, dt * 14);

      if (l.stunTimer <= 0 && l.onGround) {
        l.aiTimer -= dt;
        const distToWolf = l.x - w.x;
        const absDist = Math.abs(distToWolf);

        if (l.aiTimer <= 0) {
          const roll = Math.random();
          if (absDist < 240 && roll < 0.4) {
            const cornered = l.x < 170 || l.x > CANVAS_W - 170;
            if (cornered) {
              l.vy = -520;
              l.onGround = false;
              l.vx = l.x < CANVAS_W / 2 ? 360 : -360;
              l.aiAction = "dash";
              l.aiTimer = 0.75;
              playSound("boing");
            } else {
              l.aiAction = "flee";
              l.aiTimer = 0.9;
            }
          } else if (absDist > 210 && roll < 0.34) {
            l.aiAction = "geass";
            l.geassCharge = 0;
            l.aiTimer = 1.35;
            g.speech = {
              target: "lulu",
              text: "I, LELOUCH COMMAND YOU: FREEZE!",
              timer: 1.4,
            };
            playSound("geass");
          } else if (absDist > 280 && roll < 0.6) {
            l.aiAction = "taunt";
            l.aiTimer = 1.0;
            g.speech = {
              target: "lulu",
              text: LULU_TAUNT_LINES[Math.floor(Math.random() * LULU_TAUNT_LINES.length)],
              timer: 1.3,
            };
          } else {
            l.aiAction = "flee";
            l.aiTimer = 0.8 + Math.random() * 0.6;
          }
        }

        if (l.aiAction === "flee") {
          const fleeDir = distToWolf >= 0 ? 1 : -1;
          const desiredVx = absDist < 340 ? fleeDir * 235 : 0;
          l.vx += (desiredVx - l.vx) * Math.min(1, dt * 7);
          l.facing = fleeDir;
        } else if (l.aiAction === "taunt") {
          l.vx *= Math.pow(0.01, dt);
          l.facing = distToWolf >= 0 ? -1 : 1;
        } else if (l.aiAction === "geass") {
          l.vx *= Math.pow(0.01, dt);
          l.geassCharge += dt * 0.85;
          if (l.geassCharge >= 1) {
            l.geassCharge = 0;
            l.aiAction = "flee";
            w.slowTimer = 1.1;
            addFloatingText(w.x, w.y - 210, "GEASS SLOW!", "#d946ef", 1.1);
            spawnParticles(w.x, w.y - 140, 14, ["#d946ef", "#a855f7"], "spark", 190);
          }
        }

        if (Math.abs(l.vx) > 20) {
          l.walkPhase += dt * 15;
        }
        l.rotation *= Math.pow(0.0005, dt);
      } else {
        l.vx *= Math.pow(0.18, dt);
        l.rotation += l.vRot * dt;
        l.vRot *= Math.pow(0.08, dt);
      }

      l.x += l.vx * dt;

      if (l.x < 68) {
        l.x = 68;
        if (l.vx < -140) {
          l.vx = -l.vx * 0.62;
          l.squashX = 0.72;
          l.squashY = 1.3;
          playSound("boing");
          addFloatingText(90, l.y - 120, "BOING!", "#38bdf8", 0.9);
        } else {
          l.vx = 0;
        }
      } else if (l.x > CANVAS_W - 68) {
        l.x = CANVAS_W - 68;
        if (l.vx > 140) {
          l.vx = -l.vx * 0.62;
          l.squashX = 0.72;
          l.squashY = 1.3;
          playSound("boing");
          addFloatingText(CANVAS_W - 95, l.y - 120, "BOING!", "#38bdf8", 0.9);
        } else {
          l.vx = 0;
        }
      }

      if (!l.onGround) {
        l.vy += 1450 * dt;
        l.y += l.vy * dt;
        if (l.y >= GROUND_Y) {
          l.y = GROUND_Y;
          if (Math.abs(l.vy) > 250 && l.stunTimer > 0) {
            l.vy = -l.vy * 0.42;
            l.squashX = 1.32;
            l.squashY = 0.72;
            playSound("boing");
            spawnParticles(l.x, GROUND_Y, 8, ["#8c6b50", "#c49d7a"], "dust", 140);
          } else {
            l.vy = 0;
            l.onGround = true;
          }
        }
      }

      const a = g.apex;
      if (a.cheerTimer > 0) a.cheerTimer = Math.max(0, a.cheerTimer - dt);
      if (a.hypeTimer > 0) a.hypeTimer = Math.max(0, a.hypeTimer - dt);
      if (a.muzzleFlashTimer > 0)
        a.muzzleFlashTimer = Math.max(0, a.muzzleFlashTimer - dt);
      if (a.recoilTimer > 0) a.recoilTimer = Math.max(0, a.recoilTimer - dt);
      if (a.shootCooldown > 0)
        a.shootCooldown = Math.max(0, a.shootCooldown - dt);

      for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        b.prevX = b.x;
        b.prevY = b.y;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        const hitX = Math.abs(b.x - l.x) < 42;
        const hitY = b.y >= l.y - 170 && b.y <= l.y;
        if (hitX && hitY) {
          applyBulletHit(b);
          g.bullets.splice(i, 1);
          continue;
        }
        if (
          b.life <= 0 ||
          b.x < -30 ||
          b.x > CANVAS_W + 30 ||
          b.y < -30 ||
          b.y > CANVAS_H + 30
        ) {
          g.bullets.splice(i, 1);
        }
      }

      const targetApexX = Math.max(
        68,
        Math.min(CANVAS_W - 68, w.x - w.facing * 145)
      );
      const apexDx = targetApexX - a.x;
      if (Math.abs(apexDx) > 18) {
        a.vx = Math.sign(apexDx) * Math.min(250, Math.abs(apexDx) * 2.8);
        a.facing = apexDx >= 0 ? 1 : -1;
        a.walkPhase += dt * 11;
      } else {
        a.vx *= Math.pow(0.01, dt);
        a.facing = l.x >= a.x ? 1 : -1;
      }
      a.x += a.vx * dt;
      if (!a.onGround) {
        a.vy += 1450 * dt;
        a.y += a.vy * dt;
        if (a.y >= GROUND_Y) {
          a.y = GROUND_Y;
          a.vy = 0;
          a.onGround = true;
        }
      }

      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.shape === "dust" ? -20 : 620) * dt;
        p.rotation += p.vRot * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
        if (p.life <= 0) g.particles.splice(i, 1);
      }

      for (let i = g.beltTrails.length - 1; i >= 0; i--) {
        g.beltTrails[i].alpha -= dt * 4.8;
        if (g.beltTrails[i].alpha <= 0) g.beltTrails.splice(i, 1);
      }

      for (let i = g.floatingTexts.length - 1; i >= 0; i--) {
        const ft = g.floatingTexts[i];
        ft.life -= dt;
        ft.y += ft.vy * dt;
        ft.vy *= Math.pow(0.15, dt);
        if (ft.life <= 0) g.floatingTexts.splice(i, 1);
      }

      if (g.speech) {
        g.speech.timer -= dt;
        if (g.speech.timer <= 0) g.speech = null;
      }
      if (g.shakeTime > 0) g.shakeTime = Math.max(0, g.shakeTime - dt);
      if (g.flashAlpha > 0) g.flashAlpha = Math.max(0, g.flashAlpha - dt * 2.2);
      if (g.lightningAlpha > 0)
        g.lightningAlpha = Math.max(0, g.lightningAlpha - dt * 2.4);
      if (g.roundBannerTimer > 0)
        g.roundBannerTimer = Math.max(0, g.roundBannerTimer - dt);
    };

    const render = () => {
      const g = gameRef.current;

      ctx.save();
      if (g.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * g.shakeIntensity * 2;
        const sy = (Math.random() - 0.5) * g.shakeIntensity * 2;
        ctx.translate(sx, sy);
      }

      drawBackground();

      for (const tr of g.beltTrails) {
        ctx.save();
        ctx.strokeStyle = tr.mega
          ? `rgba(255, 59, 92, ${tr.alpha})`
          : `rgba(251, 191, 36, ${tr.alpha * 0.85})`;
        ctx.lineWidth = tr.mega ? 14 : 9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.quadraticCurveTo(tr.cx, tr.cy, tr.x2, tr.y2);
        ctx.stroke();
        ctx.restore();
      }

      const inRange = Math.abs(g.lulu.x - g.wolf.x) <= (g.bloodMoon ? 235 : 195);
      if (inRange) {
        ctx.save();
        ctx.strokeStyle = g.bloodMoon
          ? "rgba(255, 42, 75, 0.55)"
          : "rgba(251, 191, 36, 0.48)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.ellipse(g.lulu.x, GROUND_Y + 4, 46, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawApex();
      drawLulu();
      drawWerewolf();

      for (const b of g.bullets) {
        ctx.save();
        ctx.strokeStyle = "#fde047";
        ctx.shadowColor = "#10b981";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(b.prevX - b.vx * 0.018, b.prevY - b.vy * 0.018);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "star") {
          ctx.beginPath();
          for (let j = 0; j < 5; j++) {
            const a = (j * Math.PI * 2) / 5 - Math.PI / 2;
            const b = a + Math.PI / 5;
            ctx.lineTo(Math.cos(a) * p.size, Math.sin(a) * p.size);
            ctx.lineTo(Math.cos(b) * (p.size * 0.45), Math.sin(b) * (p.size * 0.45));
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (const ft of g.floatingTexts) {
        ctx.save();
        const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.5);
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${Math.round(28 * ft.scale)}px Impact, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 6;
        ctx.strokeStyle = ft.stroke;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      if (g.speech) {
        const speaker = g.speech.target;
        const bx =
          speaker === "wolf"
            ? g.wolf.x
            : speaker === "apex"
              ? g.apex.x
              : g.lulu.x;
        const by =
          speaker === "wolf"
            ? g.wolf.y - 270
            : speaker === "apex"
              ? g.apex.y - 270
              : g.lulu.y - 220;
        drawSpeechBubble(bx, by, g.speech.text, speaker);
      }

      if (g.flashAlpha > 0) {
        ctx.fillStyle = g.flashColor;
        ctx.globalAlpha = g.flashAlpha;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.globalAlpha = 1;
      }
      if (g.lightningAlpha > 0) {
        ctx.fillStyle = `rgba(255, 70, 95, ${g.lightningAlpha * 0.35})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      if (g.roundBannerTimer > 0) {
        ctx.save();
        const a = Math.min(1, g.roundBannerTimer * 1.4);
        ctx.globalAlpha = a;
        ctx.fillStyle = "rgba(15, 6, 22, 0.86)";
        drawRoundedRect(CANVAS_W / 2 - 260, 72, 520, 64, 14);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.font = "900 32px Impact, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fde047";
        ctx.fillText(g.roundBannerText, CANVAS_W / 2, 105);
        ctx.restore();
      }

      ctx.restore();
    };

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      update(dt);
      render();

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.06) {
        uiSyncAccum = 0;
        const g = gameRef.current;
        const inRange =
          Math.abs(g.lulu.x - g.wolf.x) <= (g.bloodMoon ? 235 : 195);
        setStats({
          whoops: g.whoops,
          combo: g.combo,
          bestCombo: g.bestCombo,
          dignity: g.lulu.dignity,
          maxDignity: g.lulu.maxDignity,
          groundedCount: g.lulu.groundedCount,
          rage: Math.round(g.rage),
          bloodMoon: g.bloodMoon,
          bloodMoonTimer: Math.ceil(g.bloodMoonTimer),
          hypeActive: g.apex.hypeTimer > 0,
          hypeTimer: Math.ceil(g.apex.hypeTimer),
          chargePercent: Math.round(
            Math.min(100, (g.wolf.chargeTime / 1.0) * 100)
          ),
          inRange,
        });
      }

      animId = window.requestAnimationFrame(loop);
    };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    animId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animId);
  }, [playSound, speakVoiceline]);

  const getCanvasX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return CANVAS_W / 2;
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * CANVAS_W;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const x = getCanvasX(e.clientX);
    const a = gameRef.current.apex;
    if (Math.abs(x - a.x) < 55) {
      triggerApexShoot();
      return;
    }
    pointerDownRef.current = true;
    pointerXRef.current = x;
    const w = gameRef.current.wolf;
    w.facing = x >= w.x ? 1 : -1;
    startCharge();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDownRef.current) return;
    pointerXRef.current = getCanvasX(e.clientX);
  };

  const handleCanvasPointerUp = () => {
    if (pointerDownRef.current) {
      pointerDownRef.current = false;
      pointerXRef.current = null;
      releaseSwing();
    }
  };

  const holdKey = (code: string, down: boolean) => {
    keysRef.current[code] = down;
  };

  const dignityPct = Math.max(
    0,
    Math.min(100, Math.round((stats.dignity / stats.maxDignity) * 100))
  );

  return (
    <main
      style={{
        minHeight: "100vh",
        background: stats.bloodMoon
          ? "radial-gradient(circle at top, #360812 0%, #0d0509 70%)"
          : "radial-gradient(circle at top, #18132b 0%, #09060d 72%)",
        padding: "18px 16px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "14px",
        transition: "background 0.4s ease",
      }}
    >
      <header
        style={{
          width: "100%",
          maxWidth: "1100px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          background: "rgba(18, 12, 26, 0.85)",
          border: stats.bloodMoon
            ? "1.5px solid rgba(255, 42, 75, 0.65)"
            : "1.5px solid rgba(168, 85, 247, 0.35)",
          borderRadius: "14px",
          padding: "12px 18px",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: stats.bloodMoon ? "#ff4d6d" : "#f59e0b",
            }}
          >
            DEAD RAILS 2D EDITION{" "}
            {stats.bloodMoon
              ? `• BLOOD MOON (${stats.bloodMoonTimer}s)`
              : "• FULL MOON"}
          </div>
          <h1
            style={{
              fontSize: "22px",
              fontWeight: 900,
              color: "#fff7ed",
              marginTop: "2px",
            }}
          >
            <span style={{ color: "#ef4444" }}>lulu&apos;s papa</span>{" "}
            <span style={{ color: "#9ca3af", fontSize: "16px" }}>&amp;</span>{" "}
            <span style={{ color: "#34d399" }}>Apex</span>{" "}
            <span style={{ color: "#9ca3af", fontSize: "16px" }}>vs</span>{" "}
            <span style={{ color: "#c084fc" }}>Lulu</span>
          </h1>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div style={statCardStyle}>
            <span style={statLabelStyle}>WHOOPS</span>
            <span style={{ ...statValStyle, color: "#fde047" }}>
              {stats.whoops}
            </span>
          </div>
          <div style={statCardStyle}>
            <span style={statLabelStyle}>COMBO</span>
            <span
              style={{
                ...statValStyle,
                color: stats.combo >= 5 ? "#ff3b5c" : "#fb923c",
              }}
            >
              x{stats.combo}
            </span>
          </div>
          <div style={statCardStyle}>
            <span style={statLabelStyle}>GROUNDED</span>
            <span style={{ ...statValStyle, color: "#c084fc" }}>
              {stats.groundedCount}
            </span>
          </div>

          <div style={{ minWidth: "175px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "11px",
                fontWeight: 800,
                marginBottom: "4px",
                color: "#e9d5ff",
              }}
            >
              <span>LULU&apos;S DIGNITY</span>
              <span>{dignityPct}%</span>
            </div>
            <div
              style={{
                width: "100%",
                height: "12px",
                background: "#1b1228",
                borderRadius: "999px",
                overflow: "hidden",
                border: "1px solid rgba(192, 132, 252, 0.45)",
              }}
            >
              <div
                style={{
                  width: `${dignityPct}%`,
                  height: "100%",
                  background:
                    dignityPct < 30
                      ? "linear-gradient(90deg, #dc2626, #f43f5e)"
                      : "linear-gradient(90deg, #7c3aed, #c084fc)",
                  transition: "width 0.12s ease-out",
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1100px",
          aspectRatio: "1100 / 600",
          borderRadius: "16px",
          overflow: "hidden",
          border: stats.bloodMoon
            ? "2.5px solid #ff2442"
            : "2px solid rgba(255, 255, 255, 0.14)",
          boxShadow: stats.bloodMoon
            ? "0 0 42px rgba(255, 36, 66, 0.35)"
            : "0 20px 50px rgba(0, 0, 0, 0.65)",
          cursor: "crosshair",
          touchAction: "none",
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: "12px",
            left: "14px",
            padding: "5px 11px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 800,
            background: stats.inRange
              ? "rgba(220, 38, 38, 0.9)"
              : "rgba(15, 10, 24, 0.72)",
            color: stats.inRange ? "#fff" : "#cbd5e1",
            border: stats.inRange
              ? "1px solid #fde047"
              : "1px solid rgba(255,255,255,0.15)",
            pointerEvents: "none",
          }}
        >
          {stats.inRange
            ? "IN BELT RANGE! CLICK / SPACE TO WHOOP!"
            : "CHASE LULU • F = APEX SHOOT • H = HYPE BOOST"}
        </div>
      </div>

      <section
        style={{
          width: "100%",
          maxWidth: "1100px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          background: "rgba(18, 12, 26, 0.88)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "14px",
          padding: "12px 16px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onPointerDown={() => holdKey("ArrowLeft", true)}
            onPointerUp={() => holdKey("ArrowLeft", false)}
            onPointerLeave={() => holdKey("ArrowLeft", false)}
            style={btnStyle("#272136", "#e2e8f0")}
          >
            ◀ Left (A)
          </button>
          <button
            type="button"
            onPointerDown={() => holdKey("ArrowRight", true)}
            onPointerUp={() => holdKey("ArrowRight", false)}
            onPointerLeave={() => holdKey("ArrowRight", false)}
            style={btnStyle("#272136", "#e2e8f0")}
          >
            Right (D) ▶
          </button>
          <button
            type="button"
            onClick={triggerWolfJump}
            style={btnStyle("#272136", "#e2e8f0")}
          >
            Jump (W)
          </button>
          <button
            type="button"
            onPointerDown={startCharge}
            onPointerUp={releaseSwing}
            onPointerLeave={() => {
              if (gameRef.current.wolf.state === "charging") releaseSwing();
            }}
            style={{
              ...btnStyle("#dc2626", "#ffffff"),
              border: "2px solid #fde047",
              boxShadow: "0 0 18px rgba(220, 38, 38, 0.45)",
              minWidth: "190px",
            }}
          >
            {stats.chargePercent > 15
              ? `CHARGING BELT ${stats.chargePercent}%`
              : "BELT WHOOP! (Hold = Mega)"}
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={triggerBloodMoon}
            style={btnStyle(
              stats.bloodMoon ? "#be123c" : "#4c0519",
              "#ffe4e6"
            )}
          >
            {stats.bloodMoon
              ? `Blood Moon Active (${stats.bloodMoonTimer}s)`
              : `Blood Moon (R) ${stats.rage}%`}
          </button>
          <button
            type="button"
            onClick={() => setAutoChase((prev) => !prev)}
            style={btnStyle(autoChase ? "#7c3aed" : "#272136", "#f5f3ff")}
          >
            Auto-Chase: {autoChase ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={triggerApexShoot}
            style={{
              ...btnStyle("#047857", "#ecfdf5"),
              border: "1.5px solid #fde047",
              boxShadow: "0 0 14px rgba(16, 185, 129, 0.38)",
            }}
          >
            Apex Shoot! (F)
          </button>
          <button
            type="button"
            onClick={triggerApexHype}
            style={{
              ...btnStyle(stats.hypeActive ? "#059669" : "#065f46", "#ecfdf5"),
              border: "1.5px solid #34d399",
            }}
          >
            {stats.hypeActive
              ? `Apex Hype Boost (${stats.hypeTimer}s)`
              : "Apex Cheer! (H)"}
          </button>
          <button
            type="button"
            onClick={triggerTauntVoiceline}
            style={btnStyle("#9333ea", "#faf5ff")}
          >
            Voiceline (V)
          </button>
          <button
            type="button"
            onClick={() => setVoiceEnabled((prev) => !prev)}
            style={btnStyle(voiceEnabled ? "#0f766e" : "#272136", "#f0fdfa")}
          >
            Voice: {voiceEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            style={btnStyle("#272136", "#e2e8f0")}
          >
            SFX: {soundEnabled ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={onReplayIntro}
            style={btnStyle("#312e81", "#e0e7ff")}
          >
            3D Intro
          </button>
          <button
            type="button"
            onClick={resetGame}
            style={btnStyle("#1f2937", "#cbd5e1")}
          >
            Reset
          </button>
        </div>
      </section>

      <footer
        style={{
          fontSize: "13px",
          color: "#9ca3af",
          textAlign: "center",
          maxWidth: "820px",
        }}
      >
        Controls: <strong>A / D</strong> or <strong>Arrow Keys</strong> to chase Lulu •{" "}
        <strong>Click / Tap / Space</strong> to snap the belt •{" "}
        <strong>Hold Click or Space</strong> to charge a <strong>MEGA BELT WHOOP</strong> •{" "}
        <strong>F</strong> or click <strong>Apex</strong> to shoot Lulu •{" "}
        <strong>H</strong> for Hype Boost • <strong>V</strong> for voicelines •{" "}
        <strong>R</strong> for Blood Moon!
      </footer>
    </main>
  );
}

const statCardStyle: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.05)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  borderRadius: "10px",
  padding: "5px 12px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  minWidth: "74px",
};

const statLabelStyle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  color: "#9ca3af",
};

const statValStyle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: 900,
  lineHeight: 1.15,
};

function btnStyle(bg: string, color: string): React.CSSProperties {
  return {
    background: bg,
    color,
    border: "1px solid rgba(255, 255, 255, 0.16)",
    borderRadius: "10px",
    padding: "9px 14px",
    fontSize: "13px",
    fontWeight: 800,
    cursor: "pointer",
    transition: "transform 0.08s ease, filter 0.12s ease",
  };
}
