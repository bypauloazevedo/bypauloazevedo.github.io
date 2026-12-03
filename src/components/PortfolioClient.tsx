"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { PROJECTS, type Lang, type ProjectCase } from "@/data/portfolio";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { InteractiveAmbientCanvas } from "@/components/InteractiveAmbientCanvas";
import { Navbar } from "@/components/Navbar";
import { Hero3DStage } from "@/components/Hero3DStage";
import { CinemaProjectsSection } from "@/components/CinemaProjectsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ContactFooter } from "@/components/ContactFooter";
import { CommandPalette } from "@/components/CommandPalette";

function computeThemeTokens(hex: string) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  // Brighter hover variant
  const br = Math.min(255, Math.round(r + (255 - r) * 0.2));
  const bg = Math.min(255, Math.round(g + (255 - g) * 0.2));
  const bb = Math.min(255, Math.round(b + (255 - b) * 0.2));
  const bright = `#${((1 << 24) + (br << 16) + (bg << 8) + bb).toString(16).slice(1)}`;

  const linear = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  const fg = luminance > 0.18 ? "#000000" : "#ffffff";

  return {
    hex,
    bright,
    fg,
    rgb: `${r}, ${g}, ${b}`,
  };
}

export function PortfolioClient() {
  const [lang, setLang] = useState<Lang>("pt");
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [selectionRequest, setSelectionRequest] = useState({ index: 0, revision: 0 });
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(
    null
  );
  const [navigation, setNavigation] = useState<"menu" | "commands" | null>(null);
  const caseOrigin = useRef<{ url: string; trigger: HTMLElement | null; scrollY: number } | null>(null);

  const activeAccentHex = PROJECTS[activeHeroIdx]?.accentColor ?? "#6F5BFF";

  function selectFromHero(index: number) {
    setActiveHeroIdx(index);
    setSelectionRequest((previous) => ({ index, revision: previous.revision + 1 }));
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("portfolio-language");
      if (saved === "en" || saved === "pt") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  function changeLang(next: Lang) {
    setLang(next);
    try {
      localStorage.setItem("portfolio-language", next);
    } catch {}
  }

  const toggleLang = () => changeLang(lang === "pt" ? "en" : "pt");
  const setMobileOpen = useCallback((open: boolean) => {
    setNavigation((current) => open ? "menu" : current === "menu" ? null : current);
  }, []);

  useEffect(() => {
    function readCaseLink(event?: HashChangeEvent) {
      const index = PROJECTS.findIndex((project) => location.hash === `#projeto/${project.id}`);
      setSelectedProject(PROJECTS[index] ?? null);
      if (index >= 0) {
        setNavigation(null);
        setActiveHeroIdx(index);
        setSelectionRequest((previous) => ({ index, revision: previous.revision + 1 }));
        if (!caseOrigin.current || !history.state?.portfolioCase) document.getElementById("projetos")?.scrollIntoView();
      } else {
        const origin = caseOrigin.current;
        if (event && new URL(event.oldURL).hash.startsWith("#projeto/") && origin?.url === location.href) {
          requestAnimationFrame(() => {
            window.scrollTo({ top: origin.scrollY, behavior: "instant" });
            if (origin.trigger?.isConnected) origin.trigger.focus({ preventScroll: true });
          });
        }
      }
    }
    readCaseLink();
    window.addEventListener("hashchange", readCaseLink);
    return () => window.removeEventListener("hashchange", readCaseLink);
  }, []);

  function showCase(project: ProjectCase | null) {
    if (project) {
      const hash = `#projeto/${project.id}`;
      if (location.hash !== hash) {
        caseOrigin.current = {
          url: location.href,
          trigger: document.activeElement instanceof HTMLElement ? document.activeElement : null,
          scrollY: window.scrollY,
        };
        history.pushState({ ...history.state, portfolioCase: true }, "", hash);
      }
    } else if (location.hash.startsWith("#projeto/")) {
      if (caseOrigin.current && history.state?.portfolioCase) history.back();
      else {
        history.replaceState({ ...history.state, portfolioCase: false }, "", "#projetos");
        requestAnimationFrame(() => {
          const section = document.getElementById("projetos");
          section?.focus({ preventScroll: true });
          section?.scrollIntoView({ behavior: "instant" });
        });
      }
    }
    setSelectedProject(project);
  }

  // Sync global CSS accent variables across the ENTIRE page whenever the selected project changes
  useEffect(() => {
    const tokens = computeThemeTokens(activeAccentHex);
    const root = document.documentElement;
    root.style.setProperty("--accent", tokens.hex);
    root.style.setProperty("--accent-bright", tokens.bright);
    root.style.setProperty("--accent-fg", tokens.fg);
    root.style.setProperty("--accent-rgb", tokens.rgb);
  }, [activeAccentHex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (e.repeat || (document.querySelector("dialog[open]") && navigation !== "commands")) return;
        setNavigation(navigation === "commands" ? null : "commands");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigation]);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <InteractiveAmbientCanvas accentHex={activeAccentHex} />
        <a className="skip-link" href="#conteudo">{lang === "pt" ? "Pular para o conteúdo" : "Skip to content"}</a>
        <Navbar
          lang={lang}
          onChangeLang={changeLang}
          onOpenCommand={() => setNavigation("commands")}
          mobileOpen={navigation === "menu"}
          setMobileOpen={setMobileOpen}
        />
        <main id="conteudo" tabIndex={-1} className="relative z-10">
          <Hero3DStage
            lang={lang}
            activeIdx={activeHeroIdx}
            onChangeActiveIdx={selectFromHero}
            onAutoAdvance={setActiveHeroIdx}
            dialogOpen={selectedProject !== null || navigation !== null}
            onExplore={() => selectFromHero(activeHeroIdx)}
            onInspectProject={showCase}
          />
          <CinemaProjectsSection
            lang={lang}
            selectionRequest={selectionRequest}
            selectedProject={selectedProject}
            onSelectProject={showCase}
          />
          <ExperienceSection lang={lang} />
          <ContactFooter
            lang={lang}
            onToggleLang={toggleLang}
          />
        </main>
        <CommandPalette
          open={navigation === "commands"}
          lang={lang}
          onClose={() => setNavigation(null)}
          onToggleLang={toggleLang}
          onSelectProject={showCase}
        />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
