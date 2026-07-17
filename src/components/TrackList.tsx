'use client'

import { useState, useEffect, useMemo } from "react"
import PlaylistManager from "./PlaylistManager"
import PlayerDock from "./PlayerDock"

function formatPlayedAt(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  const diffInHours = Math.floor(diffInMinutes / 60)
  const diffInDays = Math.floor(diffInHours / 24)

  if (diffInDays > 0) return `${diffInDays}d ago`
  if (diffInHours > 0) return `${diffInHours}h ago`
  if (diffInMinutes > 0) return `${diffInMinutes}m ago`
  return `just now`
}

function groupByWhen(tracks: any[]) {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfYesterday = new Date(startOfToday.getTime() - 86400000)
  const startOfWeek = new Date(startOfToday.getTime() - 6 * 86400000)

  const buckets: { label: string; items: any[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "This week", items: [] },
    { label: "Earlier", items: [] },
  ]

  for (const item of tracks) {
    const played = new Date(item.played_at)
    if (played >= startOfToday) buckets[0].items.push(item)
    else if (played >= startOfYesterday) buckets[1].items.push(item)
    else if (played >= startOfWeek) buckets[2].items.push(item)
    else buckets[3].items.push(item)
  }

  return buckets.filter((b) => b.items.length > 0)
}

function CheckBadge({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-150 ${
        checked
          ? "border-green bg-green text-black"
          : "border-line-bright bg-ink/70 text-transparent"
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8.5l3.5 3.5L13 4.5" />
      </svg>
    </span>
  )
}

function PlayButton({
  playing,
  onPlay,
  name,
  className,
}: {
  playing: boolean
  onPlay: () => void
  name: string
  className?: string
}) {
  return (
    <button
      onClick={onPlay}
      aria-label={playing ? `Playing ${name}` : `Play ${name}`}
      className={`flex cursor-pointer items-center justify-center border transition-all duration-150 ${
        playing
          ? "border-green bg-green text-black opacity-100"
          : "border-line-bright bg-ink/85 text-cream opacity-0 hover:border-green hover:text-green focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
      } ${className ?? ""}`}
    >
      {playing ? (
        <span className="flex h-2.5 items-end gap-px" aria-hidden>
          {[0.6, 1, 0.75].map((s, i) => (
            <span
              key={i}
              className="eq-bar w-0.5 bg-black"
              style={{ height: `${s * 0.6}rem`, animationDelay: `${i * 0.14}s` }}
            />
          ))}
        </span>
      ) : (
        <svg viewBox="0 0 16 16" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden>
          <path d="M4 2.5v11l9-5.5-9-5.5z" />
        </svg>
      )}
    </button>
  )
}

function GridIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  )
}

function ListIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
      <rect x="1" y="2" width="14" height="2.5" rx="1" />
      <rect x="1" y="6.75" width="14" height="2.5" rx="1" />
      <rect x="1" y="11.5" width="14" height="2.5" rx="1" />
    </svg>
  )
}

export default function TrackList({
  tracks,
  accessToken,
}: {
  tracks: any[]
  accessToken: string
}) {
  const [selectedTracks, setSelectedTracks] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [nowPlaying, setNowPlaying] = useState<any | null>(null)

  useEffect(() => {
    const savedViewMode = localStorage.getItem('spotify-view-mode')
    if (savedViewMode === 'list' || savedViewMode === 'grid') {
      setViewMode(savedViewMode)
    }
  }, [])

  const groups = useMemo(() => groupByWhen(tracks), [tracks])

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode)
    localStorage.setItem('spotify-view-mode', mode)
  }

  const handleSelectTrack = (trackUri: string) => {
    setSelectedTracks((prev) =>
      prev.includes(trackUri)
        ? prev.filter((uri) => uri !== trackUri)
        : [...prev, trackUri]
    )
  }

  const toggleGroup = (items: any[]) => {
    const uris = items.map(({ track }) => track.uri)
    const allSelected = uris.every((uri) => selectedTracks.includes(uri))
    setSelectedTracks((prev) =>
      allSelected
        ? prev.filter((uri) => !uris.includes(uri))
        : [...prev, ...uris.filter((uri) => !prev.includes(uri))]
    )
  }

  const allSelected =
    tracks.length > 0 && selectedTracks.length === tracks.length

  let trackIndex = 0

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-4 mt-8 border-b border-line bg-ink px-4 py-3 md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() =>
                allSelected
                  ? setSelectedTracks([])
                  : setSelectedTracks(tracks.map(({ track }) => track.uri))
              }
              className="cursor-pointer font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-green"
            >
              {allSelected ? "Clear all" : "Select all"}
            </button>
            <span className="font-mono text-xs text-faint" aria-live="polite">
              {selectedTracks.length}/{tracks.length} selected
            </span>
          </div>
          <div className="flex rounded-full border border-line p-0.5">
            <button
              onClick={() => handleViewModeChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                viewMode === 'grid' ? 'bg-cream text-ink' : 'text-faint hover:text-cream'
              }`}
            >
              <GridIcon className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => handleViewModeChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                viewMode === 'list' ? 'bg-cream text-ink' : 'text-faint hover:text-cream'
              }`}
            >
              <ListIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Time-grouped sections */}
      {groups.map((group, groupIdx) => {
        const groupUris = group.items.map(({ track }) => track.uri)
        const groupAllSelected = groupUris.every((uri) =>
          selectedTracks.includes(uri)
        )
        const playCount = group.items.reduce(
          (sum: number, item: any) => sum + (item.count ?? 1),
          0
        )
        return (
          <section key={group.label} className="mt-10">
            <div className="mb-4 flex items-baseline justify-between border-b border-line pb-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-green">
                  {String(groupIdx + 1).padStart(2, "0")}
                </span>
                <h3 className="text-2xl font-bold tracking-tight">
                  {group.label}
                </h3>
                <span className="font-mono text-xs text-faint">
                  {playCount} {playCount === 1 ? "play" : "plays"}
                </span>
              </div>
              <button
                onClick={() => toggleGroup(group.items)}
                className="cursor-pointer font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-green"
              >
                {groupAllSelected ? "Deselect" : "Select"}
              </button>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {group.items.map(({ track, played_at, count }, index) => {
                  const selected = selectedTracks.includes(track.uri)
                  const playing = nowPlaying?.uri === track.uri
                  return (
                    <div
                      key={track.id + index}
                      className={`group relative rounded-xl border transition-all duration-150 ${
                        selected
                          ? "border-green bg-surface-2"
                          : "border-line bg-surface hover:border-line-bright hover:bg-surface-2"
                      }`}
                    >
                      <button
                        onClick={() => handleSelectTrack(track.uri)}
                        aria-pressed={selected}
                        className="w-full cursor-pointer p-3 text-left"
                      >
                        <div className="relative overflow-hidden rounded-lg">
                          <img
                            src={track.album.images[0]?.url}
                            alt=""
                            loading="lazy"
                            className={`aspect-square w-full object-cover transition-all duration-200 group-hover:scale-[1.04] ${
                              selected ? "opacity-80" : ""
                            }`}
                          />
                          <div className="absolute right-2 top-2">
                            <CheckBadge checked={selected} />
                          </div>
                          {count > 1 && (
                            <span className="absolute bottom-2 left-2 rounded-full border border-line-bright bg-ink/85 px-2 py-0.5 font-mono text-[11px] text-cream">
                              ×{count}
                            </span>
                          )}
                        </div>
                        <h4 className="mt-3 truncate font-bold leading-snug">
                          {track.name}
                        </h4>
                        <p className="mt-0.5 truncate text-sm text-muted">
                          {track.artists.map((artist: any) => artist.name).join(", ")}
                        </p>
                        <p className="mt-1.5 font-mono text-[11px] text-faint">
                          {formatPlayedAt(played_at)}
                        </p>
                      </button>
                      <PlayButton
                        playing={playing}
                        onPlay={() => setNowPlaying(track)}
                        name={track.name}
                        className="absolute left-5 top-5 h-9 w-9 rounded-full"
                      />
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-line">
                {group.items.map(({ track, played_at, count }, index) => {
                  const selected = selectedTracks.includes(track.uri)
                  const playing = nowPlaying?.uri === track.uri
                  trackIndex++
                  return (
                    <div
                      key={track.id + index}
                      className={`group relative border-b border-line transition-colors last:border-b-0 ${
                        selected ? "bg-surface-2" : "bg-surface hover:bg-surface-2"
                      }`}
                    >
                      <button
                        onClick={() => handleSelectTrack(track.uri)}
                        aria-pressed={selected}
                        className="flex w-full cursor-pointer items-center gap-4 px-4 py-2.5 text-left"
                      >
                        <span className="w-6 shrink-0 text-right font-mono text-xs text-faint">
                          {trackIndex}
                        </span>
                        <img
                          src={track.album.images[0]?.url}
                          alt=""
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-md object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className={`truncate font-semibold ${selected ? "text-green" : ""}`}>
                              {track.name}
                            </h4>
                            {count > 1 && (
                              <span className="shrink-0 rounded-full border border-line-bright px-1.5 py-px font-mono text-[10px] text-muted">
                                ×{count}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-sm text-muted">
                            {track.artists.map((artist: any) => artist.name).join(", ")}
                          </p>
                        </div>
                        <span className="hidden shrink-0 font-mono text-[11px] text-faint sm:block">
                          {formatPlayedAt(played_at)}
                        </span>
                        <CheckBadge checked={selected} />
                      </button>
                      <PlayButton
                        playing={playing}
                        onPlay={() => setNowPlaying(track)}
                        name={track.name}
                        className="absolute left-14 top-1/2 h-11 w-11 -translate-y-1/2 rounded-md"
                      />
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}

      {/* Floating selection bar — slides right when the player dock is open */}
      <div
        className={`fixed inset-x-0 z-40 flex px-4 transition-all duration-200 ${
          nowPlaying ? "bottom-40 justify-center sm:bottom-6 sm:justify-end sm:pr-6" : "bottom-6 justify-center"
        } ${
          selectedTracks.length > 0 && !sheetOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2 rounded-full border border-line-bright bg-surface-2 py-2 pl-5 pr-2 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
          <span className="font-mono text-sm tabular-nums">
            {selectedTracks.length}
          </span>
          <span className="mr-2 text-sm text-muted">
            {selectedTracks.length === 1 ? "track" : "tracks"}
          </span>
          <button
            onClick={() => setSelectedTracks([])}
            className="cursor-pointer rounded-full px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-cream"
          >
            Clear
          </button>
          <button
            onClick={() => setSheetOpen(true)}
            className="cursor-pointer rounded-full bg-green px-5 py-2.5 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            Add to playlist
          </button>
        </div>
      </div>

      {nowPlaying && (
        <PlayerDock
          uri={nowPlaying.uri}
          onClose={() => setNowPlaying(null)}
        />
      )}

      {sheetOpen && (
        <PlaylistManager
          accessToken={accessToken}
          trackUris={selectedTracks}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </div>
  )
}
