import { auth } from "@/auth"
import { SignIn } from "@/components/auth-components"
import RecentTracks from "@/components/RecentTracks"
import { TrackGridSkeleton } from "@/components/LoadingSpinner"
import VinylRecord from "@/components/VinylRecord"
import Backdrop from "@/components/Backdrop"
import { Suspense } from "react"

const EQ_BARS = [0.9, 0.5, 1.3, 0.7, 1.1, 0.4, 1.5, 0.8, 1.2, 0.6, 1.4, 1.0]

function Landing() {
  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      <section className="relative grid min-h-[calc(100vh-4rem)] content-center gap-16 py-16">
        <VinylRecord className="animate-fade-up absolute -right-52 top-1/2 hidden w-[34rem] -translate-y-[60%] lg:block xl:-right-36 xl:w-[38rem] [animation-delay:0.25s]" />
        <div className="animate-fade-up relative z-10">
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.35em] text-green">
            Listening history, kept
          </p>
          <h1 className="max-w-4xl text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            Your last 50 plays,
            <br />
            <span className="text-muted">before they vanish.</span>
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted">
            Spotify only remembers so much. Pull your recent listening out of
            the void and press it into a playlist you actually keep.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <SignIn />
            <div className="flex h-8 items-end gap-1" aria-hidden>
              {EQ_BARS.map((s, i) => (
                <span
                  key={i}
                  className="eq-bar w-1 rounded-full bg-green"
                  style={{
                    height: `${s * 1.4}rem`,
                    animationDelay: `${i * 0.09}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <ol className="animate-fade-up relative z-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 [animation-delay:0.15s]">
          {[
            ["01", "Sign in", "Connect your Spotify account. We only read your recent plays and playlists."],
            ["02", "Pick the keepers", "Your history, grouped by when you heard it. Tap the tracks worth saving."],
            ["03", "Press the record", "Drop them into an existing playlist, or cut a brand new one."],
          ].map(([n, title, body]) => (
            <li key={n} className="bg-ink p-6">
              <span className="font-mono text-xs text-green">{n}</span>
              <h3 className="mt-3 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default async function Home() {
  const session = await auth()

  if (!session?.accessToken) {
    return <Landing />
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 md:px-8">
      <Backdrop />
      <main className="animate-fade-up pt-10">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.35em] text-green">
          Listening history
        </p>
        <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Recently played
        </h2>
        <Suspense fallback={<TrackGridSkeleton />}>
          <RecentTracks />
        </Suspense>
      </main>
    </div>
  )
}
