"use client"

import { useEffect, useId, useState } from "react"

import { inputClass } from "@/components/form-fields"
import { cn } from "@/lib/utils"

/**
 * City lookup: Open-Meteo's free geocoding API (no key, CORS open), which
 * prefix-matches place names worldwide and ranks them by population.
 * Only what's typed in the field is sent.
 */
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"

const US_STATES: Record<string, string> = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  "District of Columbia": "DC",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
  "Puerto Rico": "PR",
}

type Place = {
  name: string
  admin1?: string
  country?: string
  country_code?: string
}

/** "Sunnyvale, CA" in the US, "Toronto, Canada" elsewhere. */
function placeLabel(place: Place) {
  if (place.country_code === "US" && place.admin1) {
    return `${place.name}, ${US_STATES[place.admin1] ?? place.admin1}`
  }
  return place.country ? `${place.name}, ${place.country}` : place.name
}

/** Secondary line: the region, so same-named cities can be told apart. */
function placeDetail(place: Place) {
  return [place.admin1, place.country].filter(Boolean).join(", ")
}

/**
 * Free-text city field with a dropdown of matching cities as you type.
 * Picking one fills in a tidy "City, ST" / "City, Country"; anything typed
 * by hand is kept as is.
 */
export function CityInput({
  id,
  value,
  onChange,
  maxLength,
  placeholder,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  maxLength?: number
  placeholder?: string
}) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [results, setResults] = useState<{
    query: string
    places: { label: string; detail: string }[]
  } | null>(null)
  const query = value.trim()

  useEffect(() => {
    if (!open || query.length < 2) return
    const controller = new AbortController()
    // Wait for typing to pause before looking up.
    const timer = setTimeout(() => {
      const url = `${GEOCODE_URL}?name=${encodeURIComponent(
        // "Sunnyvale, CA": search the city part only.
        query.split(",")[0].trim()
      )}&count=8&language=en&format=json`
      fetch(url, { signal: controller.signal })
        .then((response) => response.json())
        .then((data: { results?: Place[] }) => {
          const seen = new Set<string>()
          const places = []
          for (const place of data.results ?? []) {
            const label = placeLabel(place)
            if (seen.has(label)) continue
            seen.add(label)
            places.push({ label, detail: placeDetail(place) })
          }
          setResults({ query, places: places.slice(0, 6) })
          setActive(-1)
        })
        // Offline or blocked: the field still takes free text.
        .catch(() => {})
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, query])

  const places =
    results?.query === query
      ? results.places.filter(
          (place) => place.label.toLowerCase() !== query.toLowerCase()
        )
      : []
  const showList = open && query.length >= 2 && places.length > 0

  function pick(label: string) {
    onChange(label)
    setOpen(false)
    setActive(-1)
  }

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (!showList) return
          if (event.key === "ArrowDown") {
            event.preventDefault()
            setActive((i) => (i + 1) % places.length)
          } else if (event.key === "ArrowUp") {
            event.preventDefault()
            setActive((i) => (i <= 0 ? places.length - 1 : i - 1))
          } else if (event.key === "Enter" && active >= 0) {
            event.preventDefault()
            pick(places[active].label)
          } else if (event.key === "Escape") {
            setOpen(false)
          }
        }}
        className={inputClass}
      />
      {showList ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg"
        >
          {places.map((place, index) => (
            <li
              key={place.label}
              role="option"
              aria-selected={index === active}
              // mousedown, not click: runs before the input's blur closes
              // the list.
              onMouseDown={(event) => {
                event.preventDefault()
                pick(place.label)
              }}
              className={cn(
                "flex cursor-pointer flex-col px-3 py-2 text-base md:text-sm",
                index === active ? "bg-muted" : "hover:bg-muted"
              )}
            >
              <span>{place.label}</span>
              {place.detail ? (
                <span className="text-xs text-muted-foreground">
                  {place.detail}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
