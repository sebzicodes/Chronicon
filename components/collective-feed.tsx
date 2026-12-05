"use client"

import { useState, type FormEvent } from "react"

import { PersonAvatar, PersonName } from "@/components/person"
import { textareaClass } from "@/components/form-fields"
import { ProfileLink } from "@/components/profile-link"
import { ReportButton } from "@/components/report-button"
import { Button } from "@/components/ui/button"
import { useCollectivePosts } from "@/hooks/use-collectives"
import {
  deletePost,
  POST_MAX,
  postToCollective,
  type Collective,
} from "@/lib/collectives"

/**
 * A collective's feed: members post updates (session recaps, scheduling,
 * news), newest first. The author or the owner can delete a post. Public
 * collectives' feeds can be read by anyone; private ones by members.
 */
export function CollectiveFeed({
  me,
  collective,
}: {
  me: { uid: string; name: string }
  collective: Collective
}) {
  const posts = useCollectivePosts(collective.id)
  const isMember = collective.members.includes(me.uid)
  const isOwner = collective.owner === me.uid
  const [text, setText] = useState("")
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function post(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    setPosting(true)
    setError(null)
    try {
      await postToCollective(collective.id, me, text)
      setText("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't post.")
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className="sec-section sec-top accent-sky flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
      <h2 className="font-heading text-lg font-semibold">Feed</h2>

      {isMember ? (
        <form onSubmit={post} className="flex flex-col gap-2">
          <textarea
            aria-label="Write a post"
            maxLength={POST_MAX}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Share a session recap, the next date, a great moment…"
            className={textareaClass}
          />
          <Button
            type="submit"
            className="self-end"
            disabled={posting || !text.trim()}
          >
            {posting ? "Posting…" : "Post"}
          </Button>
        </form>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {posts?.error ? (
        <p className="text-sm text-destructive">{posts.error}</p>
      ) : !posts ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : posts.posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nothing posted yet.
          {isMember ? " Be the first." : ""}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {posts.posts.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 py-4">
              <div className="flex items-center justify-between gap-2">
                <ProfileLink uid={p.from}>
                  <PersonAvatar
                    uid={p.from}
                    fallback={p.fromName}
                    className="size-8 text-xs"
                  />
                  <span className="truncate text-sm font-medium">
                    <PersonName uid={p.from} fallback={p.fromName} />
                  </span>
                </ProfileLink>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {p.createdAt?.toDate().toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-sm break-words whitespace-pre-wrap">
                {p.text}
              </p>
              {p.from === me.uid || isOwner ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="self-start text-muted-foreground"
                  onClick={() => {
                    if (window.confirm("Delete this post?"))
                      deletePost(collective.id, p.id).catch((err) =>
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Couldn't delete."
                        )
                      )
                  }}
                >
                  Delete
                </Button>
              ) : null}
              {p.from !== me.uid ? (
                <ReportButton
                  kind="post"
                  path={`collectives/${collective.id}/posts/${p.id}`}
                />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
