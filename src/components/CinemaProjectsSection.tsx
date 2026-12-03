"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "@/components/Modal";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useSpring } from "framer-motion";
import {
  ArrowLeft,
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
  selectionRequest: { index: number; revision: number };
  selectedProject: ProjectCase | null;
  onSelectProject: (project: ProjectCase | null) => void;
}

interface GalleryGesture {
  pointerId: number;
  x: number;
  y: number;
  startPosition: number;
  dragOrigin: number;
  dragging: boolean;
  holdTimer?: number;
  frame?: number;
}

const TOTAL = PROJECTS.length;

// 12 virtual slots (2 cycles of 6) so the concave curved wall fills wide monitors edge-to-edge
const SLOTS = Array.from({ length: TOTAL * 2 }, (_, slotIndex) => ({
  slotIndex,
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
  selectionRequest,
  selectedProject,
  onSelectProject,
}: CinemaProjectsSectionProps) {
  const [position, setPosition] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [cursorMode, setCursorMode] = useState<"center" | "side" | null>(null);
  const [depth, setDepth] = useState(0);
  const gesture = useRef<GalleryGesture | null>(null);
  const targetPosition = useRef(0);
  const skipClick = useRef(false);
  const lastTap = useRef<{ id: string; time: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const visualPosition = useSpring(0, { stiffness: 300, damping: 32, mass: 0.85 });
  const pressDepth = useSpring(0, { stiffness: 240, damping: 28 });
  const cursorX = useSpring(0, { stiffness: 360, damping: 32, mass: 0.35 });
  const cursorY = useSpring(0, { stiffness: 360, damping: 32, mass: 0.35 });
  useMotionValueEvent(visualPosition, "change", setPosition);
  useMotionValueEvent(pressDepth, "change", setDepth);

  const activeSlot = wrapMod(Math.round(position), SLOT_COUNT);
  const activeProjectIdx = activeSlot % TOTAL;
  const activeProject = PROJECTS[activeProjectIdx];

  const moveTo = useCallback((next: number) => {
    targetPosition.current = next;
    if (reduceMotion) visualPosition.jump(Math.round(next));
    else visualPosition.set(next);
  }, [reduceMotion, visualPosition]);

  const spinToProject = useCallback((index: number) => {
    const target = targetPosition.current;
    moveTo(Math.round(target + shortestSignedDelta(index, target, TOTAL)));
  }, [moveTo]);

  useEffect(() => {
    spinToProject(selectionRequest.index);
  }, [selectionRequest.index, selectionRequest.revision, spinToProject]);

  useEffect(() => {
    pressDepth.set(isHolding && !reduceMotion ? 1 : 0);
  }, [isHolding, reduceMotion, pressDepth]);

  function clearGesture() {
    const current = gesture.current;
    window.clearTimeout(current?.holdTimer);
    if (current?.frame !== undefined) cancelAnimationFrame(current.frame);
    gesture.current = null;
  }

  useEffect(() => {
    function cancelPointer() {
      lastTap.current = null;
      setCursorMode(null);
      if (!gesture.current) return;
      clearGesture();
      skipClick.current = true;
      setIsHolding(false);
      moveTo(Math.round(targetPosition.current));
    }
    window.addEventListener("blur", cancelPointer);
    return () => {
      cancelPointer();
      window.removeEventListener("blur", cancelPointer);
    };
  }, [fullscreen, selectedProject, moveTo]);

  function step(direction: number) {
    lastTap.current = null;
    moveTo(Math.round(targetPosition.current) + direction);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const button = (event.target as Element).closest("button");
    if (button && !button.hasAttribute("data-project-card")) return;
    skipClick.current = false;
    const wall = event.currentTarget;
    const bounds = wall.getBoundingClientRect();
    const direction = event.clientX < bounds.left + bounds.width * 0.4 ? -1 : 1;
    const spinStart = performance.now() + 400;
    const current: GalleryGesture = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startPosition: targetPosition.current,
      dragOrigin: targetPosition.current,
      dragging: false,
    };
    gesture.current = current;
    current.holdTimer = window.setTimeout(() => {
      skipClick.current = true;
      lastTap.current = null;
      setIsHolding(true);
      wall.setPointerCapture(current.pointerId);
      function spin(now: number) {
        if (now >= spinStart) {
          moveTo(current.startPosition + direction * ((now - spinStart) / 1000) * 1.25);
        }
        current.frame = requestAnimationFrame(spin);
      }
      current.frame = requestAnimationFrame(spin);
    }, 240);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const wall = event.currentTarget;
    const bounds = wall.getBoundingClientRect();
    if (event.pointerType === "mouse" && !reduceMotion) {
      const button = (event.target as Element).closest("button");
      setCursorMode(button ? (button.hasAttribute("data-project-card") ? "center" : null) : "side");
      const x = Math.max(110, Math.min(bounds.width - 110, event.clientX - bounds.left));
      const y = Math.max(18, Math.min(bounds.height - 18, event.clientY - bounds.top));
      if (cursorMode === null) {
        cursorX.jump(x);
        cursorY.jump(y);
      } else {
        cursorX.set(x);
        cursorY.set(y);
      }
    }
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        finishGesture(event, true);
        return;
      }
      window.clearTimeout(current.holdTimer);
      if (current.frame !== undefined) cancelAnimationFrame(current.frame);
      current.dragOrigin = targetPosition.current;
      current.dragging = true;
      skipClick.current = true;
      lastTap.current = null;
      setIsHolding(true);
      wall.setPointerCapture(event.pointerId);
    }
    const cardWidth = Math.min(fullscreen ? 290 : 250, bounds.width * 0.65);
    moveTo(current.dragOrigin - dx / cardWidth);
  }

  function finishGesture(event: React.PointerEvent<HTMLDivElement>, cancelled = false) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    clearGesture();
    setIsHolding(false);
    if (cancelled) {
      skipClick.current = true;
      lastTap.current = null;
      moveTo(Math.round(current.startPosition));
    } else if (skipClick.current) {
      moveTo(Math.round(targetPosition.current));
    }
  }

  function activateCard(event: React.MouseEvent<HTMLElement>, slotIndex: number) {
    if (event.detail !== 0 && skipClick.current) return;
    const project = PROJECTS[slotIndex % TOTAL];
    const now = performance.now();
    const repeated = lastTap.current?.id === project.id && now - lastTap.current.time < 600;
    if (event.detail === 0 || repeated) {
      lastTap.current = null;
      const opener = event.currentTarget.closest("[data-gallery-wall]")?.querySelector<HTMLButtonElement>("[data-project-card]");
      opener?.focus({ preventScroll: true });
      onSelectProject(project);
    } else {
      lastTap.current = { id: project.id, time: now };
      if (slotIndex !== activeSlot) spinToProject(slotIndex % TOTAL);
    }
  }

  function gestureHint() {
    return (
      <span className="block text-center text-[11px] leading-tight text-ash">
        {lang === "pt" ? "Segure para girar ou arraste" : "Hold to spin or drag"} ·{" "}
        <span className="pointer-coarse:hidden">{lang === "pt" ? "Duplo clique para abrir" : "Double-click to open"}</span>
        <span className="hidden pointer-coarse:inline">{lang === "pt" ? "Toque duas vezes para abrir" : "Double-tap to open"}</span>
      </span>
    );
  }

  const renderCurvedWall = (expanded: boolean) => {
    const cardSpacing = expanded ? 292 : 258;
    const maxVisibleD = expanded ? 4.3 : 3.2;
    const showCursor = cursorMode !== null && expanded === fullscreen && !selectedProject && !reduceMotion;

    return (
      <div
        data-gallery-wall
        onContextMenu={event => {
          if (gesture.current) event.preventDefault();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={event => finishGesture(event)}
        onPointerCancel={event => finishGesture(event, true)}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget) finishGesture(event, true);
        }}
        onPointerLeave={event => {
          setCursorMode(null);
          if (event.pointerType === "mouse" && !event.currentTarget.hasPointerCapture(event.pointerId)) {
            finishGesture(event, true);
          }
        }}
        className={`relative w-full touch-pan-y touch-pinch-zoom select-none overflow-hidden ${showCursor ? "md:pointer-fine:cursor-none" : ""} ${
          expanded
            ? "h-full min-h-0"
            : "h-[clamp(390px,75dvh,590px)] border border-white/10 bg-[#06070c] pt-16 pb-16 sm:h-[clamp(430px,80dvh,640px)]"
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
              className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-2 border border-white/20 bg-obsidian/80 min-h-11 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-aluminum uppercase whitespace-nowrap backdrop-blur-md transition-colors duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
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
              transformStyle: "preserve-3d",
            }}
            className={`relative ${expanded
              ? "h-[min(430px,100%)] w-[min(286px,74vw)]"
              : "h-[min(395px,100%)] w-[min(252px,70vw)]"}`}
          >
            {SLOTS.map(({ slotIndex, project }) => {
              const d = shortestSignedDelta(slotIndex, position, SLOT_COUNT);
              const absD = Math.abs(d);
              if (absD > maxVisibleD) return null;

              const isCenter = slotIndex === activeSlot;

              // Concave cinema arc: outer cards come forward in Z & angle inward toward viewer
              const translateX = d * cardSpacing;
              const translateZ = absD * absD * 26 - depth * 110;
              const rotateY = -d * 13.5;
              const scale = 1 - depth * 0.07;
              const opacity = Math.max(0.18, 1 - Math.max(0, absD - 1.4) * 0.32);
              const zIndex = 40 - Math.round(absD * 8);

              return (
                <div
                  key={slotIndex}
                  aria-hidden="true"
                  onClick={event => activateCard(event, slotIndex)}
                  style={{
                    transform: `translate3d(${translateX}px, -4px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                  }}
                  className="absolute inset-0 cursor-inherit will-change-transform"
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
                        {project.year[lang]}
                      </span>
                      <span className="text-[11px] font-medium text-aluminum/60">
                        {project.stack[0]}
                      </span>
                    </div>

                    {/* Full Uncropped 16:9 Live Screenshot Framed Cleanly in Center */}
                    <div className="relative z-10 min-h-0 shrink px-3.5 py-1">
                      <div className="aspect-[16/10] max-h-full w-full overflow-hidden rounded-lg border border-white/15 bg-obsidian shadow-lg">
                        <img
                          src={project.thumbnail}
                          alt=""
                          loading="lazy"
                          draggable={false}
                          className={`h-full w-full ${project.image === project.mobileImage ? "object-contain" : "object-cover object-top"} transition-[filter] duration-300 ${
                            isCenter
                              ? "brightness-105 saturate-105"
                              : "brightness-80 saturate-80"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Card Footer with crisp title & concise tagline */}
                    <div className="relative z-10 shrink-0 px-4 pb-3">
                      <div className="font-display text-lg leading-tight font-bold text-aluminum">
                        {project.name}
                      </div>
                      <p className={`mt-1.5 line-clamp-3 text-xs leading-relaxed text-ash ${expanded ? "[@media(max-height:490px)]:hidden" : ""}`}>
                        {project.tagline[lang]}
                      </p>
                      <div className={`mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-aluminum/65 ${expanded ? "[@media(max-height:490px)]:hidden" : ""}`}>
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
                        src={project.thumbnail}
                        alt=""
                        loading="lazy"
                        draggable={false}
                        className="h-24 w-full rounded-md object-cover object-bottom blur-[1.5px]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              data-project-card
              aria-label={lang === "pt" ? `Ver case de ${activeProject.name}` : `View ${activeProject.name} case`}
              onClick={event => activateCard(event, activeSlot)}
              className="absolute inset-0 z-50 -translate-y-1 cursor-inherit rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />
          </div>
        </div>

        {!expanded && (
          <div className="absolute inset-x-3 bottom-1 z-30 flex items-center justify-between gap-2">
            {renderStepButton(-1)}
            <div className="min-w-0 text-center">
              <span aria-live="polite" aria-atomic="true" className="block truncate text-xs text-aluminum/75">
                {activeProject.name} · {activeProjectIdx + 1}/{TOTAL}
              </span>
              {gestureHint()}
            </div>
            {renderStepButton(1)}
          </div>
        )}
          <motion.div
            aria-hidden="true"
            style={{ x: cursorX, y: cursorY }}
            className={`pointer-events-none absolute top-0 left-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 items-stretch gap-1 whitespace-nowrap md:pointer-fine:flex ${showCursor ? "visible" : "invisible"}`}
          >
            <span style={{ backgroundColor: activeProject.accentColor }} className="flex h-8 w-8 items-center justify-center text-obsidian">
              {isHolding ? <span className="h-2 w-2 rounded-full bg-obsidian" /> : <ArrowUpRight className="h-4 w-4" />}
            </span>
            <span className="flex items-center bg-white px-3 text-xs font-bold tracking-wide text-obsidian uppercase">
              {isHolding
                ? (lang === "pt" ? "Solte para parar" : "Release to stop")
                : cursorMode === "center"
                  ? (lang === "pt" ? "Duplo clique para abrir" : "Double-click to open")
                  : (lang === "pt" ? "Segure para girar" : "Hold to spin")}
            </span>
          </motion.div>
      </div>
    );
  };

  function renderStepButton(direction: -1 | 1) {
    const previous = direction === -1;
    const label = previous
      ? (lang === "pt" ? "Projeto anterior" : "Previous project")
      : (lang === "pt" ? "Próximo projeto" : "Next project");
    const Icon = previous ? ArrowLeft : ArrowRight;
    return (
      <button
        type="button"
        aria-label={label}
        onClick={() => step(direction)}
        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-obsidian/85 text-aluminum transition-colors hover:border-copper hover:text-copper"
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }

  const progressRatio = ((activeProjectIdx + 1) / TOTAL) * 100;

  return (
    <section
      id="projetos"
      tabIndex={-1}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between border-t border-white/10 bg-[#07080d]/55 px-6 py-20 md:px-12 lg:px-16"
    >
      {/* Full-Width Diego Gomes Split Stage (NO cramped max-w-7xl!) */}
      <div className="my-auto grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column (~34% width) */}
        <div className="flex min-w-0 flex-col justify-between lg:col-span-4">
          <label className="mb-5 flex flex-col gap-1 text-sm font-medium text-ash lg:hidden">
            {lang === "pt" ? "Escolher projeto" : "Choose a project"}
            <select
              value={activeProjectIdx}
              onChange={event => spinToProject(Number(event.target.value))}
              className="min-h-11 w-full rounded-lg border border-white/25 bg-carbon px-3 text-base text-aluminum"
            >
              {PROJECTS.map((project, index) => (
                <option key={project.id} value={index}>{project.name}</option>
              ))}
            </select>
          </label>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              className="flex flex-col"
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

              <h2 className="mt-3 font-display text-[clamp(1.85rem,8vw,2.35rem)] leading-[0.98] font-bold tracking-[-0.035em] text-aluminum uppercase lg:text-[clamp(2.35rem,4.2vw,4rem)]">
                {activeProject.name}
              </h2>

              <div
                className="mt-4 h-[2px] w-10"
                style={{ backgroundColor: activeProject.accentColor }}
              />

              {/* Structured Type / Stack metadata */}
              <dl className="order-2 mt-7 space-y-2.5 border-y border-white/10 py-4 text-sm lg:order-none">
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
              <p className="type-body order-3 mt-6 text-ash lg:order-none">
                {activeProject.summary[lang]}
              </p>

              {/* Sharp Rectangular CTA (VIEW CASE ->) */}
              <div className="order-1 mt-5 flex flex-wrap items-center gap-4 lg:order-none lg:mt-8">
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
                    <span>{activeProject.liveLabel?.[lang] ?? (lang === "pt" ? "Abrir site" : "Live site")}</span>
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
        <div className="min-w-0 lg:col-span-8">{renderCurvedWall(false)}</div>
      </div>

      {/* Bottom Full-Width Progress Bar & Quick Project Index (Diego Gomes footer strip) */}
      <div className="mt-10 hidden w-full border-t border-white/10 pt-5 lg:block">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {PROJECTS.map((proj, idx) => {
              const active = idx === activeProjectIdx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => spinToProject(idx)}
                  aria-pressed={active}
                  className={`type-sm min-h-11 cursor-pointer transition-colors duration-200 ${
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

      {fullscreen && (
        <Modal
          label={lang === "pt" ? "Galeria de projetos" : "Project gallery"}
          onClose={() => setFullscreen(false)}
          onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              step(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          className="fixed inset-0 m-0 grid h-dvh max-h-none w-full max-w-none grid-rows-[auto_minmax(0,1fr)_auto] gap-3 overflow-hidden bg-[#06070c] px-3 py-2 text-aluminum sm:px-6 sm:py-3"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-white/25 px-4 text-sm font-semibold hover:border-white"
            >
              <X className="h-4 w-4" />
              {lang === "pt" ? "Fechar" : "Close"}
            </button>
            <button
              type="button"
              onClick={() => onSelectProject(activeProject)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-semibold hover:text-copper"
            >
              {lang === "pt" ? "Detalhes" : "Details"}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0">{renderCurvedWall(true)}</div>
          <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2">
            {renderStepButton(-1)}
            <div aria-live="polite" aria-atomic="true" className="min-w-0 text-center">
              <span className="block text-xs text-ash tabular-nums">{activeProjectIdx + 1} / {TOTAL}</span>
              <span className="block font-display text-[clamp(1.1rem,3.7vw,3.75rem)] leading-tight font-bold uppercase">
                {activeProject.name}
              </span>
              {gestureHint()}
            </div>
            {renderStepButton(1)}
          </div>
        </Modal>
      )}
      {selectedProject && (
        <ProjectCaseModal project={selectedProject} lang={lang} onClose={() => onSelectProject(null)} />
      )}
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
  return (
    <Modal
      label={project.name}
      onClose={onClose}
      className="fixed inset-0 m-auto flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-carbon text-aluminum shadow-2xl"
    >
      <div className="relative min-h-0 overflow-y-auto overscroll-contain">
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === "pt" ? "Fechar detalhes do projeto" : "Close project details"}
          className="sticky top-2 z-20 mt-2 mr-2 mb-[-52px] ml-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-obsidian/85 text-aluminum transition-colors duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[16/9] max-h-[44dvh] w-full overflow-hidden border-b border-white/10 bg-obsidian">
          <img
            src={project.image}
            alt={project.name}
            className={`h-full w-full ${project.image === project.mobileImage ? "object-contain" : "object-cover object-top"}`}
          />
        </div>

        <div className="p-6 sm:p-8 md:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <div
                className="type-sm font-semibold"
                style={{ color: project.accentColor }}
              >
                {project.client[lang]} · {project.year[lang]}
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
                  <span>{project.liveLabel?.[lang] ?? UI_COPY.projects.visitLive[lang]}</span>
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
      </div>
    </Modal>
  );
}
