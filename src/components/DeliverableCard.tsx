import React, { useState } from "react";
import {
  Copy,
  Check,
  Download,
  Eye,
  Monitor,
  Smartphone,
  Star,
  Film,
  MessageCircle,
  RefreshCw,
  Volume2,
  Square,
} from "lucide-react";
import { EMPLOYEE_MAP } from "../data/employees";
import type { Deliverable, EmployeeId } from "../types";
import { RichMarkdown } from "../utils/markdown";
import { CharacterAvatar } from "./CharacterAvatar";

interface DeliverableCardProps {
  deliverable: Deliverable;
  revising: boolean;
  producingReel: boolean;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onSpeak: (key: string, empId: EmployeeId, text: string) => void;
  onToggleApprove: (key: string) => void;
  onChatWith: (employeeId: EmployeeId) => void;
  onRevise: (key: string, feedback: string) => void;
  onProduceReel: (deliverable: Deliverable) => void;
}

export function DeliverableCard({
  deliverable,
  revising,
  producingReel,
  playingVoiceKey,
  loadingVoiceKey,
  onSpeak,
  onToggleApprove,
  onChatWith,
  onRevise,
  onProduceReel,
}: DeliverableCardProps) {
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(Boolean(deliverable.html && deliverable.done));
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [reviseOpen, setReviseOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showRawHtml, setShowRawHtml] = useState(false);

  const emp = EMPLOYEE_MAP[deliverable.employeeId];
  const voiceKey = `deliv-${deliverable.key}`;
  const isPlaying = playingVoiceKey === voiceKey;
  const isVoiceLoading = loadingVoiceKey === voiceKey;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(deliverable.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const ext = deliverable.html ? ".html" : ".md";
    const safeName = `${deliverable.employeeName}_${deliverable.role}${deliverable.niche ? `_${deliverable.niche}` : ""}`.replace(
      /[^\wáéíóúñ]+/gi,
      "_"
    );
    const mime = deliverable.html ? "text/html;charset=utf-8" : "text/markdown;charset=utf-8";
    const blob = new Blob([deliverable.content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName + ext;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = feedback.trim();
    if (!trimmed || revising) return;
    onRevise(deliverable.key, trimmed);
    setFeedback("");
    setReviseOpen(false);
  };

  return (
    <article
      id={`deliv-${deliverable.key}`}
      className={`rounded-2xl border bg-[var(--surface-panel)] p-5 transition-colors ${
        deliverable.approved
          ? "border-emerald-600/50 dark:border-emerald-400/50"
          : "border-[var(--line-subtle)]"
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-subtle)] pb-3.5">
        <div className="flex items-center gap-3 min-w-0">
          {emp && <CharacterAvatar employee={emp} bustOnly size="sm" />}
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-semibold tracking-tight text-[var(--ink-primary)] truncate">
              {deliverable.employeeName} · {deliverable.role}
              {deliverable.niche ? ` · ${deliverable.niche}` : ""}
            </h3>
            <p className="text-[12px] text-[var(--ink-muted)] tabular-nums truncate">
              {deliverable.error
                ? "Error al generar"
                : !deliverable.done
                  ? "Escribiendo en vivo..."
                  : [
                      deliverable.mode === "internal" ? "Empresa interna" : "Cliente",
                      deliverable.alignedBrand ? `Marca: ${deliverable.alignedBrand}` : null,
                      deliverable.approved ? "Aprobada" : "Entregado",
                      deliverable.updatedAt,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
            </p>
          </div>
        </div>

        {/* Actions */}
        {deliverable.done && !deliverable.error && (
          <div className="flex flex-wrap items-center gap-1.5">
            {!deliverable.html && (
              <button
                type="button"
                onClick={() => onSpeak(voiceKey, deliverable.employeeId, deliverable.content.slice(0, 620))}
                disabled={isVoiceLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {isPlaying ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
                {isVoiceLoading ? "Voz..." : isPlaying ? "Detener" : "Escuchar"}
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copiado" : "Copiar"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar
            </button>
            {deliverable.html && (
              <button
                type="button"
                onClick={() => setPreviewOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewOpen
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "border-[var(--line-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                {previewOpen ? "Ocultar web" : "Vista previa"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setReviseOpen((v) => !v)}
              disabled={revising}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${revising ? "animate-spin" : ""}`} />
              Pedir cambios
            </button>
            <button
              type="button"
              onClick={() => onChatWith(deliverable.employeeId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Hablar
            </button>
            <button
              type="button"
              onClick={() => onToggleApprove(deliverable.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                deliverable.approved
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-[var(--line-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${deliverable.approved ? "fill-white" : ""}`} />
              {deliverable.approved ? "Aprobada" : "Aprobar"}
            </button>
          </div>
        )}
      </div>

      {/* Inline Revision Input */}
      {reviseOpen && (
        <form onSubmit={handleSubmitRevision} className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[var(--surface-canvas)] p-3 border border-[var(--line-subtle)]">
          <input
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={`¿Qué ajuste le pides a ${deliverable.employeeName}? Ej: hazlo más corto y enfoca en WhatsApp`}
            className="flex-1 min-w-[200px] rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-panel)] px-3 py-2 text-[13.5px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!feedback.trim() || revising}
            className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Aplicar cambios
          </button>
        </form>
      )}

      {/* Content */}
      <div className="mt-3.5">
        {deliverable.error ? (
          <div className="rounded-xl border border-red-400/40 bg-red-500/8 p-3.5 text-[13.5px] text-red-700 dark:text-red-300">
            {deliverable.error}
          </div>
        ) : deliverable.html ? (
          <div className="space-y-3">
            {!previewOpen && deliverable.done && (
              <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--ink-muted)]">
                <span>Sitio web demo completo generado en un solo archivo HTML.</span>
                <button
                  type="button"
                  onClick={() => setShowRawHtml((v) => !v)}
                  className="text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {showRawHtml ? "Ocultar código" : "Ver código HTML"}
                </button>
              </div>
            )}

            {(showRawHtml || !deliverable.done) && (
              <pre className="office-scroll max-h-[260px] overflow-auto rounded-xl border border-[var(--line-subtle)] bg-[#14131a] p-3.5 font-mono text-[12px] leading-relaxed text-[#e6e1f2]">
                {deliverable.content}
              </pre>
            )}

            {previewOpen && deliverable.done && (
              <div className="space-y-2">
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("desktop")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                      previewMode === "desktop"
                        ? "bg-[var(--surface-subtle)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Escritorio
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("mobile")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                      previewMode === "mobile"
                        ? "bg-[var(--surface-subtle)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Móvil
                  </button>
                </div>
                <div className="flex justify-center rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-2">
                  <iframe
                    title={`Vista previa web ${deliverable.niche || ""}`}
                    sandbox=""
                    srcDoc={deliverable.content}
                    className={`h-[420px] rounded-lg border border-[var(--line-subtle)] bg-white transition-all ${
                      previewMode === "mobile" ? "w-[360px] max-w-full" : "w-full"
                    }`}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="office-scroll max-h-[380px] overflow-y-auto pr-1">
            <RichMarkdown content={deliverable.content} />
          </div>
        )}

        {/* Grounded Web Sources consulted by this employee */}
        {deliverable.sources && deliverable.sources.length > 0 && (
          <div className="mt-4 border-t border-[var(--line-subtle)] pt-3">
            <div className="text-[11.5px] font-semibold text-[var(--ink-muted)] mb-1.5">
              Fuentes consultadas en Internet
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {deliverable.sources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] font-medium text-[var(--accent)] hover:underline max-w-[260px] truncate"
                >
                  {src.title || src.url.replace(/^https?:\/\//, "")}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Vera's real animated 9:16 video reel generator CTA */}
        {deliverable.employeeId === "vid" && deliverable.done && !deliverable.error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line-subtle)] pt-3.5">
            <p className="text-[13px] text-[var(--ink-muted)]">
              Convierte este guion en un reel vertical 9:16 animado y descargable para enseñar a tu cliente.
            </p>
            <button
              type="button"
              onClick={() => onProduceReel(deliverable)}
              disabled={producingReel}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Film className="h-4 w-4" />
              {producingReel ? "Vera está montando el reel..." : "Producir reel demo 9:16"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
