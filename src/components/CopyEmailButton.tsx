"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { PROFILE, type Lang } from "@/data/portfolio";

export function CopyEmailButton({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "error">("idle");
  const label = lang === "pt" ? "Copiar e-mail" : "Copy email";
  const copied = lang === "pt" ? "E-mail copiado" : "Email copied";

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyEmail() {
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-label={label}
        aria-disabled={status === "copying"}
        onClick={() => { if (status !== "copying") void copyEmail(); }}
        className={compact
          ? "type-sm inline-flex min-h-11 items-center gap-1.5 border border-white/18 bg-white/[0.04] px-3 text-aluminum/80 transition-colors hover:border-copper hover:text-copper"
          : "type-sm flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-aluminum transition-colors hover:bg-copper/15"}
      >
        {status === "copied" ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
        {status === "copied" ? copied : compact ? (lang === "pt" ? "Copiar" : "Copy") : label}
      </button>
      <div role="status" className={status === "error" ? "type-sm my-2 break-words text-aluminum" : "sr-only"}>
        {status === "copied" && copied}
        {status === "error" && (
          <>
            {lang === "pt" ? "Selecione e copie o endereço " : "Select and copy the address "}
            <span className="select-all font-medium">{PROFILE.email}</span>
          </>
        )}
      </div>
    </div>
  );
}
