"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Copy, Globe, X } from "lucide-react";
import {
  PROFILE,
  PROJECTS,
  type Lang,
  type ProjectCase,
} from "@/data/portfolio";

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onToggleLang: () => void;
  onSelectProject: (project: ProjectCase) => void;
}

export function CommandPalette({
  open,
  lang,
  onClose,
  onToggleLang,
  onSelectProject,
}: CommandPaletteProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[220] flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-md"
        >
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-carbon shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <span className="type-sm font-semibold text-aluminum">
                {lang === "pt" ? "Navegação rápida" : "Quick navigation"}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar navegação rápida"
                className="text-ash transition-colors duration-200 hover:text-aluminum"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-3">
              <div className="type-sm px-3 py-1.5 font-semibold text-copper">
                {lang === "pt" ? "Projetos" : "Projects"}
              </div>
              <div className="space-y-1">
                {PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(project);
                      onClose();
                    }}
                    className="type-sm flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15"
                  >
                    <span className="font-medium">{project.name}</span>
                    <span className="text-ash">{project.year}</span>
                  </button>
                ))}
              </div>

              <div className="type-sm mt-4 border-t border-white/10 px-3 pt-3 pb-1.5 font-semibold text-copper">
                {lang === "pt" ? "Ações" : "Actions"}
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onToggleLang();
                    onClose();
                  }}
                  className="type-sm flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15"
                >
                  <span className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 text-copper" />
                    <span>
                      {lang === "pt"
                        ? "Alternar idioma para Inglês (EN)"
                        : "Switch language to Portuguese (PT)"}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(PROFILE.email);
                    onClose();
                  }}
                  className="type-sm flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15"
                >
                  <span className="flex items-center gap-2.5">
                    <Copy className="h-4 w-4 text-copper" />
                    <span>
                      {lang === "pt"
                        ? `Copiar ${PROFILE.email}`
                        : `Copy ${PROFILE.email}`}
                    </span>
                  </span>
                </button>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="type-sm flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4 text-ash" />
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="type-sm flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-4 w-4 text-ash" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
