"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Expand,
  Github,
  X,
} from "lucide-react";
import {
  PROJECTS,
  UI_COPY,
  type Lang,
  type ProjectCase,
} from "@/data/portfolio";

interface CinemaProjectsSectionProps {
  lang: Lang;
  selectedProject: ProjectCase | null;
  onSelectProject: (project: ProjectCase | null) => void;
}

const TOTAL = PROJECTS.length;

// 12 virtual slots (2 cycles of 6) so the concave curved wall fills wide monitors edge-to-edge
const SLOTS = Array.from({ length: TOTAL * 2 }, (_, slotIndex) => ({
  slotIndex,
  projectIndex: slotIndex % TOTAL,
  project: PROJECTS[slotIndex % TOTAL],
}));
const SLOT_COUNT = SLOTS.length;

function wrapMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function shortestSignedDelta(slotIdx: number, centerPos: number, count: number) {
  let d = (slotIdx - centerPos) % count;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

export function CinemaProjectsSection({
  lang,
  selectedProject,
  onSelectProject,
}: CinemaProjectsSectionProps) {
  const [mounted, setMounted] = useState(false);
  const [targetPos, setTargetPos] = useState(0);
  const [displayPos, setDisplayPos] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [hoverCard, setHoverCard] = useState<"none" | "center" | "side">("none");

  const targetPosRef = useRef(0);
  const displayPosRef = useRef(0);
  const lastTapRef = useRef<{ time: number; projectId: string }>({
    time: 0,
    projectId: "",
  });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startPos: 0,
    moved: false,
    downAt: 0,
    spinDir: 1,
    holdingSpin: false,
    pressedSlot: null as { slotIndex: number; project: ProjectCase } | null,
  });

  // Floating custom cursor inside the carousel stage
  const rawCursorX = useMotionValue(0);
  const rawCursorY = useMotionValue(0);
  const cursorX = useSpring(rawCursorX, { stiffness: 360, damping: 32, mass: 0.35 });
  const cursorY = useSpring(rawCursorY, { stiffness: 360, damping: 32, mass: 0.35 });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    targetPosRef.current = targetPos;
  }, [targetPos]);

  // Lock body scroll & ensure ESC ALWAYS exits fullscreen cleanly
  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setFullscreen(false);
      } else if (e.key === "ArrowRight") {
        const next = Math.round(targetPosRef.current) + 1;
        targetPosRef.current = next;
        setTargetPos(next);
      } else if (e.key === "ArrowLeft") {
        const next = Math.round(targetPosRef.current) - 1;
        targetPosRef.current = next;
        setTargetPos(next);
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [fullscreen]);

  // 60fps smooth spring interpolation + press-and-hold continuous spin
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (dragRef.current.active && !dragRef.current.moved) {
        const heldMs = now - dragRef.current.downAt;
        if (heldMs > 240) {
          setIsHolding(true);
        }
        if (heldMs > 400) {
          dragRef.current.holdingSpin = true;
          targetPosRef.current += dragRef.current.spinDir * dt * 1.25;
          setTargetPos(targetPosRef.current);
        }
      }

      const diff = targetPosRef.current - displayPosRef.current;
      if (Math.abs(diff) > 0.0004) {
        displayPosRef.current += diff * Math.min(1, dt * 11);
        setDisplayPos(displayPosRef.current);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeSlot = wrapMod(Math.round(displayPos), SLOT_COUNT);
  const activeProjectIdx = activeSlot % TOTAL;
  const activeProject = PROJECTS[activeProjectIdx];

  const spinToSlot = (slotIdx: number) => {
    const current = targetPosRef.current;
    const delta = shortestSignedDelta(slotIdx, current, SLOT_COUNT);
    const next = Math.round(current + delta);
    targetPosRef.current = next;
    setTargetPos(next);
  };

  const spinToProject = (projectIdx: number) => {
    const current = targetPosRef.current;
    const d1 = shortestSignedDelta(projectIdx, current, SLOT_COUNT);
    const d2 = shortestSignedDelta(projectIdx + TOTAL, current, SLOT_COUNT);
    const delta = Math.abs(d1) <= Math.abs(d2) ? d1 : d2;
    const next = Math.round(current + delta);
    targetPosRef.current = next;
    setTargetPos(next);
  };

  const openProjectCase = (project: ProjectCase) => {
    dragRef.current.active = false;
    dragRef.current.moved = false;
    dragRef.current.holdingSpin = false;
    dragRef.current.pressedSlot = null;
    setIsHolding(false);
    lastTapRef.current = { time: 0, projectId: "" };
    if (fullscreen) setFullscreen(false);
    onSelectProject(project);
  };

  // Safety global pointerup so drag never gets stuck if cursor leaves stage while dragging
  useEffect(() => {
    const onGlobalPointerUp = () => {
      if (!dragRef.current.active) return;
      const wasDrag = dragRef.current.moved || dragRef.current.holdingSpin;
      dragRef.current.active = false;
      dragRef.current.pressedSlot = null;
      setIsHolding(false);
      if (wasDrag) {
        const snapped = Math.round(targetPosRef.current);
        targetPosRef.current = snapped;
        setTargetPos(snapped);
      }
    };
    window.addEventListener("pointerup", onGlobalPointerUp);
    return () => window.removeEventListener("pointerup", onGlobalPointerUp);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;

    // Keep clicks/double-clicks 100% steady: only enter hold/drag after 18px movement or 240ms press
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startPos: targetPosRef.current,
      moved: false,
      downAt: performance.now(),
      spinDir: relX < 0.4 ? -1 : 1,
      holdingSpin: false,
      pressedSlot: dragRef.current.pressedSlot,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawCursorX.set(e.clientX - rect.left);
    rawCursorY.set(e.clientY - rect.top);

    if (!dragRef.current.active) return;

    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 18) {
      dragRef.current.moved = true;
      dragRef.current.holdingSpin = false;
      setIsHolding(true);
      const sensitivity = fullscreen ? 290 : 250;
      const nextPos = dragRef.current.startPos - dx / sensitivity;
      targetPosRef.current = nextPos;
      setTargetPos(nextPos);
    }
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const wasSpinningOrDragged =
      dragRef.current.moved || dragRef.current.holdingSpin;
    const pressed = dragRef.current.pressedSlot;

    dragRef.current.active = false;
    dragRef.current.pressedSlot = null;
    setIsHolding(false);

    if (wasSpinningOrDragged) {
      const snapped = Math.round(targetPosRef.current);
      targetPosRef.current = snapped;
      setTargetPos(snapped);
      lastTapRef.current = { time: 0, projectId: "" };
      return;
    }

    if (!pressed) return;

    // Reliable 600ms cross-device double-click / double-tap detection by projectId
    const now = performance.now();
    const isDoubleTap =
      lastTapRef.current.projectId === pressed.project.id &&
      now - lastTapRef.current.time < 600;

    if (isDoubleTap) {
      openProjectCase(pressed.project);
      return;
    }

    lastTapRef.current = { time: now, projectId: pressed.project.id };

    // Single click on a side card spins it smoothly to the center
    if (pressed.slotIndex !== activeSlot) {
      spinToSlot(pressed.slotIndex);
    }
  };

  const renderCurvedWall = (expanded: boolean) => {
    // Large, dense, cinema-proportioned cards filling the curved wall edge-to-edge like diegogomes.nl
    const cardW = expanded ? 286 : 252;
    const cardH = expanded ? 430 : 395;
    const cardSpacing = expanded ? 292 : 258;
    const maxVisibleD = expanded ? 4.3 : 3.2;

    return (
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          setHoverCard("none");
          handlePointerUp();
        }}
        className={`relative w-full select-none overflow-hidden touch-pan-y ${
          expanded
            ? "h-[64dvh] min-h-[480px] cursor-none"
            : "h-[590px] border border-white/10 bg-[#06070c] pt-14 pb-8 sm:h-[640px] lg:cursor-none"
        }`}
      >
        {/* Subtle Ambilight ceiling glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-1/2 h-[360px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-22 blur-[140px] transition-[background-color] duration-700"
          style={{ backgroundColor: activeProject.accentColor }}
        />

        {/* Top-left subtle figure label & top-right expand button (inline mode) */}
        {!expanded && (
          <div className="pointer-events-none absolute inset-x-4 top-4 z-30 flex items-center justify-between gap-3 sm:inset-x-5">
            <span className="truncate font-mono text-xs tracking-[0.14em] text-aluminum/60 uppercase tabular-nums">
              FIG. {String(activeProjectIdx + 1).padStart(2, "0")} ·{" "}
              {activeProject.name}
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setFullscreen(true)}
              className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-2 border border-white/20 bg-obsidian/80 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-aluminum uppercase whitespace-nowrap backdrop-blur-md transition-colors duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
            >
              <Expand className="h-3.5 w-3.5" />
              <span>{lang === "pt" ? "Tela cheia" : "Expand"}</span>
            </button>
          </div>
        )}

        {/* Curved Concave 3D Cinema Wall */}
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ perspective: expanded ? "1150px" : "980px" }}
        >
          <div
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              transformStyle: "preserve-3d",
            }}
            className="relative"
          >
            {SLOTS.map(({ slotIndex, project }) => {
              const d = shortestSignedDelta(slotIndex, displayPos, SLOT_COUNT);
              const absD = Math.abs(d);
              if (absD > maxVisibleD) return null;

              const isCenter = slotIndex === activeSlot;

              // Concave cinema arc: outer cards come forward in Z & angle inward toward viewer
              const translateX = d * cardSpacing;
              const translateZ = absD * absD * 26 - (isHolding ? 110 : 0);
              const rotateY = -d * 13.5;
              const scale = isHolding ? 0.93 : 1;
              const opacity = Math.max(0.18, 1 - Math.max(0, absD - 1.4) * 0.32);
              const zIndex = 40 - Math.round(absD * 8);

              return (
                <div
                  key={slotIndex}
                  onPointerDown={() => {
                    dragRef.current.pressedSlot = { slotIndex, project };
                  }}
                  onClick={(e) => {
                    if (e.detail >= 2) {
                      e.stopPropagation();
                      openProjectCase(project);
                    }
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    openProjectCase(project);
                  }}
                  onMouseEnter={() =>
                    setHoverCard(isCenter ? "center" : "side")
                  }
                  style={{
                    transform: `translate3d(${translateX}px, -4px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    transition: "transform 160ms ease-out",
                  }}
                  className="absolute inset-0 cursor-pointer will-change-transform"
                >
                  {/* Large Editorial Product Poster Card (Zero awkwardly cropped screenshot text!) */}
                  <div
                    style={
                      isCenter
                        ? {
                            borderColor: `${project.accentColor}cc`,
                            boxShadow: `0 28px 70px rgba(0,0,0,0.88), 0 0 44px ${project.accentColor}28`,
                          }
                        : undefined
                    }
                    className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border bg-[#0f1117] ${
                      isCenter ? "border-2" : "border-white/14"
                    }`}
                  >
                    {/* Subtle tinted backdrop matching the project's own brand color */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-24"
                      style={{
                        background: `radial-gradient(circle at 50% 12%, ${project.accentColor}, transparent 72%)`,
                      }}
                    />

                    {/* Card Header */}
                    <div className="relative z-10 flex items-center justify-between px-4 pt-4">
                      <span
                        className="text-xs font-bold tracking-wider uppercase tabular-nums"
                        style={{ color: project.accentColor }}
                      >
                        {project.year}
                      </span>
                      <span className="text-[11px] font-medium text-aluminum/60">
                        {project.stack[0]}
                      </span>
                    </div>

                    {/* Full Uncropped 16:9 Live Screenshot Framed Cleanly in Center */}
                    <div className="relative z-10 px-3.5 py-2">
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-white/15 bg-obsidian shadow-lg">
                        <img
                          src={project.image}
                          alt={project.name}
                          draggable={false}
                          className={`h-full w-full object-cover object-top transition-[filter] duration-300 ${
                            isCenter
                              ? "brightness-105 saturate-105"
                              : "brightness-80 saturate-80"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Card Footer with crisp title & concise tagline */}
                    <div className="relative z-10 px-4 pb-4">
                      <div className="font-display text-lg leading-tight font-bold text-aluminum">
                        {project.name}
                      </div>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ash">
                        {project.tagline[lang]}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-aluminum/65">
                        <span className="truncate">
                          {project.stack.slice(0, 2).join(" · ")}
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: project.accentColor }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Glossy Mirror Reflection on Dark Floor (Signature Diego Gomes look) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none mt-2.5 h-28 w-full overflow-hidden rounded-xl opacity-35"
                    style={{
                      transform: "scaleY(-1)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 72%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 72%)",
                    }}
                  >
                    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-[#0f1117] p-3">
                      <img
                        src={project.image}
                        alt=""
                        draggable={false}
                        className="h-24 w-full rounded-md object-cover object-bottom blur-[1.5px]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Caption (Clean — no arrow buttons, 100% drag & hold driven) */}
        <div className="pointer-events-none absolute inset-x-5 bottom-4 z-30 flex items-center justify-between gap-4">
          <span className="text-xs tracking-wide text-aluminum/60 tabular-nums">
            {activeProject.name} / {String(activeProjectIdx + 1).padStart(2, "0")}{" "}
            {lang === "pt" ? "de" : "of"} {String(TOTAL).padStart(2, "0")}
          </span>
          <span className="hidden text-xs text-aluminum/50 sm:inline">
            {lang === "pt"
              ? "Segure e arraste para girar · Duplo clique para abrir"
              : "Hold & drag to spin · Double-click to open"}
          </span>
        </div>

        {/* Custom Floating Cursor Badge (HOLD / RELEASE / VIEW) */}
        <motion.div
          aria-hidden="true"
          style={{ x: cursorX, y: cursorY }}
          initial={false}
          animate={{
            opacity: hoverCard !== "none" || isHolding ? 1 : 0,
            scale: isHolding ? 0.94 : hoverCard !== "none" ? 1 : 0.72,
          }}
          transition={{ duration: 0.14 }}
          className="pointer-events-none absolute top-0 left-0 z-40 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
        >
          <div className="flex items-stretch gap-1 shadow-[0_14px_34px_rgba(0,0,0,0.75)]">
            <span
              style={{ backgroundColor: activeProject.accentColor }}
              className="flex h-8 w-8 items-center justify-center text-obsidian"
            >
              {isHolding ? (
                <span className="h-2 w-2 rounded-full bg-obsidian" />
              ) : (
                <ArrowUpRight className="h-4 w-4 stroke-[2.4]" />
              )}
            </span>
            <span className="flex h-8 items-center bg-white px-3.5 font-display text-xs font-bold tracking-wider text-obsidian uppercase whitespace-nowrap">
              {isHolding
                ? lang === "pt"
                  ? "Arraste / Soltar"
                  : "Drag / Release"
                : hoverCard === "center"
                  ? lang === "pt"
                    ? "Duplo clique para abrir"
                    : "Double-click to open"
                  : lang === "pt"
                    ? "Segure para arrastar"
                    : "Hold to drag"}
            </span>
          </div>
        </motion.div>
      </div>
    );
  };

  // Fullscreen Panoramic Portal mounted directly on document.body (z-[200] — ALWAYS above Navbar, ESC & button ALWAYS clickable!)
  const fullscreenOverlay =
    mounted &&
    createPortal(
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] flex flex-col justify-between bg-[#06070c] px-5 py-6 sm:px-10"
          >
            {/* Top Bar — Fixed Single-Line Height Across Every Project (No layout shift!) */}
            <div className="relative z-50 grid h-11 w-full shrink-0 grid-cols-3 items-center gap-2">
              <div className="type-sm truncate font-medium text-aluminum/70 tabular-nums">
                <span>
                  {String(activeProjectIdx + 1).padStart(2, "0")} /{" "}
                  {String(TOTAL).padStart(2, "0")}
                </span>
                <span className="hidden sm:inline">
                  {" "}
                  · {activeProject.name}
                </span>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  className="inline-flex cursor-pointer items-center gap-2 bg-white px-4 py-2 font-display text-xs font-bold tracking-[0.16em] text-obsidian uppercase whitespace-nowrap shadow-xl transition-transform duration-150 hover:scale-105 sm:px-5"
                >
                  <span>{lang === "pt" ? "Fechar" : "Close"}</span>
                  <span className="hidden border border-obsidian/25 px-1.5 py-0.5 text-[10px] sm:inline">
                    ESC
                  </span>
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onSelectProject(activeProject);
                  }}
                  className="type-sm inline-flex cursor-pointer items-center gap-1 font-semibold text-copper whitespace-nowrap transition-opacity duration-200 hover:opacity-80"
                >
                  <span>{lang === "pt" ? "Detalhes" : "Case"}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>

            {/* Full-Width Panoramic Curved Wall */}
            <div className="-mx-5 my-auto sm:-mx-10">
              {renderCurvedWall(true)}
            </div>

            {/* Bottom Monumental Active Project Name (Single line clamp so height never jumps) */}
            <div className="relative z-50 flex w-full shrink-0 items-end justify-between gap-6 border-t border-white/10 pt-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="truncate font-display text-[clamp(1.65rem,6vw,5.4rem)] leading-none font-bold tracking-[-0.04em] text-aluminum uppercase"
                >
                  {activeProject.name}
                </motion.div>
              </AnimatePresence>

              <div className="hidden pb-1 text-right sm:block">
                <div className="type-sm text-aluminum/80">
                  {activeProject.platformSummary[lang]}
                </div>
                <div className="type-sm text-ash">
                  {lang === "pt"
                    ? "Segure e arraste para girar · ESC para sair"
                    : "Hold & drag to spin · Press ESC to close"}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
    );

  // Case Study Modal Portal
  const caseModal =
    mounted &&
    createPortal(
      <AnimatePresence>
        {selectedProject && (
          <ProjectCaseModal
            project={selectedProject}
            lang={lang}
            onClose={() => onSelectProject(null)}
          />
        )}
      </AnimatePresence>,
      document.body
    );

  const progressRatio = ((activeProjectIdx + 1) / TOTAL) * 100;

  return (
    <section
      id="projetos"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between border-t border-white/10 bg-[#07080d]/55 px-6 py-20 md:px-12 lg:px-16"
    >
      {/* Full-Width Diego Gomes Split Stage (NO cramped max-w-7xl!) */}
      <div className="my-auto grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column (~34% width) */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="type-sm font-semibold tracking-wider text-ash tabular-nums">
                <span style={{ color: activeProject.accentColor }}>
                  {String(activeProjectIdx + 1).padStart(2, "0")}
                </span>{" "}
                / {String(TOTAL).padStart(2, "0")}
              </div>

              <h2 className="mt-3 font-display text-[clamp(2.35rem,4.2vw,4rem)] leading-[0.94] font-bold tracking-[-0.035em] text-aluminum uppercase">
                {activeProject.name}
              </h2>

              <div
                className="mt-4 h-[2px] w-10"
                style={{ backgroundColor: activeProject.accentColor }}
              />

              {/* Structured Type / Stack metadata */}
              <dl className="mt-7 space-y-2.5 border-y border-white/10 py-4 text-sm">
                <div className="grid grid-cols-12 gap-2">
                  <dt className="col-span-4 text-ash uppercase tracking-wider text-xs pt-0.5">
                    {lang === "pt" ? "Tipo" : "Type"}
                  </dt>
                  <dd className="col-span-8 font-medium text-aluminum">
                    {activeProject.client[lang]}
                  </dd>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <dt className="col-span-4 text-ash uppercase tracking-wider text-xs pt-0.5">
                    Stack
                  </dt>
                  <dd className="col-span-8 text-aluminum/85">
                    {activeProject.stack.slice(0, 4).join(", ")}
                  </dd>
                </div>
              </dl>

              {/* Project About Paragraph */}
              <p className="type-body mt-6 text-ash">
                {activeProject.summary[lang]}
              </p>

              {/* Sharp Rectangular CTA (VIEW CASE ->) */}
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onSelectProject(activeProject)}
                  className="group type-sm inline-flex cursor-pointer items-center gap-3 border border-white/30 bg-transparent px-6 py-3 font-bold tracking-[0.12em] text-aluminum uppercase transition-[background-color,border-color,color] duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
                >
                  <span>{lang === "pt" ? "Ver case" : "View case"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-sm inline-flex items-center gap-1.5 font-medium text-aluminum/75 transition-colors duration-200 hover:text-copper"
                  >
                    <span>{lang === "pt" ? "Abrir site" : "Live site"}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {!activeProject.liveUrl && activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-sm inline-flex items-center gap-1.5 font-medium text-aluminum/75 transition-colors duration-200 hover:text-copper"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Full-Scale Curved 3D Cinema Wall (~66% width) */}
        <div className="lg:col-span-8">{renderCurvedWall(false)}</div>
      </div>

      {/* Bottom Full-Width Progress Bar & Quick Project Index (Diego Gomes footer strip) */}
      <div className="mt-10 w-full border-t border-white/10 pt-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {PROJECTS.map((proj, idx) => {
              const active = idx === activeProjectIdx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => spinToProject(idx)}
                  className={`type-sm cursor-pointer transition-colors duration-200 ${
                    active
                      ? "font-bold text-aluminum"
                      : "text-ash hover:text-aluminum"
                  }`}
                >
                  <span
                    className="mr-1.5 tabular-nums"
                    style={{
                      color: active ? proj.accentColor : undefined,
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {proj.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="h-[2px] w-40 overflow-hidden bg-white/12">
              <div
                style={{
                  width: `${progressRatio}%`,
                  backgroundColor: activeProject.accentColor,
                }}
                className="h-full transition-[width,background-color] duration-300"
              />
            </div>
            <span className="type-sm text-ash tabular-nums">
              {String(activeProjectIdx + 1).padStart(2, "0")} /{" "}
              {String(TOTAL).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {fullscreenOverlay}
      {caseModal}
    </section>
  );
}

function ProjectCaseModal({
  project,
  lang,
  onClose,
}: {
  project: ProjectCase;
  lang: Lang;
  onClose: () => void;
}) {
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[210] flex items-center justify-center bg-black/84 p-4 backdrop-blur-md md:p-8"
    >
      <motion.div
        data-lenis-prevent
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-carbon shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do projeto"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-obsidian/85 text-aluminum transition-colors duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-obsidian">
          <img
            src={project.image}
            alt={project.name}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div className="p-6 sm:p-8 md:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <div
                className="type-sm font-semibold"
                style={{ color: project.accentColor }}
              >
                {project.client[lang]} · {project.year}
              </div>
              <h3 className="section-heading mt-1">{project.name}</h3>
              <p className="type-sm mt-1 text-ash">
                {project.platformSummary[lang]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-sm inline-flex items-center gap-2 rounded-full bg-copper px-5 py-2.5 font-bold text-copper-fg transition-colors duration-200 hover:bg-copper-bright"
                >
                  <span>{UI_COPY.projects.visitLive[lang]}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-sm inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-semibold text-aluminum transition-colors duration-200 hover:border-copper hover:text-copper"
                >
                  <Github className="h-4 w-4" />
                  <span>{UI_COPY.projects.viewCode[lang]}</span>
                </a>
              )}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-6 md:col-span-7">
              <div>
                <h4 className="type-sm font-semibold text-copper">
                  {UI_COPY.projects.challengeLabel[lang]}
                </h4>
                <p className="type-body mt-2 text-aluminum/90">
                  {project.summary[lang]}
                </p>
              </div>

              <div className="border-t border-white/10 pt-5">
                <h4 className="type-sm font-semibold text-copper">
                  {UI_COPY.projects.architectureLabel[lang]}
                </h4>
                <p className="type-body mt-2 text-ash">
                  {project.architecture[lang]}
                </p>
              </div>
            </div>

            <div className="space-y-6 md:col-span-5">
              <div>
                <h4 className="type-sm font-semibold text-copper">
                  {UI_COPY.projects.highlightsLabel[lang]}
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {project.highlights[lang].map((item) => (
                    <li
                      key={item}
                      className="type-body flex items-start gap-2.5 text-aluminum/90"
                    >
                      <Check className="mt-1 h-4 w-4 shrink-0 text-copper" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/10 pt-5">
                <h4 className="type-sm font-semibold text-ash">Stack</h4>
                <p className="type-sm mt-2 text-aluminum">
                  {project.stack.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
