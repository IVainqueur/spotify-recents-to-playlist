import { signIn, signOut } from "@/auth"

function SpotifyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.502 17.308a.747.747 0 0 1-1.029.249c-2.818-1.722-6.365-2.111-10.542-1.157a.748.748 0 0 1-.333-1.458c4.571-1.045 8.492-.595 11.655 1.338.353.215.465.676.249 1.028zm1.469-3.267a.935.935 0 0 1-1.286.308c-3.226-1.983-8.143-2.557-11.959-1.399a.936.936 0 0 1-.543-1.79c4.358-1.322 9.776-.682 13.48 1.595.44.27.578.847.308 1.286zm.126-3.403C15.23 8.34 8.85 8.129 5.16 9.25a1.122 1.122 0 1 1-.652-2.148c4.236-1.286 11.28-1.038 15.73 1.605a1.122 1.122 0 1 1-1.141 1.931z" />
    </svg>
  )
}

export function SignIn() {
  return (
    <form
      action={async () => {
        "use server"
        await signIn("spotify")
      }}
    >
      <button
        type="submit"
        className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-green px-8 py-4 text-base font-bold text-black transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
      >
        <SpotifyMark className="h-5 w-5" />
        Continue with Spotify
      </button>
    </form>
  )
}

export function SignOut() {
  return (
    <form
      action={async () => {
        "use server"
        await signOut()
      }}
    >
      <button
        type="submit"
        className="cursor-pointer rounded-full border border-line-bright px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:border-cream hover:text-cream"
      >
        Sign out
      </button>
    </form>
  )
}
