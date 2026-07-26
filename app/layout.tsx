export const metadata = {
  title: 'AI Multimedia Search Engine',
  description: 'Multimedia search with text embeddings',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0b1220] text-white antialiased">
        <div className="pointer-events-none fixed inset-0 -z-10">
          {/* Gradient background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(59,130,246,0.35),transparent_50%),radial-gradient(circle_at_80%_30%,rgba(20,184,166,0.30),transparent_55%),radial-gradient(circle_at_40%_90%,rgba(168,85,247,0.25),transparent_50%)]" />
          {/* Soft blobs */}
          <div className="absolute -top-44 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="absolute -bottom-64 left-8 h-[520px] w-[920px] rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute top-1/3 right-[-280px] h-[520px] w-[720px] rounded-full bg-fuchsia-500/10 blur-3xl" />
          {/* Subtle vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />
        </div>

        <div className="mx-auto w-full max-w-6xl px-4">{children}</div>
      </body>
    </html>
  )
}

