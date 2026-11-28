"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Command,
  FolderKanban,
  GraduationCap,
  Layers,
  Mail,
  X,
} from "lucide-react";
import { PROFILE, UI_COPY, type Lang } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface NavbarProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onOpenCommand: () => void;
}

export function Navbar({ lang, onChangeLang, onOpenCommand }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("topo");

  const links = [
    { id: "projetos", href: "#projetos", label: UI_COPY.nav.projects[lang], icon: FolderKanban },
    { id: "trajetoria", href: "#trajetoria", label: UI_COPY.nav.experience[lang], icon: Briefcase },
    { id: "formacao", href: "#formacao", label: UI_COPY.nav.education[lang], icon: GraduationCap },
    { id: "contato", href: "#contato", label: UI_COPY.nav.contact[lang], icon: Mail },
  ];

  useEffect(() => {
    const ids = ["projetos", "trajetoria", "formacao", "contato"];
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
      const pos = window.scrollY + window.innerHeight * 0.35;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= pos) {
          setActiveId(ids[i]);
          return;
        }
      }
      setActiveId("topo");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Floating Glass Dock Header */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <div
          className={cn(
            "pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-2 rounded-full border px-3 py-2 backdrop-blur-2xl transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:w-auto md:gap-3 md:px-3.5",
            scrolled
              ? "border-white/18 bg-obsidian/84 shadow-[0_18px_50px_rgba(0,0,0,0.75)]"
              : "border-white/12 bg-carbon/72 shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
          )}
        >
          {/* Brand Wordmark inside the Dock */}
          <a
            href="#topo"
            className="flex shrink-0 items-center gap-2 rounded-full px-3 py-1 font-display text-base font-bold tracking-[-0.03em] text-aluminum transition-opacity duration-200 hover:opacity-85 sm:text-lg"
          >
            <span>{PROFILE.name}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-copper" />
          </a>

          <div
            aria-hidden="true"
            className="hidden h-5 w-[1px] bg-white/12 md:block"
          />

          {/* Desktop Navigation Pills with Sliding Active Highlight */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 md:flex"
          >
            {links.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "type-sm relative rounded-full px-3.5 py-1.5 font-medium transition-colors duration-200",
                    isActive
                      ? "text-copper-fg font-semibold"
                      : "text-aluminum/75 hover:text-aluminum"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="floatingDockPill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-copper"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div
            aria-hidden="true"
            className="hidden h-5 w-[1px] bg-white/12 md:block"
          />

          {/* Right Dock Actions */}
          <div className="flex items-center gap-2">
            {/* Compact Connected PT/EN Switch */}
            <div
              role="radiogroup"
              aria-label="Selecionar idioma"
              className="inline-flex rounded-full border border-white/12 bg-obsidian/80 p-0.5"
            >
              {(["pt", "en"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    role="radio"
                    aria-checked={active}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={cn(
                      "type-sm rounded-full px-2.5 py-1 font-semibold uppercase transition-[background-color,color] duration-200",
                      active
                        ? "bg-white/15 text-aluminum"
                        : "text-ash hover:text-aluminum"
                    )}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {/* Ctrl K Trigger */}
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label={UI_COPY.nav.quickNav[lang]}
              className="type-sm hidden items-center gap-1.5 rounded-full border border-white/12 bg-obsidian/75 px-3 py-1.5 font-medium text-aluminum/85 transition-[border-color,color] duration-200 hover:border-copper hover:text-copper md:inline-flex"
            >
              <Command className="h-3.5 w-3.5 text-copper" />
              <span>K</span>
            </button>

            {/* Mobile Sheet Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-200 md:hidden",
                mobileOpen
                  ? "border-copper bg-copper text-copper-fg"
                  : "border-white/15 bg-obsidian/80 text-aluminum"
              )}
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Layers className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Bottom Glass Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 md:hidden"
            />
            <motion.nav
              aria-label="Menu mobile"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-4 bottom-4 z-50 rounded-3xl border border-white/15 bg-obsidian/88 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
            >
              <div className="grid grid-cols-2 gap-2">
                {links.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "type-sm flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 font-medium transition-colors duration-200",
                        isActive
                          ? "border-copper/60 bg-copper/15 text-copper"
                          : "border-white/10 bg-white/[0.04] text-aluminum hover:border-copper/40"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-copper" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
