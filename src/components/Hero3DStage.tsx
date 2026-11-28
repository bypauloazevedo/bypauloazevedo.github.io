"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  PROJECTS,
  UI_COPY,
  type Lang,
  type ProjectCase,
} from "@/data/portfolio";

interface Hero3DStageProps {
  lang: Lang;
  activeIdx: number;
  onChangeActiveIdx: (idx: number) => void;
  onInspectProject: (project: ProjectCase) => void;
}

const AUTOPLAY_MS = 6500;
const TOTAL = PROJECTS.length;

function cyclicDepth(itemIndex: number, activeIndex: number) {
  return (itemIndex - activeIndex + TOTAL) % TOTAL;
}

export function Hero3DStage({
  lang,
  activeIdx,
  onChangeActiveIdx,
  onInspectProject,
}: Hero3DStageProps) {
  const [paused, setPaused] = useState(false);

  const featured = PROJECTS[activeIdx];
  const nextProject = PROJECTS[(activeIdx + 1) % TOTAL];

  // Auto-cycle smoothly unless hovered
  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      onChangeActiveIdx((activeIdx + 1) % TOTAL);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [paused, activeIdx, onChangeActiveIdx]);

  // Subtle pointer-reactive 3D stage tilt
  const rawRotateY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rotateY = useSpring(rawRotateY, { stiffness: 105, damping: 22 });
  const rotateX = useSpring(rawRotateX, { stiffness: 105, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(normX * 10);
    rawRotateX.set(-normY * 7);
  };

  const handleMouseLeave = () => {
    rawRotateY.set(0);
    rawRotateX.set(0);
  };

  return (
    <section
      id="topo"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden pt-28 pb-12"
    >
      {/* Dynamic Ambilight Aura synced to active project's real palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-[24%] left-[44%] h-[540px] w-[760px] -translate-x-1/2 rounded-full opacity-22 blur-[150px] transition-[background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ backgroundColor: featured.accentColor }}
        />
        <div
          className="absolute -bottom-24 right-[-4%] h-[380px] w-[380px] rounded-full opacity-14 blur-[130px] transition-[background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ backgroundColor: nextProject.accentColor }}
        />
      </div>

      {/* Top Monumental Opening Copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-4 md:px-10 md:pt-8">
        <motion.h1
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl pb-1 font-display text-[clamp(2.35rem,5.4vw,5rem)] leading-[1.02] font-bold tracking-[-0.035em] text-aluminum"
        >
          {UI_COPY.hero.headline[lang]}
        </motion.h1>

        <div className="mt-6 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <p className="type-body max-w-[52ch] text-ash">
            {UI_COPY.hero.subheadline[lang]}
          </p>

          <a
            href="#projetos"
            style={{
              boxShadow: "0 12px 36px rgba(var(--accent-rgb), 0.36)",
            }}
            className="group type-body inline-flex shrink-0 items-center gap-2.5 rounded-full bg-copper px-7 py-3.5 font-bold text-copper-fg transition-[transform,background-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:bg-copper-bright"
          >
            <span>{UI_COPY.hero.cta[lang]}</span>
            <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* =================================================================
          SYNCHRONIZED DUAL 3D STACKS (prichard.hu exploded layer aesthetic):
          Left  = Stacked Web/Desktop Frames (Current in front, next ones behind)
          Right = Stacked Mobile iPhone Frames (SAME current project in front, next ones behind!)
         ================================================================= */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-5 md:px-10"
      >
        <div className="stage-3d">
          <motion.div
            style={{ rotateX, rotateY }}
            className="stage-3d-inner grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6"
          >
            {/* LEFT: 3D Stacked Web Browser Deck */}
            <div className="relative pt-14 pr-8 sm:pt-20 sm:pr-14 lg:col-span-8">
              <div
                className="relative aspect-[16/10] w-full"
                style={{ perspective: "1200px" }}
              >
                {PROJECTS.map((project, idx) => {
                  const depth = cyclicDepth(idx, activeIdx);
                  const isFront = depth === 0;
                  const isVisibleStack = depth <= 2;
                  const isJustPassed = depth === TOTAL - 1;

                  // Generous diagonal fan-out so the browser header bar & right edge of
                  // the 2nd and 3rd pages behind are unmistakably visible and clickable
                  const x = isFront
                    ? 0
                    : depth === 1
                      ? 32
                      : depth === 2
                        ? 64
                        : isJustPassed
                          ? -36
                          : 78;
                  const y = isFront
                    ? 0
                    : depth === 1
                      ? -38
                      : depth === 2
                        ? -74
                        : isJustPassed
                          ? 14
                          : -90;
                  const scale = isFront
                    ? 1
                    : depth === 1
                      ? 0.96
                      : depth === 2
                        ? 0.92
                        : 0.87;
                  const opacity = isFront
                    ? 1
                    : depth === 1
                      ? 0.92
                      : depth === 2
                        ? 0.65
                        : 0;
                  const zIndex = isFront
                    ? 30
                    : depth === 1
                      ? 20
                      : depth === 2
                        ? 10
                        : 1;

                  return (
                    <motion.div
                      key={`web-${project.id}`}
                      initial={false}
                      animate={{
                        x,
                        y,
                        scale,
                        opacity,
                        rotateY: -4,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 210,
                        damping: 26,
                        mass: 0.85,
                      }}
                      style={{
                        zIndex,
                        transformOrigin: "bottom left",
                        pointerEvents: isVisibleStack ? "auto" : "none",
                        borderColor: isFront
                          ? "rgba(255,255,255,0.26)"
                          : `${project.accentColor}55`,
                        boxShadow: isFront
                          ? `0 30px 80px rgba(0,0,0,0.88), 0 0 56px ${project.accentColor}26`
                          : "0 18px 46px rgba(0,0,0,0.72)",
                      }}
                      onClick={() => {
                        if (isFront) {
                          onInspectProject(project);
                        } else {
                          onChangeActiveIdx(idx);
                        }
                      }}
                      className="group absolute inset-0 flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#0e1015] transition-[border-color] duration-200 hover:border-white/50"
                    >
                      {/* Clean Browser Chrome Bar */}
                      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-graphite/85 px-4 py-2.5 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: project.accentColor }}
                          />
                          <span className="type-sm ml-1 font-semibold text-aluminum">
                            {project.name}
                          </span>
                          <span className="hidden text-xs text-ash sm:inline">
                            · Web
                          </span>
                        </div>
                        <span
                          className="type-sm inline-flex items-center gap-1.5 font-medium transition-transform duration-200 group-hover:translate-x-0.5"
                          style={{ color: project.accentColor }}
                        >
                          <span className="hidden sm:inline">
                            {project.platformSummary[lang]}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      {/* Real Live Web Screenshot */}
                      <div className="relative flex-1 overflow-hidden bg-obsidian">
                        <img
                          src={project.image}
                          alt={`${project.name} Web`}
                          className={`h-full w-full object-cover object-top transition-[filter] duration-300 ${
                            isFront ? "brightness-100" : "brightness-70"
                          }`}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: 3D Stacked Mobile iPhone Deck (prichard.hu exploded 3-layer stack!) */}
            <div className="hidden items-center justify-center lg:col-span-4 lg:flex">
              <div
                className="relative h-[440px] w-[260px]"
                style={{ perspective: "1100px" }}
              >
                {PROJECTS.map((project, idx) => {
                  const depth = cyclicDepth(idx, activeIdx);
                  const isFront = depth === 0;
                  const isVisibleStack = depth <= 2;
                  const isJustPassed = depth === TOTAL - 1;

                  // Exact prichard.hu-inspired 3-plane angled mobile cascade:
                  // Front phone angled slightly toward viewer; next 2 phones fan right & upward behind it
                  const x = isFront
                    ? -22
                    : depth === 1
                      ? 12
                      : depth === 2
                        ? 44
                        : isJustPassed
                          ? -56
                          : 62;
                  const y = isFront
                    ? 14
                    : depth === 1
                      ? -4
                      : depth === 2
                        ? -22
                        : isJustPassed
                          ? 28
                          : -30;
                  const scale = isFront
                    ? 1
                    : depth === 1
                      ? 0.93
                      : depth === 2
                        ? 0.86
                        : 0.8;
                  const opacity = isFront
                    ? 1
                    : depth === 1
                      ? 0.78
                      : depth === 2
                        ? 0.44
                        : 0;
                  const zIndex = isFront
                    ? 35
                    : depth === 1
                      ? 25
                      : depth === 2
                        ? 15
                        : 1;

                  return (
                    <motion.div
                      key={`mobile-${project.id}`}
                      initial={false}
                      animate={{
                        x,
                        y,
                        scale,
                        opacity,
                        rotateY: isFront ? -16 : -19,
                        rotateZ: isFront ? 0 : 1.2,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 205,
                        damping: 25,
                        mass: 0.85,
                      }}
                      style={{
                        zIndex,
                        pointerEvents: isVisibleStack ? "auto" : "none",
                        boxShadow: isFront
                          ? `0 30px 70px rgba(0,0,0,0.9), 0 0 40px ${project.accentColor}26`
                          : "0 18px 40px rgba(0,0,0,0.7)",
                      }}
                      onClick={() => {
                        if (isFront) {
                          onInspectProject(project);
                        } else {
                          onChangeActiveIdx(idx);
                        }
                      }}
                      className={`group absolute inset-0 cursor-pointer overflow-hidden rounded-[36px] border-[4px] bg-[#0b0d12] p-[5px] ${
                        isFront
                          ? "border-[#3c414f] hover:border-white/45"
                          : "border-[#252833]"
                      }`}
                    >
                      {/* Metallic iPhone inner screen bezel */}
                      <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-obsidian">
                        {/* Dynamic Island */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-2.5 left-1/2 z-20 h-4 w-16 -translate-x-1/2 rounded-full bg-black/95 ring-1 ring-white/10"
                        />

                        {/* Real 390x844 Mobile Screenshot of the SAME active project */}
                        <img
                          src={project.mobileImage}
                          alt={`${project.name} Mobile`}
                          style={
                            project.mobileObjectPosition
                              ? { objectPosition: project.mobileObjectPosition }
                              : undefined
                          }
                          className={`h-full w-full object-cover object-top transition-[filter] duration-300 ${
                            isFront ? "brightness-100" : "brightness-75"
                          }`}
                        />

                        {/* Subtle bottom mobile dock bar overlay with project name */}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent" />
                        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full border border-white/15 bg-obsidian/80 px-3 py-1.5 backdrop-blur-md">
                          <span className="truncate text-[11px] font-semibold text-aluminum">
                            {project.name}
                          </span>
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: project.accentColor }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Visual Thumbnail Scene Dock (Drives BOTH Web & Mobile 3D Stacks together) */}
        <div
          role="tablist"
          aria-label={UI_COPY.hero.stageHint[lang]}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {PROJECTS.map((project, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={project.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChangeActiveIdx(idx)}
                style={
                  active
                    ? {
                        borderColor: project.accentColor,
                        boxShadow: `0 12px 30px -10px ${project.accentColor}55`,
                      }
                    : undefined
                }
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border text-left transition-[transform,border-color,background-color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? "-translate-y-1 bg-carbon"
                    : "border-white/12 bg-carbon/65 backdrop-blur-md hover:-translate-y-0.5 hover:border-white/30"
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-obsidian">
                  <img
                    src={project.image}
                    alt=""
                    aria-hidden="true"
                    className={`h-full w-full object-cover object-top transition-[transform,opacity,filter] duration-400 ${
                      active
                        ? "scale-105 opacity-100 saturate-110"
                        : "opacity-55 saturate-50 group-hover:scale-105 group-hover:opacity-85 group-hover:saturate-100"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/30 to-transparent" />
                </div>

                <div className="relative px-3 pt-1.5 pb-3">
                  <div className="flex items-center justify-between gap-1">
                    <span className="type-sm truncate font-display font-bold text-aluminum">
                      {project.name}
                    </span>
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-200"
                      style={{
                        backgroundColor: project.accentColor,
                        opacity: active ? 1 : 0.35,
                      }}
                    />
                  </div>
                  <div className="type-sm truncate text-ash tabular-nums">
                    {project.year}
                  </div>
                </div>

                {active && (
                  <motion.div
                    key={`${project.id}-${paused ? "paused" : "play"}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: paused ? 0.25 : AUTOPLAY_MS / 1000,
                      ease: "linear",
                    }}
                    style={{
                      backgroundColor: project.accentColor,
                      transformOrigin: "left",
                    }}
                    className="absolute inset-x-0 bottom-0 h-[2.5px]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
