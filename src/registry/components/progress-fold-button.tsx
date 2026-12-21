/*
Lucas Bassetti / GodUI
Source: https://godui.design/r/progress-fold-button.json
Original 21st listing: https://21st.dev/@lucasbassetti/components/progress-fold-button/loading-progress
Modified for this Lab: local styling, self-contained imports and/or export compatibility.
MIT License

Copyright (c) 2026 Lucas Bassetti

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

import * as React from "react";

export type ProgressFoldButtonVariant = "primary" | "secondary";
export type ProgressFoldButtonSize = "sm" | "md" | "lg";
export type ProgressFoldButtonStatus = "idle" | "loading";

export type ProgressFoldButtonProps =
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ProgressFoldButtonVariant;
    size?: ProgressFoldButtonSize;
    /**
     * Loading lifecycle. `loading` folds the front face open and runs the
     * progress bar behind it. Fully controlled.
     */
    status?: ProgressFoldButtonStatus;
    /**
     * 0–100. With `status="loading"` a value makes the bar determinate (fills
     * to that percentage); omitting it makes the bar indeterminate (a segment
     * sweeps across).
     */
    progress?: number;
  };

// `group` drives the fold + progress state from the button's data-* attributes.
const BUTTON_BASE =
  "group relative inline-flex cursor-pointer select-none whitespace-nowrap border-none p-0 bg-[#5d3020] font-medium [perspective:800px] [transform-style:preserve-3d] [-webkit-tap-highlight-color:transparent] focus-visible:[outline:2px_solid_#ff7340] focus-visible:[outline-offset:4px] disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none";

const LAYERS_BASE = "absolute inset-0 -z-[1] overflow-hidden";

// Folding front face — tilts back on hover / focus / while loading.
const FRONT_BASE =
  "relative grid w-full place-items-center rounded-[inherit] [transform:rotateX(0deg)] [transform-origin:top_center] [transition:transform_0.2s] group-hover:[transform:rotateX(35deg)] group-focus-visible:[transform:rotateX(35deg)] group-data-[status=loading]:[transform:rotateX(35deg)] motion-reduce:[transition:none]";

// Progress bar: determinate scales from the left to --progress-fold-fill
// (0–1, transition armed a frame after entering loading); indeterminate
// sweeps a fixed 40%-wide segment on a loop.
const BAR_BASE =
  "absolute top-0 left-0 h-full w-full origin-left [transform:scaleX(0)] group-data-[determinate=true]:[transform:scaleX(var(--progress-fold-fill,0))] group-[&[data-determinate=true][data-armed=true]]:[transition:transform_0.25s_ease] group-[&[data-status=loading]:not([data-determinate=true])]:w-[40%] group-[&[data-status=loading]:not([data-determinate=true])]:animate-[lab-progress-fold_1.3s_ease-in-out_infinite] motion-reduce:group-[&[data-determinate=true][data-armed=true]]:[transition:none] motion-reduce:group-[&[data-status=loading]:not([data-determinate=true])]:animate-none";

// Outer button + clip layer share the per-size radius (--button-radius-*).
const radiusClasses: Record<ProgressFoldButtonSize, string> = {
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
};

const frontSizeClasses: Record<ProgressFoldButtonSize, string> = {
  sm: "px-4 py-2 text-xs leading-5",
  md: "px-6 py-3 text-sm leading-5",
  lg: "px-8 py-4 text-base leading-6",
};

const frontClasses: Record<ProgressFoldButtonVariant, string> = {
  primary: "bg-[#ff7440] text-[#1c0f09]",
  secondary: "bg-[#e4e1df] text-[#21190f]",
};

// Fold side: a faint tint at rest (back), a stronger one while the progress
// bar runs. Alpha utilities blend with the surrounding background so the
// effect adapts to light and dark themes.
const backClasses: Record<ProgressFoldButtonVariant, string> = {
  primary: "bg-[#ff7440]/15",
  secondary: "bg-white/15",
};

const barClasses: Record<ProgressFoldButtonVariant, string> = {
  primary: "bg-[#ff7440]/60",
  secondary: "bg-white/35",
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

const ProgressFoldButton = React.forwardRef<
  HTMLButtonElement,
  ProgressFoldButtonProps
>(
  (
    {
      className,
      style,
      children,
      variant = "primary",
      size = "md",
      status = "idle",
      progress,
      ...props
    },
    ref,
  ) => {
    const isLoading = status === "loading";
    const isDeterminate = isLoading && progress != null;
    const clamped = progress != null ? clampPercent(progress) : undefined;

    // Snap the fill to 0 on entering loading, then arm the smooth transition a
    // frame later so progress animates without the entry flashing from full.
    const [armed, setArmed] = React.useState(false);
    React.useEffect(() => {
      if (!isLoading) {
        setArmed(false);
        return;
      }
      setArmed(false);
      const id = requestAnimationFrame(() => setArmed(true));
      return () => cancelAnimationFrame(id);
    }, [isLoading]);

    return (
      <button
        ref={ref}
        type="button"
        data-variant={variant}
        data-size={size}
        data-status={isLoading ? "loading" : undefined}
        data-determinate={isDeterminate ? "true" : undefined}
        data-armed={armed ? "true" : undefined}
        aria-busy={isLoading || undefined}
        className={`${BUTTON_BASE} ${radiusClasses[size]} ${className ?? ""}`}
        style={
          clamped != null
            ? ({
                ...style,
                "--progress-fold-fill": clamped / 100,
              } as React.CSSProperties)
            : style
        }
        {...props}
      >
        <span
          className={`${LAYERS_BASE} ${radiusClasses[size]}`}
          aria-hidden="true"
        >
          <span className={`absolute inset-0 ${backClasses[variant]}`} />
          <style>{`@keyframes lab-progress-fold { from { transform: translateX(-100%); } to { transform: translateX(250%); } }`}</style><span className={`${BAR_BASE} ${barClasses[variant]}`} />
        </span>
        <span
          data-slot="progress-fold-front"
          className={`${FRONT_BASE} ${frontSizeClasses[size]} ${frontClasses[variant]}`}
        >
          {children}
        </span>
        {isLoading ? (
          <span
            className="sr-only"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={isDeterminate ? clamped : undefined}
            aria-valuetext={isDeterminate ? `${clamped}%` : "Loading"}
          />
        ) : null}
      </button>
    );
  },
);
ProgressFoldButton.displayName = "ProgressFoldButton";

export { ProgressFoldButton };

export default ProgressFoldButton;
