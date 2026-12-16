// The stroke guides reveal the actual typefaces in writing order, including
// the detached dots and cross strokes. Both sets use the fonts' native metrics.
const graffiti = [
  "M51 235 Q48 201 29 242 C4 294 40 291 53 268",
  "M68 282 L72 231 Q130 237 76 256 L104 287",
  "M146 240 L116 232 L114 285 L145 275 M118 262 L139 262",
  "M155 285 L181 229 L191 285 M160 259 L193 279",
  "M217 212 L209 290 M191 236 L234 231",
  "M241 234 L238 288 M246 210 L243 223",
  "M256 230 L265 285 L292 220",
  "M321 241 L297 230 L294 285 L331 275 M295 261 L321 260",
  "M380 219 L375 280 M362 213 Q489 260 360 282",
  "M475 241 L443 229 L440 284 L474 275 M446 260 L466 260",
  "M480 223 L493 287 L523 220",
  "M554 241 L526 229 L524 285 L561 275 M530 260 L546 260",
  "M586 204 L574 288",
  "M614 239 C588 310 649 281 624 242 Q610 225 592 257",
  "M647 226 L641 346 M643 236 Q700 232 631 287",
  "M722 242 L688 230 L686 284 L720 276 M690 261 L709 260",
  "M730 284 L735 228 Q785 232 740 257 L766 287",
];

const signature = [
  "M99 32 C66 61 153 6 96 23 C45 32 6 105 85 61 C11 93 -10 171 78 115 S83 29 63 48",
  "M107 84 C149 74 100 109 83 92 C52 68 23 146 73 91",
  "M130 116 L163 91 Q101 162 192 90 Q121 165 213 93 L181 130 Q273 59 218 112 Q192 145 241 115",
  "M235 118 C339 -3 359 -10 248 103 C141 252 231 135 246 116 Q233 151 281 100",
  "M298 91 C250 99 250 157 291 109 Q313 77 284 106 Q283 137 329 90 L297 129 Q370 61 338 103 Q316 134 365 102",
  "M388 89 C338 86 320 168 390 88 L359 127 Q285 213 313 171 L397 108",
  "M395 113 C455 81 423 82 403 99 Q357 160 458 97",
  "M427 110 L476 54 Q363 184 474 99 L500 54 Q379 185 483 96 M428 75 L514 77",
  "M512 89 C464 87 447 169 511 90 Q448 165 526 105",
  "M517 114 C600 5 652 -2 523 106 Q497 151 534 118 Q568 64 528 116 Q533 135 581 87",
  "M543 119 C626 0 684 -4 558 101 Q511 162 590 96",
  "M574 116 Q645 75 591 95 C561 122 557 152 610 109",
];

export default function Lettering({ role = false }: { role?: boolean }) {
  const id = role ? "graffiti-ink" : "signature-ink";
  return (
    <svg
      aria-hidden="true"
      viewBox={role ? "0 187 786 170" : "0 0 635 206"}
      className="block w-full overflow-visible"
    >
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x="-10"
        y="-10"
        width="830"
        height="390"
      >
        <g
          fill="none"
          stroke="white"
          strokeWidth={role ? 40 : 23}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {(role ? graffiti : signature).map((d, index) => (
            <path key={index} d={d} pathLength="1" />
          ))}
        </g>
      </mask>
      <text
        mask={`url(#${id})`}
        x={role ? 10 : 20}
        y={role ? 290 : 130}
        fontSize={role ? 96 : 152}
        style={{
          fontFamily: role ? "var(--font-graffiti)" : "var(--font-signature)",
        }}
        fill="currentColor"
      >
        {role ? "Creative Developer" : "& unforgettable"}
      </text>
    </svg>
  );
}
