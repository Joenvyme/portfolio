// The stroke guides reveal the actual typefaces in writing order, including
// the detached dots and cross strokes. The coordinates use Sedgwick Ave Display at 96px.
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

export default function Lettering() {
  const id = "graffiti-ink";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 187 786 170"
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
          strokeWidth={40}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {graffiti.map((d, index) => (
            <path key={index} d={d} pathLength="1" />
          ))}
        </g>
      </mask>
      <text
        mask={`url(#${id})`}
        x={10}
        y={290}
        fontSize={96}
        style={{
          fontFamily: "var(--font-graffiti)",
        }}
        fill="currentColor"
      >
        Creative Developer
      </text>
    </svg>
  );
}
