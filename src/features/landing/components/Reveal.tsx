import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/cn";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Reveals landing sections gently on scroll while staying immediately visible
 * when reduced motion is preferred or IntersectionObserver is unavailable.
 */
export function Reveal({ children, className, delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    if (!("IntersectionObserver" in window)) return true;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) =>
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight,
          )
        ) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -12px 0px" },
    );

    observer.observe(node);
    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight) {
      setVisible(true);
      observer.disconnect();
    }
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={cn(
        visible ? "animate-landing-in opacity-100" : "opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
