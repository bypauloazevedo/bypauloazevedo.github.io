"use client";

import { useEffect, useState } from "react";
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

  // WCAG AA foreground contrast (white on deep purple/indigo, obsidian on light gold/cyan/coral/amber)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const fg = luminance < 0.52 ? "#ffffff" : "#08090b";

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
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(
    null
  );
  const [commandOpen, setCommandOpen] = useState(false);

  const activeAccentHex = PROJECTS[activeHeroIdx]?.accentColor ?? "#6F5BFF";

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
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <InteractiveAmbientCanvas accentHex={activeAccentHex} />
        <Navbar
          lang={lang}
          onChangeLang={setLang}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main className="relative z-10">
          <Hero3DStage
            lang={lang}
            activeIdx={activeHeroIdx}
            onChangeActiveIdx={setActiveHeroIdx}
            onInspectProject={(project) => setSelectedProject(project)}
          />
          <CinemaProjectsSection
            lang={lang}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
          />
          <ExperienceSection lang={lang} />
          <ContactFooter
            lang={lang}
            onToggleLang={() =>
              setLang((prev) => (prev === "pt" ? "en" : "pt"))
            }
          />
        </main>
        <CommandPalette
          open={commandOpen}
          lang={lang}
          onClose={() => setCommandOpen(false)}
          onToggleLang={() => setLang((prev) => (prev === "pt" ? "en" : "pt"))}
          onSelectProject={(project) => setSelectedProject(project)}
        />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
