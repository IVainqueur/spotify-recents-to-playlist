'use client'

import { useEffect, useRef, useState } from "react"

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: any) => void
  }
}

let apiPromise: Promise<any> | null = null

function getIframeApi(): Promise<any> {
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api)
    const script = document.createElement("script")
    script.src = "https://open.spotify.com/embed/iframe-api/v1"
    script.async = true
    document.body.appendChild(script)
  })
  return apiPromise
}

export default function PlayerDock({
  uri,
  onClose,
}: {
  uri: string
  onClose: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<any>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    getIframeApi().then((api) => {
      if (cancelled || !hostRef.current) return
      api.createController(
        hostRef.current,
        { uri, width: "100%", height: 80 },
        (controller: any) => {
          if (cancelled) {
            controller.destroy()
            return
          }
          controllerRef.current = controller
          setReady(true)
        }
      )
    })
    return () => {
      cancelled = true
      controllerRef.current?.destroy()
      controllerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready || !controllerRef.current) return
    controllerRef.current.loadUri(uri)
    controllerRef.current.play()
  }, [uri, ready])

  return (
    <div className="animate-sheet-up fixed bottom-4 left-4 right-4 z-40 sm:right-auto sm:w-[22rem]">
      <div className="rounded-2xl border border-line-bright bg-surface-2 p-2 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="flex h-3 items-end gap-px" aria-hidden>
              {[0.5, 1, 0.7].map((s, i) => (
                <span
                  key={i}
                  className="eq-bar w-0.5 bg-green"
                  style={{ height: `${s * 0.75}rem`, animationDelay: `${i * 0.14}s` }}
                />
              ))}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Now spinning
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close player"
            className="cursor-pointer rounded-full p-1.5 text-muted transition-colors hover:text-cream"
          >
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>
        <div className="overflow-hidden rounded-xl">
          {!ready && (
            <div className="flex h-20 items-center justify-center bg-surface">
              <span className="animate-pulse-soft font-mono text-xs uppercase tracking-widest text-faint">
                Dropping the needle…
              </span>
            </div>
          )}
          <div className={ready ? "block" : "hidden"}>
            <div ref={hostRef} />
          </div>
        </div>
      </div>
    </div>
  )
}
