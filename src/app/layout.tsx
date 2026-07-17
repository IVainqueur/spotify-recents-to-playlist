import type { Metadata } from "next"
import { Bricolage_Grotesque, Spline_Sans_Mono } from "next/font/google"
import "./globals.css"
import Header from "@/components/Header"
import Providers from "@/components/Providers"

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
})

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-spline-mono",
})

export const metadata: Metadata = {
  title: "Spotify Recents 2 Playlist",
  description: "Group your recently played songs into playlists",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${bricolage.variable} ${splineMono.variable}`}>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  )
}
