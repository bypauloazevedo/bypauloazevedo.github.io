"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { PROJECTS, UI_COPY, type Lang, type ProjectCase } from "@/data/portfolio";

interface Hero3DStageProps {
  lang: Lang;
  activeIdx: number;
  onChangeActiveIdx: (idx: number) => void;
  onAutoAdvance: (idx: number) => void;
  dialogOpen: boolean;
  onExplore: () => void;
  onInspectProject: (project: ProjectCase) => void;
}

type ProjectStackProps = Pick<Hero3DStageProps, "lang" | "activeIdx" | "onChangeActiveIdx" | "onInspectProject"> & {
  phone?: boolean;
  reduceMotion: boolean;
};

const ROTATION_MS = 6500;

function ProjectStack({ lang, activeIdx, phone = false, reduceMotion, onChangeActiveIdx, onInspectProject }: ProjectStackProps) {
  const projects = PROJECTS.map((_, offset) => (activeIdx + offset) % PROJECTS.length)
    .filter((idx) => phone ? Boolean(PROJECTS[idx].mobileImage) : PROJECTS[idx].image !== PROJECTS[idx].mobileImage)
    .slice(0, 3);

  return (
    <div
      className={phone
        ? "relative mx-auto aspect-[390/844] w-[clamp(8.75rem,39vw,11.5rem)] lg:w-[clamp(10rem,16vw,13rem)]"
        : "relative mx-auto aspect-[16/10] w-[88%] max-w-3xl"}
      style={{ perspective: "1200px" }}
    >
      {projects.map((idx, depth) => {
        const project = PROJECTS[idx];
        const front = depth === 0;
        const caption = front
          ? UI_COPY.projects.openDetails[lang]
          : lang === "pt" ? "Selecionar projeto" : "Select project";
        const image = phone ? project.mobileImage : project.image;

        return (
          <motion.button
            key={project.id}
            type="button"
            aria-label={`${caption} · ${project.name}`}
            onClick={() => front ? onInspectProject(project) : onChangeActiveIdx(idx)}
            initial={false}
            animate={{
              x: `${depth * (phone ? 11 : 5)}%`,
              y: `${-depth * (phone ? 4 : 7)}%`,
              scale: 1 - depth * 0.045,
              rotateY: phone ? -12 : -3,
              opacity: 1 - depth * 0.15,
            }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 26 }}
            style={{
              zIndex: 3 - depth,
              transformOrigin: "bottom left",
              borderColor: front ? "rgba(255,255,255,0.26)" : `${project.accentColor}77`,
              boxShadow: front ? `0 20px 48px -15px #000, 0 0 28px ${project.accentColor}20` : "0 9px 24px -10px #000",
            }}
            className={`group absolute inset-0 flex cursor-pointer flex-col overflow-hidden bg-graphite text-left ${phone ? "rounded-[1.5rem] border-[3px] lg:rounded-[2rem]" : "rounded-xl border sm:rounded-2xl"}`}
          >
            {phone ? (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-1 bg-gradient-to-t from-black via-black/75 to-transparent px-3 pt-7 pb-2.5 text-xs font-semibold text-white">
                {project.name}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </span>
            ) : (
              <span className="flex w-full shrink-0 items-center gap-2 border-b border-white/10 bg-graphite px-3 py-1.5 text-sm font-semibold text-aluminum sm:px-4 sm:py-2.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: project.accentColor }} />
                <span className="min-w-0 truncate">{project.name}</span>
                <ArrowUpRight className="ml-auto h-4 w-4 shrink-0" />
              </span>
            )}
            {front || !phone ? (
              <motion.img
                key={front ? image : project.thumbnail}
                src={front ? image : project.thumbnail}
                alt=""
                loading="lazy"
                decoding="async"
                initial={front && !reduceMotion ? { opacity: 0.28, x: 8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-0 w-full flex-1 object-cover object-top"
              />
            ) : (
              <span className="h-full w-full" style={{ backgroundColor: `${project.accentColor}22` }} />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

export function Hero3DStage({
  lang,
  activeIdx,
  onChangeActiveIdx,
  onAutoAdvance,
  dialogOpen,
  onExplore,
  onInspectProject,
}: Hero3DStageProps) {
  const featured = PROJECTS[activeIdx];
  const nextProject = PROJECTS[(activeIdx + 1) % PROJECTS.length];
  const hasWide = featured.image !== featured.mobileImage;
  const hasPhone = Boolean(featured.mobileImage);
  const showBoth = hasWide && hasPhone;
  const heroRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [pageVisible, setPageVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const stackProps = { lang, activeIdx, reduceMotion, onChangeActiveIdx, onInspectProject };
  const rotating = inView && pageVisible && !reduceMotion && !dialogOpen && !paused && !hovered && !pressed && !keyboardFocused;
  const rawRotateY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rotateY = useSpring(rawRotateY, { stiffness: 105, damping: 22 });
  const rotateX = useSpring(rawRotateX, { stiffness: 105, damping: 22 });

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.2), { threshold: 0.2 });
    observer.observe(hero);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(preference.matches);
    const syncVisibility = () => setPageVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) {
        onAutoAdvance((activeIdx + 1) % PROJECTS.length);
      }
    }, ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [activeIdx, onAutoAdvance, rotating]);

  const rotationLabel = paused
    ? lang === "pt" ? "Retomar troca automática de projetos" : "Resume automatic project rotation"
    : lang === "pt" ? "Pausar troca automática de projetos" : "Pause automatic project rotation";

  return (
    <section
      ref={heroRef}
      id="topo"
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden pt-24 pb-10 md:pt-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[24%] left-[44%] h-[540px] w-[760px] -translate-x-1/2 rounded-full opacity-22 blur-[150px] transition-colors duration-700"
          style={{ backgroundColor: featured.accentColor }}
        />
        <div
          className="absolute -right-[4%] -bottom-24 h-[380px] w-[380px] rounded-full opacity-14 blur-[130px] transition-colors duration-700"
          style={{ backgroundColor: nextProject.accentColor }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-4 md:px-10 md:pt-8">
        <h1 className="max-w-5xl pb-1 font-display text-[clamp(2.35rem,5.4vw,5rem)] leading-[1.02] font-bold tracking-[-0.035em] text-aluminum">
          {UI_COPY.hero.headline[lang]}
        </h1>
        <div className="mt-6 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <p className="type-body max-w-[52ch] text-ash">{UI_COPY.hero.subheadline[lang]}</p>
          <div className="flex max-w-full items-center gap-2">
            <a
              href="#projetos"
              onClick={onExplore}
              className="group type-body inline-flex items-center gap-2.5 rounded-full bg-copper px-5 py-3.5 font-bold text-copper-fg transition-[transform,background-color,color] duration-200 hover:bg-copper-bright motion-safe:hover:scale-[1.03] sm:px-7"
            >
              <span>{UI_COPY.hero.cta[lang]}</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" />
            </a>
            {!reduceMotion && (
              <button
                type="button"
                aria-label={rotationLabel}
                title={rotationLabel}
                onClick={() => setPaused((value) => !value)}
                className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-aluminum transition-colors hover:border-white/50"
              >
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className="relative z-10 mx-auto mt-7 w-full max-w-7xl px-5 md:px-10"
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => { setHovered(false); setPressed(false); }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onFocus={(event) => setKeyboardFocused(event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false);
        }}
      >
        <div
          className="stage-3d"
          onPointerMove={(event) => {
            if (reduceMotion || event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            rawRotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * 8);
            rawRotateX.set(((event.clientY - rect.top) / rect.height - 0.5) * -5);
          }}
          onPointerLeave={() => {
            rawRotateY.set(0);
            rawRotateX.set(0);
          }}
        >
          <motion.div
            style={reduceMotion ? undefined : { rotateX, rotateY }}
            className="stage-3d-inner grid min-h-[19rem] items-center pt-5 sm:min-h-[24rem] lg:grid-cols-12 lg:gap-6 lg:pt-12"
          >
            {hasWide && (
              <div className={showBoth ? "hidden md:block lg:col-span-8" : "lg:col-span-10 lg:col-start-2"}>
                <ProjectStack {...stackProps} />
              </div>
            )}
            {hasPhone && (
              <div className={showBoth ? "md:hidden lg:col-span-4 lg:block" : "lg:col-span-12"}>
                <ProjectStack {...stackProps} phone />
              </div>
            )}
          </motion.div>
        </div>

        <div
          role="group"
          aria-label={UI_COPY.hero.stageHint[lang]}
          className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:mt-8 lg:grid-cols-6 lg:gap-3"
        >
          {PROJECTS.map((project, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={project.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeActiveIdx(idx)}
                style={active ? { borderColor: project.accentColor } : undefined}
                className={`group relative flex min-h-12 min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-xl border p-1.5 text-left transition-colors duration-200 lg:block lg:rounded-2xl lg:p-0 ${active ? "bg-carbon" : "border-white/12 bg-carbon/65 hover:border-white/35"}`}
              >
                <img
                  src={project.thumbnail}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`h-9 w-9 shrink-0 rounded-md object-cover object-top sm:w-12 lg:aspect-video lg:h-auto lg:w-full lg:rounded-none ${active ? "opacity-100" : "opacity-65 group-hover:opacity-90"}`}
                />
                <span className="block min-w-0 text-xs leading-tight font-semibold text-aluminum sm:text-sm lg:px-3 lg:py-2.5">
                  {project.name}
                  <span className="mt-0.5 hidden text-xs font-normal text-ash tabular-nums lg:block">{project.year[lang]}</span>
                </span>
                {active && rotating && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: ROTATION_MS / 1000, ease: "linear" }}
                    style={{ backgroundColor: project.accentColor }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left"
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
