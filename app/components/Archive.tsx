type Entry = {
  label: string;
  title: string;
  // Keep the references for verification. Only the publication name is rendered.
  sources: [name: string, url: string, ...otherUrls: string[]][];
};

const art: Entry[] = [
  {
    label: "2024 · Lake Constance",
    title:
      "An AR reconstruction of a slave ship for an exhibition on colonial history",
    sources: [
      ["Sarah Montani", "https://sarahmontani.com/history-live"],
      [
        "St. Gallen City Archives",
        "https://stadtarchiv.ch/inhalt/Krauer_Stadelmann_Konquistadoren_2024.pdf#page=90",
      ],
    ],
  },
  {
    label: "2023 · New York",
    title: "A Tribute to Earth Day, an installation for a Manhattan gallery",
    sources: [
      ["Sarah Montani", "https://sarahmontani.com/new-york"],
      [
        "Gerhard Knolmayer",
        "https://www.knolmayer.art/aratop/ara-climate/augmented-new-york-exh/nyc-earth-day",
      ],
      [
        "ArtOffer",
        "https://www.artoffer.com/Gerhard-Knolmayer-1/A-Tribute-to-Earth-Day-2023-Natur-Erde-Weltraum/374019",
      ],
    ],
  },
  {
    label: "2023 · Los Angeles",
    title: "Blue Planet, a globe built from two climate paintings",
    sources: [["Sarah Montani", "https://sarahmontani.com/los-angeles"]],
  },
  {
    label: "2022 · Miami Beach",
    title: "Abyss Spheres, a deep-sea sculpture inspired by the anglerfish",
    sources: [["Sarah Montani", "https://sarahmontani.com/miami"]],
  },
  {
    label: "2022 · Kassel",
    title: "Seven independent AR interventions during documenta fifteen",
    sources: [["Sarah Montani", "https://sarahmontani.com/documenta"]],
  },
  {
    label: "2022 · Venice",
    title: "From alcohol ink on paper to a digital sphere at Tana Kunstraum",
    sources: [["Sarah Montani", "https://sarahmontani.com/biennale2022"]],
  },
  {
    label: "2022 · Wasserburg",
    title: "Metaspheres at the SKULPTURA sculpture exhibition",
    sources: [
      ["Wasserburg", "https://www.wasserburg-bodensee.de/kuenstler-skulptura/"],
      [
        "SKULPTURA catalogue",
        "https://media.canvayo.com/uploads/sites/c712258d4a51d434127c95a0835e70b3/2022/05/SkulpturaInnenseitenMontani.pdf#page=1",
      ],
      [
        "Sarah Montani",
        "https://sarahmontani.com/skulptura2022",
        "https://sarahmontani.com/metaspheres-art",
      ],
    ],
  },
];

const coverage: Entry[] = [
  {
    label: "2023 · Fashion",
    title: "What do we wear in the metaverse?",
    sources: [
      ["Fundscene", "https://fundscene.com/nachhaltige-mode-im-metaverse/"],
      [
        "modelvita",
        "https://modelvita.com/en/fashion-magazine/2023/when-the-internet-finds-nothing-to-wear-in-my-closet/94860",
      ],
    ],
  },
  {
    label: "2022 · Art",
    title: "A virtual dive during Art Basel Miami Beach",
    sources: [
      [
        "FOTOCULT Magazin",
        "https://www.fotocultmagazin.com/fotocultblog/unterwasserkunst-waehrend-der-art-basel-miami-beach",
      ],
      [
        "eventmasterbook",
        "https://eventmasterbook.com/magazine/art-basel-miami-hosts-a-virtual-dive-into-the-deep-sea",
        "https://eventmasterbook.de/magazin/art-basel-miami-laedt-zum-virtuellen-tauchgang-in-die-tiefsee/",
      ],
      ["Genussmänner", "https://www.genussmaenner.de/aid%3D76888.phtml"],
    ],
  },
  {
    label: "2022 · Architecture",
    title: "Our sculptures inside DaeWha Kang’s virtual gallery",
    sources: [
      [
        "Fundscene",
        "https://fundscene.com/daewha-kang-entwirft-metaverse-galerie/",
      ],
    ],
  },
  {
    label: "2022 · Press release",
    title: "The launch of Weblaw’s Metaverse Lab",
    sources: [
      [
        "Weblaw",
        "https://www.weblaw.ch/en/community/newsatweblaw/2023/powerhouse-metaverse.html",
      ],
    ],
  },
];

const weblawProfile: Entry["sources"][number] = [
  "Weblaw",
  "https://weblaw.ch/community/people/profile.html?person=83abaf0d-79a5-4d3a-b306-e154cec89fc0",
];

const legal: Entry[] = [
  {
    label: "2024 · Live demo",
    title: "Image to Speech in the Experiential Zone at Weblaw Forum LegalTech",
    sources: [
      ["Weblaw", "https://www.weblaw.ch/en/academy/forum/forum-2024.html"],
    ],
  },
  {
    label: "2023 · Talk & workshop",
    title: "Legal innovation and a virtual courtroom at LEGAL REVOLUTION",
    sources: [
      weblawProfile,
      [
        "Aptiq",
        "https://aptiq.ch/conference-workshop-au-legal-revolution-2023/",
      ],
    ],
  },
  {
    label: "2023 · Opening keynote",
    title: "The potential of the metaverse for businesses at e-forum Zürich",
    sources: [
      [
        "IT-Fachanwalt",
        "https://it-fachanwalt.ch/e-forum-2023-metaverse-ki-cyber-security-co-chancen-und-herausforderungen-fuer-unternehmen/",
      ],
    ],
  },
  {
    label: "2022 · Talk",
    title: "Exploring the metaverse at ARQIS Innovation Day",
    sources: [
      weblawProfile,
      ["Aptiq", "https://aptiq.ch/conference-arqis-innovation-day-2022/"],
    ],
  },
  {
    label: "2022 · Workshop",
    title:
      "Virtual and augmented reality at the 8th Weblaw Forum LegalTech in Zürich",
    sources: [
      weblawProfile,
      [
        "European Legal Technology Association",
        "https://elta.org/event/8-weblaw-forum-legaltech/",
      ],
    ],
  },
  {
    label: "Bern & Zürich · Training",
    title: "Using VR to reconstruct crime scenes in workshops for lawyers",
    sources: [
      [
        "Aptiq",
        "https://aptiq.ch/formation-a-weblaw-berne/",
        "https://aptiq.ch/formation-pour-avocats-et-juristes-a-zurich/",
      ],
    ],
  },
];

const live: Entry[] = [
  {
    label: "Biel/Bienne · Workshop",
    title: "Art and the metaverse at TEDxBielBienne",
    sources: [["Aptiq", "https://aptiq.ch/art-et-metaverse-a-tedxbielbienne/"]],
  },
  {
    label: "2023 · Saint-Imier",
    title: "Virtual and augmented reality in the workplace at PRO››pulse",
    sources: [
      weblawProfile,
      ["CEP", "https://www.cep.ch/evenements/propulse2/"],
    ],
  },
  {
    label: "2022 · Workshop",
    title: "An immersive VR and AR workshop at the Swiss Innovation Forum",
    sources: [weblawProfile],
  },
  {
    label: "St. Gallen · Live AR",
    title:
      "Augmented reality on the runway at the UN-DRESS sustainable fashion show",
    sources: [
      weblawProfile,
      ["Aptiq", "https://aptiq.ch/defile-de-mode-et-realite-augmentee/"],
    ],
  },
  {
    label: "Vienna · Workshop",
    title: "Making digital art at Kunstfabrik Wien",
    sources: [weblawProfile],
  },
  {
    label: "Aptiq · Training",
    title: "Workshops on generative AI, extended reality and blockchain",
    sources: [
      [
        "Aptiq",
        "https://aptiq.ch/formation/formation-ia/",
        "https://aptiq.ch/formation/metaverse/",
        "https://aptiq.ch/formation/blockchain/",
      ],
    ],
  },
];

function Entries({ items }: { items: Entry[] }) {
  return (
    <ul className="divide-y divide-white/15 border-y border-white/15">
      {items.map(({ label, title, sources }) => (
        <li
          key={title}
          className="grid gap-2 py-5 md:grid-cols-[13rem_1fr] md:gap-6 md:py-6"
        >
          <span className="pt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-dim">
            {label}
          </span>
          <div>
            <h3 className="text-balance font-display text-xl font-semibold leading-tight tracking-tight md:text-2xl">
              {title}
            </h3>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-bone-dim">
              <span className="mr-3 font-mono text-[10px] uppercase tracking-[0.12em]">
                {sources.length === 1 ? "Source" : "Sources"}
              </span>{" "}
              {sources.map(([name]) => name).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Archive() {
  return (
    <div className="border-t border-white/10">
      <section
        id="art"
        className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
      >
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <span className="section-label">(03) — Digital art</span>
            <h2 className="section-heading">Art in AR</h2>
            <p className="mt-6 max-w-xl text-pretty leading-relaxed text-bone-dim">
              Under the name Aptiq, I worked with Sarah Montani to turn her
              paintings into digital sculptures. With your phone, you can place
              one in your room and walk around it.
            </p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="-110 -110 220 220"
            className="mx-auto w-44 text-bone-dim md:w-72"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.55"
          >
            {Array.from({ length: 48 }, (_, i) => (
              <ellipse
                key={i}
                rx="98"
                ry={33 + i}
                transform={`rotate(${i * 3.75})`}
              />
            ))}
          </svg>
        </div>
        <div className="mt-12">
          <Entries items={art.slice(0, 3)} />
        </div>
        <details className="group">
          <summary className="cursor-pointer list-none py-6 font-mono text-xs uppercase tracking-widest text-bone hover:text-white">
            <span className="group-open:hidden">+ Show 2022 exhibitions</span>
            <span className="hidden group-open:inline">
              − Hide 2022 exhibitions
            </span>
          </summary>
          <Entries items={art.slice(3)} />
        </details>
        <div id="press" className="pt-16 md:pt-24">
          <h2 className="mb-9 font-display text-3xl font-semibold tracking-tight md:text-5xl">
            Press &amp; mentions
          </h2>
          <Entries items={coverage} />
        </div>
      </section>
      <section id="live" className="border-t border-white/10 bg-ink-850">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <span className="section-label">(04) — Live</span>
          <h2 className="section-heading mb-10">Talks &amp; workshops</h2>
          <h3 className="section-label mb-5">Law &amp; technology</h3>
          <Entries items={legal} />
          <h3 className="section-label mb-5 mt-16">
            Art &amp; immersive experiences
          </h3>
          <Entries items={live} />
        </div>
      </section>
    </div>
  );
}
