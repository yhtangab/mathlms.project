import { ART } from "@/lib/art";

/**
 * The scholar owl. A flat vector drawing in the theme's wood, parchment and gold; it blinks.
 * Decorative: always pair it with real text.
 */
export function OwlMascot({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* feet */}
      <path
        d="M46 108 h10 M64 108 h10"
        stroke="var(--gold-deep)"
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* wings */}
      <path d="M27 62 C16 78 20 98 34 104 C30 90 30 76 34 64 Z" fill="var(--wood-deep)" />
      <path d="M93 62 C104 78 100 98 86 104 C90 90 90 76 86 64 Z" fill="var(--wood-deep)" />
      {/* body */}
      <path
        d="M60 28 C36 28 26 48 26 70 C26 94 40 108 60 108 C80 108 94 94 94 70 C94 48 84 28 60 28 Z"
        fill="var(--wood)"
      />
      <path
        d="M60 28 C36 28 26 48 26 70 C26 76 27 82 29 87 C30 60 40 40 62 34 C72 31 80 33 86 38 C80 31 71 28 60 28 Z"
        fill="var(--wood-hi)"
      />
      {/* ear tufts */}
      <path d="M34 40 L30 22 L46 32 Z M86 40 L90 22 L74 32 Z" fill="var(--wood)" />
      {/* belly */}
      <path
        d="M60 62 C44 62 38 74 38 86 C38 98 48 104 60 104 C72 104 82 98 82 86 C82 74 76 62 60 62 Z"
        fill="var(--card)"
      />
      <path
        d="M48 80 q4 4 8 0 M64 80 q4 4 8 0 M52 90 q4 4 8 0 M60 90 q4 4 8 0 M56 98 q4 3 8 0"
        fill="none"
        stroke="var(--edge)"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      {/* face */}
      <circle cx={46} cy={56} r={15} fill="var(--card)" />
      <circle cx={74} cy={56} r={15} fill="var(--card)" />
      <circle cx={46} cy={56} r={9} fill="var(--gold)" />
      <circle cx={74} cy={56} r={9} fill="var(--gold)" />
      <circle cx={47} cy={56} r={5} fill="oklch(0.22 0.03 55)" />
      <circle cx={73} cy={56} r={5} fill="oklch(0.22 0.03 55)" />
      <circle cx={49} cy={54} r={1.8} fill="white" />
      <circle cx={75} cy={54} r={1.8} fill="white" />
      <rect
        className="ac-owl-lid"
        x={31}
        y={41}
        width={30}
        height={30}
        rx={15}
        fill="var(--wood-hi)"
      />
      <rect
        className="ac-owl-lid"
        x={59}
        y={41}
        width={30}
        height={30}
        rx={15}
        fill="var(--wood-hi)"
      />
      <path d="M60 60 L65 67 L60 74 L55 67 Z" fill="var(--flame)" />
      {/* mortarboard */}
      <path d="M60 12 L92 24 L60 36 L28 24 Z" fill="var(--nav)" />
      <path d="M42 29.5 V38 C48 43 72 43 78 38 V29.5 L60 36 Z" fill="var(--nav-2)" />
      <path d="M88 25.5 V40" stroke="var(--gold)" strokeWidth={2} strokeLinecap="round" />
      <circle cx={88} cy={42} r={3} fill="var(--gold)" />
    </svg>
  );
}

/** The wizard if the teacher has added the picture, otherwise the owl. */
export function Guide({ size = 64 }: { size?: number }) {
  return ART.wizard ? (
    <img src={ART.wizard} alt="" width={size} height={size} style={{ objectFit: "contain" }} />
  ) : (
    <OwlMascot size={size} />
  );
}
