// Supabase integration for sleep log management

import { supabase, type Database } from './supabase'
import type { SleepEntry, SleepStats } from './sleepLog'

type SleepEntryRow = Database['public']['Tables']['sleep_entries']['Row']
type SleepEntryInsert = Database['public']['Tables']['sleep_entries']['Insert']

class SupabaseSleepLogManager {
  async addEntry(entry: Omit<SleepEntry, 'id' | 'duration'>): Promise<SleepEntry> {
    const duration = this.calculateDuration(entry.bedtime, entry.wakeTime)
    
    const { data, error } = await supabase
      .from('sleep_entries')
      .insert({
        user_id: (await this.getUserId()) || 'anonymous',
        date: entry.date,
        bedtime: entry.bedtime,
        wake_time: entry.wakeTime,
        quality: entry.quality,
        duration,
        journal: entry.journal,
        gratitude: entry.gratitude,
        phases: entry.phases,
        notes: entry.notes,
      } as SleepEntryInsert)
      .select()
      .single()

    if (error) throw error
    
    return this.convertToSleepEntry(data as SleepEntryRow)
  }

  async getEntries(): Promise<SleepEntry[]> {
    const userId = await this.getUserId()
    if (!userId) return []

    const { data, error } = await supabase
      .from('sleep_entries')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (error) throw error
    
    return (data as SleepEntryRow[]).map(entry => this.convertToSleepEntry(entry))
  }

  async updateEntry(id: string, updates: Partial<SleepEntry>): Promise<SleepEntry | null> {
    const userId = await this.getUserId()
    if (!userId) return null

    const updateData: any = { ...updates }
    
    // Map field names
    if (updates.wakeTime) {
      updateData.wake_time = updates.wakeTime
      delete updateData.wakeTime
    }
    
    if (updates.bedtime || updates.wakeTime) {
      const currentEntry = await this.getEntry(id)
      if (currentEntry) {
        const bedtime = updates.bedtime || currentEntry.bedtime
        const wakeTime = updates.wakeTime || currentEntry.wakeTime
        updateData.duration = this.calculateDuration(bedtime, wakeTime)
      }
    }

    const { data, error } = await supabase
      .from('sleep_entries')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    
    return this.convertToSleepEntry(data as SleepEntryRow)
  }

  async deleteEntry(id: string): Promise<boolean> {
    const userId = await this.getUserId()
    if (!userId) return false

    const { error } = await supabase
      .from('sleep_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    return !error
  }

  async getEntry(id: string): Promise<SleepEntry | null> {
    const userId = await this.getUserId()
    if (!userId) return null

    const { data, error } = await supabase
      .from('sleep_entries')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()

    if (error) return null
    
    return this.convertToSleepEntry(data as SleepEntryRow)
  }

  async getStats(): Promise<SleepStats> {
    const entries = await this.getEntries()
    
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

  private convertToSleepEntry(row: SleepEntryRow): SleepEntry {
    return {
      id: row.id,
      date: row.date,
      bedtime: row.bedtime,
      wakeTime: row.wake_time,
      quality: row.quality,
      duration: row.duration,
      journal: row.journal,
      gratitude: row.gratitude,
      phases: row.phases,
      notes: row.notes,
    }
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
        break
      }
    }

    return streak
  }

  private calculateWeeklyTrend(entries: SleepEntry[]): 'improving' | 'declining' | 'stable' {
    const recentEntries = entries.slice(-7)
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

  private async getUserId(): Promise<string | null> {
    // For now, return a simple user ID. In a real app, you'd use Supabase Auth
    if (typeof window !== 'undefined') {
      let userId = localStorage.getItem('user_id')
      if (!userId) {
        userId = 'user_' + Date.now().toString(36)
        localStorage.setItem('user_id', userId)
      }
      return userId
    }
    return null
  }
}

export const supabaseSleepLogManager = new SupabaseSleepLogManager()
