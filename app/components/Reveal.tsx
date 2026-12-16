"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "../lib/gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "h2";
};

export default function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const element = ref.current;
      if (
        !element ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      // Keep reveals aligned when project filters or the exhibition archive change height.
      const reveal = gsap.from(element, {
        paused: true,
        opacity: 0,
        y: 30,
        duration: 0.85,
        ease: "power3.out",
        delay: delay / 1000,
      });
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          reveal.play();
          observer.disconnect();
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
