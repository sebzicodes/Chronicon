"use client"

import { useState, type FormEvent } from "react"

import { useWizardHistory, WizardFrame } from "@/components/wizard-frame"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { cn } from "@/lib/utils"

/**
 * A walkthrough for people new to tabletop RPGs: what the game is, who does
 * what, dice, how a scene plays out, Chronicon's two rule systems, then a
 * tour of the app. Shown after /welcome to New and Beginner players, and
 * linked from the dashboard for anyone. Nothing is saved.
 */

type Step = { title: string; hint: string; body: React.ReactNode }

function Card({
  title,
  children,
  className,
}: {
  title?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 text-sm text-card-foreground",
        className
      )}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={cn("text-muted-foreground", title && "mt-1")}>
        {children}
      </div>
    </div>
  )
}

function Stack({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>
}

const DICE = [
  { die: "d4", use: "Small weapons, minor healing" },
  { die: "d6", use: "Many weapons and spells. Creative rolls 2d6" },
  { die: "d8", use: "Longswords, healing, hit dice" },
  { die: "d10", use: "Heavy weapons, percentages (with two)" },
  { die: "d12", use: "The biggest weapons" },
  { die: "d20", use: "Strict's main die: will it work?" },
]

const STEPS: Step[] = [
  {
    title: "What is a tabletop RPG?",
    hint: "Part 1 of 2: the game itself.",
    body: (
      <Stack>
        <p className="text-sm">
          A tabletop role-playing game (like Dungeons &amp; Dragons) is a story
          you tell together. Everyone plays a character in a shared world, and
          the story goes wherever your choices take it.
        </p>
        <Card title="There's no board and no script">
          You describe what your character does. Anything you can imagine, you
          can try.
        </Card>
        <Card title="Nobody wins">
          The goal is a good story and a good time. Characters can fail, and
          failures often make the best stories.
        </Card>
        <Card title="A campaign is a series of sessions">
          Groups usually meet every week or two for a few hours. One adventure
          can last a single night or years.
        </Card>
      </Stack>
    ),
  },
  {
    title: "The DM and the players",
    hint: "Two roles at the table.",
    body: (
      <Stack>
        <Card title="The Dungeon Master (DM)">
          Builds the world, describes what the players see, plays every other
          person and monster (the NPCs and creatures), and decides how the rules
          apply. Think of them as narrator and referee, not an enemy.
        </Card>
        <Card title="The players">
          Each plays one character (a PC, player character). You decide what
          your character says and does, and you roll the dice when the outcome
          is uncertain.
        </Card>
        <Card title="A tip for your first game">
          Ask questions! &ldquo;What does the room look like?&rdquo; or
          &ldquo;Can I try to climb that?&rdquo; are always good moves.
        </Card>
      </Stack>
    ),
  },
  {
    title: "The dice",
    hint: "Dice are named by their sides: a d20 has twenty.",
    body: (
      <Stack>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DICE.map(({ die, use }) => (
            <div
              key={die}
              className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card p-4 text-center"
            >
              <span className="font-heading text-2xl font-semibold">{die}</span>
              <span className="text-xs text-muted-foreground">{use}</span>
            </div>
          ))}
        </div>
        <Card title="Reading dice notation">
          &ldquo;2d6 + 1&rdquo; means roll two six-sided dice, add them up, then
          add 1. A <strong>modifier</strong> (the +1) comes from your
          character&apos;s strengths.
        </Card>
      </Stack>
    ),
  },
  {
    title: "How a scene plays out",
    hint: "The same loop, over and over.",
    body: (
      <ol className="flex flex-col gap-3">
        {[
          [
            "The DM describes",
            "“A rope bridge sways over the chasm. Halfway across, a plank is missing.”",
          ],
          ["You say what you do", "“I take a running jump over the gap.”"],
          [
            "Roll if it's uncertain",
            "The DM asks for a roll. Your dice + your modifier decide how it goes.",
          ],
          [
            "The DM narrates the result",
            "Success, failure, or something in between, and the story moves on.",
          ],
        ].map(([title, body], index) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {index + 1}
            </span>
            <Card title={title} className="flex-1">
              {body}
            </Card>
          </li>
        ))}
      </ol>
    ),
  },
  {
    title: "Two ways to play",
    hint: "Every dungeon and character in Chronicon uses one rule system.",
    body: (
      <Stack>
        <Card title="Strict (5E SRD)">
          The classic D&amp;D-style rules: six ability scores, classes, levels
          and armor class. Most rolls are a d20 + a modifier against a target
          number. Great if you want to learn the game most groups play.
        </Card>
        <Card title="Creative (2d6 moves)">
          Lighter and story-first. Every roll is 2d6 + a stat: 10 or more you do
          it, 7 to 9 you do it at a cost, 6 or less things get worse. Great for
          quick, dramatic games.
        </Card>
        <p className="text-xs text-muted-foreground">
          Characters only fit dungeons with the same system, so a Strict
          character joins Strict dungeons.
        </p>
      </Stack>
    ),
  },
  {
    title: "Your dashboard",
    hint: "Part 2 of 2: using Chronicon.",
    body: (
      <Stack>
        <p className="text-sm">
          Everything starts from the dashboard. Tap the Chronicon name at the
          top of any page to get back to it.
        </p>
        <Card title="Dungeons">
          The adventures you run as a DM or play in as a player. Create one,
          start from a template, or join with an invite link.
        </Card>
        <Card title="Libraries">
          Everything you&apos;ve made, ready to reuse: characters, NPCs,
          creatures, items, lore and backstories.
        </Card>
        <Card title="Friends">
          Your party. Find players, add friends and message them.
        </Card>
      </Stack>
    ),
  },
  {
    title: "Make your first character",
    hint: "Libraries → Create character, NPC or creature.",
    body: (
      <Stack>
        <Card title="1. Pick a rule system">
          Strict or Creative. Match the dungeon you&apos;ll play in.
        </Card>
        <Card title="2. Pick a world">
          Medieval, post-apocalyptic, modern day, future or a star-spanning
          civilization. The world renames everything to fit.
        </Card>
        <Card title="3. Follow the steps">
          Name, species or playbook, stats and backstory. Each step explains
          itself, and you can go back at any time.
        </Card>
      </Stack>
    ),
  },
  {
    title: "Join a game",
    hint: "Playing in someone else's dungeon.",
    body: (
      <Stack>
        <Card title="Get invited">
          Your DM sends an invite link, or invites you straight to your inbox
          (the envelope at the top of the page). Tap Join.
        </Card>
        <Card title="Bring your character">
          In the dungeon&apos;s lobby, pick a character with the same rule
          system under Your character.
        </Card>
        <Card title="What you'll see">
          The story so far, your character, what you have, and whatever the DM
          has revealed. The DM&apos;s secrets stay secret until they share them.
        </Card>
      </Stack>
    ),
  },
  {
    title: "Run a game",
    hint: "Want to be the DM? Start with a template.",
    body: (
      <Stack>
        <Card title="Templates">
          Dungeons → Templates gives you a ready-made adventure for every world
          type: story, NPCs, creatures, items and lore, all filled in.
        </Card>
        <Card title="The lobby">
          Each dungeon has a lobby where you edit everything, invite your
          players and press Begin the Adventure.
        </Card>
        <Card title="Reveal as you go">
          Everything starts private. Set an item, NPC or piece of lore to Link
          or Public to let your players see it.
        </Card>
      </Stack>
    ),
  },
  {
    title: "You're ready",
    hint: "The best way to learn is to play.",
    body: (
      <Stack>
        <p className="text-sm">
          Make a character, find a party, and roll some dice. You can open this
          tutorial again any time from the dashboard.
        </p>
        <Card title="Remember">
          There are no wrong answers at the table. Be curious, be kind, and let
          the story surprise you.
        </Card>
      </Stack>
    ),
  },
]

export default function TutorialPage() {
  const { user, loading } = useRequireAuth()
  const [index, setIndex] = useState(0)
  const nav = useWizardHistory(index, () => {
    if (index === 0) return false
    setIndex(index - 1)
  })

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  const step = STEPS[index]

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (index < STEPS.length - 1) setIndex(index + 1)
    else nav.leave("/dashboard")
  }

  return (
    <WizardFrame
      heading="Getting started"
      stepTitles={STEPS.map((s) => s.title)}
      stepIndex={index}
      title={step.title}
      hint={step.hint}
      error={null}
      submitting={false}
      submitLabel="Go to dashboard"
      submittingLabel="Go to dashboard"
      cancelLabel="Skip"
      onCancel={() => nav.leave("/dashboard")}
      onHome={() => nav.leave("/dashboard")}
      onBack={nav.back}
      onSubmit={onSubmit}
    >
      {step.body}
    </WizardFrame>
  )
}
