'use client'

import { useState, useEffect } from 'react'
import { sleepLogManager, type SleepEntry, type SleepStats } from '@/lib/sleepLog'
import { Calendar, TrendingUp, Clock, Star, Download, Trash2 } from 'lucide-react'

export default function SleepLog() {
  const [entries, setEntries] = useState<SleepEntry[]>([])
  const [stats, setStats] = useState<SleepStats | null>(null)
  const [selectedEntry, setSelectedEntry] = useState<SleepEntry | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const sleepEntries = sleepLogManager.getEntries()
    const sleepStats = sleepLogManager.getStats()
    setEntries(sleepEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
    setStats(sleepStats)
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  const getQualityStars = (quality: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < quality ? 'text-warm-amber fill-current' : 'text-soft-white opacity-20'}
      />
    ))
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp size={20} className="text-green-500" />
      case 'declining':
        return <TrendingUp size={20} className="text-red-500 rotate-180" />
      default:
        return <TrendingUp size={20} className="text-soft-white opacity-50" />
    }
  }

  const handleExport = () => {
    const data = sleepLogManager.exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sleep-log-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleClearData = () => {
    if (confirm('Are you sure you want to delete all sleep data? This cannot be undone.')) {
      sleepLogManager.clearAllData()
      loadData()
    }
  }

  const handleEntryClick = (entry: SleepEntry) => {
    setSelectedEntry(entry)
    setShowDetails(true)
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {stats && stats.totalNights > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-soft-white opacity-70 text-sm">Avg Quality</span>
              <Star size={16} className="text-warm-amber" />
            </div>
            <div className="text-2xl font-light text-warm-amber">
              {stats.averageQuality.toFixed(1)}
            </div>
            <div className="flex mt-2">{getQualityStars(Math.round(stats.averageQuality))}</div>
          </div>

          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-soft-white opacity-70 text-sm">Avg Duration</span>
              <Clock size={16} className="text-warm-amber" />
            </div>
            <div className="text-2xl font-light text-warm-amber">
              {formatDuration(stats.averageDuration)}
            </div>
            <div className="text-xs text-soft-white opacity-50 mt-1">
              Over {stats.totalNights} nights
            </div>
          </div>
        </div>
      )}

      {/* Weekly Trend */}
      {stats && stats.totalNights > 0 && (
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg text-warm-amber">Weekly Trend</h3>
            {getTrendIcon(stats.weeklyTrend)}
          </div>
          <div className="text-sm text-soft-white opacity-80 mb-3">
            {stats.weeklyTrend === 'improving' && 'Your sleep quality is improving!'}
            {stats.weeklyTrend === 'declining' && 'Your sleep quality has declined recently.'}
            {stats.weeklyTrend === 'stable' && 'Your sleep quality is stable.'}
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-soft-white opacity-70">Current Streak</span>
            <span className="text-warm-amber font-medium">{stats.currentStreak} nights</span>
          </div>
        </div>
      )}

      {/* Sleep Entries */}
      <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg text-warm-amber">Sleep History</h3>
          <div className="flex space-x-2">
            <button
              onClick={handleExport}
              className="p-2 rounded-lg bg-deep-navy border border-soft-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300"
              title="Export data"
            >
              <Download size={16} className="text-soft-white opacity-70" />
            </button>
            <button
              onClick={handleClearData}
              className="p-2 rounded-lg bg-deep-navy border border-soft-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300"
              title="Clear all data"
            >
              <Trash2 size={16} className="text-soft-white opacity-70" />
            </button>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-8">
            <Calendar size={48} className="text-soft-white opacity-30 mx-auto mb-4" />
            <p className="text-soft-white opacity-70">No sleep data yet</p>
            <p className="text-sm text-soft-white opacity-50 mt-2">
              Use the smart alarm or wind-down ritual to start tracking your sleep
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.slice(0, 10).map((entry) => (
              <div
                key={entry.id}
                onClick={() => handleEntryClick(entry)}
                className="flex items-center justify-between p-4 bg-deep-navy bg-opacity-30 rounded-xl cursor-pointer hover:bg-opacity-40 transition-all duration-300"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="text-soft-white font-medium">
                      {formatDate(entry.date)}
                    </div>
                    <div className="flex">
                      {getQualityStars(entry.quality)}
                    </div>
                  </div>
                  <div className="text-sm text-soft-white opacity-70 mt-1">
                    {formatTime(entry.bedtime)} - {formatTime(entry.wakeTime)} • {formatDuration(entry.duration || 0)}
                  </div>
                </div>
                <div className="text-warm-amber opacity-70">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Entry Details Modal */}
      {showDetails && selectedEntry && (
        <div className="fixed inset-0 bg-deep-navy bg-opacity-90 flex items-center justify-center z-50 p-6">
          <div className="bg-deep-navy border border-soft-white border-opacity-20 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg text-warm-amber">Sleep Details</h3>
              <button
                onClick={() => setShowDetails(false)}
                className="text-soft-white opacity-70 hover:opacity-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-sm text-soft-white opacity-70">Date</div>
                <div className="text-soft-white">{formatDate(selectedEntry.date)}</div>
              </div>

              <div>
                <div className="text-sm text-soft-white opacity-70">Sleep Time</div>
                <div className="text-soft-white">
                  {formatTime(selectedEntry.bedtime)} - {formatTime(selectedEntry.wakeTime)}
                </div>
              </div>

              <div>
                <div className="text-sm text-soft-white opacity-70">Duration</div>
                <div className="text-soft-white">{formatDuration(selectedEntry.duration || 0)}</div>
              </div>

              <div>
                <div className="text-sm text-soft-white opacity-70 mb-2">Quality Rating</div>
                <div className="flex">{getQualityStars(selectedEntry.quality)}</div>
              </div>

              {selectedEntry.journal && (
                <div>
                  <div className="text-sm text-soft-white opacity-70">Journal Entry</div>
                  <div className="text-soft-white mt-1">{selectedEntry.journal}</div>
                </div>
              )}

              {selectedEntry.notes && (
                <div>
                  <div className="text-sm text-soft-white opacity-70">Notes</div>
                  <div className="text-soft-white mt-1">{selectedEntry.notes}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
