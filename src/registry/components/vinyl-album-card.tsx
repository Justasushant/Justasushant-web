"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
const cn = (...parts: (string | boolean | undefined)[]) =>
  parts.filter(Boolean).join(" ");

export interface VinylAlbumCardProps {
  title?: string;
  artist?: string;
  releaseType?: string;
  year?: string;
  coverImage?: string;
  showDetails?: boolean;
}

export default function VinylAlbumCard({
  title = "Listen Together",
  artist = "Sushant Sharma",
  releaseType = "Single",
  year = "2026",
  coverImage = "/images/listen-together-poster.webp",
  showDetails = true,
}: VinylAlbumCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isDarkMode = false;
  const reduceMotion = useReducedMotion();
  return (
    <div
      className="group relative flex flex-col items-center justify-center select-none"
      style={{
        width: "100%",
        height: "100%",
        containerType: "size",
        background: "#161337",
      }}
      tabIndex={0}
      aria-label={title + " album artwork"}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) setIsHovered(true);
      }}
      onBlur={() => setIsHovered(false)}
      onClick={(e) => {
        if (
          "pointerType" in e.nativeEvent &&
          e.nativeEvent.pointerType !== "mouse"
        )
          setIsHovered((v) => !v);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsHovered((v) => !v);
        }
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setIsHovered(false);
      }}
    >
      <div className="relative z-10 flex h-[min(54cqw,65cqh)] w-[min(54cqw,65cqh)] items-center justify-center">
        <motion.div
          data-vinyl-slide=""
          className="absolute h-[min(54cqw,65cqh)] w-[min(54cqw,65cqh)]"
          initial={false}
          animate={{ x: isHovered ? "38%" : "16%" }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 80, damping: 15, mass: 1 }
          }
        >
          <div
            data-vinyl-record=""
            className={cn(
              "absolute flex size-full animate-spin items-center justify-center overflow-hidden rounded-full border border-neutral-800 transition-colors duration-300",
              isDarkMode
                ? "bg-[#e5e5e5] bg-gradient-to-tr from-cyan-400/10 via-pink-400/10 to-yellow-400/10"
                : "bg-[#0b0b0e]",
            )}
            style={{
              animationDuration: "1.8s",
              animationPlayState:
                isHovered && !reduceMotion ? "running" : "paused",
            }}
          >
            <div
              className={cn(
                "absolute inset-1 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />
            <div
              className={cn(
                "absolute inset-2 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#111]",
              )}
            />
            <div
              className={cn(
                "absolute inset-4 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />
            <div
              className={cn(
                "absolute inset-6 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#111]",
              )}
            />
            <div
              className={cn(
                "absolute inset-8 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />
            <div
              className={cn(
                "absolute inset-10 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#111]",
              )}
            />
            <div
              className={cn(
                "absolute inset-12 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />
            <div
              className={cn(
                "absolute inset-16 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#111]",
              )}
            />
            <div
              className={cn(
                "absolute inset-20 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />
            <div
              className={cn(
                "absolute inset-24 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#111]",
              )}
            />
            <div
              className={cn(
                "absolute inset-28 rounded-full border",
                isDarkMode ? "border-white/20" : "border-[#1a1a1a]",
              )}
            />

            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white">
              <img
                src={coverImage}
                alt="label"
                className="absolute inset-0 h-full w-full object-contain"
              />
              <div className="z-10 h-3 w-3 rounded-full bg-[#0f0f0f] shadow-inner ring-1 ring-black/50" />
              <div className="absolute inset-0 rounded-full ring-2 inset-ring ring-black/20" />
            </div>

            <div
              className={cn(
                "pointer-events-none absolute inset-0 rotate-45 bg-gradient-to-tr mix-blend-overlay",
                isDarkMode
                  ? "from-cyan-400/30 via-pink-400/30 to-yellow-400/30"
                  : "from-transparent via-white/10 to-transparent",
              )}
            />
            <div
              className={cn(
                "pointer-events-none absolute inset-0 -rotate-45 bg-gradient-to-br mix-blend-overlay",
                isDarkMode
                  ? "from-cyan-400/20 via-pink-400/20 to-yellow-400/20"
                  : "from-transparent via-white/5 to-transparent",
              )}
            />
          </div>
        </motion.div>

        <motion.div
          className={cn(
            "absolute z-20 h-[min(54cqw,65cqh)] w-[min(54cqw,65cqh)] overflow-hidden rounded-xl",
          )}
          initial={{ rotate: 0, scale: 1, x: 0 }}
          animate={{
            rotate: isHovered && !reduceMotion ? -4 : 0,
            scale: isHovered ? 0.98 : 1,
            x: isHovered ? "-8%" : "0%",
          }}
          transition={{ type: "spring", stiffness: 150, damping: 20 }}
        >
          <img
            src={coverImage}
            alt="Album cover"
            className="absolute inset-0 h-full w-full bg-[#161337] object-contain"
          />
        </motion.div>
      </div>

      {showDetails && (
        <div className="z-20 mt-3 flex w-[60%] flex-col">
          <h3
            className={cn(
              "text-2xl font-bold tracking-tight transition-colors",
              "text-[#fff6e5]",
            )}
          >
            {title}
          </h3>
          <p
            className={cn(
              "mt-1 text-lg font-medium transition-colors",
              "text-[#ded2bb]",
            )}
          >
            {artist} &bull; {releaseType} &bull; {year}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Great UI Component
 *
 * Built with React, TypeScript, Tailwind CSS, and Framer Motion.
 * Designed to be accessible, customizable, and production-ready.
 *
 * Website: https://great-ui.com
 * GitHub: https://github.com/Saurabh-2607/GreatUI
 * X (Great UI): https://x.com/GreatUIHQ
 *
 * Released under the Great UI Custom License Agreement.
 * Contributions, issues, and feature requests are always welcome.
 *
 * Author: Saurabh Sharma
 * X: https://x.com/srbh_s
 */
