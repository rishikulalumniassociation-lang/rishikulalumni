"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getAlumniList } from "@/lib/store";
import { AlumniProfile } from "@/types";
import RishikulStambhBadge, { PillarIcon } from "@/components/Common/RishikulStambhBadge";
import {
  Crown,
  GraduationCap,
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  HeartHandshake,
  IndianRupee
} from "lucide-react";

export default function RishikulStambhPage() {
  const [stambhMembers, setStambhMembers] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAlumniList().then((all) => {
      const marked = all
        .filter((a) => a.isRishikulStambh && a.approvalStatus === "approved")
        .sort((a, b) => {
          const amtDiff = (b.donationAmount || 0) - (a.donationAmount || 0);
          if (amtDiff !== 0) return amtDiff;
          return a.fullName.localeCompare(b.fullName);
        });
      setStambhMembers(marked);
      setLoading(false);
    });
  }, []);

  const totalContribution = stambhMembers.reduce(
    (sum, m) => sum + (m.donationAmount || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-24 md:pb-16">
      {/* Majestic Royal Crimson & Gold Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B0812] via-[#4C0D1D] to-[#0F172A] text-white border-b-4 border-[#C5A059] py-12 sm:py-16 md:py-20 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(197,160,89,0.22),_transparent_70%)] pointer-events-none" />
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 via-[#C5A059] to-amber-600 text-rose-950 flex items-center justify-center shadow-2xl border-2 border-amber-200 mb-4">
            <PillarIcon className="w-9 h-9 sm:w-11 sm:h-11" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ऋषिकुल स्नातक एवं स्नातकोत्तर एसोसिएशन</span>
          </div>

          <h1 className="font-serif-heading text-4xl sm:text-5xl md:text-6xl font-extrabold text-amber-200 tracking-tight drop-shadow-lg">
            ऋषिकुल स्तंभ
          </h1>
          <p className="text-sm sm:text-base md:text-lg font-bold text-rose-200 tracking-wider uppercase mt-1.5">
            विशिष्ट दानदाता • Distinguished Donors
          </p>

          <p className="text-xs sm:text-sm md:text-base text-slate-200/90 max-w-2xl mx-auto mt-4 leading-relaxed">
            एसोसिएशन के वे गौरवशाली आजीवन सदस्य जिन्होंने संस्था के उत्थान, छात्र कल्याण एवं आयुर्वेद सेवा प्रकल्पों में{" "}
            <span className="text-amber-300 font-bold">₹50,000 से ₹1,00,000+</span> तक का विशेष आर्थिक सहयोग प्रदान कर{" "}
            <strong className="text-white">ऋषिकुल स्तंभ</strong> के रूप में संस्था को सुदृढ़ आधार प्रदान किया है।
          </p>

          {/* Summary Stats */}
          {!loading && stambhMembers.length > 0 && (
            <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-4 sm:gap-8 px-6 py-3 rounded-2xl bg-black/30 border border-amber-400/30 backdrop-blur-md">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-extrabold text-amber-300">
                  {stambhMembers.length}
                </div>
                <div className="text-[10px] sm:text-xs text-rose-100 uppercase tracking-wider font-semibold">
                  ऋषिकुल स्तंभ
                </div>
              </div>
              {totalContribution > 0 && (
                <>
                  <div className="w-px h-8 bg-amber-400/30" />
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-extrabold text-amber-300">
                      ₹{totalContribution.toLocaleString("en-IN")}
                    </div>
                    <div className="text-[10px] sm:text-xs text-rose-100 uppercase tracking-wider font-semibold">
                      कुल विशेष सहयोग
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Donors Showcase Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 rounded-3xl bg-white border border-[#C5A059]/20 animate-pulse p-6"
              />
            ))}
          </div>
        ) : stambhMembers.length === 0 ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 text-center border-2 border-[#C5A059]/30 shadow-md">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-center mb-4">
              <PillarIcon className="w-8 h-8" />
            </div>
            <h2 className="font-serif-heading text-2xl font-bold text-[#0F172A] mb-2">
              ऋषिकुल स्तंभ सूची शीघ्र अपडेट होगी
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              एसोसिएशन एडमिन द्वारा विशिष्ट दानदाताओं को चिन्हित (Mark) करने के पश्चात उनके नाम एवं योगदान यहाँ सम्मानपूर्वक प्रदर्शित किए जाएँगे।
            </p>
            <Link
              href="/directory"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F172A] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2D5A43] transition-colors"
            >
              <span>Browse Alumni Directory</span>
              <ArrowRight className="w-4 h-4 text-[#C5A059]" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stambhMembers.map((donor) => (
              <div
                key={donor.id}
                className="relative rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FDF2F2] to-[#F8E7D8] border-2 border-rose-800/80 ring-2 ring-amber-400/50 shadow-xl overflow-hidden flex flex-col justify-between"
              >
                {/* Royal Top Strip */}
                <div className="h-2 w-full bg-gradient-to-r from-rose-900 via-[#C5A059] to-rose-900" />

                <div className="p-5 sm:p-6">
                  {/* Header: Photo + Badges */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-rose-800 ring-2 ring-amber-400/70 shadow-md bg-rose-50">
                        <img
                          src={
                            donor.avatarUrl ||
                            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop"
                          }
                          alt={donor.fullName}
                          className="w-full h-full object-cover"
                        />
                        {donor.membershipTier === "Life Member" && (
                          <div
                            className="absolute top-1 left-1 bg-amber-500 text-slate-950 rounded-full p-0.5 shadow-sm"
                            title="Life Member"
                          >
                            <Crown className="w-2.5 h-2.5 fill-slate-950" />
                          </div>
                        )}
                        <RishikulStambhBadge variant="icon" className="absolute top-1 right-1" />
                      </div>
                      {donor.isVerified && (
                        <span className="absolute -bottom-1 -right-1 bg-[#2D5A43] text-white p-1 rounded-full shadow-sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <RishikulStambhBadge variant="pill" />
                      {donor.membershipTier === "Life Member" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-amber-400 via-[#C5A059] to-amber-500 text-slate-950 border border-amber-300 shadow-2xs">
                          <Crown className="w-3 h-3 fill-slate-950" />
                          आजीवन सदस्य
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Name & Subtitle */}
                  <h3 className="font-serif-heading text-xl font-bold text-[#0F172A] leading-snug">
                    {donor.fullName}
                  </h3>
                  {donor.fullNameHindi && (
                    <p className="text-xs font-semibold text-rose-900/80 mt-0.5">
                      {donor.fullNameHindi}
                    </p>
                  )}

                  {/* Specific Donation Amount Box (Visible ONLY on this page) */}
                  <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-rose-950 via-rose-900 to-amber-900 border border-amber-400/70 text-white shadow-md">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                          <HeartHandshake className="w-3.5 h-3.5" />
                          <span>विशेष आर्थिक सहयोग</span>
                        </div>
                        <div className="text-xs text-rose-100/80 mt-0.5">
                          Distinguished Contribution
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="inline-flex items-center text-xl sm:text-2xl font-extrabold text-amber-300">
                          <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5 mr-0.5" />
                          {donor.donationAmount && donor.donationAmount > 0
                            ? donor.donationAmount.toLocaleString("en-IN")
                            : "50,000+"}
                        </div>
                      </div>
                    </div>
                    {donor.donationNote && (
                      <p className="mt-2 pt-2 border-t border-white/15 text-[11px] text-amber-100/90 italic">
                        {donor.donationNote}
                      </p>
                    )}
                  </div>

                  {/* Batch & Workplace Details */}
                  <div className="mt-4 space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-[#C5A059] flex-shrink-0" />
                      <span className="font-medium">
                        {donor.ugBatchYear ? `UG Batch ${donor.ugBatchYear}` : ""}
                        {donor.ugBatchYear && donor.pgBatchYear ? " • " : ""}
                        {donor.pgBatchYear ? `PG Batch ${donor.pgBatchYear}` : ""}
                        {!donor.ugBatchYear && !donor.pgBatchYear ? donor.rishikulEducation : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-[#C5A059] flex-shrink-0" />
                      <span className="truncate">
                        {donor.designation} — {donor.workplace}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#C5A059] flex-shrink-0" />
                      <span>
                        {donor.city}, {donor.state}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-3 bg-white/70 border-t border-rose-200/70 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-500 font-semibold">
                    {donor.membershipId}
                  </span>
                  <Link
                    href="/directory"
                    className="font-bold text-rose-900 hover:text-rose-700 flex items-center gap-1"
                  >
                    <span>Directory Profile</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
