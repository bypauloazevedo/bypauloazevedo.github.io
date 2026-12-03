"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { easeInOut, motion } from "framer-motion";
import Lenis from "lenis";
import { Briefcase, FolderKanban, GraduationCap, Mail, Menu, X } from "lucide-react";
import { PROFILE, UI_COPY, type Lang } from "@/data/portfolio";
import { Modal } from "@/components/Modal";
import { cn } from "@/lib/utils";

interface NavbarProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onOpenCommand: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const links = [
  { id: "projetos", label: UI_COPY.nav.projects, icon: FolderKanban },
  { id: "trajetoria", label: UI_COPY.nav.experience, icon: Briefcase },
  { id: "formacao", label: UI_COPY.nav.education, icon: GraduationCap },
  { id: "contato", label: UI_COPY.nav.contact, icon: Mail },
];

export function Navbar({ lang, onChangeLang, onOpenCommand, mobileOpen, setMobileOpen }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("topo");
  const [shortcut, setShortcut] = useState("Ctrl+K");
  const navTitle = lang === "pt" ? "Navegação principal" : "Main navigation";
  const commandTitle = lang === "pt" ? "Navegação rápida" : "Quick navigation";

  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? "⌘K" : "Ctrl+K");
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onBreakpoint = () => { if (desktop.matches) setMobileOpen(false); };
    const sections = links.map(({ id }) => document.getElementById(id)).reverse();
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
      const section = sections.find((el) => el && el.getBoundingClientRect().top <= window.innerHeight * 0.35);
      setActiveId(section?.id ?? "topo");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [setMobileOpen]);

  function followSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    if (mobileOpen) flushSync(() => setMobileOpen(false));
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    const scroll = Lenis.get(document.documentElement);
    if (scroll) {
      scroll.scrollTo(section, { duration: 0.9, easing: easeInOut });
    } else {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    }
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-2 sm:top-4 sm:px-4">
        <div
          className={cn(
            "pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-1 rounded-full border px-2 py-1 backdrop-blur-2xl transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:w-auto lg:gap-3 lg:px-3.5",
            scrolled
              ? "border-white/18 bg-obsidian/84 shadow-[0_18px_50px_rgba(0,0,0,0.75)]"
              : "border-white/12 bg-carbon/72 shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
          )}
        >
          <a
            href="#topo"
            onClick={(event) => followSection(event, "topo")}
            aria-current={activeId === "topo" ? "location" : undefined}
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-full px-1.5 font-display text-base font-bold tracking-[-0.03em] text-aluminum transition-opacity duration-200 hover:opacity-85 sm:px-3 sm:text-lg"
          >
            <span>{PROFILE.name}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-copper" />
          </a>

          <div aria-hidden="true" className="hidden h-5 w-px bg-white/12 lg:block" />
          <nav aria-label={navTitle} className="hidden items-center gap-1 lg:flex">
            {links.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => followSection(event, item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "type-sm relative inline-flex min-h-11 items-center rounded-full px-3.5 font-medium transition-colors duration-200",
                    isActive ? "font-semibold text-copper-fg" : "text-aluminum/75 hover:text-aluminum"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="floatingDockPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-copper"
                    />
                  )}
                  <span className="relative z-10">{item.label[lang]}</span>
                </a>
              );
            })}
          </nav>
          <div aria-hidden="true" className="hidden h-5 w-px bg-white/12 lg:block" />

          <div className="flex items-center gap-1 sm:gap-2">
            <div
              role="group"
              aria-label={lang === "pt" ? "Selecionar idioma" : "Select language"}
              className="inline-flex rounded-full border border-white/12 bg-obsidian/80 p-0.5"
            >
              {(["pt", "en"] as const).map((code) => (
                <button
                  key={code}
                  lang={code}
                  aria-label={code === "pt" ? "Português" : "English"}
                  aria-pressed={lang === code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={cn(
                    "type-sm h-11 min-w-11 rounded-full px-2 font-semibold uppercase transition-[background-color,color] duration-200",
                    lang === code ? "bg-white/15 text-aluminum" : "text-ash hover:text-aluminum"
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onOpenCommand}
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              aria-label={commandTitle}
              title={`${commandTitle} (${shortcut})`}
              className="type-sm hidden min-h-11 items-center gap-1.5 rounded-full border border-white/12 bg-obsidian/75 px-3 font-medium text-aluminum/85 transition-colors hover:border-copper hover:text-copper lg:inline-flex"
            >
              <kbd>{shortcut}</kbd>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={lang === "pt" ? "Abrir menu" : "Open menu"}
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian/80 text-aluminum lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <Modal
          label={navTitle}
          onClose={() => setMobileOpen(false)}
          className="fixed inset-x-0 top-auto bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-carbon p-4 text-aluminum shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-display font-semibold">Menu</h2>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={lang === "pt" ? "Fechar menu" : "Close menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label={navTitle} className="grid grid-cols-2 gap-2">
            {links.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(event) => followSection(event, id)}
                aria-current={activeId === id ? "location" : undefined}
                className={cn(
                  "type-sm flex min-h-11 items-center gap-2 rounded-2xl border px-3.5 py-2 font-medium transition-colors",
                  activeId === id ? "border-copper/60 bg-copper/15 text-aluminum" : "border-white/10 bg-white/[0.04] text-aluminum hover:border-copper/40"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label[lang]}</span>
              </a>
            ))}
          </nav>
        </Modal>
      )}
    </>
  );
}
