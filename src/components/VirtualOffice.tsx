import React from "react";
import { Coffee, Users, Sparkles } from "lucide-react";
import { EMPLOYEES, ZONE_LABELS } from "../data/employees";
import type { EmployeeConfig, EmployeeId, RuntimeEmployee } from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface VirtualOfficeProps {
  agencyName: string;
  nightMode: boolean;
  employeesState: Record<EmployeeId, RuntimeEmployee>;
  selectedId: EmployeeId | null;
  onSelectEmployee: (id: EmployeeId) => void;
  onTriggerHuddle: () => void;
  huddleLoading: boolean;
}

function DeskProp({ prop, color }: { prop: EmployeeConfig["appearance"]["prop"]; color: string }) {
  if (prop === "dual") {
    return (
      <div className="flex items-end gap-0.5">
        <div className="h-[18px] w-[22px] rounded-[2px] border border-[#4a4f61] bg-[#161923]" />
        <div className="h-[18px] w-[22px] rounded-[2px] border border-[#4a4f61] bg-[#161923]" />
      </div>
    );
  }
  if (prop === "sketchbook") {
    return <div className="h-[7px] w-[14px] rounded-[1px] bg-amber-300 shadow-sm border border-amber-500/40" />;
  }
  if (prop === "camera") {
    return (
      <div className="flex items-center gap-0.5">
        <div className="h-[7px] w-[10px] rounded-[2px] bg-[#2a2730] border border-[#524b5f]" />
        <div className="h-[4px] w-[3px] rounded-r-[1px] bg-[#484152]" />
      </div>
    );
  }
  if (prop === "phone") {
    return <div className="h-[11px] w-[6px] rounded-[1.5px] bg-[#1d2028] border border-emerald-400/70" />;
  }
  if (prop === "books") {
    return (
      <div className="flex flex-col gap-[1px]">
        <div className="h-[3.5px] w-[13px] rounded-[1px] bg-violet-700" />
        <div className="h-[3.5px] w-[15px] rounded-[1px] bg-amber-800" />
      </div>
    );
  }
  if (prop === "compass") {
    return (
      <div className="h-[10px] w-[10px] rounded-full border border-teal-400 bg-teal-950/60 grid place-items-center">
        <div className="h-[4px] w-[1.5px] bg-teal-200 rotate-45" />
      </div>
    );
  }
  if (prop === "server") {
    return (
      <div className="flex flex-col gap-[1px] rounded-[2px] bg-slate-900 p-[2px] border border-slate-600">
        <div className="h-[2px] w-[10px] bg-emerald-400/80" />
        <div className="h-[2px] w-[10px] bg-sky-400/70" />
      </div>
    );
  }
  if (prop === "exec") {
    return (
      <div className="h-[10px] w-[18px] rounded-[2px] border border-amber-300/60 bg-amber-950/60 text-[5px] font-bold text-amber-200 grid place-items-center">
        VIP
      </div>
    );
  }
  return <div className="h-[6px] w-[12px] rounded-[1px]" style={{ backgroundColor: `${color}66` }} />;
}

export function VirtualOffice({
  agencyName,
  nightMode,
  employeesState,
  selectedId,
  onSelectEmployee,
  onTriggerHuddle,
  huddleLoading,
}: VirtualOfficeProps) {
  return (
    <section
      id="oficina"
      aria-label="Oficina virtual de Stacey & Co."
      className="relative overflow-hidden rounded-2xl border border-[var(--line-subtle)] shadow-[0_10px_34px_rgba(30,22,18,0.06)] dark:shadow-[0_18px_46px_rgba(0,0,0,0.4)]"
    >
      {/* Architectural Office World Canvas */}
      <div
        className={`relative w-full min-w-[820px] select-none transition-colors duration-300 ${
          nightMode
            ? "bg-[#221d2d]"
            : "bg-[#eae3d7]"
        }`}
        style={{ height: "540px" }}
      >
        {/* BACK WALL + PANORAMIC CITY WINDOWS */}
        <div
          className={`absolute inset-x-0 top-0 h-[25%] border-b transition-colors duration-300 ${
            nightMode
              ? "bg-gradient-to-b from-[#171321] to-[#231e30] border-[#383147]"
              : "bg-gradient-to-b from-[#f4efe6] to-[#e6dfd2] border-[#d3c9b9]"
          }`}
        >
          {/* Agency Wall Sign */}
          <div className="absolute left-5 top-5 z-10 flex flex-col">
            <span
              className={`font-[var(--font-display)] text-lg font-bold tracking-tight leading-none ${
                nightMode ? "text-[#f7e7b8]" : "text-[#2b241d]"
              }`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {agencyName || "Stacey & Co."}
            </span>
            <span
              className={`mt-1 text-[11px] font-medium ${
                nightMode ? "text-[#a99ec2]" : "text-[#7a7064]"
              }`}
            >
              Piso 4 · Estudio Creativo
            </span>
          </div>

          {/* 3 Panoramic Windows */}
          <div className="absolute inset-x-[23%] top-3.5 bottom-3 grid grid-cols-3 gap-5">
            {[0, 1, 2].map((wIdx) => (
              <div
                key={wIdx}
                className={`relative overflow-hidden rounded-lg border-[4px] ${
                  nightMode
                    ? "border-[#3c354c] bg-gradient-to-b from-[#0e1428] via-[#1c2444] to-[#2d2948]"
                    : "border-[#c7bba6] bg-gradient-to-b from-[#98cbf2] via-[#cbe6fb] to-[#eef7fe]"
                }`}
              >
                {nightMode ? (
                  <>
                    {/* Stars & Moon */}
                    {wIdx === 2 && (
                      <div className="absolute right-4 top-2.5 h-5 w-5 rounded-full bg-[#fdf1c7] shadow-[0_0_16px_rgba(253,241,199,0.7)]" />
                    )}
                    <div className="absolute left-5 top-3 h-1 w-1 rounded-full bg-white/80" />
                    <div className="absolute left-12 top-5 h-0.5 w-0.5 rounded-full bg-white/60" />
                    <div className="absolute right-10 top-6 h-1 w-1 rounded-full bg-white/70" />
                    {/* City Skyline Silhouette */}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-around px-1">
                      <div className="w-4 h-7 bg-[#0b0e19] relative">
                        <span className="absolute left-1 top-1.5 w-1 h-1 bg-amber-300/80" />
                        <span className="absolute right-1 top-4 w-1 h-1 bg-amber-300/60" />
                      </div>
                      <div className="w-5 h-11 bg-[#101426] relative">
                        <span className="absolute left-1 top-2 w-1 h-1 bg-amber-200/80" />
                        <span className="absolute right-1 top-5 w-1 h-1 bg-sky-200/50" />
                        <span className="absolute left-1 top-7 w-1 h-1 bg-amber-300/70" />
                      </div>
                      <div className="w-3.5 h-6 bg-[#0d111e]" />
                      <div className="w-6 h-9 bg-[#121628] relative">
                        <span className="absolute left-1.5 top-2 w-1 h-1 bg-amber-300/70" />
                        <span className="absolute right-1.5 top-2 w-1 h-1 bg-amber-200/40" />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Soft floating clouds */}
                    <div
                      className="anim-cloud absolute left-3 top-3 h-3 w-11 rounded-full bg-white/80"
                      style={{ animationDelay: `${wIdx * -4}s` }}
                    />
                    <div
                      className="anim-cloud absolute right-4 top-6 h-2.5 w-8 rounded-full bg-white/65"
                      style={{ animationDelay: `${wIdx * -2.5}s` }}
                    />
                    {/* Distant soft city silhouette */}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-around opacity-25">
                      <div className="w-5 h-6 bg-[#5f7d99] rounded-t-sm" />
                      <div className="w-6 h-9 bg-[#4f6d88] rounded-t-sm" />
                      <div className="w-4 h-5 bg-[#6686a3] rounded-t-sm" />
                      <div className="w-7 h-8 bg-[#51718c] rounded-t-sm" />
                    </div>
                  </>
                )}
                {/* Window mullion */}
                <div
                  className={`absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 ${
                    nightMode ? "bg-[#3c354c]" : "bg-[#c7bba6]"
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Wall clock */}
          <div
            className={`absolute right-6 top-6 h-9 w-9 rounded-full border-[2.5px] grid place-items-center ${
              nightMode ? "border-[#5d5370] bg-[#1a1624]" : "border-[#b8ad9d] bg-white"
            }`}
          >
            <div className={`relative w-full h-full`}>
              <div
                className={`absolute left-1/2 bottom-1/2 w-[1.5px] h-2.5 -translate-x-1/2 origin-bottom rotate-45 ${
                  nightMode ? "bg-[#e5dff0]" : "bg-[#2e2924]"
                }`}
              />
              <div
                className={`absolute left-1/2 bottom-1/2 w-[1.5px] h-3 -translate-x-1/2 origin-bottom -rotate-12 ${
                  nightMode ? "bg-[#9d92b5]" : "bg-[#6b6156]"
                }`}
              />
            </div>
          </div>
        </div>

        {/* FLOOR TEXTURE (Warm oak parquet / dark slate studio floor) */}
        <div
          className="absolute inset-x-0 top-[25%] bottom-0"
          style={{
            backgroundImage: nightMode
              ? "linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.025) 1px, transparent 1px)"
              : "linear-gradient(90deg, rgba(90,72,50,0.055) 1px, transparent 1px), linear-gradient(0deg, rgba(90,72,50,0.055) 1px, transparent 1px)",
            backgroundSize: "48px 34px",
          }}
        />

        {/* EXECUTIVE CORNER CARPET (Stacey's zone) */}
        <div
          className={`absolute right-[3%] top-[27%] h-[20%] w-[24%] rounded-xl border ${
            nightMode
              ? "bg-[#2c2238]/80 border-[#4d3c61]"
              : "bg-[#ded5c7]/75 border-[#c9beae]"
          }`}
        >
          <span
            className={`absolute right-2.5 bottom-1.5 text-[10px] font-medium ${
              nightMode ? "text-[#b6a6cb]" : "text-[#7a6f62]"
            }`}
          >
            Dirección
          </span>
        </div>

        {/* DESKS LAYER (Fixed furniture) */}
        {EMPLOYEES.map((emp) => {
          const rt = employeesState[emp.id];
          const isWorking = rt?.activity === "working";
          const isAtDesk = rt?.zone === "desk" && rt?.activity !== "walking";
          const isSelected = selectedId === emp.id;

          return (
            <div
              key={`desk-${emp.id}`}
              className="absolute -translate-x-1/2"
              style={{
                left: `${emp.deskPos.x}%`,
                top: `${emp.deskPos.y + 4.5}%`,
                zIndex: Math.round(emp.deskPos.y) + 5,
              }}
            >
              {/* Desk surface */}
              <div
                onClick={() => onSelectEmployee(emp.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onSelectEmployee(emp.id);
                }}
                aria-label={`Escritorio de ${emp.name}`}
                className={`group relative h-[30px] w-[92px] cursor-pointer rounded-md border transition-transform duration-150 ${
                  emp.boss
                    ? nightMode
                      ? "bg-[#3d2b22] border-[#664b3a]"
                      : "bg-[#8c6443] border-[#6e4c31]"
                    : nightMode
                      ? "bg-[#4f3827] border-[#6b4f3a]"
                      : "bg-[#b98d62] border-[#966e46]"
                } ${isSelected ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent" : ""}`}
                style={{ boxShadow: nightMode ? "0 6px 14px rgba(0,0,0,0.45)" : "0 6px 12px rgba(70,50,30,0.18)" }}
              >
                {/* Desk legs */}
                <div className="absolute left-2 top-full h-[14px] w-[4px] bg-[#3a2a1e]/70 rounded-b-sm" />
                <div className="absolute right-2 top-full h-[14px] w-[4px] bg-[#3a2a1e]/70 rounded-b-sm" />

                {/* Monitor + Live Streaming Screen Preview */}
                <div
                  className="absolute left-1/2 -top-[21px] h-[22px] w-[42px] -translate-x-1/2 overflow-hidden rounded-[4px] border-[2px] border-[#383b4a] bg-[#12151e] px-1 py-0.5 font-mono text-[4.5px] leading-[5.5px] transition-shadow"
                  style={{
                    color: emp.color,
                    boxShadow: isWorking ? `0 0 18px ${emp.color}bb` : nightMode ? `0 0 10px ${emp.color}33` : "none",
                  }}
                >
                  {isWorking ? (
                    <div className="break-all opacity-95">
                      {rt.monitorText.slice(-52) || "Escribiendo..."}
                      <span className="anim-cursor inline-block w-[2px] h-[5px] bg-white align-middle ml-0.5" />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center opacity-45">
                      <span className="h-[2px] w-6 rounded-full" style={{ backgroundColor: emp.color }} />
                    </div>
                  )}
                </div>
                {/* Monitor stand */}
                <div className="absolute left-1/2 -top-[2px] h-[3px] w-[10px] -translate-x-1/2 bg-[#383b4a]" />

                {/* Role-specific desk prop */}
                <div className="absolute left-1.5 top-[3px]">
                  <DeskProp prop={emp.appearance.prop} color={emp.color} />
                </div>

                {/* Coffee Mug on desk */}
                <div className="absolute right-2 top-[4px] h-[8px] w-[7px] rounded-b-[2px] border border-[#bdb3a8] bg-white/95" />

                {/* Night mode warm desk lamp glow */}
                {nightMode && isAtDesk && (
                  <div
                    className="pointer-events-none absolute -top-8 left-1/2 h-16 w-28 -translate-x-1/2 rounded-full blur-xl opacity-25"
                    style={{ backgroundColor: isWorking ? emp.color : "#ffd79a" }}
                  />
                )}

                {/* Employee nameplate under desk */}
                <div className="absolute left-1/2 top-[calc(100%+4px)] -translate-x-1/2 whitespace-nowrap text-center">
                  <div
                    className={`text-[10.5px] font-semibold leading-tight ${
                      nightMode ? "text-[#ece6f5]" : "text-[#2c251e]"
                    }`}
                  >
                    {emp.name}
                  </div>
                  <div
                    className={`text-[9px] leading-tight ${
                      isWorking
                        ? "font-semibold"
                        : nightMode
                          ? "text-[#9d92b3]"
                          : "text-[#75695b]"
                    }`}
                    style={isWorking ? { color: nightMode ? "#c8bfff" : emp.color } : undefined}
                  >
                    {isWorking ? "Escribiendo..." : emp.shortRole}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* SHARED ZONES ROW (Bottom of Virtual Office) */}
        {/* 1. Coffee Bar */}
        <div
          className={`absolute left-[4%] bottom-[6%] h-[20%] w-[25%] rounded-xl border p-2.5 ${
            nightMode
              ? "bg-[#2a2334]/90 border-[#423852]"
              : "bg-[#ded5c6]/85 border-[#c7bba8]"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: nightMode ? "#dfd8ec" : "#3a3026" }}>
            <Coffee className="h-3.5 w-3.5 opacity-80" />
            <span>Barra de café</span>
          </div>
          {/* Espresso Counter */}
          <div
            className={`absolute left-3 right-3 top-8 h-7 rounded-md border flex items-center justify-around px-2 ${
              nightMode ? "bg-[#3f3126] border-[#594638]" : "bg-[#9c7856] border-[#7e5e3f]"
            }`}
          >
            {/* Espresso machine + rising steam */}
            <div className="relative h-5 w-7 rounded-sm bg-[#2b2c36] border border-[#525466]">
              <div className="anim-steam absolute -top-3 left-2 h-2 w-1 rounded-full bg-white/60" />
              <div className="anim-steam absolute -top-4 left-4 h-2.5 w-1 rounded-full bg-white/50" style={{ animationDelay: "0.9s" }} />
            </div>
            <div className="h-3 w-3 rounded-sm bg-white/90 border border-stone-300" />
            <div className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300/60" />
          </div>
        </div>

        {/* 2. Meeting Table (Click to start a real team huddle!) */}
        <div
          className={`absolute left-[34%] bottom-[5%] h-[22%] w-[32%] rounded-xl border p-2.5 ${
            nightMode
              ? "bg-[#262336]/90 border-[#433e5c]"
              : "bg-[#d8d3cb]/75 border-[#beb8ad]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: nightMode ? "#e4ddf2" : "#322c26" }}>
              <Users className="h-3.5 w-3.5 opacity-80" />
              <span>Sala de juntas</span>
            </span>
            <button
              type="button"
              onClick={onTriggerHuddle}
              disabled={huddleLoading}
              className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {huddleLoading ? "En sala..." : "Entrar a la sala"}
            </button>
          </div>
          {/* Oval Oak Table */}
          <div
            className={`absolute left-1/2 top-[58%] h-[42px] w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
              nightMode
                ? "bg-[#4a3629] border-[#6b503e]"
                : "bg-[#b0865c] border-[#8c6742]"
            }`}
            style={{ boxShadow: nightMode ? "0 8px 16px rgba(0,0,0,0.4)" : "0 8px 14px rgba(55,38,20,0.16)" }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-3 w-8 rounded-full bg-white/25" />
            </div>
          </div>
        </div>

        {/* 3. Creative Lounge / Whiteboard */}
        <div
          className={`absolute right-[4%] bottom-[6%] h-[20%] w-[25%] rounded-xl border p-2.5 ${
            nightMode
              ? "bg-[#262133]/90 border-[#413854]"
              : "bg-[#dad3c7]/80 border-[#c2b9aa]"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: nightMode ? "#dfd8ec" : "#3a3026" }}>
            <Sparkles className="h-3.5 w-3.5 opacity-80" />
            <span>Sala creativa</span>
          </div>
          {/* Cozy couch */}
          <div
            className={`absolute left-4 bottom-3 h-7 w-24 rounded-lg border ${
              nightMode ? "bg-[#493b6b] border-[#685591]" : "bg-[#675ca8] border-[#4e448a]"
            }`}
          >
            <div className="absolute -top-2 inset-x-1 h-3 rounded-t-md bg-inherit border-t border-x border-inherit" />
          </div>
          {/* Potted plant */}
          <div className="absolute right-4 bottom-3 flex flex-col items-center">
            <div className="h-5 w-5 rounded-full bg-emerald-600/90 -mb-1" />
            <div className="h-4 w-4 rounded-b-md bg-amber-800" />
          </div>
        </div>

        {/* Decorative plants on left/right edges */}
        <div className="pointer-events-none absolute left-[2%] top-[28%] flex flex-col items-center opacity-90">
          <div className="h-7 w-7 rounded-full bg-emerald-700/85 -mb-2 shadow-sm" />
          <div className="h-5 w-5 rounded-b-md bg-[#9c6344]" />
        </div>
        <div className="pointer-events-none absolute right-[2%] top-[27%] flex flex-col items-center opacity-90">
          <div className="h-7 w-7 rounded-full bg-emerald-600/85 -mb-2 shadow-sm" />
          <div className="h-5 w-5 rounded-b-md bg-[#9c6344]" />
        </div>

        {/* MOVING CHARACTERS LAYER (Real people walking around & working!) */}
        {EMPLOYEES.map((emp) => {
          const rt = employeesState[emp.id];
          if (!rt) return null;
          const isSelected = selectedId === emp.id;

          return (
            <button
              key={`char-${emp.id}`}
              type="button"
              onClick={() => onSelectEmployee(emp.id)}
              title={`${emp.name} · ${emp.role} (${ZONE_LABELS[rt.zone]})`}
              className={`group absolute -translate-x-1/2 -translate-y-[84%] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl transition-transform ${
                isSelected ? "scale-105" : "hover:scale-[1.04]"
              }`}
              style={{
                left: `${rt.pos.x}%`,
                top: `${rt.pos.y}%`,
                zIndex: Math.round(rt.pos.y) + (rt.bubble ? 20 : 1),
                transition:
                  rt.activity === "walking"
                    ? "left 1650ms cubic-bezier(0.25, 0.46, 0.45, 0.94), top 1650ms cubic-bezier(0.25, 0.46, 0.45, 0.94)"
                    : "left 850ms ease, top 850ms ease",
              }}
            >
              {/* Live speech bubble */}
              {rt.bubble && (
                <div
                  className={`anim-bubble pointer-events-none absolute left-1/2 -top-8 z-30 max-w-[168px] truncate rounded-xl border px-2.5 py-1 text-[10.5px] font-medium shadow-md ${
                    nightMode
                      ? "bg-[#1a1626] border-[#4b4166] text-[#f2eef9]"
                      : "bg-white border-[#dfd7cb] text-[#26201a]"
                  }`}
                >
                  {rt.bubble}
                </div>
              )}

              {/* Subtle working progress ring under active character */}
              {rt.activity === "working" && (
                <span
                  className="pointer-events-none absolute left-1/2 bottom-1 h-4 w-12 -translate-x-1/2 rounded-full opacity-40 blur-[4px]"
                  style={{ backgroundColor: emp.color }}
                />
              )}

              <div style={{ transform: rt.facingLeft ? "scaleX(-1)" : undefined }}>
                <CharacterAvatar employee={emp} activity={rt.activity} />
              </div>

              {/* Hover name indicator when away from desk */}
              {rt.zone !== "desk" && (
                <div
                  className={`absolute left-1/2 top-full -mt-1 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[9.5px] font-semibold shadow-sm ${
                    nightMode ? "bg-[#181421]/90 text-[#eee8f6]" : "bg-white/95 text-[#2c251d]"
                  }`}
                >
                  {emp.name}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
