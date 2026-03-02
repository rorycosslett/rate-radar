import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight text-white">
        Rate<span className="text-[#349b5a]">Radar</span>
      </h1>
      <p className="mt-4 max-w-md text-base text-zinc-400 leading-relaxed">
        AI-powered mortgage renewal intelligence.
        Know your position before your lender does.
      </p>
      <Link
        href="/quiz"
        className="mt-5 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black hover:bg-zinc-100 transition-colors"
      >
        Get Started
      </Link>
      <p className="mt-6 text-xs text-zinc-400">
        Your data stays in your browser — nothing is stored on our servers.
      </p>
    </main>
  )
}
