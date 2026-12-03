"use client";

import { flushSync } from "react-dom";
import { ArrowUpRight, Globe, X } from "lucide-react";
import { PROFILE, PROJECTS, type Lang, type ProjectCase } from "@/data/portfolio";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { Modal } from "@/components/Modal";

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onToggleLang: () => void;
  onSelectProject: (project: ProjectCase) => void;
}

const actionClass = "type-sm flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-aluminum transition-colors duration-150 hover:bg-copper/15";

export function CommandPalette({
  open,
  lang,
  onClose,
  onToggleLang,
  onSelectProject,
}: CommandPaletteProps) {
  if (!open) return null;
  const title = lang === "pt" ? "Navegação rápida" : "Quick navigation";

  return (
    <Modal
      label={title}
      onClose={onClose}
      className="fixed inset-x-0 top-[min(6rem,8dvh)] mx-auto flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden rounded-2xl border border-white/15 bg-carbon p-0 text-aluminum shadow-2xl"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-2">
        <h2 className="type-sm font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === "pt" ? "Fechar navegação rápida" : "Close quick navigation"}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ash hover:text-aluminum"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="overflow-y-auto overscroll-contain p-3">
        <h3 className="type-sm px-3 py-1.5 font-semibold text-copper">
          {lang === "pt" ? "Projetos" : "Projects"}
        </h3>
        <div className="space-y-1">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                flushSync(onClose);
                onSelectProject(project);
              }}
              className={actionClass}
            >
              <span className="font-medium">{project.name}</span>
              <span className="text-ash">{project.year[lang]}</span>
            </button>
          ))}
        </div>

        <h3 className="type-sm mt-4 border-t border-white/10 px-3 pt-3 pb-1.5 font-semibold text-copper">
          {lang === "pt" ? "Ações" : "Actions"}
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onToggleLang();
              onClose();
            }}
            className={actionClass}
          >
            <span className="flex items-center gap-2.5">
              <Globe className="h-4 w-4" />
              {lang === "pt" ? "Mudar para inglês (EN)" : "Switch to Portuguese (PT)"}
            </span>
          </button>
          <CopyEmailButton lang={lang} />
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" onClick={onClose} className={actionClass}>
            <span>LinkedIn</span>
            <ArrowUpRight className="h-4 w-4 text-ash" />
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" onClick={onClose} className={actionClass}>
            <span>GitHub</span>
            <ArrowUpRight className="h-4 w-4 text-ash" />
          </a>
        </div>
      </div>
    </Modal>
  );
}
