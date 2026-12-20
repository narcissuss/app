import React from "react";
import type { ActivityState, EmployeeConfig } from "../types";

interface CharacterProps {
  employee: EmployeeConfig;
  activity?: ActivityState;
  size?: "sm" | "md" | "lg";
  bustOnly?: boolean;
}

export function CharacterAvatar({ employee, activity = "idle", size = "md", bustOnly = false }: CharacterProps) {
  const { appearance } = employee;
  const isWorking = activity === "working";
  const isWalking = activity === "walking";
  const isCoffee = activity === "coffee";
  const isDone = activity === "done";
  const isError = activity === "error";

  const scaleClass =
    bustOnly
      ? size === "sm"
        ? "w-9 h-9"
        : size === "lg"
          ? "w-14 h-14"
          : "w-11 h-11"
      : "w-[58px] h-[78px]";

  const renderBackHair = () => {
    switch (appearance.hairStyle) {
      case "exec":
        return <path d="M16 20 C14 34 15 48 18 54 L42 54 C45 48 46 34 44 20 Z" fill={appearance.hair} />;
      case "long":
        return <path d="M16 20 C14 36 16 49 19 52 L41 52 C44 49 46 36 44 20 Z" fill={appearance.hair} />;
      case "bob":
        return <path d="M16 18 C15 29 16 36 19 38 L41 38 C44 36 45 29 44 18 Z" fill={appearance.hair} />;
      case "ponytail":
        return (
          <>
            <path d="M40 16 C50 15 53 26 49 36 C46 31 44 24 41 22 Z" fill={appearance.hair} />
            <circle cx="42" cy="18" r="3" fill={employee.color} />
          </>
        );
      case "curly":
        return (
          <g fill={appearance.hair}>
            <circle cx="17" cy="20" r="8" />
            <circle cx="43" cy="20" r="8" />
            <circle cx="20" cy="30" r="6" />
            <circle cx="40" cy="30" r="6" />
            <circle cx="30" cy="12" r="9" />
          </g>
        );
      case "bun":
        return <circle cx="30" cy="7" r="7" fill={appearance.hair} />;
      case "wave":
        return <path d="M17 18 C16 27 18 33 20 35 L40 35 C42 33 44 27 43 18 Z" fill={appearance.hair} />;
      default:
        return null;
    }
  };

  const renderFrontHair = () => {
    switch (appearance.hairStyle) {
      case "short":
        return <path d="M18 20 C18 11 23 8 30 8 C37 8 42 11 42 20 C39 14 33 13 24 15 C21 16 19 18 18 20 Z" fill={appearance.hair} />;
      case "parted":
        return <path d="M18 20 C18 11 24 8 31 8 C38 8 42 12 42 20 C38 15 32 14 27 13 C23 15 20 17 18 20 Z" fill={appearance.hair} />;
      case "exec":
        return <path d="M18 21 C18 11 23 8 30 8 C37 8 42 11 42 21 C38 14 31 13 26 14 C22 15 19 18 18 21 Z" fill={appearance.hair} />;
      default:
        return <path d="M18 20 C18 11 23 8 30 8 C37 8 42 11 42 20 C38 15 34 14 30 14 C25 14 21 15 18 20 Z" fill={appearance.hair} />;
    }
  };

  const renderMouth = () => {
    if (isError) {
      return <path d="M26 30 Q30 27 34 30" fill="none" stroke="#4a2c2a" strokeWidth="1.5" strokeLinecap="round" />;
    }
    if (isDone) {
      return (
        <path
          d="M25.5 27.5 Q30 32 34.5 27.5"
          fill={appearance.lipstick ? "#d93c58" : "none"}
          stroke={appearance.lipstick ? "#a5213a" : "#5a3228"}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      );
    }
    if (appearance.lipstick) {
      return <path d="M26.5 28.2 Q30 30.8 33.5 28.2" fill="none" stroke="#dc3855" strokeWidth="2.1" strokeLinecap="round" />;
    }
    if (isWorking) {
      return <line x1="27" y1="28.5" x2="33" y2="28.5" stroke="#5a3228" strokeWidth="1.5" strokeLinecap="round" />;
    }
    return <path d="M26.5 28 Q30 30.5 33.5 28" fill="none" stroke="#5a3228" strokeWidth="1.4" strokeLinecap="round" />;
  };

  if (bustOnly) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full ${scaleClass}`}
        style={{ background: `linear-gradient(155deg, ${appearance.accent}, ${employee.color}28)` }}
      >
        <svg viewBox="6 2 48 48" className="w-full h-full" aria-hidden="true">
          {renderBackHair()}
          {/* Shoulders / outfit */}
          <path
            d="M12 50 C13 38 20 35 30 35 C40 35 47 38 48 50 Z"
            fill={appearance.outfit}
          />
          <path d="M25 35 L30 41 L35 35" fill={appearance.accent} opacity="0.8" />
          {/* Neck */}
          <rect x="26.5" y="31" width="7" height="6" rx="3" fill={appearance.skin} />
          {/* Head */}
          <ellipse cx="30" cy="22" rx="11.5" ry="12" fill={appearance.skin} />
          {/* Cheeks */}
          <circle cx="22.5" cy="25.5" r="2.2" fill="#e58c8a" opacity="0.32" />
          <circle cx="37.5" cy="25.5" r="2.2" fill="#e58c8a" opacity="0.32" />
          {renderFrontHair()}
          {/* Eyes */}
          <circle cx="25.5" cy="22.5" r="1.55" fill="#1e1918" />
          <circle cx="34.5" cy="22.5" r="1.55" fill="#1e1918" />
          {appearance.glasses && (
            <g fill="rgba(255,255,255,0.22)" stroke="#1f1d24" strokeWidth="1.4">
              <rect x="21" y="19.5" width="7.8" height="5.5" rx="2" />
              <rect x="31.2" y="19.5" width="7.8" height="5.5" rx="2" />
              <line x1="28.8" y1="22" x2="31.2" y2="22" />
            </g>
          )}
          {appearance.headphones && (
            <g>
              <path d="M17.5 21 C17.5 9 42.5 9 42.5 21" fill="none" stroke="#252832" strokeWidth="2.4" />
              <rect x="15.5" y="18.5" width="4.2" height="8" rx="2" fill="#252832" />
              <rect x="40.3" y="18.5" width="4.2" height="8" rx="2" fill="#252832" />
            </g>
          )}
          {renderMouth()}
        </svg>
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 60 80"
      className={`${scaleClass} select-none drop-shadow-[0_4px_6px_rgba(20,16,28,0.18)] ${
        isWalking ? "anim-walk" : isWorking ? "anim-breathe" : "anim-breathe"
      }`}
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <ellipse cx="30" cy="74" rx="14" ry="4" fill="rgba(18,14,24,0.22)" />

      {/* Legs */}
      <g>
        <rect x="22" y="55" width="6.5" height="17" rx="3.2" fill="#2d3042" />
        <rect x="31.5" y="55" width="6.5" height="17" rx="3.2" fill="#2d3042" />
        {/* Shoes */}
        <ellipse cx="25.2" cy="72" rx="4.5" ry="2.6" fill="#18171c" />
        <ellipse cx="34.8" cy="72" rx="4.5" ry="2.6" fill="#18171c" />
      </g>

      {/* Back Hair */}
      {renderBackHair()}

      {/* Torso */}
      <path
        d="M17 38 C17 33 22 32 30 32 C38 32 43 33 43 38 L42 58 C42 60 40 61 38 61 L22 61 C20 61 18 60 18 58 Z"
        fill={appearance.outfit}
      />
      {/* Jacket lapel / shirt detail */}
      <path d="M26 32 L30 39 L34 32" fill={appearance.accent} opacity="0.9" />
      {employee.boss && <path d="M28.5 39 L31.5 39 L31 49 L29 49 Z" fill={appearance.accent} opacity="0.7" />}

      {/* Left Arm */}
      <g className={isWorking ? "anim-type-l" : isDone ? "anim-wave" : ""} style={{ transformOrigin: "18px 37px" }}>
        <rect x="11.5" y="35" width="7" height="19" rx="3.5" fill={appearance.outfitDark} />
        <circle cx="15" cy="54" r="3" fill={appearance.skin} />
      </g>

      {/* Right Arm (+ coffee mug when sipping!) */}
      <g
        className={isWorking ? "anim-type-r" : isCoffee ? "anim-sip" : isDone ? "anim-wave" : ""}
        style={{ transformOrigin: "42px 37px" }}
      >
        <rect x="41.5" y="35" width="7" height="19" rx="3.5" fill={appearance.outfitDark} />
        <circle cx="45" cy="54" r="3" fill={appearance.skin} />
        {isCoffee && (
          <g transform="translate(43, 47)">
            <rect width="7" height="7" rx="1.5" fill="#fff" stroke="#a89e92" strokeWidth="0.9" />
            <path d="M7 1.5 Q9.5 3.5 7 5.5" fill="none" stroke="#a89e92" strokeWidth="0.9" />
          </g>
        )}
      </g>

      {/* Head Group */}
      <g className={isWorking ? "anim-nod" : ""}>
        <rect x="26.5" y="29" width="7" height="5.5" rx="2.5" fill={appearance.skin} />
        <ellipse cx="30" cy="20.5" rx="11.5" ry="12" fill={appearance.skin} />
        <circle cx="22.2" cy="24" r="2.2" fill="#e58c8a" opacity="0.3" />
        <circle cx="37.8" cy="24" r="2.2" fill="#e58c8a" opacity="0.3" />
        {renderFrontHair()}
        {/* Eyes */}
        <circle cx="25.5" cy="21" r="1.55" fill="#1d1817" />
        <circle cx="34.5" cy="21" r="1.55" fill="#1d1817" />
        {appearance.glasses && (
          <g fill="rgba(255,255,255,0.22)" stroke="#1a1820" strokeWidth="1.4">
            <rect x="21" y="18" width="7.8" height="5.5" rx="2" />
            <rect x="31.2" y="18" width="7.8" height="5.5" rx="2" />
            <line x1="28.8" y1="20.5" x2="31.2" y2="20.5" />
          </g>
        )}
        {appearance.headphones && (
          <g>
            <path d="M17.5 20 C17.5 8 42.5 8 42.5 20" fill="none" stroke="#252832" strokeWidth="2.4" />
            <rect x="15.5" y="17.5" width="4.2" height="8" rx="2" fill="#252832" />
            <rect x="40.3" y="17.5" width="4.2" height="8" rx="2" fill="#252832" />
          </g>
        )}
        {renderMouth()}
      </g>
    </svg>
  );
}
