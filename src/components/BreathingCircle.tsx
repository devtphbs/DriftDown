'use client'

import { useState, useEffect } from 'react'

export default function BreathingCircle() {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale')
  const [countdown, setCountdown] = useState(4)

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1
        
        // Switch phases
        setPhase((currentPhase) => {
          if (currentPhase === 'inhale') {
            return 'hold'
          } else if (currentPhase === 'hold') {
            return 'exhale'
          } else {
            return 'inhale'
          }
        })

        // Reset countdown based on new phase
        const newPhase = phase === 'inhale' ? 'hold' : phase === 'hold' ? 'exhale' : 'inhale'
        return newPhase === 'hold' ? 4 : newPhase === 'exhale' ? 6 : 4
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [phase, countdown])

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale': return 'Breathe In'
      case 'hold': return 'Hold'
      case 'exhale': return 'Breathe Out'
    }
  }

  const getPhaseColor = () => {
    switch (phase) {
      case 'inhale': return 'border-warm-amber'
      case 'hold': return 'border-soft-white'
      case 'exhale': return 'border-warm-amber border-opacity-50'
    }
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      {/* Breathing Circle */}
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full border-4 ${getPhaseColor()} animate-breathe transition-all duration-1000`}
        />
        <div className="absolute inset-4 rounded-full bg-deep-navy bg-opacity-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-light text-soft-white mb-2">
              {countdown}
            </div>
            <div className="text-sm text-warm-amber font-serif">
              {getPhaseText()}
            </div>
          </div>
        </div>
      </div>

      {/* Phase Instructions */}
      <div className="text-center max-w-sm">
        <p className="text-soft-white opacity-70 text-sm leading-relaxed">
          {phase === 'inhale' && 'Slowly breathe in through your nose, letting your belly expand'}
          {phase === 'hold' && 'Hold your breath gently, without tension'}
          {phase === 'exhale' && 'Slowly breathe out through your mouth, releasing tension'}
        </p>
      </div>
    </div>
  )
}
