"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Languages,
  Linkedin,
} from "lucide-react";
import { PROFILE, type Lang } from "@/data/portfolio";

interface ContactFooterProps {
  lang: Lang;
  onToggleLang: () => void;
}

export function ContactFooter({ lang, onToggleLang }: ContactFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="contato"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#07090d]"
    >
      {/* Full-Viewport Deep Atmospheric Gradient synced to active project theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
        style={{
          background:
            "radial-gradient(circle at 12% 88%, rgba(var(--accent-rgb), 0.3) 0%, rgba(var(--accent-rgb), 0.1) 42%, rgba(7, 9, 13, 0.92) 78%)",
        }}
      />

      {/* Full-Width Architectural Vertical Column Grid (Spans 100% viewport width!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid w-full grid-cols-4 md:grid-cols-8"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-full border-r border-white/[0.05]" />
        ))}
      </div>

      {/* Top Row: Full-Width Edge-to-Edge Proportions */}
      <div className="relative z-10 w-full px-6 pt-24 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Left Column */}
          <div>
            <h2 className="font-display text-[clamp(2.8rem,5.8vw,5.6rem)] leading-[0.95] font-bold tracking-[-0.035em] text-aluminum">
              {lang === "pt"
                ? "Tem um projeto em mente?"
                : "Have something in mind?"}
            </h2>

            <p className="type-body mt-7 max-w-[46ch] text-aluminum/80">
              {lang === "pt"
                ? "Me conte sobre o seu produto, desafio técnico ou oportunidade."
                : "Tell me about your project and what you need help with."}
            </p>

            {/* Direct Underlined Email + Copy */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <a
                href={`mailto:${PROFILE.email}`}
                className="font-display text-lg font-medium text-aluminum underline decoration-white/50 underline-offset-8 transition-colors duration-200 hover:text-copper hover:decoration-copper sm:text-xl"
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={lang === "pt" ? "Copiar e-mail" : "Copy email"}
                className="type-sm inline-flex cursor-pointer items-center gap-1.5 border border-white/18 bg-white/[0.04] px-3 py-1.5 text-aluminum/80 transition-colors duration-200 hover:border-copper hover:text-copper"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-copper" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>
                  {copied
                    ? lang === "pt"
                      ? "Copiado"
                      : "Copied"
                    : lang === "pt"
                      ? "Copiar"
                      : "Copy"}
                </span>
              </button>
            </div>

            {/* Vertical Architectural Square Icon Stack */}
            <div className="mt-8 flex flex-row gap-3 md:flex-col">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-12 w-12 items-center justify-center border border-white/18 bg-white/[0.03] text-aluminum/85 transition-[border-color,background-color,color] duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-12 w-12 items-center justify-center border border-white/18 bg-white/[0.03] text-aluminum/85 transition-[border-color,background-color,color] duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
              >
                <Github className="h-5 w-5" />
              </a>
              <button
                type="button"
                onClick={onToggleLang}
                aria-label={
                  lang === "pt"
                    ? "Alternar idioma para Inglês"
                    : "Switch language to Portuguese"
                }
                title={lang === "pt" ? "Switch to EN" : "Mudar para PT"}
                className="flex h-12 w-12 cursor-pointer items-center justify-center border border-white/18 bg-white/[0.03] text-aluminum/85 transition-[border-color,background-color,color] duration-200 hover:border-copper hover:bg-copper hover:text-copper-fg"
              >
                <Languages className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right Crisp Full-Presence CTA */}
          <div className="md:pt-2">
            <a
              href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                lang === "pt"
                  ? "Contato via Portfólio — Paulo Azevedo"
                  : "Project Inquiry — Paulo Azevedo"
              )}`}
              style={{
                boxShadow: "0 16px 42px rgba(var(--accent-rgb), 0.34)",
              }}
              className="group type-body inline-flex items-center gap-3.5 bg-copper px-8 py-4 font-bold text-copper-fg transition-[background-color,color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-copper-bright"
            >
              <span>
                {lang === "pt" ? "Iniciar um projeto" : "Start a project"}
              </span>
              <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Monumental Scalable Wordmark (Always fills 100% of available screen width!) */}
      <div className="relative z-10 my-8 w-full px-4 md:px-10">
        <svg
          viewBox="0 0 1200 215"
          aria-hidden="true"
          className="h-auto w-full select-none overflow-visible"
        >
          <text
            x="600"
            y="182"
            textAnchor="middle"
            textLength="1160"
            lengthAdjust="spacingAndGlyphs"
            fill="rgba(236, 238, 242, 0.94)"
            fontFamily="var(--font-display-face), system-ui, sans-serif"
            fontWeight="700"
            fontStyle="italic"
            fontSize="210"
          >
            PAULO AZEVEDO
          </text>
        </svg>
      </div>

      {/* Full-Width Bottom Legal & Links Strip */}
      <div className="relative z-10 w-full border-t border-white/10 px-6 py-6 md:px-12 lg:px-16">
        <div className="type-sm flex flex-col items-center justify-between gap-4 text-aluminum/75 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {PROFILE.name}
          </span>

          <div className="flex items-center gap-8">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-copper"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-copper"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <span>{PROFILE.location[lang]}</span>
        </div>
      </div>
    </footer>
  );
}
