// npm install rough-notation
import { annotate } from "rough-notation";
import { useEffect, useRef } from "react";
export default function Highlighter({
  text = "Small details",
  color = "#ff6622",
  type = "highlight",
}: {
  text?: string;
  color?: string;
  type?: "highlight" | "circle" | "underline" | "box";
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mark = annotate(ref.current!, {
      type,
      color,
      multiline: true,
      padding: 5,
      strokeWidth: 3,
      animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    mark.show();
    return () => mark.remove();
  }, [type, text, color]);
  return (
    <span className="isolate text-3xl font-bold">
      <span ref={ref}>{text}</span>
    </span>
  );
}
