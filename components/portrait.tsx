import { useId } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { UserIcon } from "@hugeicons/core-free-icons"

import { shade, type Portrait as PortraitData } from "@/lib/portrait"
import { cn } from "@/lib/utils"

/** Mirrors a left-side part onto the right (the face's center is x = 100). */
const MIRROR = "translate(200 0) scale(-1 1)"

function Both({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <g transform={MIRROR}>{children}</g>
    </>
  )
}

const FACE_PATHS: Record<PortraitData["face"], string> = {
  oval: "M100 48 C130 48 140 72 140 95 C140 122 122 138 100 138 C78 138 60 122 60 95 C60 72 70 48 100 48Z",
  round:
    "M100 50 C129 50 143 70 143 96 C143 124 125 137 100 137 C75 137 57 124 57 96 C57 70 71 50 100 50Z",
  square:
    "M100 48 C128 48 140 64 140 88 L139 114 C138 130 124 138 100 138 C76 138 62 130 61 114 L60 88 C60 64 72 48 100 48Z",
  long: "M100 44 C126 44 136 66 136 92 C136 124 120 143 100 143 C80 143 64 124 64 92 C64 66 74 44 100 44Z",
  heart:
    "M100 48 C130 48 142 68 141 90 C140 112 120 134 100 140 C80 134 60 112 59 90 C58 68 70 48 100 48Z",
  angular:
    "M100 46 C126 46 140 62 140 86 L137 110 L115 136 Q100 142 85 136 L63 110 L60 86 C60 62 74 46 100 46Z",
}

type Eye = { white: string; ix: number; iy: number; r: number; lid?: string }
const EYE_SHAPES: Record<PortraitData["eyes"], Eye> = {
  round: {
    white: "M77 97 A7 7 0 1 0 91 97 A7 7 0 1 0 77 97Z",
    ix: 84,
    iy: 97.5,
    r: 4.3,
  },
  almond: {
    white: "M75 97 Q84 88 93 97 Q84 103 75 97Z",
    ix: 84,
    iy: 96.5,
    r: 4,
  },
  narrow: {
    white: "M75 97 Q84 92 93 97 Q84 100.5 75 97Z",
    ix: 84,
    iy: 96.6,
    r: 3.2,
  },
  wide: {
    white: "M75.5 97 A8.5 8.5 0 1 0 92.5 97 A8.5 8.5 0 1 0 75.5 97Z",
    ix: 84,
    iy: 97.5,
    r: 5.2,
  },
  sleepy: {
    white: "M75 97 Q84 92 93 97 Q84 103 75 97Z",
    ix: 84,
    iy: 98,
    r: 4,
    lid: "M74.5 97 Q84 90.5 93.5 97 Q84 95.5 74.5 97Z",
  },
  fierce: {
    white: "M75 95 Q85 93.5 93 98 Q84 103 75 97Z",
    ix: 84,
    iy: 97.8,
    r: 3.8,
  },
}

const BROW_PATHS: Record<
  Exclude<PortraitData["brows"], "none">,
  [string, number]
> = {
  soft: ["M76 86 Q84 81 92 84", 2.6],
  thick: ["M75 86.5 Q84 80 93 84", 4.4],
  arched: ["M75 87 Q82 77 93 84", 3],
  angry: ["M75 82 Q84 84 93 88.5", 3.6],
  worried: ["M75 87.5 Q84 85.5 93 81", 3],
}

/**
 * A character portrait drawn from its data (lib/portrait.ts). Square; the
 * container decides the size and rounding. `zoom="face"` crops to the face
 * (the builder uses it to preview eyes, nose and mouth options).
 */
export function Portrait({
  portrait: p,
  className,
  zoom = "full",
  label,
}: {
  portrait: PortraitData
  className?: string
  zoom?: "full" | "face" | "head"
  label?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const ids = {
    face: `${uid}-face`,
    eye: `${uid}-eye`,
    glow: `${uid}-glow`,
    fade: `${uid}-fade`,
  }
  const skinDark = shade(p.skinColor, -0.35)
  const line = shade(p.skinColor, -0.6)
  const lip = shade(p.skinColor, -0.42)
  const hairDark = shade(p.hairColor, -0.28)
  const hairLight = shade(p.hairColor, 0.3)
  const outfitDark = shade(p.outfitColor, -0.3)
  const trimDark = shade(p.trimColor, -0.4)
  const eye = EYE_SHAPES[p.eyes]
  const viewBox =
    zoom === "face"
      ? "62 74 76 66"
      : zoom === "head"
        ? "30 20 140 140"
        : "0 0 200 200"

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label ?? "Character portrait"}
      className={cn("block", className)}
    >
      <defs>
        <clipPath id={ids.face}>
          <path d={FACE_PATHS[p.face]} />
        </clipPath>
        <clipPath id={ids.eye}>
          <path d={eye.white} />
        </clipPath>
        <radialGradient id={ids.glow} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(p.backgroundColor, 0.3)} />
          <stop offset="100%" stopColor={shade(p.backgroundColor, -0.35)} />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect
        x="0"
        y="0"
        width="200"
        height="200"
        fill={p.background === "fade" ? `url(#${ids.fade})` : p.backgroundColor}
      />
      {p.background === "glow" ? (
        <rect x="0" y="0" width="200" height="200" fill={`url(#${ids.glow})`} />
      ) : null}
      {p.background === "rays" ? (
        <g fill="#ffffff" opacity="0.14">
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M100 95 L88 -40 L112 -40Z"
              transform={`rotate(${i * 30} 100 95)`}
            />
          ))}
        </g>
      ) : null}

      {/* Behind the head */}
      {p.headwear === "hood" ? (
        <path
          d="M46 130 C38 64 66 30 100 30 C134 30 162 64 154 130 L160 172 L40 172Z"
          fill={shade(p.outfitColor, -0.18)}
        />
      ) : null}
      <HairBack p={p} dark={hairDark} />

      {/* Neck and shoulders */}
      <path d="M85 116 L85 150 Q100 162 115 150 L115 116Z" fill={p.skinColor} />
      <path
        d="M85 124 Q100 140 115 124 L115 136 Q100 148 85 136Z"
        fill={skinDark}
        opacity="0.35"
      />
      <Outfit p={p} dark={outfitDark} trimDark={trimDark} />

      {/* Ears and head */}
      <Ears p={p} dark={skinDark} />
      <path d={FACE_PATHS[p.face]} fill={p.skinColor} />
      <g clipPath={`url(#${ids.face})`}>
        <ellipse cx="146" cy="100" rx="24" ry="62" fill="#000" opacity="0.07" />
        <ellipse cx="100" cy="146" rx="50" ry="14" fill="#000" opacity="0.06" />
      </g>
      <HairStrands p={p} dark={hairDark} />

      {/* Face */}
      <Marks p={p} dark={skinDark} />
      <FacialHairBase p={p} dark={hairDark} />
      <Both>
        <path d={eye.white} fill="#f7f4ee" />
        <g clipPath={`url(#${ids.eye})`}>
          <circle cx={eye.ix} cy={eye.iy} r={eye.r} fill={p.eyeColor} />
          <circle cx={eye.ix} cy={eye.iy} r={eye.r * 0.45} fill="#111" />
          <circle
            cx={eye.ix + eye.r * 0.35}
            cy={eye.iy - eye.r * 0.4}
            r={Math.max(0.9, eye.r * 0.28)}
            fill="#fff"
          />
        </g>
        {eye.lid ? <path d={eye.lid} fill={shade(p.skinColor, -0.1)} /> : null}
        <path d={eye.white} fill="none" stroke={line} strokeWidth="1.3" />
        {p.brows !== "none" ? (
          <path
            d={BROW_PATHS[p.brows][0]}
            fill="none"
            stroke={shade(p.hairColor, -0.15)}
            strokeWidth={BROW_PATHS[p.brows][1]}
            strokeLinecap="round"
          />
        ) : null}
      </Both>
      <Nose p={p} dark={skinDark} />
      <Mouth p={p} lip={lip} />
      <Mustache p={p} />
      {p.marks === "scar" ? (
        <g stroke={shade(p.skinColor, -0.28)} strokeLinecap="round" fill="none">
          <path d="M78 80 L90 114" strokeWidth="2" />
          <path
            d="M80.5 87 L86 85 M83 95 L88.5 93 M85.5 103 L91 101"
            strokeWidth="1.1"
          />
        </g>
      ) : null}

      {/* Over the head */}
      <HairFront p={p} dark={hairDark} light={hairLight} />
      <Horns p={p} />
      <Eyewear p={p} />
      <Headwear p={p} dark={outfitDark} trimDark={trimDark} />
    </svg>
  )
}

type Part = { p: PortraitData }

function HairBack({ p, dark }: Part & { dark: string }) {
  const fill = p.hairColor
  switch (p.hair) {
    case "bob":
      return (
        <path
          d="M54 114 C46 56 72 36 100 36 C128 36 154 56 146 114 Q146 126 134 126 L66 126 Q54 126 54 114Z"
          fill={dark}
        />
      )
    case "long":
      return (
        <path
          d="M54 100 C46 50 74 34 100 34 C126 34 154 50 146 100 L151 172 Q100 182 49 172Z"
          fill={dark}
        />
      )
    case "ponytail":
      return (
        <path
          d="M124 60 C152 62 166 100 156 146 C150 124 142 102 128 86Z"
          fill={fill}
          stroke={dark}
          strokeWidth="1.5"
        />
      )
    case "bun":
      // Tucked away under anything worn on the head.
      if (["helmet", "hood", "wizard"].includes(p.headwear)) return null
      return (
        <g>
          <circle
            cx="100"
            cy="36"
            r="16"
            fill={fill}
            stroke={dark}
            strokeWidth="1.5"
          />
          <path
            d="M90 30 Q100 24 110 30"
            stroke={dark}
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      )
    case "curly":
      return (
        <g fill={dark}>
          <circle cx="100" cy="76" r="44" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = ((150 + i * 20) * Math.PI) / 180
            return (
              <circle
                key={i}
                cx={100 + Math.cos(a) * 48}
                cy={82 + Math.sin(a) * 46}
                r="15"
              />
            )
          })}
        </g>
      )
    default:
      return null
  }
}

function Outfit({
  p,
  dark,
  trimDark,
}: Part & { dark: string; trimDark: string }) {
  const torso =
    "M28 200 C30 172 50 156 82 149 Q100 158 118 149 C150 156 170 172 172 200Z"
  const o = p.outfitColor
  const t = p.trimColor
  switch (p.outfit) {
    case "armor":
      return (
        <g>
          <path
            d={torso}
            fill={shade(t, -0.15)}
            stroke={trimDark}
            strokeWidth="1.5"
          />
          <rect x="89" y="164" width="22" height="40" fill={o} />
          <path
            d="M100 166 L100 200"
            stroke={shade(t, 0.25)}
            strokeWidth="1.5"
          />
          <Both>
            <path
              d="M20 194 Q20 164 46 156 Q68 151 80 162 Q60 162 46 170 Q30 178 20 194Z"
              fill={t}
              stroke={trimDark}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M18 200 Q20 178 40 170 Q58 164 72 170 Q56 172 42 180 Q28 188 24 200Z"
              fill={shade(t, -0.12)}
              stroke={trimDark}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="44" cy="162" r="1.6" fill={trimDark} />
            <circle cx="60" cy="158" r="1.6" fill={trimDark} />
          </Both>
          <path
            d="M80 147 Q100 162 120 147 L125 160 Q100 176 75 160Z"
            fill={shade(t, 0.15)}
            stroke={trimDark}
            strokeWidth="1.5"
          />
        </g>
      )
    case "robe":
      return (
        <g>
          <path d={torso} fill={o} />
          <path d="M86 150 L100 182 L114 150Z" fill={shade(o, -0.45)} />
          <Both>
            <path
              d="M83 149 L100 196 L90 200 L70 158Z"
              fill={t}
              stroke={trimDark}
              strokeWidth="1"
            />
          </Both>
        </g>
      )
    case "cloak":
      return (
        <g>
          <path d={torso} fill={o} />
          <path
            d="M80 152 Q100 166 120 152 L127 200 L73 200Z"
            fill={shade(o, 0.5)}
          />
          <path
            d="M80 152 L73 200 M120 152 L127 200"
            stroke={dark}
            strokeWidth="2"
          />
          <path
            d="M84 158 Q100 164 116 158"
            stroke={t}
            strokeWidth="1.5"
            fill="none"
          />
          <circle
            cx="84"
            cy="158"
            r="4.5"
            fill={t}
            stroke={trimDark}
            strokeWidth="1"
          />
          <circle
            cx="116"
            cy="158"
            r="4.5"
            fill={t}
            stroke={trimDark}
            strokeWidth="1"
          />
        </g>
      )
    case "jacket":
      return (
        <g>
          <path d={torso} fill={o} />
          <path d="M84 150 L100 184 L116 150Z" fill="#ece6da" />
          <Both>
            <path d="M84 150 L100 184 L92 200 L72 160Z" fill={dark} />
          </Both>
          <circle cx="100" cy="192" r="2" fill={t} />
        </g>
      )
    case "suit":
      return (
        <g>
          <path d={torso} fill={o} />
          <path
            d="M79 144 L79 158 Q100 168 121 158 L121 144 Q100 154 79 144Z"
            fill={dark}
            stroke={shade(o, -0.5)}
            strokeWidth="1"
          />
          <Both>
            <path
              d="M58 176 L82 168 L84 200"
              stroke={t}
              strokeWidth="1.5"
              fill="none"
            />
          </Both>
          <circle cx="100" cy="180" r="4" fill={t} opacity="0.9" />
          <circle cx="100" cy="180" r="8" fill={t} opacity="0.2" />
        </g>
      )
    default:
      return (
        <g>
          <path d={torso} fill={o} />
          <path d="M86 150 L100 172 L114 150Z" fill={p.skinColor} />
          <path
            d="M83 149 L100 175 L117 149"
            stroke={t}
            strokeWidth="3"
            fill="none"
            strokeLinejoin="round"
          />
          <Both>
            <path
              d="M52 166 Q60 180 58 200"
              stroke={dark}
              strokeWidth="1.5"
              fill="none"
            />
          </Both>
        </g>
      )
  }
}

function Ears({ p, dark }: Part & { dark: string }) {
  if (p.ears === "none") return null
  const ear =
    p.ears === "pointed" ? (
      <g>
        <path
          d="M64 88 C54 84 46 78 42 72 C44 86 50 100 62 108Z"
          fill={p.skinColor}
        />
        <path
          d="M60 92 L50 81"
          stroke={dark}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    ) : p.ears === "long" ? (
      <g>
        <path
          d="M64 88 C50 80 36 66 28 56 C34 76 46 98 62 108Z"
          fill={p.skinColor}
        />
        <path
          d="M60 93 L40 72"
          stroke={dark}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    ) : (
      <g>
        <ellipse cx="61" cy="98" rx="8" ry="12" fill={p.skinColor} />
        <path
          d="M61 92 Q56 98 61 105"
          stroke={dark}
          strokeWidth="1.3"
          fill="none"
        />
      </g>
    )
  return <Both>{ear}</Both>
}

function HairStrands({ p, dark }: Part & { dark: string }) {
  if (p.hair === "long") {
    return (
      <Both>
        <path
          d="M55 100 C52 128 54 156 60 178 L71 174 C64 150 62 126 62 104Z"
          fill={p.hairColor}
          stroke={dark}
          strokeWidth="1"
        />
      </Both>
    )
  }
  if (p.hair === "braids") {
    return (
      <Both>
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse
            key={i}
            cx={58 - i * 0.6}
            cy={110 + i * 12}
            rx="5.5"
            ry="7.5"
            fill={p.hairColor}
            stroke={dark}
            strokeWidth="1"
          />
        ))}
        <rect x="53" y="178" width="8" height="4" rx="1.5" fill={p.trimColor} />
      </Both>
    )
  }
  return null
}

function Marks({ p, dark }: Part & { dark: string }) {
  switch (p.marks) {
    case "freckles":
      return (
        <Both>
          <g fill={dark} opacity="0.8">
            {[
              [78, 106],
              [82, 109],
              [86, 106],
              [80, 112],
              [88, 110],
              [84, 113],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" />
            ))}
          </g>
        </Both>
      )
    case "blush":
      return (
        <Both>
          <ellipse
            cx="80"
            cy="110"
            rx="7"
            ry="4"
            fill="#e0606a"
            opacity="0.28"
          />
        </Both>
      )
    case "warpaint":
      return (
        <Both>
          <g fill={p.trimColor} opacity="0.85">
            <path d="M76 104 L91 102 L91 105 L76 107.5Z" />
            <path d="M78 109.5 L91 107.5 L91 110.5 L78 113Z" />
          </g>
        </Both>
      )
    case "tattoo":
      return (
        <path
          d="M100 60 L100 74 M93 65 L100 74 L107 65 M95 79 L105 79"
          stroke="#2a3a5a"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      )
    case "lines":
      return (
        <g
          stroke={dark}
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d="M86 70 Q100 67 114 70 M89 75 Q100 72.5 111 75" />
          <Both>
            <path d="M92 112 Q88 118 90 124 M72 94 L68 92 M72 98 L68 99" />
          </Both>
        </g>
      )
    default:
      return null
  }
}

function FacialHairBase({ p, dark }: Part & { dark: string }) {
  const h = p.hairColor
  switch (p.facialHair) {
    case "stubble":
      return (
        <g fill={h} opacity="0.25">
          <path d="M64 104 C66 128 82 142 100 142 C118 142 134 128 136 104 C132 118 122 128 112 130 Q100 134 88 130 C78 128 68 118 64 104Z" />
          <ellipse cx="100" cy="119" rx="10" ry="3" />
        </g>
      )
    case "goatee":
      return (
        <path
          d="M91 129 Q100 144 109 129 Q100 133 91 129Z"
          fill={h}
          stroke={dark}
          strokeWidth="1"
        />
      )
    case "beard":
      return (
        <g>
          <path
            d="M60 98 C58 132 78 154 100 154 C122 154 142 132 140 98 C136 114 128 126 118 128 Q110 131 100 130 Q90 131 82 128 C72 126 64 114 60 98Z"
            fill={h}
          />
          <path
            d="M80 138 Q84 146 90 150 M120 138 Q116 146 110 150 M100 140 L100 150"
            stroke={dark}
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )
    case "longbeard":
      return (
        <g>
          <path
            d="M60 98 C58 140 80 178 100 188 C120 178 142 140 140 98 C136 114 128 126 118 128 Q110 131 100 130 Q90 131 82 128 C72 126 64 114 60 98Z"
            fill={h}
          />
          <path
            d="M84 140 Q88 160 96 176 M116 140 Q112 160 104 176 M100 140 L100 182"
            stroke={dark}
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )
    default:
      return null
  }
}

function Mustache({ p }: Part) {
  const h = p.hairColor
  if (p.facialHair === "mustache") {
    return (
      <path
        d="M82 120 Q86 124 90 120 Q95 114 100 118 Q105 114 110 120 Q114 124 118 120 Q116 126 110 124 Q104 121 100 121 Q96 121 90 124 Q84 126 82 120Z"
        fill={h}
      />
    )
  }
  if (["goatee", "beard", "longbeard"].includes(p.facialHair)) {
    return (
      <path
        d="M86 121 Q93 114 100 118 Q107 114 114 121 Q108 123 100 121 Q92 123 86 121Z"
        fill={h}
      />
    )
  }
  return null
}

function Nose({ p, dark }: Part & { dark: string }) {
  const stroke = {
    stroke: dark,
    strokeWidth: 1.6,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }
  switch (p.nose) {
    case "button":
      return (
        <g>
          <circle cx="100" cy="109" r="4.5" fill={dark} opacity="0.18" />
          <path d="M96 111 Q100 115 104 111" {...stroke} />
        </g>
      )
    case "long":
      return <path d="M101 94 L97 114 Q100 117 105 114" {...stroke} />
    case "broad":
      return (
        <g>
          <path
            d="M101 99 L99 107 M93 112 Q96 107.5 100 113 Q104 107.5 107 112"
            {...stroke}
          />
        </g>
      )
    case "hooked":
      return <path d="M100 95 Q108 104 103.5 113 Q100 115 96 112" {...stroke} />
    case "snout":
      return (
        <g>
          <ellipse
            cx="100"
            cy="110"
            rx="8"
            ry="6"
            fill={shade(p.skinColor, -0.1)}
            stroke={dark}
            strokeWidth="1.3"
          />
          <ellipse
            cx="97"
            cy="110.5"
            rx="1.4"
            ry="2"
            fill={shade(p.skinColor, -0.55)}
          />
          <ellipse
            cx="103"
            cy="110.5"
            rx="1.4"
            ry="2"
            fill={shade(p.skinColor, -0.55)}
          />
        </g>
      )
    default:
      return <path d="M101 96 L98 110 Q100 113 104 111" {...stroke} />
  }
}

function Mouth({ p, lip }: Part & { lip: string }) {
  const stroke = {
    stroke: lip,
    strokeWidth: 2.2,
    fill: "none",
    strokeLinecap: "round" as const,
  }
  switch (p.mouth) {
    case "smile":
      return <path d="M90 122 Q100 131 110 122" {...stroke} />
    case "grin":
      return (
        <path
          d="M89 121 Q100 134 111 121 Q100 125 89 121Z"
          fill="#fbf8f1"
          stroke={lip}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )
    case "smirk":
      return <path d="M92 125 Q102 127 109 120" {...stroke} />
    case "frown":
      return <path d="M91 127 Q100 120 109 127" {...stroke} />
    case "open":
      return (
        <g>
          <ellipse
            cx="100"
            cy="125"
            rx="6"
            ry="4.5"
            fill="#5a2020"
            stroke={lip}
            strokeWidth="1.4"
          />
          <ellipse cx="100" cy="127.3" rx="3.5" ry="1.8" fill="#c0605a" />
        </g>
      )
    case "fangs":
      return (
        <g>
          <path d="M92 124 Q100 126 108 124" {...stroke} />
          <path
            d="M94.5 124.6 L96.2 129.5 L97.8 125.2Z M105.5 124.6 L103.8 129.5 L102.2 125.2Z"
            fill="#fbf8f1"
            stroke={lip}
            strokeWidth="0.6"
          />
        </g>
      )
    case "tusks":
      return (
        <g>
          <path d="M92 125 Q100 127 108 125" {...stroke} />
          <Both>
            <path
              d="M90 127 Q86.5 119 89.5 112 Q92 119 93.5 126Z"
              fill="#f3ecd8"
              stroke={shade("#f3ecd8", -0.35)}
              strokeWidth="0.8"
            />
          </Both>
        </g>
      )
    default:
      return <path d="M92 124 Q100 126 108 124" {...stroke} />
  }
}

const FRONT_PATHS: Partial<Record<PortraitData["hair"], string>> = {
  short:
    "M58 94 C52 56 76 40 100 40 C126 40 148 56 142 94 C140 80 136 72 128 67 C116 73 96 74 78 68 C68 74 62 84 58 94Z",
  swept:
    "M58 96 C50 56 78 38 104 40 C132 42 150 60 142 98 C140 82 134 72 126 66 C104 76 84 72 70 80 C64 84 60 90 58 96Z",
  spiky:
    "M58 94 L52 68 L65 72 L62 48 L77 58 L80 34 L93 51 L101 28 L110 51 L122 36 L125 58 L139 49 L136 71 L148 68 L142 94 C136 77 120 66 100 66 C80 66 64 77 58 94Z",
  bob: "M56 114 C50 60 74 40 100 40 C126 40 150 60 144 114 L136 114 C138 92 134 76 124 68 C110 76 88 76 76 68 C66 76 62 92 64 114Z",
  long: "M56 120 C50 58 76 40 100 40 C126 40 150 58 144 120 L138 118 C140 92 134 76 124 68 C110 76 88 76 76 68 C66 76 60 92 62 118Z",
  ponytail:
    "M58 92 C54 58 76 42 100 42 C124 42 146 58 142 92 C138 76 126 64 100 64 C76 64 62 76 58 92Z",
  bun: "M60 92 C56 58 78 44 100 44 C122 44 144 58 140 92 C136 74 122 62 100 62 C78 62 64 74 60 92Z",
  braids:
    "M58 94 C54 58 76 42 100 42 C124 42 146 58 142 94 C138 76 126 63 100 63 C74 63 62 76 58 94Z",
}

function HairFront({ p, dark, light }: Part & { dark: string; light: string }) {
  const h = p.hairColor
  if (p.hair === "none") {
    return p.headwear === "none" ? (
      <ellipse
        cx="88"
        cy="60"
        rx="11"
        ry="5"
        fill="#fff"
        opacity="0.16"
        transform="rotate(-18 88 60)"
      />
    ) : null
  }
  if (p.hair === "buzz" || p.hair === "mohawk") {
    return (
      <g>
        <path
          d="M62 90 C58 60 76 46 100 46 C124 46 142 60 138 90 C134 72 120 62 100 62 C80 62 66 72 62 90Z"
          fill={h}
          opacity={p.hair === "mohawk" ? 0.35 : 0.85}
        />
        {p.hair === "mohawk" ? (
          <path
            d="M92 66 C88 50 92 30 100 16 C108 30 112 50 108 66 Q100 71 92 66Z"
            fill={h}
            stroke={dark}
            strokeWidth="1.2"
          />
        ) : null}
      </g>
    )
  }
  if (p.hair === "curly") {
    return (
      <g fill={h} stroke={dark} strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => {
          const a = ((198 + i * 18) * Math.PI) / 180
          return (
            <circle
              key={i}
              cx={100 + Math.cos(a) * 40}
              cy={90 + Math.sin(a) * 40}
              r="12"
            />
          )
        })}
      </g>
    )
  }
  const d = FRONT_PATHS[p.hair]
  if (!d) return null
  return (
    <g>
      <path
        d={d}
        fill={h}
        stroke={dark}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {p.hair === "swept" ? (
        <path
          d="M66 82 C78 60 112 54 130 66 C112 64 90 70 72 88Z"
          fill={h}
          stroke={dark}
          strokeWidth="1"
        />
      ) : null}
      {p.hair !== "spiky" ? (
        <path
          d="M80 52 Q99 45 120 53"
          stroke={light}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />
      ) : null}
    </g>
  )
}

function Horns({ p }: Part) {
  if (p.horns === "none") return null
  const fill = p.hornColor
  const edge = shade(p.hornColor, -0.35)
  if (p.horns === "ram") {
    return (
      <Both>
        <path
          d="M74 62 C58 48 42 60 46 78 C50 92 66 92 68 82 C70 74 62 70 58 76"
          stroke={edge}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M74 62 C58 48 42 60 46 78 C50 92 66 92 68 82 C70 74 62 70 58 76"
          stroke={fill}
          strokeWidth="8.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M74 62 C58 48 42 60 46 78 C50 92 66 92 68 82"
          stroke={edge}
          strokeWidth="1"
          strokeDasharray="1.5 3.5"
          fill="none"
        />
      </Both>
    )
  }
  const d =
    p.horns === "long"
      ? "M76 58 Q62 34 58 8 Q74 28 87 54Z"
      : "M78 57 Q70 45 72 32 Q80 42 87 54Z"
  return (
    <Both>
      <path
        d={d}
        fill={fill}
        stroke={edge}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </Both>
  )
}

function Eyewear({ p }: Part) {
  const t = p.trimColor
  const tDark = shade(t, -0.4)
  switch (p.eyewear) {
    case "eyepatch":
      return (
        <g>
          <path
            d="M75 94 L58 84 M92 92 Q118 76 142 78"
            stroke="#1d1a18"
            strokeWidth="2"
            fill="none"
          />
          <ellipse cx="84" cy="97" rx="10" ry="9" fill="#1d1a18" />
        </g>
      )
    case "glasses":
      return (
        <g stroke="#2a2a2a" strokeWidth="2" fill="#ffffff" fillOpacity="0.12">
          <circle cx="84" cy="97" r="9.5" />
          <circle cx="116" cy="97" r="9.5" />
          <path
            d="M93.5 96 Q100 93 106.5 96 M74.5 96 L60 93 M125.5 96 L140 93"
            fill="none"
          />
        </g>
      )
    case "monocle":
      return (
        <g>
          <circle
            cx="116"
            cy="97"
            r="10"
            stroke={t}
            strokeWidth="2"
            fill="#ffffff"
            fillOpacity="0.15"
          />
          <path
            d="M116 107 Q122 130 112 152"
            stroke={t}
            strokeWidth="1"
            strokeDasharray="2 1.5"
            fill="none"
          />
        </g>
      )
    case "goggles":
      return (
        <g>
          <path
            d="M58 94 L142 94"
            stroke={shade(p.outfitColor, -0.35)}
            strokeWidth="6"
          />
          {[84, 116].map((x) => (
            <g key={x}>
              <circle
                cx={x}
                cy="96"
                r="11"
                fill={t}
                fillOpacity="0.55"
                stroke={tDark}
                strokeWidth="3"
              />
              <path
                d={`M${x - 5} ${92} Q${x - 2} ${88} ${x + 3} ${89}`}
                stroke="#fff"
                strokeWidth="1.5"
                fill="none"
                opacity="0.7"
              />
            </g>
          ))}
        </g>
      )
    case "visor":
      return (
        <g>
          <rect
            x="66"
            y="88"
            width="68"
            height="17"
            rx="8.5"
            fill={t}
            fillOpacity="0.75"
            stroke={tDark}
            strokeWidth="2"
          />
          <path
            d="M74 93 L96 93"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )
    case "cybereye":
      return (
        <g>
          <circle
            cx="116"
            cy="97"
            r="9"
            fill="#1a1f26"
            stroke={t}
            strokeWidth="2"
          />
          <circle cx="116" cy="97" r="4" fill={t} />
          <circle cx="117.5" cy="95.5" r="1.3" fill="#fff" />
          <path
            d="M125 97 L134 97 L136 92 M120 106 L124 114 L132 116"
            stroke={t}
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )
    default:
      return null
  }
}

function Headwear({
  p,
  dark,
  trimDark,
}: Part & { dark: string; trimDark: string }) {
  const o = p.outfitColor
  const t = p.trimColor
  switch (p.headwear) {
    case "hood":
      return (
        <path
          d="M58 124 C52 70 72 46 100 46 C128 46 148 70 142 124 L156 128 C162 64 134 30 100 30 C66 30 38 64 44 128Z"
          fill={o}
          stroke={dark}
          strokeWidth="1.5"
        />
      )
    case "helmet":
      return (
        <g>
          <path
            d="M57 94 C55 52 76 35 100 35 C124 35 145 52 143 94 L133 94 L133 82 Q100 75 67 82 L67 94Z"
            fill={t}
            stroke={trimDark}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 84 Q100 72 140 84"
            stroke={shade(t, -0.2)}
            strokeWidth="4"
            fill="none"
          />
          <path d="M100 36 L100 74" stroke={shade(t, 0.3)} strokeWidth="3" />
          <path
            d="M97 79 L103 79 L102 108 L98 108Z"
            fill={shade(t, -0.1)}
            stroke={trimDark}
            strokeWidth="1"
          />
          {[70, 85, 115, 130].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={x === 70 || x === 130 ? 84 : 79.5}
              r="1.6"
              fill={trimDark}
            />
          ))}
        </g>
      )
    case "crown":
      return (
        <g>
          <path
            d="M68 62 L66 38 L80 50 L90 32 L100 48 L110 32 L120 50 L134 38 L132 62 Q100 56 68 62Z"
            fill={t}
            stroke={trimDark}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="56" r="3.5" fill="#c03040" />
          <circle cx="84" cy="58" r="2.5" fill="#3060c0" />
          <circle cx="116" cy="58" r="2.5" fill="#30a060" />
        </g>
      )
    case "circlet":
      return (
        <g>
          <path
            d="M60 78 Q100 64 140 78"
            stroke={t}
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M100 64 L104 70 L100 76 L96 70Z"
            fill="#7ad0ff"
            stroke={trimDark}
            strokeWidth="1"
          />
        </g>
      )
    case "wizard":
      return (
        <g>
          <path
            d="M66 66 Q84 44 92 12 Q104 0 124 4 Q108 10 112 28 Q118 50 136 66Z"
            fill={o}
            stroke={dark}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M44 70 Q100 52 156 70 Q160 78 150 78 Q100 64 50 78 Q40 78 44 70Z"
            fill={shade(o, -0.15)}
            stroke={dark}
            strokeWidth="1.5"
          />
          <path d="M67 66 Q100 58 135 66 L133 71 Q100 63 69 71Z" fill={t} />
          <path
            d="M100 32 L102 37 L107 37 L103 40 L105 45 L100 42 L95 45 L97 40 L93 37 L98 37Z"
            fill={t}
          />
        </g>
      )
    case "bandana": {
      const c = shade(o, 0.1)
      return (
        <g>
          <path
            d="M58 78 C60 54 80 42 100 42 C120 42 140 54 142 78 Q100 64 58 78Z"
            fill={c}
            stroke={dark}
            strokeWidth="1.2"
          />
          <path
            d="M140 74 L157 82 L150 69Z M140 77 L153 93 L146 77Z"
            fill={c}
            stroke={dark}
            strokeWidth="1"
          />
          <g fill="#fff" opacity="0.5">
            {[
              [80, 56],
              [100, 50],
              [120, 56],
              [90, 64],
              [110, 64],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
            ))}
          </g>
        </g>
      )
    }
    case "headset":
      return (
        <g>
          <path
            d="M60 92 C58 50 80 40 100 40 C120 40 142 50 140 92"
            stroke="#2a2f36"
            strokeWidth="4"
            fill="none"
          />
          <Both>
            <rect
              x="51"
              y="86"
              width="13"
              height="21"
              rx="5"
              fill="#2a2f36"
              stroke={t}
              strokeWidth="1.5"
            />
          </Both>
          <path
            d="M60 104 Q66 124 88 126"
            stroke="#2a2f36"
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="89" cy="126" r="2.5" fill={t} />
        </g>
      )
    default:
      return null
  }
}

/**
 * A portrait in a frame, or a plain silhouette when there isn't one yet.
 * Sized by `className` (e.g. "size-12").
 */
export function PortraitThumb({
  portrait,
  className,
  rounded = "xl",
  label,
}: {
  portrait: PortraitData | null
  className?: string
  rounded?: "full" | "xl"
  label?: string
}) {
  return (
    <span
      className={cn(
        "sec-card flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted text-muted-foreground",
        rounded === "full" ? "rounded-full" : "rounded-xl",
        className
      )}
    >
      {portrait ? (
        <Portrait
          portrait={portrait}
          zoom="head"
          label={label}
          className="size-full"
        />
      ) : (
        <HugeiconsIcon
          icon={UserIcon}
          className="size-1/2"
          aria-label={label ?? "No portrait"}
        />
      )}
    </span>
  )
}
