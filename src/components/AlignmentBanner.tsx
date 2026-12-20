import React, { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import type { CampaignAlignment } from "../types";

interface AlignmentBannerProps {
  alignment: CampaignAlignment | null;
  aligning: boolean;
}

export function AlignmentBanner({ alignment, aligning }: AlignmentBannerProps) {
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (alignment) setExpanded(true);
  }, [alignment]);

  if (aligning) {
    return (
      <section className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-panel)] p-5">
        <div className="flex items-center gap-3 text-[14px] font-medium text-[var(--ink-primary)]">
          <Layers className="h-4 w-4 text-[var(--accent)] animate-pulse" />
          <span>Stacey y el equipo están acordando el Plan Maestro (marcas, paleta, paquetes y precios) antes de producir...</span>
        </div>
      </section>
    );
  }

  if (!alignment) return null;

  return (
    <section className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[12px] text-[var(--ink-muted)]">
            Plan maestro alineado · {alignment.mode === "internal" ? "Estrategia interna" : "Prospección de clientes"} · {alignment.updatedAt}
          </p>
          <h3
            className="mt-0.5 text-lg font-semibold tracking-tight text-[var(--ink-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {alignment.headline}
          </h3>
          <p className="mt-1 text-[13.5px] text-[var(--ink-muted)] max-w-3xl">
            {alignment.unifiedPromise}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-lg border border-[var(--line-subtle)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {expanded ? "Contraer" : "Ver acuerdos"}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-[var(--line-subtle)] pt-4">
          {/* Unified Packages */}
          {alignment.packages?.length > 0 && (
            <div>
              <h4 className="text-[12px] font-semibold text-[var(--ink-muted)] mb-2.5">
                Paquetes y precios acordados por todo el equipo
              </h4>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {alignment.packages.map((pkg, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-3.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-[14px] text-[var(--ink-primary)]">{pkg.name}</span>
                      <span className="font-mono text-[13.5px] font-semibold text-[var(--accent)] tabular-nums whitespace-nowrap">
                        {pkg.price}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--ink-muted)]">{pkg.includes}</p>
                    <p className="mt-1.5 text-[11.5px] text-[var(--ink-muted)]">Para: {pkg.idealFor}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Aligned Niche Brands (used identically by Wanda, Vera, Marco, Wendy) */}
          {alignment.mode === "client" && alignment.nicheProfiles?.length > 0 && (
            <div>
              <h4 className="text-[12px] font-semibold text-[var(--ink-muted)] mb-2.5">
                Marcas demo e identidad visual (sincronizado entre Web, Video y Publicidad)
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {alignment.nicheProfiles.map((np, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--ink-muted)]">{np.niche}</div>
                        <div className="truncate font-semibold text-[14px] text-[var(--ink-primary)]">
                          {np.brandName}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0" aria-label="Paleta visual">
                        <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: np.primaryHex }} />
                        <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: np.secondaryHex }} />
                        <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: np.accentHex }} />
                      </div>
                    </div>
                    <p className="text-[12.5px] italic text-[var(--ink-muted)]">“{np.tagline}”</p>
                    <p className="text-[12px] text-[var(--ink-primary)]">
                      Oferta estrella: <span className="text-[var(--ink-muted)]">{np.flagshipOffer}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Internal Company Priorities */}
          {alignment.internalPriorities?.length > 0 && (
            <div className="text-[13px] text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink-primary)]">Prioridades acordadas: </span>
              {alignment.internalPriorities.join(" · ")}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
