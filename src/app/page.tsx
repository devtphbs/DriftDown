'use client'

import BottomNav from '@/components/BottomNav'
import WindDownGate from '@/components/WindDownGate'
import { useEffect, useState } from 'react'

export default function Home() {
  const [showWindDown, setShowWindDown] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    // Check if it's bedtime (between 9 PM and 2 AM)
    const hour = currentTime.getHours()
    if (hour >= 21 || hour <= 2) {
      setShowWindDown(true)
    }

    return () => clearInterval(timer)
  }, [currentTime])

  if (showWindDown) {
    return <WindDownGate onClose={() => setShowWindDown(false)} />
  }

  return (
    <div className="flex flex-col h-screen bg-deep-navy text-soft-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-serif text-warm-amber">DriftDown</h1>
            <p className="text-sm opacity-70">Your silent sleep companion</p>
          </header>

          {/* Time Display */}
          <div className="text-center space-y-1">
            <div className="text-4xl font-light">
              {currentTime.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
              })}
            </div>
            <div className="text-sm opacity-70">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long',
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setShowWindDown(true)}
              className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl p-6 text-center hover:bg-opacity-30 transition-all duration-300 min-h-[120px] flex flex-col justify-center"
            >
              <div className="text-2xl mb-2">🌙</div>
              <div className="font-serif">Wind Down</div>
              <div className="text-xs opacity-70 mt-1">Start sleep ritual</div>
            </button>

            <button className="bg-deep-navy border border-soft-white border-opacity-20 rounded-2xl p-6 text-center hover:bg-opacity-10 transition-all duration-300 min-h-[120px] flex flex-col justify-center">
              <div className="text-2xl mb-2">⏰</div>
              <div className="font-serif">Alarm</div>
              <div className="text-xs opacity-70 mt-1">Silent wake-up</div>
            </button>
          </div>

          {/* Sleep Quality Card */}
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-4 text-warm-amber">Last Night's Sleep</h2>
            <div className="flex items-center justify-between">
              <div className="text-sm opacity-70">Quality Rating</div>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className="text-warm-amber">⭐</span>
                ))}
              </div>
            </div>
            <div className="mt-3 text-sm opacity-70">
              Duration: 7h 42m
            </div>
          </div>

          {/* AI Coach Insight */}
          <div className="bg-gradient-to-r from-warm-amber from-opacity-10 to-transparent border border-warm-amber border-opacity-20 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-3 text-warm-amber">AI Sleep Coach</h2>
            <p className="text-sm leading-relaxed opacity-90">
              You tend to sleep better on nights you complete the wind-down ritual. Consider making it a consistent part of your bedtime routine.
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
