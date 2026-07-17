const ARCS = Array.from({ length: 14 }, (_, i) => 380 + i * 44)

/**
 * Fixed decorative backdrop for the signed-in view: the edge of an oversized
 * record bleeding in from the top-right, echoing the landing-page vinyl.
 */
export default function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 select-none" aria-hidden>
      <svg
        viewBox="0 0 1000 1000"
        className="absolute -right-[38rem] -top-[38rem] h-[76rem] w-[76rem]"
      >
        {ARCS.map((r, i) => (
          <circle
            key={r}
            cx="500"
            cy="500"
            r={r}
            fill="none"
            stroke="#242b24"
            strokeWidth="1"
            opacity={0.85 - i * 0.05}
          />
        ))}
        {/* one groove catches the light */}
        <circle
          cx="500"
          cy="500"
          r="512"
          fill="none"
          stroke="#1ed760"
          strokeWidth="1"
          opacity="0.28"
        />
      </svg>

      {/* runout-groove etching along the left edge */}
      <p
        className="absolute left-6 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.5em] text-faint/60 xl:block"
        style={{ writingMode: "vertical-rl" }}
      >
        Side A · Listening history · 33⅓ RPM · pressed while fresh
      </p>
    </div>
  )
}
