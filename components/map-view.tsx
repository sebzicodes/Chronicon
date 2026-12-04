"use client"

import { useId, useMemo } from "react"

import type { DungeonTypeId } from "@/lib/dungeon-options"
import type { MapFields, MapMarker, MarkerKind } from "@/lib/maps"
import { cn } from "@/lib/utils"

/**
 * Draws a map from its data: terrain generated from `seed` (same seed, same
 * picture), styled per world type and scale, with the markers on top. Pure
 * SVG, so it scales to any size and needs no uploads. Coordinates: the
 * viewBox is 160 × 100; markers store 0–100 percentages.
 */

const W = 160
const H = 100

type Palette = {
  bg: string
  land: string
  landEdge: string
  water: string
  ink: string
  faint: string
  accent: string
  danger: string
  labelHalo: string
  dark: boolean
}

const PALETTES: Record<DungeonTypeId, Palette> = {
  medieval: {
    bg: "#efe3c4",
    land: "#e3d2a6",
    landEdge: "#8a6f45",
    water: "#9fbcc4",
    ink: "#3d2e1c",
    faint: "#b49a6a",
    accent: "#5d7a3a",
    danger: "#9c2f22",
    labelHalo: "#f3ead2",
    dark: false,
  },
  "post-apocalyptic": {
    bg: "#cbb98f",
    land: "#bfa877",
    landEdge: "#6b5634",
    water: "#7d8a5a",
    ink: "#2f2416",
    faint: "#9b8558",
    accent: "#8a7a2a",
    danger: "#a33a1c",
    labelHalo: "#d8c9a2",
    dark: false,
  },
  "modern-day": {
    bg: "#eef1ec",
    land: "#e4e9df",
    landEdge: "#9aa69a",
    water: "#a9cde4",
    ink: "#2b3138",
    faint: "#c7cfc6",
    accent: "#6aa35a",
    danger: "#c8372d",
    labelHalo: "#f7f9f6",
    dark: false,
  },
  "future-civ": {
    bg: "#0b1626",
    land: "#16304d",
    landEdge: "#3fb5e8",
    water: "#0b1626",
    ink: "#cfefff",
    faint: "#1f4566",
    accent: "#4fd1ff",
    danger: "#ff5a6e",
    labelHalo: "#0b1626",
    dark: true,
  },
  "type-2-civ": {
    bg: "#0a0718",
    land: "#251a48",
    landEdge: "#c9a2ff",
    water: "#0a0718",
    ink: "#fff1d0",
    faint: "#2e2357",
    accent: "#ffcf6b",
    danger: "#ff6b8a",
    labelHalo: "#0a0718",
    dark: true,
  },
}

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Pt = [number, number]

/** Smooth closed path through points (quadratic curves via midpoints). */
function smoothClosed(points: Pt[]) {
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const n = points.length
  let d = `M${mid(points[n - 1], points[0])
    .map((v) => v.toFixed(2))
    .join(",")}`
  for (let i = 0; i < n; i++) {
    const p = points[i]
    const m = mid(p, points[(i + 1) % n])
    d += `Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${m[0].toFixed(2)},${m[1].toFixed(2)}`
  }
  return d + "Z"
}

/** Smooth open path through points. */
function smoothOpen(points: Pt[]) {
  let d = `M${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]
    const next = points[i + 1]
    const m = [(p[0] + next[0]) / 2, (p[1] + next[1]) / 2]
    d += `Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${m[0].toFixed(2)},${m[1].toFixed(2)}`
  }
  const last = points[points.length - 1]
  return d + `L${last[0].toFixed(2)},${last[1].toFixed(2)}`
}

/** A wobbly blob around (cx, cy). */
function blob(
  random: () => number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  points = 14
) {
  const pts: Pt[] = []
  const phase = random() * Math.PI * 2
  for (let i = 0; i < points; i++) {
    const angle = phase + (i / points) * Math.PI * 2
    const r = 0.62 + random() * 0.45
    pts.push([cx + Math.cos(angle) * rx * r, cy + Math.sin(angle) * ry * r])
  }
  return smoothClosed(pts)
}

/** A meandering line from one edge to another. */
function river(random: () => number, from: Pt, to: Pt, wiggle: number) {
  const pts: Pt[] = [from]
  const steps = 7
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    pts.push([
      from[0] + (to[0] - from[0]) * t + (random() - 0.5) * wiggle,
      from[1] + (to[1] - from[1]) * t + (random() - 0.5) * wiggle,
    ])
  }
  pts.push(to)
  return smoothOpen(pts)
}

function toView(m: MapMarker): Pt {
  return [(m.x / 100) * W, (m.y / 100) * H]
}

/** Roads: each settlement-ish marker joined to its nearest neighbour. */
function roads(markers: MapMarker[]) {
  const pts = markers
    .filter((m) => m.kind !== "danger" && m.kind !== "star")
    .map(toView)
  const lines: [Pt, Pt][] = []
  const seen = new Set<string>()
  pts.forEach((p, i) => {
    let best = -1
    let bestDist = Infinity
    pts.forEach((q, j) => {
      if (i === j) return
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
      if (d < bestDist) {
        bestDist = d
        best = j
      }
    })
    if (best < 0) return
    const key = [i, best].sort().join("-")
    if (seen.has(key)) return
    seen.add(key)
    lines.push([p, pts[best]])
  })
  return lines
}

function Terrain({
  map,
  palette,
  ids,
}: {
  map: MapFields
  palette: Palette
  ids: { glow: string; stars: string }
}) {
  const random = rng(map.seed)

  switch (map.scale) {
    case "world": {
      // Random continents plus land under every marker, so places don't
      // end up in the sea. Strokes first, then fills on top, so
      // overlapping shapes merge into one coastline.
      const continents = 2 + Math.floor(random() * 3)
      const shapes: string[] = []
      for (let i = 0; i < continents; i++) {
        const cx = ((i + 0.5) / continents) * W + (random() - 0.5) * 18
        const cy = 25 + random() * 50
        shapes.push(
          blob(random, cx, cy, 12 + random() * 14, 12 + random() * 14, 18)
        )
      }
      for (const mk of map.markers) {
        const [x, y] = toView(mk)
        shapes.push(blob(random, x, y, 10 + random() * 9, 8 + random() * 8, 14))
      }
      const isles = Array.from({ length: 5 }, () =>
        blob(
          random,
          random() * W,
          random() * H,
          1.5 + random() * 3,
          1.5 + random() * 2.5,
          9
        )
      )
      const all = [...shapes, ...isles]
      return (
        <>
          <rect width={W} height={H} fill={palette.water} />
          {[20, 40, 60, 80].map((y) => (
            <line
              key={`lat-${y}`}
              x1={0}
              x2={W}
              y1={y}
              y2={y}
              stroke={palette.ink}
              strokeOpacity={0.12}
              strokeWidth={0.25}
            />
          ))}
          {[32, 64, 96, 128].map((x) => (
            <line
              key={`lon-${x}`}
              y1={0}
              y2={H}
              x1={x}
              x2={x}
              stroke={palette.ink}
              strokeOpacity={0.12}
              strokeWidth={0.25}
            />
          ))}
          {all.map((d, i) => (
            <path
              key={`edge-${i}`}
              d={d}
              fill={palette.landEdge}
              stroke={palette.landEdge}
              strokeWidth={1.2}
            />
          ))}
          {all.map((d, i) => (
            <path key={`land-${i}`} d={d} fill={palette.land} />
          ))}
        </>
      )
    }

    case "region": {
      const coastLeft = random() < 0.5
      const sea = blob(
        random,
        coastLeft ? -16 : W + 16,
        30 + random() * 40,
        30,
        60,
        14
      )
      const lake = blob(
        random,
        40 + random() * 80,
        20 + random() * 60,
        5 + random() * 5,
        3 + random() * 3,
        10
      )
      const riverPath = river(
        random,
        [coastLeft ? W : 0, random() * H],
        [coastLeft ? 18 : W - 18, 30 + random() * 40],
        26
      )
      const forests = Array.from({ length: 40 }, () => [
        random() * W,
        random() * H,
      ])
      const hills = Array.from({ length: 14 }, () => [
        random() * W,
        random() * H,
      ])
      return (
        <>
          <rect width={W} height={H} fill={palette.land} />
          <path
            d={riverPath}
            fill="none"
            stroke={palette.water}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <path
            d={sea}
            fill={palette.water}
            stroke={palette.landEdge}
            strokeWidth={0.5}
          />
          <path d={lake} fill={palette.water} />
          {forests.map(([x, y], i) => (
            <circle
              key={`f-${i}`}
              cx={x}
              cy={y}
              r={1.1}
              fill={palette.accent}
              opacity={0.45}
            />
          ))}
          {hills.map(([x, y], i) => (
            <path
              key={`h-${i}`}
              d={`M${x - 2.4},${y + 1.2} L${x},${y - 1.6} L${x + 2.4},${y + 1.2}`}
              fill="none"
              stroke={palette.landEdge}
              strokeWidth={0.45}
              opacity={0.7}
            />
          ))}
          {roads(map.markers).map(([a, b], i) => (
            <line
              key={`r-${i}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={palette.ink}
              strokeOpacity={0.45}
              strokeWidth={0.45}
              strokeDasharray="1.4 1"
            />
          ))}
        </>
      )
    }

    case "city": {
      const horizontal = random() < 0.5
      const riverPath = horizontal
        ? river(random, [0, 60 + random() * 25], [W, 55 + random() * 30], 10)
        : river(random, [100 + random() * 40, 0], [95 + random() * 45, H], 10)
      const blocks: { x: number; y: number; w: number; h: number }[] = []
      for (let x = 4; x < W - 6; x += 11) {
        for (let y = 4; y < H - 6; y += 9) {
          if (random() < 0.22) continue
          blocks.push({
            x: x + random() * 1.5,
            y: y + random() * 1.5,
            w: 6 + random() * 3,
            h: 4.5 + random() * 2.5,
          })
        }
      }
      const walled = map.world === "medieval"
      const ruined = map.world === "post-apocalyptic"
      return (
        <>
          <rect width={W} height={H} fill={palette.land} />
          {blocks.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={palette.dark ? 0 : 0.6}
              fill={palette.dark ? "none" : palette.faint}
              stroke={palette.dark ? palette.landEdge : "none"}
              strokeWidth={0.3}
              opacity={ruined && random() < 0.35 ? 0.35 : 0.85}
            />
          ))}
          <path
            d={riverPath}
            fill="none"
            stroke={
              palette.water === palette.bg ? palette.faint : palette.water
            }
            strokeWidth={5}
            strokeLinecap="round"
          />
          {walled ? (
            <ellipse
              cx={W / 2}
              cy={H / 2}
              rx={W * 0.44}
              ry={H * 0.43}
              fill="none"
              stroke={palette.landEdge}
              strokeWidth={1.2}
              strokeDasharray="3 0.8"
            />
          ) : null}
          {roads(map.markers).map(([a, b], i) => (
            <line
              key={`r-${i}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={palette.ink}
              strokeOpacity={0.35}
              strokeWidth={0.9}
            />
          ))}
        </>
      )
    }

    case "system": {
      const star =
        map.markers.find((m) => m.kind === "star") ??
        ({ name: "", x: 50, y: 50, kind: "star" } as MapMarker)
      const [sx, sy] = toView(star)
      const orbits = map.markers
        .filter((m) => m.kind !== "star")
        .map((m) => {
          const [x, y] = toView(m)
          return Math.hypot(x - sx, y - sy)
        })
      return (
        <>
          <rect width={W} height={H} fill={palette.bg} />
          <rect width={W} height={H} fill={`url(#${ids.stars})`} />
          {[...new Set(orbits.map((r) => Math.round(r * 10) / 10))].map((r) => (
            <circle
              key={r}
              cx={sx}
              cy={sy}
              r={r}
              fill="none"
              stroke={palette.landEdge}
              strokeOpacity={0.35}
              strokeWidth={0.3}
            />
          ))}
          <circle cx={sx} cy={sy} r={9} fill={`url(#${ids.glow})`} />
        </>
      )
    }

    case "galaxy": {
      const dots: { x: number; y: number; r: number; o: number }[] = []
      const arms = 2 + Math.floor(random() * 2)
      for (let arm = 0; arm < arms; arm++) {
        for (let i = 0; i < 260; i++) {
          const t = i / 260
          const angle = (arm / arms) * Math.PI * 2 + t * Math.PI * 3.2
          const radius = 4 + t * 62
          const spread = (random() - 0.5) * (4 + t * 14)
          dots.push({
            x: W / 2 + Math.cos(angle) * radius + spread,
            y: H / 2 + Math.sin(angle) * radius * 0.62 + spread * 0.6,
            r: 0.18 + random() * 0.45,
            o: 0.25 + random() * 0.6 * (1 - t * 0.6),
          })
        }
      }
      return (
        <>
          <rect width={W} height={H} fill={palette.bg} />
          <ellipse
            cx={W / 2}
            cy={H / 2}
            rx={22}
            ry={14}
            fill={`url(#${ids.glow})`}
          />
          {dots.map((d, i) => (
            <circle
              key={i}
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill={palette.ink}
              opacity={d.o}
            />
          ))}
        </>
      )
    }
  }
}

function MarkerSymbol({
  kind,
  x,
  y,
  palette,
}: {
  kind: MarkerKind
  x: number
  y: number
  palette: Palette
}) {
  const stroke = palette.labelHalo
  switch (kind) {
    case "settlement":
      return (
        <rect
          x={x - 1.6}
          y={y - 1.6}
          width={3.2}
          height={3.2}
          fill={palette.ink}
          stroke={stroke}
          strokeWidth={0.5}
        />
      )
    case "landmark":
      return (
        <path
          d={`M${x},${y - 2.2} L${x + 2},${y + 1.4} L${x - 2},${y + 1.4}Z`}
          fill={palette.accent}
          stroke={palette.ink}
          strokeWidth={0.45}
        />
      )
    case "danger":
      return (
        <g stroke={palette.danger} strokeWidth={0.9} strokeLinecap="round">
          <circle cx={x} cy={y} r={2.2} fill={stroke} strokeWidth={0.5} />
          <line x1={x - 1.1} y1={y - 1.1} x2={x + 1.1} y2={y + 1.1} />
          <line x1={x + 1.1} y1={y - 1.1} x2={x - 1.1} y2={y + 1.1} />
        </g>
      )
    case "planet":
      return (
        <circle
          cx={x}
          cy={y}
          r={2.2}
          fill={palette.accent}
          stroke={palette.ink}
          strokeWidth={0.4}
        />
      )
    case "station":
      return (
        <rect
          x={x - 1.4}
          y={y - 1.4}
          width={2.8}
          height={2.8}
          transform={`rotate(45 ${x} ${y})`}
          fill={palette.bg}
          stroke={palette.accent}
          strokeWidth={0.6}
        />
      )
    case "star":
      return <circle cx={x} cy={y} r={2.8} fill={palette.accent} />
    case "site":
    default:
      return (
        <circle
          cx={x}
          cy={y}
          r={1.8}
          fill={stroke}
          stroke={palette.ink}
          strokeWidth={0.7}
        />
      )
  }
}

export function MapView({
  map,
  labels = true,
  className,
}: {
  map: MapFields
  /** Marker names on the map (off for small thumbnails). */
  labels?: boolean
  className?: string
}) {
  const palette = PALETTES[map.world]
  const uid = useId().replace(/:/g, "")
  const ids = { glow: `glow-${uid}`, stars: `stars-${uid}` }

  // Background star field for space maps, generated once per seed.
  const starField = useMemo(() => {
    const random = rng(map.seed * 7 + 3)
    return Array.from({ length: 60 }, () => ({
      x: random() * 40,
      y: random() * 40,
      r: 0.1 + random() * 0.25,
    }))
  }, [map.seed])

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${map.name} map`}
      className={cn("block h-auto w-full", className)}
    >
      <defs>
        <radialGradient id={ids.glow}>
          <stop offset="0%" stopColor={palette.accent} stopOpacity={0.95} />
          <stop offset="45%" stopColor={palette.accent} stopOpacity={0.35} />
          <stop offset="100%" stopColor={palette.accent} stopOpacity={0} />
        </radialGradient>
        <pattern
          id={ids.stars}
          width={40}
          height={40}
          patternUnits="userSpaceOnUse"
        >
          {starField.map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={palette.ink}
              opacity={0.6}
            />
          ))}
        </pattern>
      </defs>

      <Terrain map={map} palette={palette} ids={ids} />

      {map.markers.map((m, i) => {
        const [x, y] = toView(m)
        const right = x < W - 36
        return (
          <g key={`${m.name}-${i}`}>
            <MarkerSymbol kind={m.kind} x={x} y={y} palette={palette} />
            {labels ? (
              <text
                x={right ? x + 3 : x - 3}
                y={y + 1.1}
                textAnchor={right ? "start" : "end"}
                fontSize={3.1}
                fontWeight={600}
                fill={palette.ink}
                stroke={palette.labelHalo}
                strokeWidth={0.9}
                paintOrder="stroke"
                strokeLinejoin="round"
                style={{ fontFamily: "var(--font-sans), sans-serif" }}
              >
                {m.name}
              </text>
            ) : null}
          </g>
        )
      })}

      <rect
        width={W}
        height={H}
        fill="none"
        stroke={palette.landEdge}
        strokeOpacity={0.6}
        strokeWidth={0.8}
      />
    </svg>
  )
}
