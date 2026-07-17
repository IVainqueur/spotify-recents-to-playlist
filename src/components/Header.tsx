import { auth } from "@/auth"
import { SignOut } from "./auth-components"

export default async function Header() {
  const session = await auth()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <a href="/" className="flex items-baseline gap-2 select-none">
          <span className="text-xl font-extrabold tracking-tight">
            Recents
          </span>
          <span className="font-mono text-sm text-green">→</span>
          <span className="text-xl font-extrabold tracking-tight text-muted">
            Playlist
          </span>
        </a>
        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 sm:flex">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                {session.user.name}
              </span>
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name ?? ""}
                  className="h-8 w-8 rounded-full border border-line-bright"
                />
              )}
            </div>
            <SignOut />
          </div>
        )}
      </div>
    </header>
  )
}
