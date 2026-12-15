"use client";

import React, { useEffect, useRef, useState } from "react";
import { LULU_IMAGE_DATA_URL } from "./luluImage";

export type HeroId = "wolf" | "apex" | "fraudlund";
export type GameMode = "arena" | "dihadi" | "backstory" | "sohel";

interface CharacterSelectScreenProps {
  initialHero: HeroId;
  initialMode: GameMode;
  onStart: (hero: HeroId, mode: GameMode) => void;
  onReplayIntro: () => void;
}

interface HeroCardInfo {
  id: HeroId;
  name: string;
  role: string;
  weapon: string;
  special: string;
  accent: string;
  glow: string;
  badge: string;
}

const HERO_CARDS: HeroCardInfo[] = [
  {
    id: "wolf",
    name: "lulu's papa",
    role: "Dead Rails Werewolf",
    weapon: "Studded Leather Belt",
    special: "Hold Space / Click for Mega Belt Whoop + Blood Moon",
    accent: "#ef4444",
    glow: "rgba(239, 68, 68, 0.4)",
    badge: "HEAVY HITTER",
  },
  {
    id: "apex",
    name: "Apex",
    role: "Dead Rails Frontier Gunslinger",
    weapon: "Repeater Rifle",
    special: "Rapid Rifle Shots + Hype Boost (+Speed & +Damage)",
    accent: "#10b981",
    glow: "rgba(16, 185, 129, 0.4)",
    badge: "SHARPSHOOTER",
  },
  {
    id: "fraudlund",
    name: "Fraudlund",
    role: "Short Pale Trickster",
    weapon: "Water Balloons",
    special: "Hold Space / Click for Triple Splash Barrage",
    accent: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.4)",
    badge: "NEW CHARACTER",
  },
];

function CharacterPortraitCanvas({
  character,
}: {
  character: HeroId | "lulu";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const luluImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (character !== "lulu") return;
    const img = new Image();
    img.src = LULU_IMAGE_DATA_URL;
    img.onload = () => {
      luluImgRef.current = img;
    };
  }, [character]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const w = 180;
      const h = 150;
      ctx.clearRect(0, 0, w, h);

      // Subtle radial backdrop
      const grad = ctx.createRadialGradient(90, 75, 10, 90, 75, 85);
      if (character === "wolf") {
        grad.addColorStop(0, "rgba(239, 68, 68, 0.28)");
      } else if (character === "apex") {
        grad.addColorStop(0, "rgba(16, 185, 129, 0.28)");
      } else if (character === "fraudlund") {
        grad.addColorStop(0, "rgba(56, 189, 248, 0.28)");
      } else {
        grad.addColorStop(0, "rgba(168, 85, 247, 0.28)");
      }
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const bob = Math.sin(t * 3.5) * 3;
      ctx.save();
      ctx.translate(90, 126 + bob);

      if (character === "wolf") {
        // Mini Dead Rails Werewolf + Belt
        ctx.fillStyle = "#373242";
        ctx.beginPath();
        ctx.roundRect(-24, -78, 48, 46, 8);
        ctx.fill();
        // Head
        ctx.fillStyle = "#3f394a";
        ctx.beginPath();
        ctx.roundRect(-20, -108, 40, 34, 8);
        ctx.fill();
        // Ears
        ctx.beginPath();
        ctx.moveTo(-18, -104);
        ctx.lineTo(-24, -124);
        ctx.lineTo(-6, -108);
        ctx.moveTo(6, -108);
        ctx.lineTo(24, -124);
        ctx.lineTo(18, -104);
        ctx.fill();
        // Glowing red eyes
        ctx.shadowColor = "#ff1e3c";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#ff2442";
        ctx.fillRect(-12, -96, 8, 5);
        ctx.fillRect(4, -96, 8, 5);
        ctx.shadowBlur = 0;
        // Belt in hand
        ctx.strokeStyle = "#6b381b";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(22, -52);
        ctx.quadraticCurveTo(46, -30, 38, -6);
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.fillRect(32, -10, 12, 12);
      } else if (character === "apex") {
        // Mini Apex (Dead Rails Frontier Gunslinger + Beard + Hat + Rifle)
        ctx.fillStyle = "#1b262c";
        ctx.beginPath();
        ctx.roundRect(-22, -78, 44, 48, 8);
        ctx.fill();
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Head
        ctx.fillStyle = "#dfa578";
        ctx.beginPath();
        ctx.arc(0, -92, 18, 0, Math.PI * 2);
        ctx.fill();
        // Full Beard
        ctx.fillStyle = "#1a1310";
        ctx.beginPath();
        ctx.arc(0, -88, 17, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.fill();
        // Eyes
        ctx.fillStyle = "#141013";
        ctx.beginPath();
        ctx.arc(-5, -95, 2.2, 0, Math.PI * 2);
        ctx.arc(5, -95, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Cowboy hat
        ctx.fillStyle = "#3b2316";
        ctx.beginPath();
        ctx.ellipse(0, -107, 28, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4d2e1d";
        ctx.fillRect(-15, -122, 30, 16);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(-15, -112, 30, 4);
        // Rifle
        ctx.fillStyle = "#6b381b";
        ctx.fillRect(-10, -56, 26, 7);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(16, -55, 28, 4);
      } else if (character === "fraudlund") {
        // Mini Fraudlund (Short, white skin, hoodie, water balloons!)
        // Short legs
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-7, -20);
        ctx.lineTo(-8, -2);
        ctx.moveTo(7, -20);
        ctx.lineTo(8, -2);
        ctx.stroke();
        // Short compact hoodie body
        ctx.fillStyle = "#0284c7";
        ctx.beginPath();
        ctx.roundRect(-18, -50, 36, 32, 8);
        ctx.fill();
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Pale / white-skinned round head
        ctx.fillStyle = "#fff5ee";
        ctx.beginPath();
        ctx.arc(0, -64, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#d6c3b6";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Blonde/light tousled hair
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(-17, -69);
        ctx.lineTo(-10, -84);
        ctx.lineTo(-2, -76);
        ctx.lineTo(6, -85);
        ctx.lineTo(16, -70);
        ctx.closePath();
        ctx.fill();
        // Smirk & eyes
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(-5, -65, 2.3, 0, Math.PI * 2);
        ctx.arc(6, -65, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(1, -58, 5, 0.1 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
        // Colorful Water Balloons in hand!
        const balloons = [
          { x: 26, y: -48, c: "#22d3ee" },
          { x: 35, y: -38, c: "#f472b6" },
          { x: 24, y: -34, c: "#a3e635" },
        ];
        for (const bl of balloons) {
          ctx.fillStyle = bl.c;
          ctx.beginPath();
          ctx.ellipse(bl.x, bl.y, 7.5, 9, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.beginPath();
          ctx.arc(bl.x - 2, bl.y - 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Mini Lulu target portrait
        ctx.fillStyle = "#1c162b";
        ctx.beginPath();
        ctx.roundRect(-16, -64, 32, 42, 7);
        ctx.fill();
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, -86, 26, 0, Math.PI * 2);
        ctx.clip();
        if (luluImgRef.current && luluImgRef.current.complete) {
          ctx.drawImage(luluImgRef.current, -26, -112, 52, 52);
        } else {
          ctx.fillStyle = "#2b1d45";
          ctx.fillRect(-26, -112, 52, 52);
        }
        ctx.restore();
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -86, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animId);
  }, [character]);

  return (
    <canvas
      ref={canvasRef}
      width={180}
      height={150}
      style={{ width: "180px", height: "150px", display: "block", margin: "0 auto" }}
    />
  );
}

export default function CharacterSelectScreen({
  initialHero,
  initialMode,
  onStart,
  onReplayIntro,
}: CharacterSelectScreenProps) {
  const [selectedHero, setSelectedHero] = useState<HeroId>(initialHero);
  const [selectedMode, setSelectedMode] = useState<GameMode>(initialMode);
  const [loadProgress, setLoadProgress] = useState(0);
  const [fadeOpacity, setFadeOpacity] = useState(1);

  useEffect(() => {
    const fadeIn = window.setTimeout(() => setFadeOpacity(0), 40);
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / 1200) * 100));
      setLoadProgress(pct);
      if (pct < 100) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(fadeIn);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const handleLaunch = () => {
    setFadeOpacity(1);
    window.setTimeout(() => {
      onStart(selectedHero, selectedMode);
    }, 320);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          selectedMode === "dihadi"
            ? "radial-gradient(circle at top, #3b2610 0%, #0d0907 75%)"
            : "radial-gradient(circle at top, #1f1238 0%, #09060d 75%)",
        padding: "22px 16px 32px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "18px",
        transition: "background 0.4s ease",
      }}
    >
      {/* Smooth Transition Curtain */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#07050c",
          opacity: fadeOpacity,
          transition: "opacity 0.4s ease",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Loading & Title Banner */}
      <section
        style={{
          width: "100%",
          maxWidth: "1080px",
          background: "rgba(16, 12, 26, 0.88)",
          border: "1.5px solid rgba(255, 255, 255, 0.14)",
          borderRadius: "16px",
          padding: "16px 22px",
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.5)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 900,
                letterSpacing: "0.16em",
                color: loadProgress < 100 ? "#38bdf8" : "#fde047",
                textTransform: "uppercase",
              }}
            >
              {loadProgress < 100
                ? `LOADING DEAD RAILS ARSENAL... ${loadProgress}%`
                : "READY • CHOOSE YOUR CHARACTER & MODE"}
            </div>
            <h1
              style={{
                fontSize: "26px",
                fontWeight: 900,
                color: "#fff7ed",
                marginTop: "3px",
              }}
            >
              Select Your Fighter
            </h1>
          </div>

          <button
            type="button"
            onClick={onReplayIntro}
            style={{
              background: "#312e81",
              color: "#e0e7ff",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "10px",
              padding: "9px 15px",
              fontSize: "13px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ↺ Replay 3D Intro
          </button>
        </div>

        {/* Smooth Loading Progress Bar */}
        <div
          style={{
            marginTop: "12px",
            width: "100%",
            height: "7px",
            background: "rgba(255,255,255,0.1)",
            borderRadius: "999px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${loadProgress}%`,
              height: "100%",
              background:
                "linear-gradient(90deg, #ef4444, #10b981, #38bdf8, #fde047)",
              transition: "width 0.08s linear",
            }}
          />
        </div>
      </section>

      {/* All Characters Roster Grid */}
      <section
        style={{
          width: "100%",
          maxWidth: "1080px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
        }}
      >
        {HERO_CARDS.map((card) => {
          const isSelected = selectedHero === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedHero(card.id)}
              style={{
                textAlign: "left",
                background: isSelected
                  ? "rgba(28, 20, 44, 0.96)"
                  : "rgba(16, 12, 24, 0.82)",
                border: isSelected
                  ? `2.5px solid ${card.accent}`
                  : "1.5px solid rgba(255,255,255,0.12)",
                borderRadius: "16px",
                padding: "14px",
                cursor: "pointer",
                boxShadow: isSelected
                  ? `0 0 28px ${card.glow}`
                  : "0 10px 24px rgba(0,0,0,0.4)",
                transform: isSelected ? "translateY(-3px)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "4px",
                }}
              >
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 900,
                    letterSpacing: "0.08em",
                    padding: "3px 8px",
                    borderRadius: "999px",
                    background: "rgba(255,255,255,0.08)",
                    color: card.accent,
                  }}
                >
                  {card.badge}
                </span>
                {isSelected && (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 900,
                      color: "#fde047",
                    }}
                  >
                    ✓ SELECTED
                  </span>
                )}
              </div>

              <CharacterPortraitCanvas character={card.id} />

              <div
                style={{
                  fontSize: "20px",
                  fontWeight: 900,
                  color: "#ffffff",
                  marginTop: "6px",
                }}
              >
                {card.name}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: card.accent,
                  marginBottom: "6px",
                }}
              >
                {card.role}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#e2e8f0",
                  lineHeight: 1.4,
                }}
              >
                <strong>Weapon:</strong> {card.weapon}
                <br />
                <span style={{ color: "#94a3b8" }}>{card.special}</span>
              </div>
            </button>
          );
        })}

        {/* Target / Rival Card: Lulu */}
        <div
          style={{
            background: "rgba(18, 11, 28, 0.72)",
            border: "1.5px dashed rgba(168, 85, 247, 0.5)",
            borderRadius: "16px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "4px",
            }}
          >
            <span
              style={{
                fontSize: "10px",
                fontWeight: 900,
                letterSpacing: "0.08em",
                padding: "3px 8px",
                borderRadius: "999px",
                background: "rgba(168, 85, 247, 0.16)",
                color: "#c084fc",
              }}
            >
              TARGET / WORKER
            </span>
          </div>

          <CharacterPortraitCanvas character="lulu" />

          <div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: 900,
                color: "#e9d5ff",
                marginTop: "6px",
              }}
            >
              Lulu
            </div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#c084fc",
                marginBottom: "6px",
              }}
            >
              Caught Playing Roblox at 3 AM
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: 1.4 }}>
              Tries to cast Geass and run away—or slacks off instead of doing his
              daily-wage Dihadi work!
            </div>
          </div>
        </div>
      </section>

      {/* Mode Picker + Launch Button */}
      <section
        style={{
          width: "100%",
          maxWidth: "1080px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
          background: "rgba(16, 12, 26, 0.9)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          borderRadius: "16px",
          padding: "16px 20px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <button
            type="button"
            onClick={() => setSelectedMode("arena")}
            style={{
              background:
                selectedMode === "arena" ? "#dc2626" : "rgba(255,255,255,0.06)",
              color: "#ffffff",
              border:
                selectedMode === "arena"
                  ? "2px solid #fde047"
                  : "1px solid rgba(255,255,255,0.16)",
              borderRadius: "12px",
              padding: "10px 16px",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: 900 }}>
              1. Dead Rails Arena (Night)
            </div>
            <div style={{ fontSize: "11px", opacity: 0.85 }}>
              Classic desert tracks • Belt, Rifle &amp; Water Balloons
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("dihadi")}
            style={{
              background:
                selectedMode === "dihadi" ? "#d97706" : "rgba(255,255,255,0.06)",
              color: "#ffffff",
              border:
                selectedMode === "dihadi"
                  ? "2px solid #fde047"
                  : "1px solid rgba(255,255,255,0.16)",
              borderRadius: "12px",
              padding: "10px 16px",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: 900 }}>
              2. Dihadi Mode (Patna, Bihar)
            </div>
            <div style={{ fontSize: "11px", opacity: 0.85 }}>
              Force Lulu to carry bricks, mix cement &amp; fix rails for ₹ daily wage!
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("backstory")}
            style={{
              background:
                selectedMode === "backstory"
                  ? "#4f46e5"
                  : "rgba(255,255,255,0.06)",
              color: "#ffffff",
              border:
                selectedMode === "backstory"
                  ? "2px solid #fde047"
                  : "1px solid rgba(255,255,255,0.16)",
              borderRadius: "12px",
              padding: "10px 16px",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: 900 }}>
              3. Lulu&apos;s Backstory (2:06 Story)
            </div>
            <div style={{ fontSize: "11px", opacity: 0.85 }}>
              Rainy Mumbai slums, Discord, forced CS, tuition &amp; crying to sleep
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("sohel")}
            style={{
              background:
                selectedMode === "sohel" ? "#be123c" : "rgba(255,255,255,0.06)",
              color: "#ffffff",
              border:
                selectedMode === "sohel"
                  ? "2px solid #fde047"
                  : "1px solid rgba(255,255,255,0.16)",
              borderRadius: "12px",
              padding: "10px 16px",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: "14px", fontWeight: 900 }}>
              4. Lulu sad past with Sohel (2:00 Anime)
            </div>
            <div style={{ fontSize: "11px", opacity: 0.85 }}>
              The Pier at Dusk • Captain Sohel, Sharwil Pani Puri &amp; Apex Fire Ambush
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={handleLaunch}
          style={{
            background:
              selectedMode === "sohel"
                ? "linear-gradient(135deg, #be123c, #f59e0b)"
                : selectedMode === "backstory"
                  ? "linear-gradient(135deg, #4f46e5, #0ea5e9)"
                  : "linear-gradient(135deg, #ef4444, #f59e0b)",
            color: "#ffffff",
            border: "2px solid #fef08a",
            borderRadius: "12px",
            padding: "14px 28px",
            fontSize: "16px",
            fontWeight: 900,
            cursor: "pointer",
            boxShadow: "0 0 24px rgba(245, 158, 11, 0.45)",
          }}
        >
          {selectedMode === "sohel"
            ? "WATCH LULU SAD PAST WITH SOHEL →"
            : selectedMode === "backstory"
              ? "WATCH LULU'S BACKSTORY (2:06) →"
              : `PLAY AS ${HERO_CARDS.find((c) => c.id === selectedHero)?.name.toUpperCase()} →`}
        </button>
      </section>
    </main>
  );
}
