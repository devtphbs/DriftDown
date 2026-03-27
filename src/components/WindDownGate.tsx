'use client'

import { useState, useEffect } from 'react'
import BreathingCircle from './BreathingCircle'

interface WindDownGateProps {
  onClose: () => void
}

export default function WindDownGate({ onClose }: WindDownGateProps) {
  const [step, setStep] = useState<'breathing' | 'journal' | 'gratitude' | 'complete'>('breathing')
  const [journalEntry, setJournalEntry] = useState('')
  const [gratitude, setGratitude] = useState<number[]>([])
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    // Request fullscreen
    const requestFullscreen = async () => {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen()
          setIsFullscreen(true)
        }
      } catch (error) {
        console.log('Fullscreen not available')
      }
    }

    // Request wake lock
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          await (navigator as any).wakeLock.request('screen')
        }
      } catch (error) {
        console.log('Wake lock not available')
      }
    }

    requestFullscreen()
    requestWakeLock()

    // Add low brightness class
    document.body.classList.add('low-brightness')

    return () => {
      // Cleanup
      document.body.classList.remove('low-brightness')
      if (document.exitFullscreen && isFullscreen) {
        document.exitFullscreen()
      }
    }
  }, [isFullscreen])

  const handleGratitudeSelect = (rating: number) => {
    if (gratitude.includes(rating)) {
      setGratitude(gratitude.filter(g => g !== rating))
    } else {
      setGratitude([...gratitude, rating])
    }
  }

  const handleComplete = () => {
    // Save to localStorage
    const windDownData = {
      date: new Date().toISOString(),
      journal: journalEntry,
      gratitude: gratitude,
      completed: true
    }
    
    const existingData = JSON.parse(localStorage.getItem('windDownHistory') || '[]')
    localStorage.setItem('windDownHistory', JSON.stringify([...existingData, windDownData]))
    
    setStep('complete')
  }

  const handleClose = () => {
    onClose()
  }

  if (step === 'complete') {
    return (
      <div className="fixed inset-0 bg-deep-navy flex items-center justify-center z-50">
        <div className="text-center space-y-6 p-8 max-w-md">
          <div className="text-6xl animate-bounce">🌙</div>
          <h1 className="text-3xl font-serif text-warm-amber">Sweet Dreams</h1>
          <p className="text-soft-white opacity-80">
            Your wind-down ritual is complete. Time for peaceful rest.
          </p>
          <button
            onClick={handleClose}
            className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-8 py-4 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-deep-navy flex items-center justify-center z-50">
      <div className="w-full max-w-lg p-6 space-y-6">
        {/* Progress indicator */}
        <div className="flex justify-center space-x-2 mb-8">
          {['breathing', 'journal', 'gratitude'].map((s, index) => (
            <div
              key={s}
              className={`h-2 w-20 rounded-full transition-all duration-300 ${
                step === s ? 'bg-warm-amber' : 
                (['breathing', 'journal', 'gratitude'].indexOf(step) > index) ? 'bg-warm-amber bg-opacity-40' : 'bg-soft-white bg-opacity-20'
              }`}
            />
          ))}
        </div>

        {step === 'breathing' && (
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-serif text-warm-amber">Breathing Exercise</h1>
            <p className="text-soft-white opacity-80">
              Follow the circle. Inhale as it grows, hold, then exhale as it shrinks.
            </p>
            <BreathingCircle />
            <button
              onClick={() => setStep('journal')}
              className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-8 py-4 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
            >
              Continue
            </button>
          </div>
        )}

        {step === 'journal' && (
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-serif text-warm-amber">Daily Reflection</h1>
            <p className="text-soft-white opacity-80">
              One good thing that happened today?
            </p>
            <textarea
              value={journalEntry}
              onChange={(e) => setJournalEntry(e.target.value)}
              className="w-full h-32 bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-20 rounded-2xl p-4 text-soft-white placeholder-soft-white placeholder-opacity-50 resize-none focus:outline-none focus:border-warm-amber focus:border-opacity-50"
              placeholder="Type your thoughts here..."
            />
            <div className="flex space-x-4">
              <button
                onClick={() => setStep('breathing')}
                className="flex-1 bg-deep-navy border border-soft-white border-opacity-20 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-10 transition-all duration-300 min-h-[48px]"
              >
                Back
              </button>
              <button
                onClick={() => setStep('gratitude')}
                className="flex-1 bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 'gratitude' && (
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-serif text-warm-amber">Gratitude Check</h1>
            <p className="text-soft-white opacity-80">
              Tap 3 things you're grateful for today
            </p>
            <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
              {[
                { emoji: '👥', label: 'People' },
                { emoji: '🏠', label: 'Home' },
                { emoji: '💪', label: 'Health' },
                { emoji: '🌿', label: 'Nature' },
                { emoji: '📚', label: 'Learning' },
                { emoji: '🎵', label: 'Music' },
                { emoji: '☕', label: 'Comfort' },
                { emoji: '✨', label: 'Peace' },
                { emoji: '🌅', label: 'Today' },
              ].map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleGratitudeSelect(index)}
                  className={`aspect-square rounded-2xl border-2 p-4 flex flex-col items-center justify-center transition-all duration-300 min-h-[48px] ${
                    gratitude.includes(index)
                      ? 'border-warm-amber bg-warm-amber bg-opacity-20'
                      : 'border-soft-white border-opacity-20 hover:border-opacity-40'
                  }`}
                >
                  <div className="text-2xl mb-1">{item.emoji}</div>
                  <div className="text-xs opacity-70">{item.label}</div>
                </button>
              ))}
            </div>
            <div className="text-sm opacity-70">
              {gratitude.length}/3 selected
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setStep('journal')}
                className="flex-1 bg-deep-navy border border-soft-white border-opacity-20 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-10 transition-all duration-300 min-h-[48px]"
              >
                Back
              </button>
              <button
                onClick={handleComplete}
                disabled={gratitude.length !== 3}
                className={`flex-1 rounded-2xl px-6 py-3 transition-all duration-300 min-h-[48px] ${
                  gratitude.length === 3
                    ? 'bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 text-soft-white hover:bg-opacity-30'
                    : 'bg-deep-navy border border-soft-white border-opacity-10 text-soft-white opacity-30 cursor-not-allowed'
                }`}
              >
                Complete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Close button */}
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 w-12 h-12 rounded-full bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-20 flex items-center justify-center hover:bg-opacity-70 transition-all duration-300"
      >
        <span className="text-soft-white opacity-70">✕</span>
      </button>
    </div>
  )
}
