const GROOVES = Array.from({ length: 24 }, (_, i) => 132 + i * 6.2)
// Brighter rings where the "songs" end, like the gaps on a real pressing
const TRACK_GAPS = [148, 178, 205, 233, 258, 276]

export default function VinylRecord({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ""}`} aria-hidden>
      <div className="relative">
        {/* The disc — spins */}
        <svg viewBox="0 0 600 600" className="animate-spin-record block w-full">
          <circle cx="300" cy="300" r="290" fill="#101410" stroke="#242b24" strokeWidth="2" />
          {GROOVES.map((r) => (
            <circle
              key={r}
              cx="300"
              cy="300"
              r={r}
              fill="none"
              stroke="#1c221c"
              strokeWidth="1"
            />
          ))}
          {TRACK_GAPS.map((r) => (
            <circle
              key={r}
              cx="300"
              cy="300"
              r={r}
              fill="none"
              stroke="#2c342c"
              strokeWidth="1.5"
            />
          ))}
          {/* dead wax */}
          <circle cx="300" cy="300" r="120" fill="#0e120e" stroke="#242b24" strokeWidth="1" />

          {/* label */}
          <circle cx="300" cy="300" r="96" fill="#1ed760" />
          <circle cx="300" cy="300" r="96" fill="none" stroke="#0c0e0c" strokeOpacity="0.25" strokeWidth="1" />
          <path
            id="label-ring"
            d="M300,300 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
            fill="none"
          />
          <text className="font-mono" fontSize="10.5" letterSpacing="2.5" fill="#0c0e0c">
            <textPath href="#label-ring" startOffset="0">
              YOUR LAST FIFTY PLAYS · PRESSED WHILE FRESH · LONG PLAY ·
            </textPath>
          </text>
          <text
            x="300"
            y="292"
            textAnchor="middle"
            fontSize="30"
            fontWeight="800"
            letterSpacing="-0.5"
            fill="#0c0e0c"
          >
            RECENTS
          </text>
          <text
            className="font-mono"
            x="300"
            y="316"
            textAnchor="middle"
            fontSize="11"
            letterSpacing="2"
            fill="#0c0e0c"
          >
            SIDE A · 33⅓ RPM
          </text>
          <text
            className="font-mono"
            x="300"
            y="336"
            textAnchor="middle"
            fontSize="9"
            letterSpacing="1.5"
            fill="#0c0e0c"
            fillOpacity="0.65"
          >
            STEREO · UNSKIPPABLE
          </text>

          {/* spindle hole */}
          <circle cx="300" cy="300" r="7" fill="#0c0e0c" />
          <circle cx="300" cy="300" r="7" fill="none" stroke="#000" strokeWidth="1.5" />
        </svg>

        {/* Light sheen — stays put while the disc turns under it */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 205deg, transparent 0deg, rgba(242,244,236,0.07) 18deg, transparent 42deg, transparent 178deg, rgba(242,244,236,0.05) 198deg, transparent 222deg)",
          }}
        />

        {/* Tonearm — static, resting on the outer grooves */}
        <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
          <line
            x1="547"
            y1="53"
            x2="452"
            y2="158"
            stroke="#37402f"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <line
            x1="452"
            y1="158"
            x2="428"
            y2="196"
            stroke="#37402f"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* headshell */}
          <rect
            x="416"
            y="188"
            width="26"
            height="15"
            rx="3"
            transform="rotate(-58 429 195.5)"
            fill="#4a5443"
          />
          {/* pivot + counterweight */}
          <circle cx="547" cy="53" r="17" fill="#131713" stroke="#37402f" strokeWidth="3" />
          <circle cx="547" cy="53" r="5" fill="#37402f" />
          <line
            x1="547"
            y1="53"
            x2="572"
            y2="26"
            stroke="#37402f"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="575" cy="23" r="9" fill="#242b24" stroke="#37402f" strokeWidth="2" />
        </svg>
      </div>
    </div>
  )
}
