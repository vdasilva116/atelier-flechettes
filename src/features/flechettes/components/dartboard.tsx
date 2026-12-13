"use client";

import { type Dart, dartLabel } from "../engine";

/** Ordre des secteurs dans le sens des aiguilles d'une montre, en partant du haut. */
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 11, 14, 9, 12, 5, 8];

/*
 * Rayons (unités SVG). Les zones double et triple sont volontairement
 * plus larges que sur une vraie cible pour être faciles à toucher au doigt.
 */
const R = {
  bull: 13,
  outerBull: 27,
  triple: [90, 116],
  double: [146, 172],
  numbers: 198,
} as const;

const COLORS = {
  dark: "#2a2724",
  light: "#efe3c8",
  red: "#b0432c",
  green: "#5f8f68",
  cork: "#b98d5f",
  wire: "#8c8a85",
};

function polar(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [r * Math.cos(rad), r * Math.sin(rad)];
}

/** Secteur d'anneau entre les rayons r1 et r2, de l'angle a1 à a2 (degrés). */
function sector(r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r2, a2);
  const [x3, y3] = polar(r1, a2);
  const [x4, y4] = polar(r1, a1);
  const f = (n: number) => n.toFixed(2);
  return `M${f(x1)} ${f(y1)}A${r2} ${r2} 0 0 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r1} ${r1} 0 0 0 ${f(x4)} ${f(y4)}Z`;
}

type Zone = { dart: Dart; d: string; fill: string };

const zones: Zone[] = ORDER.flatMap((segment, i) => {
  const mid = -90 + i * 18;
  const [a1, a2] = [mid - 9, mid + 9];
  const even = i % 2 === 0;
  const single = even ? COLORS.dark : COLORS.light;
  const ring = even ? COLORS.red : COLORS.green;
  return [
    { dart: { segment, multiplier: 1 }, d: sector(R.outerBull, R.triple[0], a1, a2), fill: single },
    { dart: { segment, multiplier: 3 }, d: sector(R.triple[0], R.triple[1], a1, a2), fill: ring },
    { dart: { segment, multiplier: 1 }, d: sector(R.triple[1], R.double[0], a1, a2), fill: single },
    { dart: { segment, multiplier: 2 }, d: sector(R.double[0], R.double[1], a1, a2), fill: ring },
  ] satisfies Zone[];
});

const sameDart = (a?: Dart | null, b?: Dart) =>
  !!a && !!b && a.segment === b.segment && a.multiplier === b.multiplier;

export function Dartboard({
  onHit,
  disabled,
  highlight,
}: {
  onHit: (dart: Dart) => void;
  disabled?: boolean;
  /** Dernière fléchette saisie, mise en évidence sur la cible. */
  highlight?: Dart | null;
}) {
  const zoneProps = (dart: Dart) => ({
    role: "button" as const,
    "aria-label": dartLabel(dart),
    onClick: disabled ? undefined : () => onHit(dart),
    className: disabled
      ? "cursor-not-allowed"
      : "cursor-pointer transition-[filter] hover:brightness-125 active:brightness-150",
  });

  return (
    <svg
      viewBox="-200 -200 400 400"
      className={`w-full touch-manipulation select-none ${disabled ? "opacity-60" : ""}`}
      aria-label="Cible : touche une zone pour marquer la fléchette"
    >
      {/* Cadre en liège + numéros */}
      <circle r={R.numbers} fill={COLORS.cork} />
      <circle r={R.numbers} fill="url(#cork)" opacity="0.5" />
      <defs>
        <pattern id="cork" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#8a6440" />
          <circle cx="5.5" cy="5" r="0.7" fill="#d9b88d" />
        </pattern>
      </defs>
      {ORDER.map((n, i) => {
        const [x, y] = polar((R.double[1] + R.numbers) / 2, -90 + i * 18);
        return (
          <text
            key={n}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="pointer-events-none font-sans"
            fontSize="17"
            fontWeight="700"
            fill="#fffaf0"
          >
            {n}
          </text>
        );
      })}

      {/* Zones cliquables */}
      <g stroke={COLORS.wire} strokeWidth="0.8">
        {zones.map((z, i) => (
          <path key={i} d={z.d} fill={z.fill} {...zoneProps(z.dart)} />
        ))}
        <circle
          r={R.outerBull}
          fill={COLORS.green}
          {...zoneProps({ segment: 25, multiplier: 1 })}
        />
        <circle r={R.bull} fill={COLORS.red} {...zoneProps({ segment: 25, multiplier: 2 })} />
      </g>

      {/* Mise en évidence de la dernière fléchette */}
      {highlight && highlight.segment > 0 && (
        <g fill="none" stroke="#fff" strokeWidth="3" className="pointer-events-none">
          {highlight.segment === 25 ? (
            <circle r={highlight.multiplier === 2 ? R.bull : R.outerBull} />
          ) : (
            zones.filter((z) => sameDart(highlight, z.dart)).map((z, i) => <path key={i} d={z.d} />)
          )}
        </g>
      )}
    </svg>
  );
}
