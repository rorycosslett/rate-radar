'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import IntakeCard from '@/components/intake/IntakeCard'
import { saveMortgage, hasMortgageData } from '@/lib/mortgage-store'
import type { MortgageData } from '@/types/mortgage'

export default function IntakePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const errorParam = searchParams.get('error')

  // If mortgage data already exists, go straight to dashboard
  useEffect(() => {
    if (hasMortgageData()) {
      router.replace('/dashboard')
    }
  }, [router])

  function handleComplete(data: MortgageData) {
    saveMortgage(data)
    router.push('/dashboard')
  }

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-4">
      <IntakeCard onComplete={handleComplete} initialError={errorParam} />
    </main>
  )
}
