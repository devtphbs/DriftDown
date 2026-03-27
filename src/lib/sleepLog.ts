// Sleep log management with localStorage

export interface SleepEntry {
  id: string
  date: string // ISO string
  bedtime: string // ISO string
  wakeTime: string // ISO string
  quality: number // 1-5 rating
  journal?: string
  gratitude?: number[]
  phases?: Array<{
    timestamp: number
    phase: 'deep' | 'light' | 'rem' | 'awake'
    confidence: number
    motionLevel: number
  }>
  duration?: number // in minutes
  notes?: string
}

export interface SleepStats {
  averageQuality: number
  averageDuration: number
  totalNights: number
  currentStreak: number
  bestNight: SleepEntry | null
  worstNight: SleepEntry | null
  weeklyTrend: 'improving' | 'declining' | 'stable'
}

class SleepLogManager {
  private readonly STORAGE_KEY = 'sleepLog'

  addEntry(entry: Omit<SleepEntry, 'id' | 'duration'>): SleepEntry {
    const newEntry: SleepEntry = {
      ...entry,
      id: this.generateId(),
      duration: this.calculateDuration(entry.bedtime, entry.wakeTime),
    }

    const entries = this.getEntries()
    entries.push(newEntry)
    this.saveEntries(entries)

    return newEntry
  }

  getEntries(): SleepEntry[] {
    if (typeof window === 'undefined') return []
    
    const stored = localStorage.getItem(this.STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  }

  getEntry(id: string): SleepEntry | null {
    const entries = this.getEntries()
    return entries.find(entry => entry.id === id) || null
  }

  updateEntry(id: string, updates: Partial<SleepEntry>): SleepEntry | null {
    const entries = this.getEntries()
    const index = entries.findIndex(entry => entry.id === id)
    
    if (index === -1) return null

    entries[index] = { ...entries[index], ...updates }
    
    // Recalculate duration if times changed
    if (updates.bedtime || updates.wakeTime) {
      entries[index].duration = this.calculateDuration(
        entries[index].bedtime,
        entries[index].wakeTime
      )
    }

    this.saveEntries(entries)
    return entries[index]
  }

  deleteEntry(id: string): boolean {
    const entries = this.getEntries()
    const filteredEntries = entries.filter(entry => entry.id !== id)
    
    if (filteredEntries.length === entries.length) return false

    this.saveEntries(filteredEntries)
    return true
  }

  getEntriesForDateRange(startDate: Date, endDate: Date): SleepEntry[] {
    const entries = this.getEntries()
    const startTime = startDate.getTime()
    const endTime = endDate.getTime()

    return entries.filter(entry => {
      const entryTime = new Date(entry.date).getTime()
      return entryTime >= startTime && entryTime <= endTime
    })
  }

  getWeeklyEntries(): SleepEntry[] {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    return this.getEntriesForDateRange(weekAgo, now)
  }

  getMonthlyEntries(): SleepEntry[] {
    const now = new Date()
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    return this.getEntriesForDateRange(monthAgo, now)
  }

  getStats(): SleepStats {
    const entries = this.getEntries()
    
    if (entries.length === 0) {
      return {
        averageQuality: 0,
        averageDuration: 0,
        totalNights: 0,
        currentStreak: 0,
        bestNight: null,
        worstNight: null,
        weeklyTrend: 'stable',
      }
    }

    const validEntries = entries.filter(entry => entry.quality > 0 && entry.duration)
    
    const averageQuality = validEntries.reduce((sum, entry) => sum + entry.quality, 0) / validEntries.length
    const averageDuration = validEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / validEntries.length
    
    const bestNight = validEntries.reduce((best, entry) => 
      entry.quality > (best?.quality || 0) ? entry : best, validEntries[0]
    )
    
    const worstNight = validEntries.reduce((worst, entry) => 
      entry.quality < (worst?.quality || 5) ? entry : worst, validEntries[0]
    )

    const currentStreak = this.calculateCurrentStreak(entries)
    const weeklyTrend = this.calculateWeeklyTrend(entries)

    return {
      averageQuality: Math.round(averageQuality * 10) / 10,
      averageDuration: Math.round(averageDuration),
      totalNights: entries.length,
      currentStreak,
      bestNight,
      worstNight,
      weeklyTrend,
    }
  }

  getSleepPattern(): Array<{ date: string; quality: number; duration: number }> {
    const entries = this.getEntries()
      .filter(entry => entry.quality > 0 && entry.duration)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    return entries.map(entry => ({
      date: new Date(entry.date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      }),
      quality: entry.quality,
      duration: entry.duration || 0,
    }))
  }

  exportData(): string {
    const entries = this.getEntries()
    const stats = this.getStats()
    
    return JSON.stringify({
      entries,
      stats,
      exportDate: new Date().toISOString(),
    }, null, 2)
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData)
      
      if (data.entries && Array.isArray(data.entries)) {
        this.saveEntries(data.entries)
        return true
      }
      
      return false
    } catch (error) {
      console.error('Failed to import sleep data:', error)
      return false
    }
  }

  clearAllData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY)
    }
  }

  private saveEntries(entries: SleepEntry[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries))
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private calculateDuration(bedtime: string, wakeTime: string): number {
    const bed = new Date(bedtime)
    const wake = new Date(wakeTime)
    
    // Handle crossing midnight
    if (wake < bed) {
      wake.setDate(wake.getDate() + 1)
    }
    
    return Math.round((wake.getTime() - bed.getTime()) / (1000 * 60)) // minutes
  }

  private calculateCurrentStreak(entries: SleepEntry[]): number {
    if (entries.length === 0) return 0

    const sortedEntries = entries
      .filter(entry => entry.quality > 0)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    let streak = 0
    let expectedDate = new Date()
    expectedDate.setHours(0, 0, 0, 0)

    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.date)
      entryDate.setHours(0, 0, 0, 0)

      if (entryDate.getTime() === expectedDate.getTime()) {
        streak++
        expectedDate.setDate(expectedDate.getDate() - 1)
      } else if (entryDate.getTime() < expectedDate.getTime()) {
        // Gap in streak, break
        break
      }
    }

    return streak
  }

  private calculateWeeklyTrend(entries: SleepEntry[]): 'improving' | 'declining' | 'stable' {
    const recentEntries = this.getWeeklyEntries()
    if (recentEntries.length < 3) return 'stable'

    const firstHalf = recentEntries.slice(0, Math.floor(recentEntries.length / 2))
    const secondHalf = recentEntries.slice(Math.floor(recentEntries.length / 2))

    const firstHalfAvg = firstHalf.reduce((sum, entry) => sum + entry.quality, 0) / firstHalf.length
    const secondHalfAvg = secondHalf.reduce((sum, entry) => sum + entry.quality, 0) / secondHalf.length

    const difference = secondHalfAvg - firstHalfAvg

    if (difference > 0.3) return 'improving'
    if (difference < -0.3) return 'declining'
    return 'stable'
  }
}

export const sleepLogManager = new SleepLogManager()
