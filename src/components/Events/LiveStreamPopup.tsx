"use client";

import React, { useState, useEffect } from "react";
import { X, Play, Radio, ExternalLink, Calendar } from "lucide-react";

const LIVE_STREAMS = [
  {
    day: "Day 1 Live Stream",
    subtitle: "Alumni Meet — Inaugural & Day 1 Broadcast",
    url: "https://youtube.com/live/ZZiQ4_wf3Os?feature=share",
  },
  {
    day: "Day 2 Live Stream",
    subtitle: "Alumni Meet — Day 2 Sessions & Valedictory",
    url: "https://youtube.com/live/1lMIc-Fi_Ns?feature=share",
  },
  {
    day: "Cultural Program (28 Nov 2026)",
    subtitle: "Alumni Meet — Cultural Program Live Broadcast",
    url: "https://youtube.com/live/olJjakulvHg?feature=share",
  },
];

export default function LiveStreamPopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Show popup on homepage load for all visitors (no login required)
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 350);

    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="livestream-popup-title"
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-gradient-to-b from-[#FFFDF8] via-[#FAF7F2] to-[#F4E6CC] rounded-2xl sm:rounded-3xl shadow-2xl border-2 border-[#C5A059] p-5 sm:p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 via-[#C5A059] to-red-600" />

        {/* Cross Close Button */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full bg-white/80 text-slate-700 hover:text-red-600 hover:bg-red-50 border border-slate-200 shadow-sm transition-colors z-10 cursor-pointer"
          aria-label="Close Live Stream Popup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Live Indicator Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-md mb-3 mt-1">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <Radio className="w-3.5 h-3.5" />
          <span>YouTube Live Stream • Alumni Meet</span>
        </div>

        {/* Subtitle & Title */}
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#C5A059] mb-1">
          ऋषिकुल स्नातक एवं स्नातकोत्तर एसोसिएशन, हरिद्वार
        </p>
        <h2
          id="livestream-popup-title"
          className="font-serif-heading text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug mb-1.5"
        >
          ऋषिकुल एल्युमनाई मीट — लाइव प्रसारण
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mb-5">
          नीचे दिए गए लिंक पर क्लिक करके Day 1, Day 2 एवं Cultural Program (28 Nov 2026) का सीधा प्रसारण (YouTube Live) देखें:
        </p>

        {/* Day 1 & Day 2 Live Stream Links */}
        <div className="space-y-3 text-left">
          {LIVE_STREAMS.map((stream) => (
            <a
              key={stream.day}
              href={stream.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border-2 border-[#C5A059]/40 hover:border-red-500 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center flex-shrink-0 group-hover:bg-red-600 transition-colors">
                  <Play className="w-5 h-5 fill-current text-red-600 group-hover:text-white transition-colors" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm sm:text-base text-[#0F172A] group-hover:text-red-700 transition-colors">
                      {stream.day}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                      <Calendar className="w-2.5 h-2.5" />
                      YouTube Live
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
                    {stream.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex-shrink-0 group-hover:bg-red-700 transition-colors shadow-xs">
                <span className="hidden sm:inline">Watch</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>

        {/* Footer Dismiss Link */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="mt-5 text-xs font-semibold text-slate-500 hover:text-[#0F172A] underline underline-offset-4 cursor-pointer"
        >
          Close & Continue to Portal
        </button>
      </div>
    </div>
  );
}
