"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { DiceFaces05Icon, Undo02Icon } from "@hugeicons/core-free-icons"

import { Portrait } from "@/components/portrait"
import { Button } from "@/components/ui/button"
import {
  COLOR_LABELS,
  COLOR_SWATCHES,
  PART_OPTIONS,
  randomPortrait,
  type Portrait as PortraitData,
  type PortraitColorKey,
  type PortraitPartKey,
} from "@/lib/portrait"
import { cn } from "@/lib/utils"

type Zoom = "full" | "head" | "face"

type Tab = {
  id: string
  label: string
  parts: { key: PortraitPartKey; label: string; zoom: Zoom }[]
  colors: PortraitColorKey[]
}

const TABS: Tab[] = [
  {
    id: "face",
    label: "Face",
    parts: [
      { key: "face", label: "Face shape", zoom: "head" },
      { key: "ears", label: "Ears", zoom: "head" },
      { key: "marks", label: "Marks", zoom: "face" },
    ],
    colors: ["skinColor"],
  },
  {
    id: "eyes",
    label: "Eyes",
    parts: [
      { key: "eyes", label: "Eyes", zoom: "face" },
      { key: "brows", label: "Brows", zoom: "face" },
    ],
    colors: ["eyeColor"],
  },
  {
    id: "mouth",
    label: "Nose & mouth",
    parts: [
      { key: "nose", label: "Nose", zoom: "face" },
      { key: "mouth", label: "Mouth", zoom: "face" },
    ],
    colors: [],
  },
  {
    id: "hair",
    label: "Hair",
    parts: [
      { key: "hair", label: "Hair", zoom: "head" },
      { key: "facialHair", label: "Facial hair", zoom: "head" },
    ],
    colors: ["hairColor"],
  },
  {
    id: "extras",
    label: "Extras",
    parts: [
      { key: "headwear", label: "Headwear", zoom: "full" },
      { key: "eyewear", label: "Eyewear", zoom: "head" },
      { key: "horns", label: "Horns", zoom: "full" },
    ],
    colors: ["trimColor", "hornColor"],
  },
  {
    id: "outfit",
    label: "Outfit",
    parts: [{ key: "outfit", label: "Outfit", zoom: "full" }],
    colors: ["outfitColor", "trimColor"],
  },
  {
    id: "background",
    label: "Background",
    parts: [{ key: "background", label: "Style", zoom: "full" }],
    colors: ["backgroundColor"],
  },
]

/**
 * Builds a character's headshot (lib/portrait.ts): a live preview, then one
 * tab per part of the face, each option shown as a small preview, and
 * swatches plus a custom color for every color.
 */
export function PortraitBuilder({
  value,
  onChange,
  name,
}: {
  value: PortraitData
  onChange: (next: PortraitData) => void
  /** The character's name, for the preview's label. */
  name?: string
}) {
  const [tabId, setTabId] = useState(TABS[0].id)
  const [start] = useState(value)
  const tab = TABS.find((t) => t.id === tabId) ?? TABS[0]

  function set<K extends keyof PortraitData>(key: K, v: PortraitData[K]) {
    onChange({ ...value, [key]: v })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="sticky top-0 z-10 -mx-1 flex items-center gap-4 bg-background/95 px-1 py-2 backdrop-blur">
        <div className="sec-section size-32 shrink-0 overflow-hidden rounded-2xl border border-border sm:size-44">
          <Portrait
            portrait={value}
            className="size-full"
            label={name ? `Portrait of ${name}` : undefined}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(randomPortrait())}
          >
            <HugeiconsIcon icon={DiceFaces05Icon} data-icon="inline-start" />
            Randomize
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={JSON.stringify(start) === JSON.stringify(value)}
            onClick={() => onChange(start)}
          >
            <HugeiconsIcon icon={Undo02Icon} data-icon="inline-start" />
            Start over
          </Button>
        </div>
      </div>

      <div
        className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Portrait parts"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab.id}
            onClick={() => setTabId(t.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap transition-colors",
              t.id === tab.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-muted"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex flex-col gap-6">
        {tab.parts.map((part) => (
          <section key={part.key} className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">{part.label}</h3>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {PART_OPTIONS[part.key].map((option) => {
                const selected = value[part.key] === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      set(part.key, option.id as PortraitData[typeof part.key])
                    }
                    className="group flex flex-col items-center gap-1 text-center"
                  >
                    <span
                      className={cn(
                        "block aspect-square w-full overflow-hidden rounded-xl border-2 transition-colors",
                        selected
                          ? "border-primary"
                          : "border-border group-hover:border-muted-foreground/50"
                      )}
                    >
                      <Portrait
                        portrait={{ ...value, [part.key]: option.id }}
                        zoom={part.zoom}
                        className="size-full"
                        label={option.label}
                      />
                    </span>
                    <span
                      className={cn(
                        "text-xs leading-tight",
                        selected
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {option.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {tab.colors.map((key) => (
          <ColorRow
            key={key}
            label={COLOR_LABELS[key]}
            value={value[key]}
            swatches={COLOR_SWATCHES[key]}
            onChange={(hex) => set(key, hex)}
          />
        ))}
      </div>
    </div>
  )
}

function ColorRow({
  label,
  value,
  swatches,
  onChange,
}: {
  label: string
  value: string
  swatches: string[]
  onChange: (hex: string) => void
}) {
  const custom = !swatches.includes(value)
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{label} color</h3>
      <div className="flex flex-wrap gap-2">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`${label} ${hex}`}
            aria-pressed={value === hex}
            onClick={() => onChange(hex)}
            className={cn(
              "size-9 rounded-full border border-black/15 ring-offset-2 ring-offset-background transition-shadow",
              value === hex && "ring-2 ring-primary"
            )}
            style={{ backgroundColor: hex }}
          />
        ))}
        <label
          className={cn(
            "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-dashed border-muted-foreground/60 text-xs text-muted-foreground ring-offset-2 ring-offset-background",
            custom && "ring-2 ring-primary"
          )}
          style={custom ? { backgroundColor: value } : undefined}
          title="Custom color"
        >
          {custom ? null : "+"}
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value.toLowerCase())}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={`Custom ${label.toLowerCase()} color`}
          />
        </label>
      </div>
    </section>
  )
}
