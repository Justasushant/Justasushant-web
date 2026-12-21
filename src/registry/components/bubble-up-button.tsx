/*
Dinil Thilakarathne / Sona UI
Source: https://www.sonaui.com/r/bubble-up-button.json
Original 21st listing: https://dev.21st.dev/@sona-ui/components/sona-bubble-up-button
Modified for this Lab: local styling, self-contained imports and/or export compatibility.
MIT License

Copyright (c) 2026 Dinil Thilakarathne

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
"use client";

import {
  type MotionConfigProps,
  motion,
  useAnimation,
  useReducedMotion,
} from "motion/react";
import { type ReactNode, useRef } from "react";
const cn = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

export interface BubbleUpButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Content to display inside the button */
  children?: ReactNode;
  /** Motion configuration for animations */
  motionControls?: Pick<MotionConfigProps, "transition">;
  /** Additional CSS classes */
  className?: string;
}
export default function BubbleUpButton({
  children = "Hover me!",
  motionControls = {
    transition: { type: "spring", stiffness: 300, damping: 32 },
  },
  className = "",
  disabled = false,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: BubbleUpButtonProps) {
  const controls = useAnimation();
  const shouldReduceMotion = useReducedMotion();
  // Tracks the latest intent so a re-enter during the exit animation
  // doesn't get clobbered by the post-exit reset.
  const hoverIntent = useRef(false);

  const fill = async () => {
    hoverIntent.current = true;
    await controls.start({
      clipPath: "ellipse(120% 120% at 50% 100%)",
      transition: shouldReduceMotion ? { duration: 0 } : undefined,
    });
  };

  const drain = async () => {
    hoverIntent.current = false;
    await controls.start({
      clipPath: "ellipse(120% 120% at 50% -120%)",
      transition: shouldReduceMotion ? { duration: 0 } : undefined,
    });
    if (!hoverIntent.current) {
      controls.set({ clipPath: "ellipse(0% 0% at 50% 100%)" });
    }
  };

  return (
    <button
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        // Touch has no hover; fill on focus instead so it never sticks.
        if (event.pointerType !== "touch") fill();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (event.pointerType !== "touch") drain();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        fill();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        drain();
      }}
      disabled={disabled}
      className={cn(
        "relative isolate flex h-fit w-fit cursor-pointer overflow-clip rounded-2xl bg-[#f3eee7] text-[#21190f] px-16 py-2",
        "transition-opacity duration-[var(--sona-duration-feedback,220ms)]",
        "focus-visible:ring-2 focus-visible:ring-[#f26936] focus-visible:ring-offset-2 focus-visible:ring-offset-[#201c18] focus:outline-none",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <motion.div
        animate={controls}
        initial={{ clipPath: "ellipse(0% 0% at 50% 100%)" }}
        transition={motionControls.transition}
        className="absolute left-0 top-0 h-full w-full bg-[#f26936]"
        aria-hidden="true"
      />
      <span className="relative text-white mix-blend-difference">
        {children}
      </span>
    </button>
  );
}
