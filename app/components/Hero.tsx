"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import Handwriting from "./Handwriting";

function Wordmark() {
  return (
    <span className="hero-word select-none whitespace-nowrap font-display text-[clamp(2rem,9.3vw,8rem)] font-extrabold leading-[0.85] tracking-tightest">
      <span className="hero-left inline-block">JOEN</span>
      <span className="hero-right inline-block">VYME</span>
    </span>
  );
}

function write(
  timeline: gsap.core.Timeline,
  paths: SVGPathElement[],
  at: number,
  duration: number,
) {
  const lengths = paths.map((path) => path.getTotalLength());
  const total = lengths.reduce((a, b) => a + b, 0);
  paths.forEach((path, i) => {
    const time = (duration * lengths[i]) / total;
    timeline.fromTo(
      path,
      { strokeDasharray: 1, strokeDashoffset: 1, visibility: "hidden" },
      {
        strokeDashoffset: 0,
        visibility: "visible",
        ease: "none",
        duration: time,
      },
      at,
    );
    at += time;
  });
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const select = gsap.utils.selector(section);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = gsap.timeline();
        intro
          .from(select(".hero-avatar"), {
            scale: 0.87,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          })
          .from(select(".hero-word"), { opacity: 0, duration: 0.65 }, 0.15);
        write(
          intro,
          Array.from(section.querySelectorAll<SVGPathElement>(".role path")),
          0.5,
          1.65,
        );
        intro
          .from(
            select(".typed span"),
            { display: "none", duration: 0.01, stagger: 0.085 },
            2.25,
          )
          .fromTo(
            select(".cursor"),
            { opacity: 0 },
            { opacity: 1, duration: 0.01 },
            2.2,
          )
          .to(select(".cursor"), {
            opacity: 0,
            duration: 0.38,
            ease: "steps(1)",
            repeat: 5,
            yoyo: true,
          })
          .set(select(".cursor"), { opacity: 0 });
      });
      media.add(
        "(prefers-reduced-motion: no-preference) and (min-height: 500px)",
        () => {
          const canvas = section.querySelector("canvas")!;
          let cancelled = false;
          let cleanup: (() => void) | undefined;
          const stop = () => {
            cancelled = true;
            cleanup?.();
            cleanup = undefined;
            section.classList.remove("journey-ready");
            ScrollTrigger.refresh();
          };
          canvas.addEventListener("webglcontextlost", stop);
          async function start() {
            const { createJourney } = await import("../lib/journey");
            await document.fonts.ready;
            if (cancelled) return;
            const context = canvas.getContext("webgl2", {
              alpha: true,
              antialias: true,
            });
            if (!context) return;
            const scene = createJourney(canvas, context);
            const state = { travel: 0, light: 0, pop: 0, drop: 0 };
            const draw = () =>
              scene.draw(state.travel, state.light, state.pop, state.drop);
            const story = gsap.timeline({ paused: true, onUpdate: draw });
            cleanup = () => {
              story.scrollTrigger?.kill();
              story.revert();
              scene.dispose();
            };
            const anchor = document.getElementById(location.hash.slice(1));
            const keepPosition =
              anchor && Math.abs(anchor.getBoundingClientRect().top) < 2;
            section.classList.add("journey-ready");
            scene.resize();
            story
              .to(
                select(".hero-left"),
                { x: "-65vw", duration: 1.45, ease: "power2.in" },
                0,
              )
              .to(
                select(".hero-right"),
                { x: "65vw", duration: 1.45, ease: "power2.in" },
                0,
              )
              .to(
                select(".hero-avatar-wrap"),
                { scale: 1.5, opacity: 0, duration: 1.05 },
                0,
              )
              .to(select(".intro"), { autoAlpha: 0, duration: 0.24 }, 1.22)
              .to(state, { travel: 1, duration: 7, ease: "none" }, 0)
              .to(state, { light: 0.96, duration: 1 }, 0.35)
              .to(state, { light: 0, duration: 0.65 }, 5.85);
            select(".chapter").forEach((line, i) => {
              const time = 1.12 + i * 2.18;
              story
                .fromTo(
                  line,
                  { opacity: 0, scale: 0.46 },
                  { opacity: 1, scale: 1, duration: 0.76 },
                  time,
                )
                .to(
                  line,
                  { scale: 1.05, duration: 0.76, ease: "none" },
                  time + 0.76,
                )
                .to(
                  line,
                  { opacity: 0, scale: 1.7, ease: "power2.in", duration: 0.62 },
                  time + 1.52,
                );
            });
            story
              .to(state, { pop: 1, ease: "power3.out", duration: 0.42 }, 5.5)
              .to(state, { drop: 1, ease: "none", duration: 1.48 }, 7);
            write(
              story,
              Array.from(
                section.querySelectorAll<SVGPathElement>(".last-word path"),
              ),
              8.15,
              1.46,
            );
            story.to({}, { duration: 0.39 });
            ScrollTrigger.create({
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              animation: story,
              scrub: 0.32,
              onRefresh: () => {
                scene.resize();
                draw();
              },
            });
            ScrollTrigger.refresh();
            if (keepPosition) anchor.scrollIntoView({ behavior: "instant" });
          }
          start().catch(stop);
          return () => {
            canvas.removeEventListener("webglcontextlost", stop);
            stop();
          };
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top">
      <div className="journey-stage">
        <div className="intro relative flex h-full flex-col overflow-hidden px-6 pb-7 pt-8 md:px-10 md:pb-10 md:pt-12">
          <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.17em] text-bone-dim md:text-xs">
              <span className="hero-left flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#39ff14] shadow-[0_0_8px_#39ff14]" />
                Available — 2026
              </span>
              <nav
                aria-label="Portfolio"
                className="hero-right flex gap-3 sm:gap-6"
              >
                <a className="py-2 hover:text-white" href="#work">
                  <span className="hidden sm:inline">Selected </span>work
                </a>
                <a className="py-2 hover:text-white" href="#art">
                  Art
                </a>
                <a className="py-2 hover:text-white" href="#live">
                  Live
                </a>
              </nav>
            </div>
            <div className="relative flex flex-1 items-center justify-center">
              <div className="hero-avatar-wrap glow-radial absolute inset-0" />
              <h1 className="flex">
                <Wordmark />
              </h1>
              <div className="hero-avatar-wrap pointer-events-none absolute grid place-items-center">
                <Image
                  src="/3D Head_no-background.png"
                  alt=""
                  width={620}
                  height={620}
                  priority
                  className="hero-avatar h-auto w-[min(60vw,41svh)] animate-float drop-shadow-[0_25px_60px_#0009] md:w-[min(37vw,53svh,480px)]"
                />
              </div>
              <div
                aria-hidden="true"
                className="hero-outline pointer-events-none absolute inset-0 hidden items-center justify-center md:flex"
              >
                <Wordmark />
              </div>
            </div>
            <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:justify-between md:text-left">
              <div className="hero-left">
                <p className="role mx-auto w-[min(72vw,330px)] text-chalk md:mx-0 md:w-[min(38vw,400px)]">
                  <span className="sr-only">Creative Developer</span>
                  <Handwriting text="Creative Developer" />
                </p>
                <p className="mt-1 inline-flex min-h-4 w-[20ch] items-center whitespace-nowrap text-left font-mono text-xs uppercase tracking-[0.28em] text-bone-dim">
                  <span className="sr-only">Joey Montani</span>
                  <span aria-hidden="true" className="typed whitespace-pre">
                    {Array.from("Joey Montani").map((letter, i) => (
                      <span key={i}>{letter}</span>
                    ))}
                  </span>
                  <span
                    aria-hidden="true"
                    className="cursor ml-1 inline-block h-2.5 w-2.5 bg-chalk opacity-0"
                  />
                </p>
              </div>
              <p className="hero-right max-w-sm text-balance text-sm leading-relaxed text-bone-dim">
                Digital creator working across{" "}
                <span className="text-chalk">
                  visuals, software and digital art.
                </span>
                <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.25em]">
                  Neuchâtel · CH
                </span>
              </p>
            </div>
          </div>
          <a
            href="#identity"
            onClick={(event) => {
              const section = root.current!;
              if (!section.classList.contains("journey-ready")) return;
              event.preventDefault();
              const distance =
                section.offsetHeight - section.firstElementChild!.clientHeight;
              window.scrollTo({
                top: section.offsetTop + distance * 0.21,
                behavior: "smooth",
              });
            }}
            className="hero-right mx-auto mt-6 p-2 font-mono text-[10px] uppercase tracking-[0.3em] text-bone-dim hover:text-white"
          >
            ↓ Scroll
          </a>
        </div>
        <div
          className="story pointer-events-none absolute inset-0 hidden"
          aria-hidden="true"
        >
          <div className="last-word absolute inset-0 grid place-items-center">
            <div className="w-[min(70vw,600px)]">
              <Handwriting text="& unforgettable" />
            </div>
          </div>
          <canvas className="absolute inset-0 h-full w-full" />
          <div className="chapter">I turn ideas</div>
          <div className="chapter">
            into interfaces
            <br />
            that feel
          </div>
        </div>
      </div>
    </section>
  );
}
