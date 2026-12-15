"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { LULU_IMAGE_DATA_URL } from "./luluImage";

interface IntroCutscene3DProps {
  onComplete: () => void;
}

interface CueEvent {
  time: number;
  fired: boolean;
  speaker: string;
  speakerColor: string;
  text: string;
  voiceRole?: "wolf" | "lulu" | "friend";
  sfx?: "slam" | "whip" | "slap" | "growl";
}

interface Spark3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const TOTAL_DURATION = 11.4;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function IntroCutscene3D({ onComplete }: IntroCutscene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const completedRef = useRef(false);
  const fadingOutRef = useRef(false);

  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [fadeOpacity, setFadeOpacity] = useState(1);
  const [subtitle, setSubtitle] = useState<{
    speaker: string;
    color: string;
    text: string;
  }>({
    speaker: "3:00 AM • LULU'S BEDROOM",
    color: "#38bdf8",
    text: "Lulu and his friend are grinding Roblox Dead Rails past bedtime...",
  });
  const [progress, setProgress] = useState(0);
  const [impactWord, setImpactWord] = useState<string | null>(null);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    onComplete();
  }, [onComplete]);

  const triggerSmoothExit = useCallback(() => {
    if (fadingOutRef.current || completedRef.current) return;
    fadingOutRef.current = true;
    setFadeOpacity(1);
    window.setTimeout(() => {
      finishIntro();
    }, 480);
  }, [finishIntro]);

  const playSfx = useCallback((type: "slam" | "whip" | "slap" | "growl") => {
    if (typeof window === "undefined") return;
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

      if (type === "slam") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.34);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.37);
      } else if (type === "whip") {
        const dur = 0.2;
        const size = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < size; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.0);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(3000, now);
        filter.frequency.exponentialRampToValueAtTime(520, now + dur);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      } else if (type === "slap") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.13);
        gain.gain.setValueAtTime(0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "growl") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.55);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 420;
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }
    } catch {
      // Ignore audio errors
    }
  }, []);

  const speakLine = useCallback(
    (text: string, role: "wolf" | "lulu" | "friend") => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          text.replace(/\*/g, "").trim()
        );
        utter.rate = role === "wolf" ? 1.02 : role === "friend" ? 1.18 : 1.22;
        utter.pitch = role === "wolf" ? 0.5 : role === "friend" ? 1.15 : 1.4;
        utter.volume = 0.95;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors
      }
    },
    []
  );

  const unlockAudio = useCallback(() => {
    setAudioUnlocked(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === "suspended") {
          void audioCtxRef.current.resume();
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const fadeInTimer = window.setTimeout(() => {
      if (!fadingOutRef.current) setFadeOpacity(0);
    }, 40);

    const container = mountRef.current;
    if (!container) return () => window.clearTimeout(fadeInTimer);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0814);
    scene.fog = new THREE.FogExp2(0x0b0814, 0.042);

    const width = container.clientWidth || 1100;
    const height = container.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(2.4, 2.55, 4.4);
    const camTarget = new THREE.Vector3(-0.2, 1.55, -1.7);
    const desiredCamPos = new THREE.Vector3(2.4, 2.55, 4.4);
    const desiredLookAt = new THREE.Vector3(-0.2, 1.55, -1.7);
    camera.lookAt(camTarget);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x8a7fb8, 0.75);
    scene.add(ambient);

    const ceilingLight = new THREE.DirectionalLight(0xd8ccff, 0.78);
    ceilingLight.position.set(2, 7, 3);
    ceilingLight.castShadow = true;
    scene.add(ceilingLight);

    const monitorGlow = new THREE.PointLight(0x38bdf8, 2.2, 7);
    monitorGlow.position.set(-0.5, 1.85, -1.8);
    scene.add(monitorGlow);

    const rgbGlow = new THREE.PointLight(0xa855f7, 1.8, 6);
    rgbGlow.position.set(1.3, 1.6, -2.0);
    scene.add(rgbGlow);

    const rageLight = new THREE.PointLight(0xff1e3c, 0, 12);
    rageLight.position.set(2.8, 2.6, 1.8);
    scene.add(rageLight);

    const makeLabelSprite = (text: string, borderColor: string) => {
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 84;
      const cx = c.getContext("2d");
      if (cx) {
        cx.fillStyle = "rgba(12, 8, 20, 0.88)";
        cx.strokeStyle = borderColor;
        cx.lineWidth = 6;
        cx.beginPath();
        cx.roundRect(12, 12, 296, 60, 16);
        cx.fill();
        cx.stroke();
        cx.font = "900 32px system-ui, sans-serif";
        cx.fillStyle = "#ffffff";
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText(text, 160, 44);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(1.5, 0.4, 1);
      return sprite;
    };

    const makeRobloxScreenTexture = (label: string) => {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 320;
      const cx = c.getContext("2d");
      if (cx) {
        const sky = cx.createLinearGradient(0, 0, 0, 200);
        sky.addColorStop(0, "#0b1120");
        sky.addColorStop(1, "#1e293b");
        cx.fillStyle = sky;
        cx.fillRect(0, 0, 512, 320);

        cx.fillStyle = "#fef3c7";
        cx.beginPath();
        cx.arc(410, 68, 34, 0, Math.PI * 2);
        cx.fill();

        cx.fillStyle = "#5c4033";
        cx.fillRect(0, 200, 512, 120);
        cx.fillStyle = "#94a3b8";
        cx.fillRect(0, 224, 512, 8);
        cx.fillRect(0, 246, 512, 8);

        cx.fillStyle = "#facc15";
        cx.fillRect(140, 145, 28, 28);
        cx.fillStyle = "#2563eb";
        cx.fillRect(134, 173, 40, 42);

        cx.fillStyle = "#a855f7";
        cx.fillRect(250, 148, 28, 28);
        cx.fillStyle = "#1e1b4b";
        cx.fillRect(244, 176, 40, 42);

        cx.fillStyle = "rgba(15, 23, 42, 0.85)";
        cx.fillRect(12, 12, 260, 42);
        cx.strokeStyle = "#38bdf8";
        cx.lineWidth = 3;
        cx.strokeRect(12, 12, 260, 42);
        cx.fillStyle = "#ffffff";
        cx.font = "900 22px system-ui, sans-serif";
        cx.fillText(`ROBLOX • ${label}`, 24, 40);

        cx.fillStyle = "rgba(0, 0, 0, 0.58)";
        cx.fillRect(14, 262, 310, 46);
        cx.fillStyle = "#38bdf8";
        cx.font = "700 16px monospace";
        cx.fillText("[Friend]: BRO REVIVE ME!!", 24, 282);
        cx.fillStyle = "#c084fc";
        cx.fillText("[Lulu]: EZ WIN TRUST", 24, 302);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x2b1b42, roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.01, -0.6);
    scene.add(rug);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x1a152b,
      roughness: 0.9,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.4, 0.2), wallMat);
    backWall.position.set(0, 2.7, -3.2);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.4, 12), wallMat);
    leftWall.position.set(-4.2, 2.7, 1);
    scene.add(leftWall);

    const rightWallFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 5.4, 4.4),
      wallMat
    );
    rightWallFront.position.set(3.8, 2.7, -1.0);
    scene.add(rightWallFront);

    const posterCanvas = document.createElement("canvas");
    posterCanvas.width = 256;
    posterCanvas.height = 160;
    const pcx = posterCanvas.getContext("2d");
    if (pcx) {
      pcx.fillStyle = "#140b1d";
      pcx.fillRect(0, 0, 256, 160);
      pcx.strokeStyle = "#f59e0b";
      pcx.lineWidth = 8;
      pcx.strokeRect(8, 8, 240, 144);
      pcx.fillStyle = "#ef4444";
      pcx.font = "900 32px Impact, sans-serif";
      pcx.textAlign = "center";
      pcx.fillText("ROBLOX", 128, 66);
      pcx.fillStyle = "#fde047";
      pcx.font = "900 28px Impact, sans-serif";
      pcx.fillText("DEAD RAILS", 128, 112);
    }
    const posterTex = new THREE.CanvasTexture(posterCanvas);
    posterTex.colorSpace = THREE.SRGBColorSpace;
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.3),
      new THREE.MeshBasicMaterial({ map: posterTex })
    );
    poster.position.set(-0.2, 3.05, -3.08);
    scene.add(poster);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(3.75, 0, 1.15);
    scene.add(doorPivot);

    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 3.1, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.75 })
    );
    doorMesh.position.set(0, 1.55, 0.75);
    doorPivot.add(doorMesh);

    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 })
    );
    doorKnob.position.set(-0.1, 1.45, 1.32);
    doorPivot.add(doorKnob);

    const deskMat = new THREE.MeshStandardMaterial({
      color: 0x16121f,
      roughness: 0.45,
    });
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.14, 1.4), deskMat);
    deskTop.position.set(-0.2, 1.05, -2.25);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    const legGeo = new THREE.BoxGeometry(0.12, 1.05, 1.1);
    const deskLegL = new THREE.Mesh(legGeo, deskMat);
    deskLegL.position.set(-2.2, 0.525, -2.25);
    const deskLegR = new THREE.Mesh(legGeo, deskMat);
    deskLegR.position.set(1.8, 0.525, -2.25);
    scene.add(deskLegL, deskLegR);

    const rgbStrip = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.05, 0.05),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    );
    rgbStrip.position.set(-0.2, 1.13, -2.92);
    scene.add(rgbStrip);

    const monitor1Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.86),
      new THREE.MeshBasicMaterial({ map: makeRobloxScreenTexture("DEAD RAILS") })
    );
    monitor1Screen.position.set(-0.95, 1.72, -2.53);
    scene.add(monitor1Screen);

    const monitor1Frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.96, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    monitor1Frame.position.set(-0.95, 1.72, -2.58);
    scene.add(monitor1Frame);

    const monitor2Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.82),
      new THREE.MeshBasicMaterial({ map: makeRobloxScreenTexture("SQUAD UP") })
    );
    monitor2Screen.position.set(0.75, 1.7, -2.53);
    scene.add(monitor2Screen);

    const monitor2Frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.46, 0.92, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    monitor2Frame.position.set(0.75, 1.7, -2.58);
    scene.add(monitor2Frame);

    const kbMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const kb1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.24), kbMat);
    kb1.position.set(-0.95, 1.14, -1.9);
    const kb2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.04, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    kb2.position.set(0.75, 1.14, -1.9);
    scene.add(kb1, kb2);

    const luluGroup = new THREE.Group();
    luluGroup.position.set(-0.95, 0, -1.25);
    luluGroup.rotation.y = Math.PI;
    scene.add(luluGroup);

    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.14, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x2e1065 })
    );
    chairSeat.position.set(-0.95, 0.62, -1.25);
    scene.add(chairSeat);

    const luluTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.74, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x1c162b })
    );
    luluTorso.position.set(0, 1.08, 0);
    luluTorso.castShadow = true;
    luluGroup.add(luluTorso);

    const luluCape = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.85, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x140e24 })
    );
    luluCape.position.set(0, 0.96, -0.22);
    luluGroup.add(luluCape);

    const luluCravat = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.32, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x8b7ec8 })
    );
    luluCravat.position.set(0, 1.24, 0.18);
    luluGroup.add(luluCravat);

    const luluTex = new THREE.TextureLoader().load(LULU_IMAGE_DATA_URL);
    luluTex.colorSpace = THREE.SRGBColorSpace;
    const headSideMat = new THREE.MeshStandardMaterial({ color: 0x1f1930 });
    const headFaceMat = new THREE.MeshStandardMaterial({ map: luluTex });
    const luluHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.54, 0.54),
      [
        headSideMat,
        headSideMat,
        headSideMat,
        headSideMat,
        headFaceMat,
        headSideMat,
      ]
    );
    luluHead.position.set(0, 1.76, 0);
    luluHead.castShadow = true;
    luluGroup.add(luluHead);

    const luluArmGeo = new THREE.BoxGeometry(0.18, 0.54, 0.18);
    const luluArmMat = new THREE.MeshStandardMaterial({ color: 0x1c162b });
    const luluArmL = new THREE.Mesh(luluArmGeo, luluArmMat);
    luluArmL.position.set(-0.36, 1.16, 0.25);
    luluArmL.rotation.x = -1.1;
    const luluArmR = new THREE.Mesh(luluArmGeo, luluArmMat);
    luluArmR.position.set(0.36, 1.16, 0.25);
    luluArmR.rotation.x = -1.1;
    luluGroup.add(luluArmL, luluArmR);

    const luluLegGeo = new THREE.BoxGeometry(0.2, 0.58, 0.22);
    const luluLegL = new THREE.Mesh(luluLegGeo, luluArmMat);
    luluLegL.position.set(-0.15, 0.42, 0.18);
    const luluLegR = new THREE.Mesh(luluLegGeo, luluArmMat);
    luluLegR.position.set(0.15, 0.42, 0.18);
    luluGroup.add(luluLegL, luluLegR);

    const luluTag = makeLabelSprite("Lulu", "#a855f7");
    luluTag.position.set(0, 2.38, 0);
    luluGroup.add(luluTag);

    const friendGroup = new THREE.Group();
    friendGroup.position.set(0.75, 0, -1.25);
    friendGroup.rotation.y = Math.PI;
    scene.add(friendGroup);

    const fTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.72, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x2563eb })
    );
    fTorso.position.set(0, 1.08, 0);
    friendGroup.add(fTorso);

    const fHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.46, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xfacc15 })
    );
    fHead.position.set(0, 1.72, 0);
    friendGroup.add(fHead);

    const fHeadband = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    fHeadband.position.set(0, 1.78, 0);
    friendGroup.add(fHeadband);

    const fArmGeo = new THREE.BoxGeometry(0.18, 0.52, 0.18);
    const fArmMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
    const fArmL = new THREE.Mesh(fArmGeo, fArmMat);
    fArmL.position.set(-0.37, 1.15, 0.24);
    fArmL.rotation.x = -1.1;
    const fArmR = new THREE.Mesh(fArmGeo, fArmMat);
    fArmR.position.set(0.37, 1.15, 0.24);
    fArmR.rotation.x = -1.1;
    friendGroup.add(fArmL, fArmR);

    const fLegMat = new THREE.MeshStandardMaterial({ color: 0x16a34a });
    const fLegL = new THREE.Mesh(luluLegGeo, fLegMat);
    fLegL.position.set(-0.15, 0.42, 0.16);
    const fLegR = new THREE.Mesh(luluLegGeo, fLegMat);
    fLegR.position.set(0.15, 0.42, 0.16);
    friendGroup.add(fLegL, fLegR);

    const friendTag = makeLabelSprite("Roblox Friend", "#38bdf8");
    friendTag.position.set(0, 2.34, 0);
    friendGroup.add(friendTag);

    const wolfGroup = new THREE.Group();
    wolfGroup.position.set(4.9, 0, 1.9);
    wolfGroup.rotation.y = -Math.PI / 2;
    scene.add(wolfGroup);

    const furDark = new THREE.MeshStandardMaterial({
      color: 0x2a2433,
      roughness: 0.85,
    });
    const furMid = new THREE.MeshStandardMaterial({
      color: 0x3b3347,
      roughness: 0.8,
    });

    const wLegGeo = new THREE.BoxGeometry(0.34, 1.05, 0.36);
    const wLegL = new THREE.Mesh(wLegGeo, furDark);
    wLegL.position.set(-0.26, 0.52, 0);
    const wLegR = new THREE.Mesh(wLegGeo, furDark);
    wLegR.position.set(0.26, 0.52, 0);
    wolfGroup.add(wLegL, wLegR);

    const wTorso = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 1.18, 0.62),
      furMid
    );
    wTorso.position.set(0, 1.56, 0);
    wTorso.castShadow = true;
    wolfGroup.add(wTorso);

    const wHeadGroup = new THREE.Group();
    wHeadGroup.position.set(0, 2.46, 0.12);
    wolfGroup.add(wHeadGroup);

    const wSkull = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.62, 0.64),
      furMid
    );
    wHeadGroup.add(wSkull);

    const wSnout = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.28, 0.44),
      furDark
    );
    wSnout.position.set(0, -0.1, 0.44);
    wHeadGroup.add(wSnout);

    const wNose = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.12, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x09080c })
    );
    wNose.position.set(0, -0.02, 0.66);
    wHeadGroup.add(wNose);

    const earGeo = new THREE.ConeGeometry(0.14, 0.42, 4);
    const earL = new THREE.Mesh(earGeo, furDark);
    earL.position.set(-0.24, 0.48, -0.05);
    earL.rotation.z = 0.2;
    const earR = new THREE.Mesh(earGeo, furDark);
    earR.position.set(0.24, 0.48, -0.05);
    earR.rotation.z = -0.2;
    wHeadGroup.add(earL, earR);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e3c });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.06), eyeMat);
    eyeL.position.set(-0.16, 0.08, 0.33);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.06), eyeMat);
    eyeR.position.set(0.16, 0.08, 0.33);
    wHeadGroup.add(eyeL, eyeR);

    const fangGeo = new THREE.ConeGeometry(0.045, 0.16, 4);
    const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const fangL = new THREE.Mesh(fangGeo, fangMat);
    fangL.position.set(-0.1, -0.26, 0.56);
    fangL.rotation.x = Math.PI;
    const fangR = new THREE.Mesh(fangGeo, fangMat);
    fangR.position.set(0.1, -0.26, 0.56);
    fangR.rotation.x = Math.PI;
    wHeadGroup.add(fangL, fangR);

    const wArmL = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.96, 0.34),
      furDark
    );
    wArmL.position.set(-0.7, 1.54, 0.12);
    wArmL.rotation.x = -0.35;
    wolfGroup.add(wArmL);

    const beltArmPivot = new THREE.Group();
    beltArmPivot.position.set(0.7, 1.98, 0.05);
    wolfGroup.add(beltArmPivot);

    const wArmR = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.94, 0.34),
      furMid
    );
    wArmR.position.set(0, -0.44, 0);
    beltArmPivot.add(wArmR);

    const beltGroup = new THREE.Group();
    beltGroup.position.set(0, -0.92, 0.08);
    beltArmPivot.add(beltGroup);

    const beltStrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.35, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x5c2e14, roughness: 0.55 })
    );
    beltStrap.position.set(0, -0.66, 0);
    beltGroup.add(beltStrap);

    const beltBuckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.85,
        roughness: 0.2,
        emissive: 0x78350f,
      })
    );
    beltBuckle.position.set(0, -1.36, 0);
    beltGroup.add(beltBuckle);

    const wolfTag = makeLabelSprite("lulu's papa", "#ef4444");
    wolfTag.position.set(0, 3.28, 0);
    wolfGroup.add(wolfTag);

    const sparks: Spark3D[] = [];
    const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const spawnSparks3D = (pos: THREE.Vector3, count: number) => {
      const palette = [0xfde047, 0xff2442, 0xc084fc, 0xffffff];
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: palette[i % palette.length],
        });
        const m = new THREE.Mesh(sparkGeo, mat);
        m.position.copy(pos);
        scene.add(m);
        sparks.push({
          mesh: m,
          vx: (Math.random() - 0.5) * 6,
          vy: 1.5 + Math.random() * 4.5,
          vz: (Math.random() - 0.5) * 6,
          life: 0.55,
          maxLife: 0.55,
        });
      }
    };

    const cues: CueEvent[] = [
      {
        time: 0.4,
        fired: false,
        speaker: "Roblox Friend",
        speakerColor: "#38bdf8",
        text: "BRO REVIVE ME IN DEAD RAILS!!",
        voiceRole: "friend",
      },
      {
        time: 1.9,
        fired: false,
        speaker: "Lulu",
        speakerColor: "#c084fc",
        text: "HEH... ALL ACCORDING TO PLAN! ONE MORE MATCH!",
        voiceRole: "lulu",
      },
      {
        time: 3.3,
        fired: false,
        speaker: "lulu's papa",
        speakerColor: "#ef4444",
        text: "*DOOR SLAMS OPEN* — PLAYING ROBLOX AT 3 AM?! HAP BHOSDIKE!!",
        voiceRole: "wolf",
        sfx: "slam",
      },
      {
        time: 5.3,
        fired: false,
        speaker: "Roblox Friend",
        speakerColor: "#38bdf8",
        text: "YO YOUR DAD IS MAD!! IM OUTTA HERE!!",
        voiceRole: "friend",
      },
      {
        time: 6.5,
        fired: false,
        speaker: "lulu's papa",
        speakerColor: "#ef4444",
        text: "TIME FOR THE BELT!! HAP BC!!",
        voiceRole: "wolf",
        sfx: "growl",
      },
      {
        time: 7.9,
        fired: false,
        speaker: "Lulu",
        speakerColor: "#c084fc",
        text: "SORRY PAPA!! *SOB* DONT BEAT MY GAND!!",
        voiceRole: "lulu",
      },
    ];

    const hitTimes = [8.4, 9.25, 10.1];
    const hitFired = [false, false, false];
    const hitWords = ["WHACK!!", "CRACK!!", "MEGA WHOOP!!"];

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1100;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const startTs = performance.now();
    let prevTs = startTs;
    let shake = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prevTs) / 1000);
      prevTs = now;
      const t = (now - startTs) / 1000;

      setProgress(Math.min(100, Math.round((t / TOTAL_DURATION) * 100)));

      for (const cue of cues) {
        if (!cue.fired && t >= cue.time) {
          cue.fired = true;
          setSubtitle({
            speaker: cue.speaker,
            color: cue.speakerColor,
            text: cue.text,
          });
          if (cue.sfx) playSfx(cue.sfx);
          if (cue.voiceRole) speakLine(cue.text, cue.voiceRole);
          if (cue.sfx === "slam") shake = 0.24;
        }
      }

      monitorGlow.intensity = 2.0 + Math.sin(t * 10) * 0.25;
      rgbGlow.color.setHSL((t * 0.22) % 1, 0.85, 0.55);

      const doorOpen = smoothstep(3.3, 3.85, t);
      doorPivot.rotation.y = -doorOpen * 1.95;

      const ambientMix = smoothstep(3.3, 4.4, t);
      ambient.color.setRGB(
        THREE.MathUtils.lerp(0.54, 0.55, ambientMix),
        THREE.MathUtils.lerp(0.5, 0.23, ambientMix),
        THREE.MathUtils.lerp(0.72, 0.32, ambientMix)
      );
      rageLight.intensity =
        smoothstep(3.3, 4.5, t) * (4.4 + Math.sin(t * 16) * 0.65);

      if (t < 3.3) {
        const p = smoothstep(0, 3.3, t);
        luluArmL.rotation.x = -1.1 + Math.sin(t * 20) * 0.14;
        luluArmR.rotation.x = -1.1 - Math.sin(t * 20) * 0.14;
        fArmL.rotation.x = -1.1 + Math.cos(t * 18) * 0.14;
        fArmR.rotation.x = -1.1 - Math.cos(t * 18) * 0.14;
        luluHead.rotation.y = Math.sin(t * 2.8) * 0.12;
        fHead.rotation.y = -0.15 + Math.sin(t * 3.1) * 0.15;

        desiredCamPos.set(
          THREE.MathUtils.lerp(2.4, 1.05, p),
          2.45 + Math.sin(t * 1.2) * 0.06,
          THREE.MathUtils.lerp(4.2, 3.25, p)
        );
        desiredLookAt.set(-0.15, 1.55, -1.7);
      } else if (t < 6.2) {
        const walkP = smoothstep(3.4, 5.8, t);
        wolfGroup.position.x = THREE.MathUtils.lerp(4.9, 1.8, walkP);
        wolfGroup.position.z = THREE.MathUtils.lerp(1.9, 0.55, walkP);
        wolfGroup.rotation.y = -2.25;
        const stepAmp = Math.sin(walkP * Math.PI) * 0.45;
        wLegL.rotation.x = Math.sin(t * 10) * stepAmp;
        wLegR.rotation.x = -Math.sin(t * 10) * stepAmp;
        wHeadGroup.rotation.z = Math.sin(t * 20) * 0.04;

        const turnP = smoothstep(4.0, 4.7, t);
        luluGroup.rotation.y = THREE.MathUtils.lerp(Math.PI, 0.72, turnP);

        if (t > 5.15) {
          const flee = smoothstep(5.15, 6.4, t);
          friendGroup.rotation.y = THREE.MathUtils.lerp(
            Math.PI,
            -Math.PI / 2,
            smoothstep(5.15, 5.45, t)
          );
          friendGroup.position.x = THREE.MathUtils.lerp(0.75, -5.2, flee);
          friendGroup.position.y = Math.abs(Math.sin(t * 14)) * 0.38;
        }

        desiredCamPos.set(-1.15, 2.28, 3.28);
        desiredLookAt.set(
          THREE.MathUtils.lerp(
            0.4,
            wolfGroup.position.x * 0.75,
            smoothstep(3.3, 4.4, t)
          ),
          1.95,
          THREE.MathUtils.lerp(
            -1.2,
            wolfGroup.position.z,
            smoothstep(3.3, 4.4, t)
          )
        );
      } else if (t < 8.3) {
        friendGroup.visible = false;
        const p = smoothstep(6.2, 8.1, t);
        wolfGroup.position.x = THREE.MathUtils.lerp(1.8, 0.05, p);
        wolfGroup.position.z = THREE.MathUtils.lerp(0.55, -0.8, p);
        wolfGroup.rotation.y = -2.35;
        const stepAmp = Math.sin(p * Math.PI) * 0.45;
        wLegL.rotation.x = Math.sin(t * 11) * stepAmp;
        wLegR.rotation.x = -Math.sin(t * 11) * stepAmp;

        const raiseP = smoothstep(6.2, 7.1, t);
        beltArmPivot.rotation.x =
          THREE.MathUtils.lerp(0, -2.65, raiseP) - Math.sin(t * 24) * 0.06;
        beltGroup.rotation.x = THREE.MathUtils.lerp(0, 0.45, raiseP);

        luluGroup.position.x = THREE.MathUtils.lerp(-0.95, -1.7, p);
        luluGroup.position.z = THREE.MathUtils.lerp(-1.25, -0.8, p);
        luluGroup.rotation.y = THREE.MathUtils.lerp(0.72, 0.92, p);
        luluArmL.rotation.x = -2.2 + Math.sin(t * 24) * 0.3;
        luluArmR.rotation.x = -2.2 - Math.sin(t * 24) * 0.3;

        desiredCamPos.set(0.35, 2.32, 3.15);
        desiredLookAt.set(-0.7, 1.55, -0.75);
      } else {
        const localT = t - 8.3;
        const swingCycle = (localT % 0.85) / 0.85;
        if (swingCycle < 0.35) {
          const wu = smoothstep(0, 0.35, swingCycle);
          beltArmPivot.rotation.x = THREE.MathUtils.lerp(-0.6, -2.75, wu);
        } else if (swingCycle < 0.6) {
          const sp = smoothstep(0.35, 0.6, swingCycle);
          beltArmPivot.rotation.x = THREE.MathUtils.lerp(-2.75, 0.55, sp);
          beltGroup.rotation.x = -0.55;
        } else {
          const rp = smoothstep(0.6, 1.0, swingCycle);
          beltArmPivot.rotation.x = THREE.MathUtils.lerp(0.55, -0.6, rp);
        }

        for (let i = 0; i < hitTimes.length; i++) {
          if (!hitFired[i] && t >= hitTimes[i]) {
            hitFired[i] = true;
            playSfx("whip");
            playSfx("slap");
            shake = 0.26;
            setImpactWord(hitWords[i]);
            spawnSparks3D(
              new THREE.Vector3(
                luluGroup.position.x,
                1.45,
                luluGroup.position.z
              ),
              22
            );
          }
        }

        luluGroup.rotation.z = Math.sin(localT * 22) * 0.38;
        luluGroup.position.y = Math.abs(Math.sin(localT * 9.5)) * 0.55;
        luluGroup.position.x = -1.7 - smoothstep(8.3, 11.2, t) * 0.95;

        desiredCamPos.set(
          -0.25 + Math.sin(localT * 2.2) * 0.28,
          2.12,
          THREE.MathUtils.lerp(3.1, 2.25, smoothstep(8.3, 11.2, t))
        );
        desiredLookAt.set(-1.05, 1.5, -0.75);

        if (t >= TOTAL_DURATION - 0.65 && !fadingOutRef.current) {
          fadingOutRef.current = true;
          setFadeOpacity(1);
        }
      }

      const camLerp = 1 - Math.exp(-5.5 * dt);
      camera.position.lerp(desiredCamPos, camLerp);
      camTarget.lerp(desiredLookAt, camLerp);
      camera.lookAt(camTarget);

      if (shake > 0) {
        camera.position.x += (Math.random() - 0.5) * shake;
        camera.position.y += (Math.random() - 0.5) * shake;
        shake = Math.max(0, shake - dt * 1.3);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life -= dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 12 * dt;
        sp.mesh.rotation.x += dt * 10;
        sp.mesh.rotation.y += dt * 10;
        const s = Math.max(0.01, sp.life / sp.maxLife);
        sp.mesh.scale.setScalar(s);
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          (sp.mesh.material as THREE.Material).dispose();
          sparks.splice(i, 1);
        }
      }

      renderer.render(scene, camera);

      if (t >= TOTAL_DURATION) {
        finishIntro();
        return;
      }

      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.clearTimeout(fadeInTimer);
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [finishIntro, playSfx, speakLine]);

  return (
    <main
      onClick={unlockAudio}
      style={{
        position: "relative",
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #1d0914 0%, #07050c 75%)",
        padding: "18px 16px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "14px",
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#07050c",
          opacity: fadeOpacity,
          transition: "opacity 0.55s ease",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      <div
        style={{
          width: "100%",
          maxWidth: "1100px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.16em",
              color: "#ef4444",
              textTransform: "uppercase",
            }}
          >
            3D STORY INTRO • DEAD RAILS EDITION
          </div>
          <h1
            style={{
              fontSize: "20px",
              fontWeight: 900,
              color: "#fff7ed",
              marginTop: "2px",
            }}
          >
            Caught Playing Roblox at 3 AM...
          </h1>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {!audioUnlocked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                unlockAudio();
              }}
              style={{
                background: "rgba(56, 189, 248, 0.16)",
                color: "#7dd3fc",
                border: "1px solid rgba(56, 189, 248, 0.55)",
                borderRadius: "10px",
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              🔊 Click for Intro Audio
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerSmoothExit();
            }}
            style={{
              background: "#dc2626",
              color: "#ffffff",
              border: "1.5px solid #fde047",
              borderRadius: "10px",
              padding: "9px 18px",
              fontSize: "13px",
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: "0 0 18px rgba(220, 38, 38, 0.45)",
            }}
          >
            Skip Intro → Character Select
          </button>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1100px",
          aspectRatio: "1100 / 600",
          borderRadius: "16px",
          overflow: "hidden",
          border: "2px solid rgba(239, 68, 68, 0.45)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
          background: "#0b0814",
        }}
      >
        <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

        {impactWord && (
          <div
            key={impactWord}
            style={{
              position: "absolute",
              top: "18%",
              left: "50%",
              transform: "translateX(-50%) rotate(-6deg)",
              fontSize: "52px",
              fontWeight: 900,
              fontFamily: "Impact, system-ui, sans-serif",
              color: "#fde047",
              textShadow:
                "0 0 22px rgba(239, 68, 68, 0.95), 4px 4px 0 #180814",
              pointerEvents: "none",
              letterSpacing: "0.04em",
            }}
          >
            {impactWord}
          </div>
        )}

        <div
          style={{
            position: "absolute",
            left: "20px",
            right: "20px",
            bottom: "22px",
            background: "rgba(10, 6, 18, 0.88)",
            border: `2px solid ${subtitle.color}`,
            borderRadius: "12px",
            padding: "12px 18px",
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: subtitle.color,
              textTransform: "uppercase",
              marginBottom: "3px",
            }}
          >
            {subtitle.speaker}
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            {subtitle.text}
          </div>

          <div
            style={{
              marginTop: "10px",
              width: "100%",
              height: "5px",
              background: "rgba(255, 255, 255, 0.14)",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "linear-gradient(90deg, #a855f7, #ef4444, #fde047)",
                transition: "width 0.12s linear",
              }}
            />
          </div>
        </div>
      </div>

      <p
        style={{
          fontSize: "13px",
          color: "#9ca3af",
          textAlign: "center",
        }}
      >
        3D cutscene transitions smoothly into the Character Select &amp; Loading screen.
      </p>
    </main>
  );
}
