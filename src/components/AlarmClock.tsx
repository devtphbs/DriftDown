'use client'

import { useState, useEffect } from 'react'
import { motionDetector, type SleepPhase } from '@/lib/motionDetector'
import { Clock, Bell, Moon, Sun } from 'lucide-react'

export default function AlarmClock() {
  const [isAlarmSet, setIsAlarmSet] = useState(false)
  const [alarmWindowStart, setAlarmWindowStart] = useState('')
  const [alarmWindowEnd, setAlarmWindowEnd] = useState('')
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<SleepPhase | null>(null)
  const [wakeUpTime, setWakeUpTime] = useState<Date | null>(null)
  const [isWakingUp, setIsWakingUp] = useState(false)
  const [sleepQuality, setSleepQuality] = useState<number>(0)
  const [hasPermission, setHasPermission] = useState(false)

  useEffect(() => {
    // Check if we already have permission
    checkPermission()
    
    // Load saved alarm settings
    const savedSettings = localStorage.getItem('alarmSettings')
    if (savedSettings) {
      const settings = JSON.parse(savedSettings)
      setAlarmWindowStart(settings.windowStart || '')
      setAlarmWindowEnd(settings.windowEnd || '')
    }
  }, [])

  const checkPermission = async () => {
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        // iOS 13+ - permission required
        setHasPermission(false)
      } else {
        // Other platforms - no permission needed
        setHasPermission(true)
      }
    } else {
      setHasPermission(false)
    }
  }

  const requestPermission = async () => {
    const granted = await motionDetector.requestPermission()
    setHasPermission(granted)
    return granted
  }

  const handleSetAlarm = async () => {
    if (!alarmWindowStart || !alarmWindowEnd) {
      alert('Please set both start and end times for your alarm window')
      return
    }

    if (!hasPermission) {
      const granted = await requestPermission()
      if (!granted) {
        alert('Motion permission is required for smart alarm functionality')
        return
      }
    }

    // Save settings
    localStorage.setItem('alarmSettings', JSON.stringify({
      windowStart: alarmWindowStart,
      windowEnd: alarmWindowEnd,
    }))

    // Calculate alarm times for tonight
    const tonight = new Date()
    const [startHour, startMinute] = alarmWindowStart.split(':')
    const [endHour, endMinute] = alarmWindowEnd.split(':')

    const windowStart = new Date(tonight)
    windowStart.setHours(parseInt(startHour), parseInt(startMinute), 0, 0)
    
    const windowEnd = new Date(tonight)
    windowEnd.setHours(parseInt(endHour), parseInt(endMinute), 0, 0)

    // If times are in the past, set for tomorrow
    if (windowStart <= tonight) {
      windowStart.setDate(windowStart.getDate() + 1)
      windowEnd.setDate(windowEnd.getDate() + 1)
    }

    // Start monitoring
    motionDetector.startMonitoring(handlePhaseChange)
    setIsMonitoring(true)
    setIsAlarmSet(true)

    // Set up alarm check
    const checkAlarm = setInterval(() => {
      const now = new Date()
      if (now >= windowStart && now <= windowEnd && !isWakingUp) {
        const bestWakeTime = motionDetector.getBestWakeTime(windowStart, windowEnd)
        if (bestWakeTime && now >= bestWakeTime) {
          triggerWakeUp()
          clearInterval(checkAlarm)
        }
      } else if (now > windowEnd) {
        // Window passed, wake up anyway
        if (!isWakingUp) {
          triggerWakeUp()
        }
        clearInterval(checkAlarm)
      }
    }, 60000) // Check every minute

    // Store interval ID for cleanup
    ;(window as any).alarmCheckInterval = checkAlarm
  }

  const handlePhaseChange = (phase: SleepPhase) => {
    setCurrentPhase(phase)
  }

  const triggerWakeUp = () => {
    setIsWakingUp(true)
    motionDetector.stopMonitoring()
    setIsMonitoring(false)

    // Full screen wake up
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen()
    }

    // Remove low brightness if present
    document.body.classList.remove('low-brightness')

    // Wake lock
    if ('wakeLock' in navigator) {
      ;(navigator as any).wakeLock.request('screen')
    }

    setWakeUpTime(new Date())
  }

  const handleDismissAlarm = () => {
    // Save sleep data
    const sleepData = {
      date: new Date().toISOString(),
      bedtime: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // Estimate 8 hours ago
      wakeTime: wakeUpTime?.toISOString() || new Date().toISOString(),
      quality: sleepQuality,
      phases: motionDetector.getSleepPhases(),
    }

    const existingData = JSON.parse(localStorage.getItem('sleepLog') || '[]')
    localStorage.setItem('sleepLog', JSON.stringify([...existingData, sleepData]))

    // Reset
    setIsWakingUp(false)
    setIsAlarmSet(false)
    setWakeUpTime(null)
    setCurrentPhase(null)
    motionDetector.clearData()

    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen()
    }

    // Clear alarm check interval
    if ((window as any).alarmCheckInterval) {
      clearInterval((window as any).alarmCheckInterval)
    }
  }

  const handleCancelAlarm = () => {
    motionDetector.stopMonitoring()
    setIsMonitoring(false)
    setIsAlarmSet(false)
    setCurrentPhase(null)

    if ((window as any).alarmCheckInterval) {
      clearInterval((window as any).alarmCheckInterval)
    }
  }

  if (isWakingUp) {
    return (
      <div className="fixed inset-0 bg-gradient-to-b from-black via-deep-navy to-warm-amber flex items-center justify-center z-50 animate-fade-in">
        <div className="text-center space-y-8 p-8 max-w-md">
          <div className="text-6xl animate-pulse">☀️</div>
          <h1 className="text-4xl font-serif text-warm-amber">Good Morning</h1>
          <p className="text-soft-white text-lg opacity-90">
            {wakeUpTime?.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: true 
            })}
          </p>
          
          <div className="space-y-4">
            <p className="text-soft-white opacity-80">How did you sleep?</p>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setSleepQuality(star)}
                  className={`text-3xl transition-all duration-200 ${
                    star <= sleepQuality ? 'text-warm-amber scale-110' : 'text-soft-white opacity-30'
                  }`}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleDismissAlarm}
            disabled={sleepQuality === 0}
            className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-8 py-4 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Day
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Current Status */}
      {isMonitoring && (
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
          <h3 className="font-serif text-lg mb-4 text-warm-amber">Sleep Monitoring</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-soft-white opacity-70">Current Phase:</span>
              <span className="text-warm-amber font-medium">
                {currentPhase ? currentPhase.phase.toUpperCase() : 'DETECTING...'}
              </span>
            </div>
            {currentPhase && (
              <div className="flex items-center justify-between">
                <span className="text-soft-white opacity-70">Confidence:</span>
                <span className="text-warm-amber font-medium">
                  {Math.round(currentPhase.confidence * 100)}%
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-soft-white opacity-70">Motion Level:</span>
              <span className="text-warm-amber font-medium">
                {currentPhase ? currentPhase.motionLevel.toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
          
          <button
            onClick={handleCancelAlarm}
            className="mt-4 w-full bg-deep-navy border border-soft-white border-opacity-20 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-10 transition-all duration-300 min-h-[48px]"
          >
            Cancel Alarm
          </button>
        </div>
      )}

      {/* Alarm Settings */}
      {!isAlarmSet && (
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6 space-y-6">
          <h3 className="font-serif text-lg text-warm-amber">Smart Alarm Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-soft-white opacity-70 mb-2">
                Wake Window Start
              </label>
              <input
                type="time"
                value={alarmWindowStart}
                onChange={(e) => setAlarmWindowStart(e.target.value)}
                className="w-full bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-20 rounded-xl px-4 py-3 text-soft-white focus:outline-none focus:border-warm-amber focus:border-opacity-50"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-soft-white opacity-70 mb-2">
                Wake Window End
              </label>
              <input
                type="time"
                value={alarmWindowEnd}
                onChange={(e) => setAlarmWindowEnd(e.target.value)}
                className="w-full bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-20 rounded-xl px-4 py-3 text-soft-white focus:outline-none focus:border-warm-amber focus:border-opacity-50"
              />
            </div>
          </div>

          <div className="bg-warm-amber bg-opacity-10 border border-warm-amber border-opacity-20 rounded-xl p-4">
            <p className="text-sm text-soft-white opacity-90">
              <span className="font-medium text-warm-amber">Smart Wake:</span> The alarm will wake you during your lightest sleep phase within your selected time window for a gentler morning.
            </p>
          </div>

          <button
            onClick={handleSetAlarm}
            className="w-full bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-6 py-4 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
          >
            Set Smart Alarm
          </button>
        </div>
      )}

      {/* Active Alarm Display */}
      {isAlarmSet && !isWakingUp && (
        <div className="bg-gradient-to-r from-warm-amber from-opacity-10 to-transparent border border-warm-amber border-opacity-20 rounded-2xl p-6 text-center">
          <div className="space-y-4">
            <Moon className="w-12 h-12 text-warm-amber mx-auto" />
            <h3 className="font-serif text-lg text-warm-amber">Alarm Active</h3>
            <p className="text-soft-white opacity-80">
              Wake window: {alarmWindowStart} - {alarmWindowEnd}
            </p>
            <p className="text-sm text-soft-white opacity-60">
              Monitoring sleep phases for optimal wake time
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
