"use client"

import { useState } from "react"

import { MapView } from "@/components/map-view"
import { Button } from "@/components/ui/button"
import { worldLabel } from "@/lib/worlds"
import {
  MARKER_LABELS,
  MAP_SCALES,
  type MapFields,
  type MarkerKind,
} from "@/lib/maps"

export function ScaleTag({ scale }: { scale: MapFields["scale"] }) {
  const info = MAP_SCALES.find((s) => s.id === scale)!
  return (
    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
      {info.label} · {info.size}
    </span>
  )
}

/** Marker list under a full-size map: what each place is. */
export function MapLegend({ map }: { map: MapFields }) {
  if (map.markers.length === 0) return null
  const kinds = [...new Set(map.markers.map((m) => m.kind))] as MarkerKind[]
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5 text-sm">
        {map.markers.map((m, i) => (
          <li key={`${m.name}-${i}`}>
            <span className="font-medium">{m.name}</span>
            <span className="text-xs text-muted-foreground">
              {" "}
              · {MARKER_LABELS[m.kind]}
            </span>
            {m.note ? (
              <p className="text-xs text-muted-foreground">{m.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {kinds.map((k) => MARKER_LABELS[k]).join(" · ")}
      </p>
    </div>
  )
}

/**
 * One map: a thumbnail with its name and scale. "View" opens it full width
 * with the legend and description; `actions` sit on the header row and
 * `children` (e.g. privacy) show only while open.
 */
export function MapCard({
  map,
  tags,
  actions,
  children,
  defaultOpen = false,
}: {
  map: MapFields
  tags?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="sec-section accent-sky flex flex-col gap-3 rounded-xl border border-border bg-card p-3 text-card-foreground">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-28 shrink-0 overflow-hidden rounded-md sm:w-36"
          aria-label={`${open ? "Close" : "View"} ${map.name}`}
        >
          <MapView map={map} labels={false} />
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="font-medium break-words">{map.name}</p>
          <div className="flex flex-wrap gap-1.5">
            <ScaleTag scale={map.scale} />
            <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {worldLabel(map.world)}
            </span>
            {tags}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Close" : "View"}
            </Button>
            {actions}
          </div>
        </div>
      </div>
      {open ? (
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-lg">
            <MapView map={map} />
          </div>
          {map.description ? (
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">
              {map.description}
            </p>
          ) : null}
          <MapLegend map={map} />
          {children}
        </div>
      ) : null}
    </div>
  )
}
