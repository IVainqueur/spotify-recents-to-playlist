'use client'

import { useState, useEffect } from "react"

type RowState = "idle" | "adding" | "added" | "failed"

function PlaylistCover({ playlist }: { playlist: any }) {
  const url = playlist.images?.[0]?.url
  if (url) {
    return (
      <img
        src={url}
        alt=""
        loading="lazy"
        className="h-11 w-11 shrink-0 rounded-md object-cover"
      />
    )
  }
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2">
      <svg viewBox="0 0 16 16" className="h-4 w-4 text-faint" fill="currentColor" aria-hidden>
        <path d="M6 13.5a2 2 0 1 1-1-1.73V3.5l8-1.6v8.35a2 2 0 1 1-1-1.73V4.12l-6 1.2v8.18z" />
      </svg>
    </div>
  )
}

export default function PlaylistManager({
  accessToken,
  trackUris,
  onClose,
}: {
  accessToken: string
  trackUris: string[]
  onClose: () => void
}) {
  const [playlists, setPlaylists] = useState<any[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [query, setQuery] = useState("")
  const [newPlaylistName, setNewPlaylistName] = useState("")
  const [creating, setCreating] = useState(false)
  const [rowStates, setRowStates] = useState<Record<string, RowState>>({})
  const [notice, setNotice] = useState<{
    kind: "ok" | "error"
    text: string
    link?: string
  } | null>(null)

  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const response = await fetch(
          "https://api.spotify.com/v1/me/playlists?limit=50",
          { headers: { Authorization: `Bearer ${accessToken}` } }
        )
        if (!response.ok) throw new Error("playlists fetch failed")
        const data = await response.json()
        setPlaylists(data.items ?? [])
      } catch (error) {
        console.error(error)
        setLoadFailed(true)
      }
    }
    fetchPlaylists()
  }, [accessToken])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  const addTracksTo = async (playlistId: string) => {
    const response = await fetch(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uris: trackUris }),
      }
    )
    if (!response.ok) throw new Error("add tracks failed")
  }

  const handleAddToPlaylist = async (playlist: any) => {
    if (rowStates[playlist.id] === "adding") return
    setNotice(null)
    setRowStates((s) => ({ ...s, [playlist.id]: "adding" }))
    try {
      await addTracksTo(playlist.id)
      setRowStates((s) => ({ ...s, [playlist.id]: "added" }))
      setNotice({
        kind: "ok",
        text: `${trackUris.length} ${trackUris.length === 1 ? "track" : "tracks"} pressed onto “${playlist.name}”.`,
        link: playlist.external_urls?.spotify,
      })
    } catch (error) {
      console.error(error)
      setRowStates((s) => ({ ...s, [playlist.id]: "failed" }))
      setNotice({
        kind: "error",
        text: "Spotify didn't take those. Give it another shot.",
      })
    }
  }

  const handleCreatePlaylist = async () => {
    const name = newPlaylistName.trim()
    if (!name || creating) return
    setNotice(null)
    setCreating(true)
    try {
      const userResponse = await fetch("https://api.spotify.com/v1/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!userResponse.ok) throw new Error("profile fetch failed")
      const userData = await userResponse.json()

      const createResponse = await fetch(
        `https://api.spotify.com/v1/users/${userData.id}/playlists`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description: "Created with Spotify Recents Grouper",
            public: false,
          }),
        }
      )
      if (!createResponse.ok) throw new Error("create playlist failed")
      const newPlaylist = await createResponse.json()

      await addTracksTo(newPlaylist.id)
      setPlaylists((prev) => [newPlaylist, ...(prev ?? [])])
      setRowStates((s) => ({ ...s, [newPlaylist.id]: "added" }))
      setNewPlaylistName("")
      setNotice({
        kind: "ok",
        text: `“${name}” cut with ${trackUris.length} ${trackUris.length === 1 ? "track" : "tracks"}.`,
        link: newPlaylist.external_urls?.spotify,
      })
    } catch (error) {
      console.error(error)
      setNotice({
        kind: "error",
        text: "Couldn't cut that record. Give it another shot.",
      })
    } finally {
      setCreating(false)
    }
  }

  const filtered = (playlists ?? []).filter((p) =>
    p?.name?.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Add tracks to a playlist"
    >
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden
      />
      <div className="animate-sheet-up relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-line-bright bg-surface sm:max-w-lg sm:rounded-2xl">
        {/* Sheet header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h3 className="text-xl font-bold tracking-tight">
              Press the record
            </h3>
            <p className="mt-0.5 font-mono text-xs text-muted">
              {trackUris.length} {trackUris.length === 1 ? "track" : "tracks"} ready
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full border border-line-bright p-2 text-muted transition-colors hover:border-cream hover:text-cream"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`flex items-center justify-between gap-3 border-b px-6 py-3 text-sm ${
              notice.kind === "ok"
                ? "border-green-deep bg-green-deep/15 text-green"
                : "border-line bg-surface-2 text-cream"
            }`}
            role="status"
          >
            <span>{notice.text}</span>
            {notice.link && (
              <a
                href={notice.link}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 font-mono text-xs uppercase tracking-widest underline underline-offset-4 hover:no-underline"
              >
                Open ↗
              </a>
            )}
          </div>
        )}

        {/* Create new */}
        <div className="border-b border-line px-6 py-4">
          <label
            htmlFor="new-playlist-name"
            className="font-mono text-xs uppercase tracking-widest text-faint"
          >
            Cut a new one
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="new-playlist-name"
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreatePlaylist()}
              placeholder="Name your playlist…"
              className="min-w-0 flex-1 rounded-lg border border-line bg-ink px-3 py-2.5 text-sm placeholder:text-faint focus:border-green focus:outline-none"
            />
            <button
              onClick={handleCreatePlaylist}
              disabled={!newPlaylistName.trim() || creating}
              className="cursor-pointer rounded-lg bg-green px-4 py-2.5 text-sm font-bold text-black transition-transform enabled:hover:scale-[1.02] enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {creating ? "Cutting…" : "Create"}
            </button>
          </div>
        </div>

        {/* Existing playlists */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between px-6 pb-2 pt-4">
            <span className="font-mono text-xs uppercase tracking-widest text-faint">
              Or add to one of yours
            </span>
          </div>
          {(playlists?.length ?? 0) > 6 && (
            <div className="px-6 pb-3">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter playlists…"
                className="w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm placeholder:text-faint focus:border-green focus:outline-none"
              />
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            {loadFailed ? (
              <p className="px-3 py-6 text-center text-sm text-muted">
                Couldn&apos;t reach your playlists. Close this and try again.
              </p>
            ) : playlists === null ? (
              <div className="space-y-1 px-3 py-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="animate-pulse-soft flex items-center gap-3 rounded-lg p-2"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div className="h-11 w-11 rounded-md bg-surface-2" />
                    <div className="h-3.5 w-40 rounded bg-surface-2" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">
                {query
                  ? "No playlist by that name."
                  : "No playlists yet — cut your first one above."}
              </p>
            ) : (
              filtered.map((playlist) => {
                const state = rowStates[playlist.id] ?? "idle"
                return (
                  <button
                    key={playlist.id}
                    onClick={() => handleAddToPlaylist(playlist)}
                    disabled={state === "adding"}
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 px-3 text-left transition-colors hover:bg-surface-2 disabled:cursor-wait"
                  >
                    <PlaylistCover playlist={playlist} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {playlist.name}
                      </p>
                      <p className="font-mono text-[11px] text-faint">
                        {playlist.tracks?.total ?? 0} tracks
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-xs uppercase tracking-widest ${
                        state === "added"
                          ? "text-green"
                          : state === "adding"
                          ? "animate-pulse-soft text-muted"
                          : state === "failed"
                          ? "text-red-400"
                          : "text-faint opacity-0 transition-opacity group-hover:opacity-100"
                      }`}
                    >
                      {state === "added"
                        ? "Added ✓"
                        : state === "adding"
                        ? "Adding…"
                        : state === "failed"
                        ? "Retry"
                        : "Add +"}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
