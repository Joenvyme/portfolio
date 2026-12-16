export const categories = ["Digital art", "SaaS", "Fun"] as const;

type Project = {
  name: string;
  url: string;
  category: (typeof categories)[number];
  teaser: string;
  image: string;
  backdrop: string;
};

export const projects: Project[] = [
  {
    name: "Renderz",
    url: "https://www.renderz.ch/",
    category: "SaaS",
    teaser: "From a pencil sketch to a photoreal architectural render.",
    image: "renderz",
    backdrop: "#d9a77f",
  },
  {
    name: "Aloy",
    url: "https://aloy-law.com/",
    category: "Digital art",
    teaser: "A conversation with a fictional Swiss legal adviser.",
    image: "aloy",
    backdrop: "#9285ba",
  },
  {
    name: "DuoPop",
    url: "https://myduopop.com/",
    category: "Fun",
    teaser: "Turn a photo of you and your favourite people into a sticker pack.",
    image: "duopop",
    backdrop: "#e998c7",
  },
  {
    name: "Sorana",
    url: "https://sorana.ch/",
    category: "SaaS",
    teaser: "An AI workspace where architects can ask questions across project files.",
    image: "sorana",
    backdrop: "#9daea7",
  },
  {
    name: "Aptiq",
    url: "https://aptiq.ch/",
    category: "Digital art",
    teaser: "My studio for 3D animation, virtual worlds and augmented reality.",
    image: "aptiq",
    backdrop: "#4eafb3",
  },
  {
    name: "Admin-Zen",
    url: "https://www.admin-zen.ch/",
    category: "SaaS",
    teaser: "A checklist tailored to your canton for gathering Swiss tax documents.",
    image: "admin-zen",
    backdrop: "#abcb6c",
  },
  {
    name: "OpenGlossa",
    url: "https://openglossa.ch/",
    category: "SaaS",
    teaser: "Swiss legal translations with a source for each term.",
    image: "openglossa",
    backdrop: "#899cdd",
  },
  {
    name: "L’islam en histoires",
    url: "https://les-petites-lanternes.vercel.app/",
    category: "Digital art",
    teaser: "Three illustrated books following Inès and Sami through the streets of Fez.",
    image: "islam-stories",
    backdrop: "#e8af65",
  },
  {
    name: "OpenPrivacy",
    url: "https://www.openprivacy.ch/",
    category: "SaaS",
    teaser: "Anonymise sensitive documents directly on your computer.",
    image: "openprivacy",
    backdrop: "#86abc5",
  },
];

export type Reference = {
  quote: string;
  name: string;
  role: string;
};

export const references: Reference[] = [
  {
    quote: "The way forward, the mindset to embody. Bravo — I'm following you!",
    name: "Valérie M. Saintot",
    role: "Lawyer · Adjunct Professor",
  },
  {
    quote: "The best in the industry!",
    name: "Tobias Neufeld",
    role: "Lawyer · Digitalist · Strategist",
  },
  {
    quote: "A truly fascinating demo, and genuinely innovative support.",
    name: "Garif Yalak",
    role: "Dr. sc. ETH · Digital Transformation Lead, Cisco",
  },
  {
    quote: "Such a fun experience — thank you!",
    name: "Johana ten Hove",
    role: "Head of Technology Consulting",
  },
  {
    quote: "Thrilling, with remarkable support for innovation.",
    name: "Philippe Künzler",
    role: "Director · Swiss Federal Archives",
  },
  {
    quote: "It was a great experience.",
    name: "Ferdinand Wegener",
    role: "Editor-in-Chief · Cologne Technology Review & Law",
  },
];
