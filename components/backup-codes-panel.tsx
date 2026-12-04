"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

/**
 * Shows freshly made backup codes once, with Copy and Download. They can't
 * be shown again (only hashes are stored), so the page says so plainly.
 */
export function BackupCodesPanel({
  codes,
  email,
}: {
  codes: string[]
  email: string | null
}) {
  const [copied, setCopied] = useState(false)
  const text = [
    "Chronicon backup codes",
    email ? `Account: ${email}` : "",
    "Each code works once. Use one if you lose your authenticator app.",
    "",
    ...codes,
  ]
    .filter((line, i) => line || i > 2)
    .join("\n")

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        If you lose your phone, sign in with your password and one of these
        codes. Each works once.{" "}
        <span className="font-medium text-foreground">
          Save them now: they won&apos;t be shown again.
        </span>
      </p>
      <ol className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-muted p-4 font-mono text-sm select-all">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            } catch {
              window.prompt("Copy your backup codes:", codes.join(" "))
            }
          }}
        >
          {copied ? "Copied!" : "Copy codes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const url = URL.createObjectURL(
              new Blob([text], { type: "text/plain" })
            )
            const a = document.createElement("a")
            a.href = url
            a.download = "chronicon-backup-codes.txt"
            a.click()
            URL.revokeObjectURL(url)
          }}
        >
          Download
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Tip: save them in Apple Passwords or another password manager, next to
        your Chronicon login.
      </p>
    </div>
  )
}
