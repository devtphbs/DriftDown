'use client'

import { Suspense } from 'react'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { spotifyAPI } from '@/lib/spotify'
import { motionDetector } from '@/lib/motionDetector'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code')
      const error = searchParams.get('error')

      if (error) {
        console.error('Spotify auth error:', error)
        router.push('/')
        return
      }

      if (code) {
        try {
          await spotifyAPI.handleCallback(code)
          router.push('/sleep')
        } catch (err) {
          console.error('Failed to handle Spotify callback:', err)
          router.push('/')
        }
      } else {
        router.push('/')
      }
    }

    handleCallback()
  }, [searchParams, router])

  return (
    <div className="min-h-screen bg-deep-navy flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-warm-amber mx-auto"></div>
        <p className="text-soft-white opacity-70">Connecting to Spotify...</p>
      </div>
    </div>
  )
}

export default function Callback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-deep-navy flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-warm-amber mx-auto"></div>
      </div>
    }>
      <CallbackContent />
    </Suspense>
  )
}
