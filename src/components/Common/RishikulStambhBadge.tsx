"use client";

import React from "react";

interface PillarIconProps {
  className?: string;
}

/**
 * Architectural Pillar (स्तंभ) SVG Icon representing "ऋषिकुल स्तंभ"
 */
export function PillarIcon({ className = "w-4 h-4" }: PillarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Capital Top */}
      <path
        d="M4 4.5C4 3.94772 4.44772 3.5 5 3.5H19C19.5523 3.5 20 3.94772 20 4.5V5.5C20 6.05228 19.5523 6.5 19 6.5H5C4.44772 6.5 4 6.05228 4 5.5V4.5Z"
        fill="currentColor"
      />
      {/* Ionic Volute / Necking */}
      <path
        d="M5.5 6.5H18.5L17.2 8.5H6.8L5.5 6.5Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      {/* Fluted Pillar Shaft */}
      <rect x="7.5" y="8.5" width="2" height="9.5" rx="0.5" fill="currentColor" />
      <rect x="11" y="8.5" width="2" height="9.5" rx="0.5" fill="currentColor" />
      <rect x="14.5" y="8.5" width="2" height="9.5" rx="0.5" fill="currentColor" />
      {/* Pedestal Base */}
      <path
        d="M5.5 18H18.5L19.5 19.8H4.5L5.5 18Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <rect x="3.5" y="19.8" width="17" height="1.7" rx="0.6" fill="currentColor" />
    </svg>
  );
}

interface RishikulStambhBadgeProps {
  variant?: "pill" | "icon" | "banner";
  className?: string;
}

/**
 * Distinct "ऋषिकुल स्तंभ" (विशिष्ट दानदाता / Distinguished Donor) badge.
 * Intentionally does NOT display donation amounts so general listings stay dignified.
 */
export default function RishikulStambhBadge({
  variant = "pill",
  className = "",
}: RishikulStambhBadgeProps) {
  if (variant === "icon") {
    return (
      <div
        title="ऋषिकुल स्तंभ • विशिष्ट दानदाता (Distinguished Donor)"
        className={`inline-flex items-center justify-center rounded-full bg-gradient-to-br from-rose-800 via-rose-900 to-amber-900 text-amber-300 border border-amber-300 shadow-md p-1 ${className}`}
      >
        <PillarIcon className="w-3 h-3" />
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div
        className={`px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-950 via-rose-900 to-amber-900 border border-amber-400/70 flex items-center justify-between gap-2 shadow-sm ${className}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-amber-400/20 border border-amber-300/60 flex items-center justify-center text-amber-300 flex-shrink-0">
            <PillarIcon className="w-4 h-4" />
          </span>
          <div className="leading-tight min-w-0">
            <div className="text-[11px] font-extrabold text-amber-200 tracking-wide">
              ऋषिकुल स्तंभ
            </div>
            <div className="text-[9.5px] font-medium text-rose-100/90 truncate">
              विशिष्ट दानदाता • Distinguished Donor
            </div>
          </div>
        </div>
        <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-rose-950 bg-amber-300 px-1.5 py-0.5 rounded flex-shrink-0">
          Patron Pillar
        </span>
      </div>
    );
  }

  return (
    <span
      title="ऋषिकुल स्तंभ • विशिष्ट दानदाता (Distinguished Donor)"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide bg-gradient-to-r from-rose-900 via-rose-800 to-amber-900 text-amber-200 border border-amber-400/80 shadow-xs ${className}`}
    >
      <PillarIcon className="w-3 h-3 text-amber-300 flex-shrink-0" />
      <span>ऋषिकुल स्तंभ</span>
    </span>
  );
}
