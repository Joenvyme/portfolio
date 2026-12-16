// Single-line pen strokes. Lowercase letters join at y=34 on a shared baseline.
const script: Record<string, [number, ...string[]]> = {
  C: [39, "M31 19 C58 -11 9 -3 5 31 C2 55 27 46 39 34"],
  D: [
    43,
    "M9 10 Q7 30 6 46",
    "M-1 16 C13 -8 52 3 35 29 C24 46 -3 49 6 41 Q20 49 43 34",
  ],
  a: [
    24,
    "M0 34 C11 18 18 23 16 28 C6 15 -2 48 10 41 Q15 37 17 26 Q13 55 24 34",
  ],
  b: [
    23,
    "M0 34 C22 5 7 -6 4 22 Q0 37 3 43 C16 8 25 36 8 42 Q4 44 5 39 Q14 42 23 34",
  ],
  c: [19, "M0 34 C9 16 18 24 13 29 C10 17 -8 56 19 34"],
  e: [18, "M0 34 C17 34 12 17 5 26 C-4 38 3 53 18 34"],
  f: [16, "M0 34 C21 4 8 -6 5 17 C2 31 8 64 1 61 C-5 59 1 34 16 34"],
  g: [
    24,
    "M0 34 C9 19 17 22 17 28 C8 16 -4 52 11 40 L18 26 C17 53 14 67 5 60 Q-1 55 24 34",
  ],
  i: [10, "M0 34 L4 26 Q0 55 10 34", "M5 18 l1 -2"],
  l: [13, "M0 34 C23 4 1 -11 2 32 Q2 53 13 34"],
  n: [21, "M0 34 L4 25 L3 43 C15 9 15 28 14 35 Q13 50 21 34"],
  o: [22, "M0 34 C11 9 20 34 10 41 C-1 48 1 25 9 25 C17 23 12 38 22 34"],
  p: [22, "M0 34 L5 25 L3 60 C2 34 12 17 16 27 C20 36 7 47 7 40 Q16 41 22 34"],
  r: [17, "M0 34 C12 16 1 20 4 26 L13 26 Q5 54 17 34"],
  t: [13, "M0 34 Q6 23 7 11 Q-4 62 13 34", "M-4 23 L15 21"],
  u: [23, "M0 34 L5 25 C-2 53 12 43 15 25 Q11 55 23 34"],
  v: [21, "M0 34 L5 25 C1 64 22 25 15 24 Q13 33 21 34"],
  "&": [
    48,
    "M42 43 C17 45 4 2 22 4 C37 8 -5 31 5 41 Q16 54 37 22",
    "M27 29 Q36 25 45 24",
  ],
  " ": [14],
};

export default function Handwriting({ text }: { text: string }) {
  let x = 0;
  const strokes = Array.from(text).map((letter, i) => {
    const [advance, ...paths] = script[letter];
    const start = x;
    x += advance;
    return (
      <g key={i} transform={`translate(${start} 0)`}>
        {paths.map((d, j) => (
          <path key={j} d={d} pathLength="1" />
        ))}
      </g>
    );
  });

  return (
    <svg
      aria-hidden="true"
      viewBox={`-12 -7 ${x + 28} 76`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform={`translate(9 5) rotate(-1.6) skewX(-12)`}>{strokes}</g>
    </svg>
  );
}
