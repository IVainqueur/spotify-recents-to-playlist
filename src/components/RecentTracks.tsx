'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useSession } from "next-auth/react"
import TrackList from "@/components/TrackList"
import LoadingSpinner, { TrackGridSkeleton } from "./LoadingSpinner"

/** Collapse consecutive plays of the same track into one entry with a count. */
function collapseRepeats(items: any[]) {
  const collapsed: { track: any; played_at: string; count: number }[] = []
  for (const { track, played_at } of items) {
    const prev = collapsed[collapsed.length - 1]
    if (prev && prev.track.id === track.id) {
      prev.count++
    } else {
      // items arrive newest-first, so the first of a run is its latest play
      collapsed.push({ track, played_at, count: 1 })
    }
  }
  return collapsed
}

export default function RecentTracks() {
  const { data: session } = useSession()
  const [tracks, setTracks] = useState<any[]>([])
  const [nextUrl, setNextUrl] = useState<string | null>(
    "https://api.spotify.com/v1/me/player/recently-played?limit=50"
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const getRecentTracks = useCallback(async () => {
    if (!nextUrl || loading || !session?.accessToken) return
    setLoading(true)
    setError(false)

    try {
      const response = await fetch(nextUrl, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch recent tracks")
      }

      const data = await response.json()
      // Only guard against exact duplicates (same track, same timestamp)
      // from overlapping pages — repeat plays are kept and collapsed later.
      const newTracks = data.items.filter(
        (newItem: any) =>
          !tracks.some(
            (existingItem) =>
              existingItem.track.id === newItem.track.id &&
              existingItem.played_at === newItem.played_at
          )
      )

      setTracks((prev) => [...prev, ...newTracks])
      setNextUrl(data.next)
    } catch (error) {
      console.error(error)
      setError(true)
    } finally {
      setLoading(false)
      setHasLoaded(true)
    }
  }, [nextUrl, loading, session?.accessToken, tracks])

  useEffect(() => {
    getRecentTracks()
  }, [session, getRecentTracks])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) getRecentTracks()
      },
      { rootMargin: "600px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [getRecentTracks])

  const plays = useMemo(() => collapseRepeats(tracks), [tracks])

  if (!session?.accessToken) {
    return null
  }

  if (!hasLoaded) {
    return <TrackGridSkeleton />
  }

  if (hasLoaded && tracks.length === 0 && !error) {
    return (
      <div className="mt-16 rounded-2xl border border-dashed border-line-bright p-12 text-center">
        <p className="text-xl font-bold">Nothing on the record yet.</p>
        <p className="mt-2 text-muted">
          Go play some music, then come back — we&apos;ll be here.
        </p>
      </div>
    )
  }

  return (
    <>
      <TrackList tracks={plays} accessToken={session.accessToken!} />
      {loading && <LoadingSpinner />}
      {error && (
        <div className="mt-6 flex items-center justify-center gap-4 py-6">
          <p className="text-muted">Spotify didn&apos;t pick up.</p>
          <button
            onClick={getRecentTracks}
            className="cursor-pointer rounded-full border border-line-bright px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors hover:border-green hover:text-green"
          >
            Try again
          </button>
        </div>
      )}
      {!nextUrl && tracks.length > 0 && (
        <p className="mt-12 text-center font-mono text-xs uppercase tracking-[0.3em] text-faint">
          — end of the tape —
        </p>
      )}
      <div ref={sentinelRef} aria-hidden />
    </>
  )
}
