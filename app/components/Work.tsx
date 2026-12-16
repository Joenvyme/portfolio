"use client";

import Image from "next/image";
import { useState } from "react";
import { categories, projects } from "./data";

const filters = ["All", ...categories] as const;

export default function Work() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const visible = projects.filter(
    (project) => filter === "All" || project.category === filter,
  );

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-t border-white/10 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label">(02) — Work</span>
            <h2 id="work-heading" className="section-heading">
              Selected work
            </h2>
          </div>
          <div
            className="flex flex-wrap gap-x-5 sm:gap-x-8"
            role="group"
            aria-label="Filter projects"
          >
            {filters.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                className="min-h-11 border-b border-transparent font-mono text-xs text-bone-dim transition-colors hover:text-white aria-pressed:border-chalk aria-pressed:text-white sm:text-sm"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" role="status">
          {visible.length} projects shown
        </p>
        <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
          {visible.map((project) => (
            <li key={project.name} className="min-w-0">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl focus-visible:outline-offset-8"
              >
                <div
                  className="grid aspect-[4/3] place-items-center rounded-xl bg-gradient-to-br from-white/25 via-transparent to-black/20 px-[7%]"
                  style={{ backgroundColor: project.backdrop }}
                >
                  <Image
                    src={`/work/${project.image}.webp`}
                    alt=""
                    unoptimized
                    width={1440}
                    height={900}
                    className="h-auto max-h-full w-full rounded-md object-contain shadow-[0_12px_30px_-6px_#0005] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-1"
                  />
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">
                    {project.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="text-xl motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-bone-dim">
                  {project.teaser}
                </p>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-dim">
                  {project.category} ·{" "}
                  {new URL(project.url).hostname.replace(/^www\./, "")}
                </p>
              </a>
            </li>
          ))}
        </ul>
        {(filter === "Digital art" || filter === "All") && (
          <a
            className="mt-12 inline-block border-b border-bone-dim pb-1 text-sm text-bone hover:text-white"
            href="#art"
          >
            Explore my augmented reality work ↓
          </a>
        )}
      </div>
    </section>
  );
}
