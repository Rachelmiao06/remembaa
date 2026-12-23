/** Ids of the shared SVG filters. Drawings point at these; PenFilterDefs defines them. */
export const PEN_FILTER = {
  /** Wobble for illustrations. */
  line: "ui-pen",
  /** Smaller wobble for checkboxes and day marks. */
  small: "ui-pen-s",
  /** Pencil grain, only on the one coloured detail of a drawing. */
  grain: "ui-pen-grain",
} as const;

export const penFilter = (name: keyof typeof PEN_FILTER) => `url(#${PEN_FILTER[name]})`;

/** Render once per page, before any drawing. Without it the pen drawings may not paint. */
export function PenFilterDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <filter id={PEN_FILTER.line} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={PEN_FILTER.small} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={PEN_FILTER.grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="2" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.5 0 0 0 1.6" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
