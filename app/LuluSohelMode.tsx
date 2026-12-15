"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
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

interface Spark3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const TOTAL_DURATION = 120; // 2:00 3D Anime Action Short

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
    speaker: "THE PIER AT DUSK (3D)",
    speakerColor: "#f59e0b",
    text: "Thick river fog rolls across a weathered wooden pier along the Ganges...",
    voiceRole: "narrator",
    sfx: "thunder",
  },
  {
    time: 7.2,
    speaker: "WEREWOLF FATHER",
    speakerColor: "#ef4444",
    text: "You don't walk away from this dock until the work is done, Lulu.",
    voiceRole: "wolf",
  },
  {
    time: 14.5,
    speaker: "NARRATOR",
    speakerColor: "#94a3b8",
    text: "The Werewolf Father raises a heavy leather strap overhead. Lulu braces himself...",
    voiceRole: "narrator",
  },
  {
    time: 18.8,
    speaker: "HARBOR FOG",
    speakerColor: "#38bdf8",
    text: "A deep, resonant SHIP HORN cuts through the mist as twin brass lanterns pierce the fog!",
    voiceRole: "narrator",
    sfx: "horn",
  },

  // SCENE 2 (0:25 - 0:55)
  {
    time: 26.0,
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
    text: "Captain Sohel and his crew swing onto the pier, clashing with the Werewolf Father and rival mercenaries!",
    voiceRole: "narrator",
    sfx: "clash",
  },
  {
    time: 40.5,
    speaker: "DUEL ON THE PLANKS",
    speakerColor: "#fde047",
    text: "Sohel parries a heavy strike—sparks explode across the wet planks as Lulu scrambles toward the ship!",
    voiceRole: "narrator",
    sfx: "clash",
  },
  {
    time: 48.0,
    speaker: "CAPTAIN SOHEL",
    speakerColor: "#facc15",
    text: "Get to the gangplank, Lulu! I will hold them back!",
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
    text: "*CRUNCH!* Sharwil chews thoughtfully while a pirate vaults over a barrel in the background...",
    sfx: "crunch",
  },
  {
    time: 67.8,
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
    time: 81.8,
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
    time: 101.0,
    speaker: "SLOW MOTION",
    speakerColor: "#f87171",
    text: "The flaming overhead beam snaps! Sohel sprints through the smoke and shoves Lulu onto the gangplank!",
    voiceRole: "narrator",
    sfx: "crash",
  },
  {
    time: 106.8,
    speaker: "LULU",
    speakerColor: "#c084fc",
    text: "Sohel! Grab my hand!",
    voiceRole: "lulu",
    sfx: "strings",
  },
  {
    time: 110.8,
    speaker: "CAPTAIN SOHEL",
    speakerColor: "#facc15",
    text: "Set sail! Don't look back!",
    voiceRole: "sohel",
    sfx: "bell",
  },
  {
    time: 115.0,
    speaker: "FINALE",
    speakerColor: "#94a3b8",
    text: "The galleon pulls away into the mist as Lulu kneels in tears, watching the orange glow disappear...",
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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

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
  const [fadeOpacity, setFadeOpacity] = useState(1);
  const [activeSubtitle, setActiveSubtitle] = useState<{
    speaker: string;
    color: string;
    text: string;
  } | null>(null);

  const timeRef = useRef(0);
  const firedCuesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const t = window.setTimeout(() => setFadeOpacity(0), 60);
    return () => window.clearTimeout(t);
  }, []);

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

  // Preload available browser AI/TTS voices (especially en-IN for Sohel!)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Distorted evil vocal bed for Lulu's Papa + deep bass bed for Apex!
  const playVoiceBackdrop = useCallback((kind: "evil_distort" | "deep_apex") => {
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

      if (kind === "evil_distort") {
        // Distorted evil werewolf growl bed using WaveShaper hard-clipping
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const shaper = ctx.createWaveShaper();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
          const x = (i * 2) / 256 - 1;
          curve[i] = Math.tanh(x * 16);
        }
        shaper.curve = curve;

        osc1.type = "sawtooth";
        osc1.frequency.setValueAtTime(62, now);
        osc1.frequency.linearRampToValueAtTime(46, now + 1.8);
        osc2.type = "square";
        osc2.frequency.setValueAtTime(93, now);
        osc2.frequency.linearRampToValueAtTime(68, now + 1.8);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(340, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

        osc1.connect(shaper);
        osc2.connect(shaper);
        shaper.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.95);
        osc2.stop(now + 1.95);
      } else {
        // Deep booming sub-bass rumble for Apex
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(75, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 1.3);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.4);
      }
    } catch {
      // Ignore audio errors
    }
  }, []);

  const speakLine = useCallback(
    (text: string, role: NonNullable<ScriptCue["voiceRole"]>) => {
      if (!voiceEnabledRef.current || typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const voices =
          voicesRef.current.length > 0
            ? voicesRef.current
            : window.speechSynthesis.getVoices();

        const utter = new SpeechSynthesisUtterance(text.replace(/\*/g, ""));

        const findIndianVoice = () =>
          voices.find(
            (v) =>
              v.lang.toLowerCase() === "en-in" ||
              v.name.toLowerCase().includes("india") ||
              v.name.toLowerCase().includes("ravi") ||
              v.name.toLowerCase().includes("prabhat") ||
              v.name.toLowerCase().includes("rishi") ||
              v.lang.toLowerCase().startsWith("hi")
          );

        const findDeepMaleVoice = () =>
          voices.find((v) =>
            /david|mark|george|daniel|guy|christopher|ryan|male/i.test(v.name)
          );

        const findHighVoice = () =>
          voices.find((v) =>
            /zira|samantha|aria|jenny|female|google us english/i.test(v.name)
          );

        if (role === "sohel") {
          // Captain Sohel: Indian AI voice!
          const indian = findIndianVoice();
          if (indian) utter.voice = indian;
          utter.lang = "en-IN";
          utter.rate = 1.03;
          utter.pitch = 0.94;
        } else if (role === "lulu") {
          // Lulu: High-pitched voice!
          const high = findHighVoice();
          if (high) utter.voice = high;
          utter.lang = "en-US";
          utter.rate = 1.18;
          utter.pitch = 1.78;
        } else if (role === "wolf") {
          // Lulu's Papa: Distorted & evil low voice + distorted growl bed!
          const deep = findDeepMaleVoice();
          if (deep) utter.voice = deep;
          utter.lang = "en-US";
          utter.rate = 0.84;
          utter.pitch = 0.22;
          playVoiceBackdrop("evil_distort");
        } else if (role === "apex") {
          // Apex: Deep resonant booming voice!
          const deep = findDeepMaleVoice();
          if (deep) utter.voice = deep;
          utter.lang = "en-GB";
          utter.rate = 0.92;
          utter.pitch = 0.4;
          playVoiceBackdrop("deep_apex");
        } else if (role === "sharwil") {
          const indian = findIndianVoice();
          if (indian) utter.voice = indian;
          utter.lang = "en-IN";
          utter.rate = 0.92;
          utter.pitch = 0.98;
        } else {
          utter.lang = "en-US";
          utter.rate = 0.98;
          utter.pitch = 0.92;
        }

        utter.volume = 0.95;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore TTS errors
      }
    },
    [playVoiceBackdrop]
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
        [73.42, 110.0, 146.83].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 1.45);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(420, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.25 : 0.12, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 1.55);
        });
      } else if (type === "thunder" || type === "crash") {
        const dur = type === "crash" ? 0.95 : 0.72;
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
        f.frequency.setValueAtTime(type === "crash" ? 540 : 240, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.42, now);
        g.gain.exponentialRampToValueAtTime(0.005, now + dur);
        src.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        src.start(now);
      } else if (type === "clash") {
        [1420, 2180, 3190].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? "triangle" : "square";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.26);
          g.gain.setValueAtTime(0.11, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        });
      } else if (type === "crunch") {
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
        const dur = 0.9;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.sin((i / size) * Math.PI);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.setValueAtTime(420, now);
        f.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
        f.frequency.exponentialRampToValueAtTime(280, now + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.4, now);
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

  // =====================================================================
  // FULL THREE.JS 3D CINEMATIC SCENE
  // =====================================================================
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1100;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b1228);
    const fog = new THREE.FogExp2(0x24162c, 0.022);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 4.5, 14);
    const camTarget = new THREE.Vector3(0, 2.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting: Moody Dusk Hemisphere + Sunset Directional + Fire Point Light
    const hemiLight = new THREE.HemisphereLight(0xf59e0b, 0x1e1b4b, 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfb923c, 1.35);
    sunLight.position.set(22, 16, -14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const fireLight = new THREE.PointLight(0xff5500, 0, 28);
    fireLight.position.set(4, 3.2, 0);
    scene.add(fireLight);

    // Load Lulu & Captain Sohel 3D Face Textures
    const texLoader = new THREE.TextureLoader();
    const luluTex = texLoader.load(LULU_IMAGE_DATA_URL);
    const sohelTex = texLoader.load(SOHEL_IMAGE_DATA_URL);

    // -----------------------------------------------------------------
    // ENVIRONMENT: GANGES RIVER WATER + PATNA WOODEN PIER + CRANE
    // -----------------------------------------------------------------
    const waterGeo = new THREE.PlaneGeometry(180, 140, 32, 32);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0f1f3a,
      roughness: 0.25,
      metalness: 0.55,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.3;
    scene.add(water);

    // Dusk Sun Disc glowing on horizon
    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(9, 32),
      new THREE.MeshBasicMaterial({ color: 0xfdba74, fog: false })
    );
    sunDisc.position.set(28, 12, -55);
    scene.add(sunDisc);

    // Weathered Wooden Pier Group (collapsible end section for Scene 5!)
    const pierMain = new THREE.Group();
    scene.add(pierMain);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x4a2917,
      roughness: 0.88,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x2b160c,
      roughness: 0.92,
    });

    // Main pier deck (x: -14 to +2)
    const deckMain = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 5.2), woodMat);
    deckMain.position.set(-6, 0.75, 0);
    deckMain.receiveShadow = true;
    pierMain.add(deckMain);

    for (let px = -13; px <= 1; px += 3.5) {
      for (const pz of [-2.2, 2.2]) {
        const piling = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.28, 2.4, 8),
          darkWoodMat
        );
        piling.position.set(px, -0.2, pz);
        pierMain.add(piling);
      }
    }

    // Pier Lanterns
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const lanternLights: THREE.PointLight[] = [];
    for (const lx of [-11, -4, 1.5]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 0.2), darkWoodMat);
      post.position.set(lx, 2.4, -2.35);
      pierMain.add(post);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), lanternMat);
      bulb.position.set(lx, 3.85, -2.0);
      pierMain.add(bulb);
      const pl = new THREE.PointLight(0xf59e0b, 1.8, 10);
      pl.position.set(lx, 3.7, -2.0);
      pierMain.add(pl);
      lanternLights.push(pl);
    }

    // Collapsible End Section of Pier (x: +2 to +8.5)
    const pierEnd = new THREE.Group();
    pierEnd.position.set(5.2, 0, 0);
    scene.add(pierEnd);

    const deckEnd = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 5.2), woodMat);
    deckEnd.position.set(0, 0.75, 0);
    deckEnd.receiveShadow = true;
    pierEnd.add(deckEnd);

    // Overhead Cargo Crane & Flaming Falling Timber Beam (Scenes 4 & 5)
    const craneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const craneTower = new THREE.Mesh(new THREE.BoxGeometry(0.7, 10, 0.7), craneMat);
    craneTower.position.set(-2.5, 5.5, -3.4);
    scene.add(craneTower);
    const craneArm = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 0.55), craneMat);
    craneArm.position.set(2.2, 9.8, -3.0);
    scene.add(craneArm);

    const overheadBeam = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.48, 0.55),
      new THREE.MeshStandardMaterial({
        color: 0x5c2b12,
        emissive: 0x000000,
        roughness: 0.85,
      })
    );
    overheadBeam.position.set(4.5, 7.6, 0);
    scene.add(overheadBeam);

    // -----------------------------------------------------------------
    // PIRATE GALLEON (Captain Sohel's Ship!)
    // -----------------------------------------------------------------
    const galleon = new THREE.Group();
    galleon.position.set(26, 0, -2.5);
    scene.add(galleon);

    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 2.6, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x2c160c, roughness: 0.8 })
    );
    hull.position.set(0, 0.9, 0);
    galleon.add(hull);

    // Gold hull trim
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.7,
      roughness: 0.25,
    });
    const hullTrim = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.22, 4.55), goldMat);
    hullTrim.position.set(0, 2.15, 0);
    galleon.add(hullTrim);

    // Stern railing (for Scene 5 finale)
    const railing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 4.4), darkWoodMat);
    railing.position.set(-5.1, 2.7, 0);
    galleon.add(railing);

    // Mainmast, Sail & Jolly Roger Flag
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 10.5, 10), darkWoodMat);
    mast.position.set(0.5, 6.2, 0);
    galleon.add(mast);

    const sail = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 4.6, 5.4),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
    );
    sail.position.set(-0.2, 6.6, 0);
    galleon.add(sail);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.25, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    flag.position.set(1.6, 10.8, 0);
    galleon.add(flag);

    // Twin Brass Bow Lanterns piercing the fog!
    for (const lz of [-1.5, 1.5]) {
      const bLantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), lanternMat);
      bLantern.position.set(-5.3, 2.4, lz);
      galleon.add(bLantern);
      const bLight = new THREE.PointLight(0xfde047, 3.2, 16);
      bLight.position.set(-5.6, 2.4, lz);
      galleon.add(bLight);
    }

    // Gangplank connecting pier to galleon
    const gangplank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.5), woodMat);
    gangplank.position.set(9.4, 1.25, -0.4);
    scene.add(gangplank);

    // -----------------------------------------------------------------
    // SCENE 3 EMBANKMENT: PATNA PANI PURI STREET-FOOD CART & SHARWIL!
    // -----------------------------------------------------------------
    const stallGroup = new THREE.Group();
    stallGroup.position.set(-22, 0, 5);
    scene.add(stallGroup);

    const embankment = new THREE.Mesh(
      new THREE.BoxGeometry(14, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    embankment.position.set(0, 0.35, 0);
    stallGroup.add(embankment);

    // Pani Puri Cart
    const cartBody = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.5, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 })
    );
    cartBody.position.set(1.8, 1.8, -1.2);
    stallGroup.add(cartBody);

    const cartRoof = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.3, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 })
    );
    cartRoof.position.set(1.8, 3.85, -1.2);
    stallGroup.add(cartRoof);

    const stallLight = new THREE.PointLight(0xfef08a, 3.2, 12);
    stallLight.position.set(1.8, 3.4, -0.5);
    stallGroup.add(stallLight);

    // Glass jar of golden puris
    const puriJar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    puriJar.position.set(0.8, 2.9, -1.0);
    stallGroup.add(puriJar);

    // Vendor
    const vendor = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.5, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    vendor.position.set(2.1, 2.3, -2.2);
    stallGroup.add(vendor);

    // SHARWIL (Casual Hoodie, Deadpan, Eating Pani Puri!)
    const sharwil = new THREE.Group();
    sharwil.position.set(-0.9, 0.95, 0.4);
    stallGroup.add(sharwil);

    const sharwilTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.35, 0.58),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 })
    );
    sharwilTorso.position.y = 1.65;
    sharwil.add(sharwilTorso);

    const sharwilLegs = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 1.0, 0.48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    sharwilLegs.position.y = 0.5;
    sharwil.add(sharwilLegs);

    const sharwilHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xd99b6c })
    );
    sharwilHead.position.y = 2.68;
    sharwil.add(sharwilHead);

    const sharwilArm = new THREE.Group();
    sharwilArm.position.set(0.56, 2.1, 0.15);
    const armMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.85, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f })
    );
    armMesh.position.y = -0.35;
    sharwilArm.add(armMesh);
    const paniPuri = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    paniPuri.position.set(0, -0.78, 0.15);
    sharwilArm.add(paniPuri);
    sharwil.add(sharwilArm);

    // Barrel + Vaulting Pirate in background of Scene 3
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.95, 12),
      darkWoodMat
    );
    barrel.position.set(-10.5, 1.45, -1.2);
    scene.add(barrel);

    const vaultPirate = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.4, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
    );
    vaultPirate.position.set(-10.5, 2.2, -1.2);
    scene.add(vaultPirate);

    // -----------------------------------------------------------------
    // 3D CHARACTERS: LULU, WEREWOLF FATHER, CAPTAIN SOHEL, APEX
    // -----------------------------------------------------------------

    // 1. LULU (Traveler cloak + Lelouch 3D textured head)
    const lulu = new THREE.Group();
    lulu.position.set(4.5, 1.0, 0);
    scene.add(lulu);

    const luluBody = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 1.75, 10),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    luluBody.position.y = 0.95;
    lulu.add(luluBody);

    const luluHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.88, 0.88),
      [
        new THREE.MeshStandardMaterial({ color: 0x1e1b2e }),
        new THREE.MeshStandardMaterial({ color: 0x1e1b2e }),
        new THREE.MeshStandardMaterial({ color: 0x1e1b2e }),
        new THREE.MeshStandardMaterial({ color: 0x1e1b2e }),
        new THREE.MeshStandardMaterial({ map: luluTex }),
        new THREE.MeshStandardMaterial({ map: luluTex }),
      ]
    );
    luluHead.position.y = 2.25;
    lulu.add(luluHead);

    // 2. WEREWOLF FATHER (Towering, glowing amber eyes, tattered coat, belt!)
    const wolf = new THREE.Group();
    wolf.position.set(-3.2, 1.0, 0);
    scene.add(wolf);

    const wolfMat = new THREE.MeshStandardMaterial({ color: 0x2c2738, roughness: 0.88 });
    const wolfTorso = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.1, 1.0), wolfMat);
    wolfTorso.position.y = 2.15;
    wolf.add(wolfTorso);

    const wolfLegs = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.2, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x18151f })
    );
    wolfLegs.position.y = 0.6;
    wolf.add(wolfLegs);

    const wolfHead = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 1.15), wolfMat);
    wolfHead.position.set(0.15, 3.65, 0);
    wolf.add(wolfHead);

    // Glowing Amber Eyes
    const amberEyeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (const ez of [-0.24, 0.24]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), amberEyeMat);
      eye.position.set(0.68, 3.76, ez);
      wolf.add(eye);
    }

    // Werewolf Belt Arm
    const wolfArm = new THREE.Group();
    wolfArm.position.set(0.75, 2.85, 0.65);
    const wolfArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), wolfMat);
    wolfArmMesh.position.y = -0.55;
    wolfArm.add(wolfArmMesh);
    const beltStrap = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.16, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x6b381b })
    );
    beltStrap.position.set(1.0, -1.15, 0);
    wolfArm.add(beltStrap);
    wolf.add(wolfArm);

    // 3. CAPTAIN SOHEL (Uploaded Portrait + Gold-Trimmed High Collar Coat + Bead Necklace + Saber!)
    const sohel = new THREE.Group();
    sohel.position.set(18, 2.4, -2.5);
    scene.add(sohel);

    const sohelCoat = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 2.0, 0.88),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 })
    );
    sohelCoat.position.y = 1.95;
    sohel.add(sohelCoat);

    // Crimson inner cape + gold-trimmed high collar
    const sohelCape = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 2.15, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.8 })
    );
    sohelCape.position.set(0, 1.9, -0.48);
    sohel.add(sohelCape);

    const sohelCollar = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.65, 0.18), goldMat);
    sohelCollar.position.set(0, 3.15, -0.42);
    sohel.add(sohelCollar);

    // Giant Gold Bead Necklace
    for (let b = 0; b < 5; b++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), goldMat);
      bead.position.set(-0.36 + b * 0.18, 2.72 - Math.abs(b - 2) * 0.06, 0.48);
      sohel.add(bead);
    }

    const sohelLegs = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    sohelLegs.position.y = 0.52;
    sohel.add(sohelLegs);

    // Captain Sohel 3D Head using uploaded portrait!
    const sohelHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.96, 0.96),
      [
        new THREE.MeshStandardMaterial({ color: 0x8c5230 }),
        new THREE.MeshStandardMaterial({ color: 0x8c5230 }),
        new THREE.MeshStandardMaterial({ color: 0x8c5230 }),
        new THREE.MeshStandardMaterial({ color: 0x8c5230 }),
        new THREE.MeshStandardMaterial({ map: sohelTex }),
        new THREE.MeshStandardMaterial({ map: sohelTex }),
      ]
    );
    sohelHead.position.y = 3.45;
    sohel.add(sohelHead);

    // Sohel Saber Arm + Curved Glowing Steel Blade
    const sohelArm = new THREE.Group();
    sohelArm.position.set(-0.78, 2.6, 0.2);
    const sohelSaber = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.14, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    sohelSaber.position.set(-1.15, 0.15, 0);
    sohelArm.add(sohelSaber);
    sohel.add(sohelArm);

    // 4. APEX (Traditional Pakistani embroidered shalwar kameez + waistcoat + flowing shawl + glowing gauntlet!)
    const apex = new THREE.Group();
    apex.position.set(0, 11.5, -3.0);
    apex.visible = false;
    scene.add(apex);

    const kameez = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 2.35, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 })
    );
    kameez.position.y = 1.45;
    apex.add(kameez);

    const waistcoat = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 1.35, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.65 })
    );
    waistcoat.position.y = 2.05;
    apex.add(waistcoat);

    const shawl = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 1.85, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 })
    );
    shawl.position.set(-0.1, 1.85, -0.45);
    shawl.rotation.z = 0.16;
    apex.add(shawl);

    const apexHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xd99b6c })
    );
    apexHead.position.y = 3.25;
    apex.add(apexHead);

    const apexBeard = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.48, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x181310 })
    );
    apexBeard.position.set(0, 2.98, 0.22);
    apex.add(apexBeard);

    const apexArm = new THREE.Group();
    apexArm.position.set(0.76, 2.55, 0.1);
    const gauntlet = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff6b00 })
    );
    gauntlet.position.set(0, -0.95, 0.2);
    apexArm.add(gauntlet);
    apex.add(apexArm);

    // -----------------------------------------------------------------
    // 3D FIRE WALL & RISING EMBERS + SPARKS
    // -----------------------------------------------------------------
    const fireWallGroup = new THREE.Group();
    fireWallGroup.position.set(5.8, 1.0, 0);
    fireWallGroup.visible = false;
    scene.add(fireWallGroup);

    const flameMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const fMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.55 + (i % 3) * 0.2, 2.6 + (i % 4) * 0.8, 7),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xff4500 : 0xfacc15,
          transparent: true,
          opacity: 0.85,
        })
      );
      fMesh.position.set((i % 4) * 0.7 - 1.1, 1.2, (Math.floor(i / 4) - 1.5) * 1.1);
      fireWallGroup.add(fMesh);
      flameMeshes.push(fMesh);
    }

    const sparks: Spark3D[] = [];
    const sparkGeo = new THREE.SphereGeometry(0.11, 6, 6);
    const spawnSparks = (pos: THREE.Vector3, count: number, colorHex: number) => {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(sparkGeo, mat);
        mesh.position.copy(pos);
        scene.add(mesh);
        sparks.push({
          mesh,
          vx: (Math.random() - 0.5) * 8,
          vy: 2 + Math.random() * 6,
          vz: (Math.random() - 0.5) * 8,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0,
        });
      }
    };

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 1100;
      const nh = container.clientHeight || 600;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let animId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;
    let sparkCooldown = 0;

    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const animate = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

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

      const t = timeRef.current;
      const sc =
        SCENES.find((s) => t >= s.start && t < s.end) ??
        SCENES[SCENES.length - 1];
      const localT = t - sc.start;

      // Water wave bob & lantern flicker
      water.position.y = -0.3 + Math.sin(t * 2.2) * 0.08;
      lanternLights.forEach((l, i) => {
        l.intensity = 1.8 + Math.sin(t * 11 + i * 2) * 0.4;
      });

      // Reset defaults per frame before scene overrides
      apex.visible = false;
      fireWallGroup.visible = false;
      fireLight.intensity = 0;
      pierEnd.position.y = 0;
      pierEnd.rotation.z = 0;
      overheadBeam.position.set(4.5, 7.6, 0);
      overheadBeam.rotation.z = 0;
      gangplank.position.set(9.4, 1.25, -0.4);
      gangplank.rotation.z = 0.08;

      // ===============================================================
      // 3D SCENE CHOREOGRAPHY
      // ===============================================================
      if (sc.id === 0) {
        // SCENE 1 (0-25s): Confrontation + Ship Horn Whip-Pan!
        fog.color.setHex(0x28182e);
        scene.background = new THREE.Color(0x1b1228);

        wolf.position.set(-2.5 + smoothstep(0, 15, localT) * 3.8, 1.0, 0);
        wolf.rotation.y = 0;
        wolfArm.rotation.z = 0.4 + smoothstep(12, 16, localT) * 2.1;

        lulu.position.set(3.2 + smoothstep(0, 14, localT) * 2.4, 1.0, 0);
        lulu.rotation.y = -Math.PI / 2;

        galleon.position.set(
          localT > 18.5 ? 25 - smoothstep(18.5, 25, localT) * 9 : 28,
          Math.sin(t * 2) * 0.15,
          -1.5
        );
        sohel.position.set(galleon.position.x - 3.6, 2.35, galleon.position.z);

        // Whip-pan toward galleon lanterns at 18.8s!
        const pan = smoothstep(18.6, 20.4, localT);
        desiredCamPos.set(
          1.5 + pan * 8.5,
          4.2 - pan * 0.6,
          12.5 - smoothstep(0, 18, localT) * 2.5
        );
        desiredTarget.set(
          2.0 + pan * 14.0,
          2.5,
          -pan * 1.5
        );
      } else if (sc.id === 1) {
        // SCENE 2 (25-55s): Galleon docks, Sohel swings in & clashes with Werewolf Father!
        fog.color.setHex(0x1e1b34);
        scene.background = new THREE.Color(0x111326);

        galleon.position.set(14.5, Math.sin(t * 2.2) * 0.12, -1.2);
        const swingIn = smoothstep(0, 5.5, localT);
        sohel.position.set(
          10.8 - swingIn * 8.2 + Math.cos(t * 5) * 0.35,
          1.0 + Math.sin(swingIn * Math.PI) * 3.6,
          0
        );
        sohel.rotation.y = 0;
        sohelArm.rotation.z = Math.sin(t * 14) * 1.1;

        wolf.position.set(0.2 + Math.sin(t * 5) * 0.35, 1.0, 0);
        wolfArm.rotation.z = 1.4 + Math.cos(t * 14) * 1.0;

        lulu.position.set(5.2 + smoothstep(10, 26, localT) * 3.4, 1.0, 0.2);
        lulu.rotation.y = Math.PI / 2;

        // Fly 3D clash sparks!
        sparkCooldown -= dt;
        if (localT > 6 && sparkCooldown <= 0) {
          sparkCooldown = 0.22;
          spawnSparks(new THREE.Vector3(1.4, 2.6, 0.2), 6, 0xfde047);
        }

        // Dynamic sweeping anime orbital camera
        const orbit = localT * 0.18;
        desiredCamPos.set(
          3.5 + Math.sin(orbit) * 6.5,
          4.8,
          11.5 + Math.cos(orbit) * 2.5
        );
        desiredTarget.set(2.5, 2.4, 0);
      } else if (sc.id === 2) {
        // SCENE 3 (55-75s): Sharwil at glowing Pani Puri cart!
        fog.color.setHex(0x1f1d2e);
        scene.background = new THREE.Color(0x141322);

        const lift =
          smoothstep(5.5, 7.6, localT) * (1 - smoothstep(8.2, 9.2, localT));
        sharwilArm.rotation.x = -lift * 2.2;
        paniPuri.visible = localT < 8.0;

        // Tiny pirate vaulting over barrel in background
        vaultPirate.position.set(
          -12.5 + ((localT * 2.2) % 4.5),
          1.6 + Math.abs(Math.sin(localT * 4.5)) * 1.8,
          -1.2
        );

        desiredCamPos.set(-22.5, 3.3, 12.2);
        desiredTarget.set(-21.2, 2.5, 4.5);
      } else if (sc.id === 3) {
        // SCENE 4 (75-100s): Apex leaps from crane -> "ALL HAIL GT SCANS!" -> 3D Fire Wall!
        const fireStarted = localT >= 9.5;
        fog.color.setHex(fireStarted ? 0x3b120b : 0x1a1528);
        scene.background = new THREE.Color(fireStarted ? 0x1f0a06 : 0x100f1f);

        galleon.position.set(15.2, Math.sin(t * 2) * 0.12, -1.2);
        apex.visible = true;
        const leap = smoothstep(0.5, 4.2, localT);
        apex.position.set(
          1.2 + leap * 3.6,
          10.0 - leap * 9.0 + Math.sin(leap * Math.PI) * 2.2,
          -2.5 + leap * 2.5
        );
        apexArm.rotation.z = localT > 5.0 && localT < 9.3 ? 2.6 : 0.35;

        lulu.position.set(2.2, 1.0, 0.2);
        lulu.rotation.y = Math.PI / 2;
        sohel.position.set(-1.5, 1.0, 0);

        if (fireStarted) {
          fireWallGroup.visible = true;
          const growth = smoothstep(9.5, 11.2, localT);
          fireWallGroup.scale.set(1, Math.max(0.05, growth), 1);
          fireLight.intensity = 5.5 + Math.sin(t * 22) * 1.4;
          flameMeshes.forEach((fm, idx) => {
            fm.scale.y = 0.8 + Math.sin(t * 16 + idx) * 0.35;
          });
          sparkCooldown -= dt;
          if (sparkCooldown <= 0) {
            sparkCooldown = 0.12;
            spawnSparks(new THREE.Vector3(5.8, 2.2, (Math.random() - 0.5) * 3), 5, 0xff6b00);
          }
        }

        // Overhead beam ignites & cracks at end of Scene 4
        if (localT > 18) {
          (overheadBeam.material as THREE.MeshStandardMaterial).emissive.setHex(0xff3300);
          overheadBeam.rotation.z = Math.sin(t * 30) * 0.04;
        }

        desiredCamPos.set(4.5, 4.4, 13.5);
        desiredTarget.set(4.2, 2.8, 0);
      } else {
        // SCENE 5 (100-120s): Slow-mo Sacrifice, Collapsing Pier & Emotional Galleon Escape!
        fog.color.setHex(0x0b0e1c);
        scene.background = new THREE.Color(0x060812);

        fireWallGroup.visible = true;
        fireLight.intensity = Math.max(0, 6.0 - smoothstep(13, 19.5, localT) * 5.2);

        const beamDrop = smoothstep(1.0, 6.2, localT);
        (overheadBeam.material as THREE.MeshStandardMaterial).emissive.setHex(0xff4500);
        overheadBeam.position.set(4.6, 7.6 - beamDrop * 5.8, 0);
        overheadBeam.rotation.z = beamDrop * 0.38;

        const collapse = smoothstep(10.0, 14.0, localT);
        pierEnd.position.y = -collapse * 3.6;
        pierEnd.rotation.z = -collapse * 0.32;

        // Gangplank kicked free!
        gangplank.position.set(9.4, 1.25 - collapse * 2.4, -0.4);
        gangplank.rotation.z = 0.08 + collapse * 0.75;

        // Galleon sails away into open fog after 11s!
        const sailAway = smoothstep(11.0, 20.0, localT);
        galleon.position.set(14.5 + sailAway * 18.0, Math.sin(t * 2) * 0.14, -1.2);

        // Sohel sprints through smoke, shoves Lulu onto galleon, stays behind
        sohel.position.set(
          1.0 + smoothstep(0, 5.0, localT) * 5.2,
          1.0 - collapse * 3.4,
          0
        );
        sohel.rotation.y = Math.PI;

        // Lulu reaches out, then kneels at stern railing as galleon sails away
        if (localT < 11.0) {
          lulu.position.set(
            4.5 + smoothstep(1.5, 6.2, localT) * 5.8,
            1.0 + smoothstep(5.0, 7.0, localT) * 1.35,
            -0.5
          );
        } else {
          lulu.position.set(
            galleon.position.x - 4.3,
            2.1,
            galleon.position.z
          );
        }
        lulu.rotation.y = -Math.PI / 2;

        if (localT < 13.0) {
          desiredCamPos.set(6.5, 4.2, 12.2);
          desiredTarget.set(6.2, 2.5, 0);
        } else {
          // Emotional final shot behind Lulu looking back at the fading orange pier glow
          desiredCamPos.set(galleon.position.x - 1.2, 4.4, galleon.position.z + 4.8);
          desiredTarget.set(4.5, 2.2, 0);
        }
      }

      // Smooth exponential camera damping (cinematic anime camera!)
      const lerpAlpha = 1 - Math.exp(-dt * 4.5);
      camera.position.lerp(desiredCamPos, lerpAlpha);
      camTarget.lerp(desiredTarget, lerpAlpha);
      camera.lookAt(camTarget);

      // Update 3D sparks/embers
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life -= dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 5.5 * dt;
        sp.mesh.scale.setScalar(Math.max(0.01, sp.life / sp.maxLife));
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          sparks.splice(i, 1);
        }
      }

      renderer.render(scene, camera);

      uiAccum += dt;
      if (uiAccum >= 0.12) {
        uiAccum = 0;
        setCurrentTime(timeRef.current);
      }

      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      renderer.dispose();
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
            3D ANIME CINEMATIC • THE PIER AT DUSK • {currentScene.title}
          </div>
          <h1 style={{ fontSize: "21px", fontWeight: 900, marginTop: "2px" }}>
            Lulu sad past with Sohel (3D){" "}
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

      {/* Main 3D Three.js Stage */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1100px",
          aspectRatio: "1100 / 600",
          borderRadius: "16px",
          overflow: "hidden",
          border: `2px solid ${currentScene.accent}`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.78)",
          background: "#07050c",
        }}
      >
        <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

        {/* Smooth fade curtain */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#05040a",
            opacity: fadeOpacity,
            transition: "opacity 0.55s ease",
            pointerEvents: "none",
          }}
        />

        {/* Widescreen Letterbox Top & Bottom */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "40px",
            background: "rgba(4, 4, 10, 0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
            fontSize: "12px",
            fontWeight: 800,
            color: currentScene.accent,
            pointerEvents: "none",
          }}
        >
          <span>{currentScene.title}</span>
          <span style={{ color: "#94a3b8" }}>{currentScene.location}</span>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "40px",
            background: "rgba(4, 4, 10, 0.92)",
            pointerEvents: "none",
          }}
        />

        {/* Subtitle Overlay */}
        {activeSubtitle && (
          <div
            style={{
              position: "absolute",
              bottom: "52px",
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

        {/* Ending Overlay */}
        {currentTime >= 117.5 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(4, 5, 12, 0.82)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: "40px",
                fontWeight: 900,
                color: "#fde047",
                letterSpacing: "0.06em",
              }}
            >
              THE PIER AT DUSK • FIN
            </div>
            <div style={{ fontSize: "17px", color: "#cbd5e1", fontWeight: 700 }}>
              &ldquo;Set sail! Don&apos;t look back!&rdquo; — Captain Sohel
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
