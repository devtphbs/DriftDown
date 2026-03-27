// Bedtime streak tracking and push notifications

export interface StreakData {
  currentStreak: number
  longestStreak: number
  lastCompletedDate: string | null
  completedDates: string[]
  bedtimeReminder: string | null // HH:mm format
}

class StreakManager {
  private readonly STORAGE_KEY = 'bedtimeStreak'

  constructor() {
    this.initializeStreakData()
  }

  private initializeStreakData(): void {
    if (typeof window !== 'undefined' && !localStorage.getItem(this.STORAGE_KEY)) {
      const initialData: StreakData = {
        currentStreak: 0,
        longestStreak: 0,
        lastCompletedDate: null,
        completedDates: [],
        bedtimeReminder: '22:00', // Default 10 PM
      }
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialData))
    }
  }

  getStreakData(): StreakData {
    if (typeof window === 'undefined') {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastCompletedDate: null,
        completedDates: [],
        bedtimeReminder: '22:00',
      }
    }

    const data = localStorage.getItem(this.STORAGE_KEY)
    return data ? JSON.parse(data) : this.getDefaultData()
  }

  private getDefaultData(): StreakData {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDate: null,
      completedDates: [],
      bedtimeReminder: '22:00',
    }
  }

  markWindDownCompleted(): StreakData {
    const data = this.getStreakData()
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD format

    // Check if already completed today
    if (data.completedDates.includes(today)) {
      return data
    }

    // Check if yesterday was completed (for streak continuity)
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    let newStreak = data.currentStreak
    if (data.lastCompletedDate === yesterdayStr) {
      // Continue streak
      newStreak += 1
    } else {
      // Start new streak
      newStreak = 1
    }

    const updatedData: StreakData = {
      currentStreak: newStreak,
      longestStreak: Math.max(data.longestStreak, newStreak),
      lastCompletedDate: today,
      completedDates: [...data.completedDates, today],
      bedtimeReminder: data.bedtimeReminder,
    }

    this.saveStreakData(updatedData)
    return updatedData
  }

  setBedtimeReminder(time: string): void {
    const data = this.getStreakData()
    data.bedtimeReminder = time
    this.saveStreakData(data)
    this.scheduleNotification(time)
  }

  private saveStreakData(data: StreakData): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data))
    }
  }

  // Push notification functionality
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications')
      return false
    }

    if (Notification.permission === 'granted') {
      return true
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }

    return false
  }

  async scheduleNotification(time: string): Promise<void> {
    const hasPermission = await this.requestNotificationPermission()
    if (!hasPermission) return

    // Clear existing notifications
    this.clearScheduledNotifications()

    const [hours, minutes] = time.split(':').map(Number)
    const now = new Date()
    const scheduledTime = new Date()
    scheduledTime.setHours(hours, minutes, 0, 0)

    // If time has passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1)
    }

    const timeUntilNotification = scheduledTime.getTime() - now.getTime()

    // Schedule the notification
    setTimeout(() => {
      this.showBedtimeNotification()
    }, timeUntilNotification)

    // Store the scheduled time for reference
    if (typeof window !== 'undefined') {
      localStorage.setItem('nextNotificationTime', scheduledTime.toISOString())
    }
  }

  private clearScheduledNotifications(): void {
    // In a real implementation, you'd track and clear specific timeouts
    // For now, we'll just clear the stored time
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nextNotificationTime')
    }
  }

  private showBedtimeNotification(): void {
    if (Notification.permission === 'granted') {
      const notification = new Notification('DriftDown - Time for Wind Down', {
        body: 'Start your bedtime ritual for better sleep quality 🌙',
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        tag: 'bedtime-reminder',
        requireInteraction: false,
        silent: false,
      })

      notification.onclick = () => {
        window.focus()
        notification.close()
        // Navigate to wind-down page
        window.location.href = '/'
      }

      // Auto-close after 10 seconds
      setTimeout(() => {
        notification.close()
      }, 10000)
    }
  }

  getStreakEmoji(): string {
    const data = this.getStreakData()
    
    if (data.currentStreak === 0) return '💤'
    if (data.currentStreak >= 30) return '🔥'
    if (data.currentStreak >= 21) return '⭐'
    if (data.currentStreak >= 14) return '✨'
    if (data.currentStreak >= 7) return '🌟'
    if (data.currentStreak >= 3) return '💫'
    return '🌙'
  }

  getStreakMessage(): string {
    const data = this.getStreakData()
    
    if (data.currentStreak === 0) return 'Start your bedtime ritual tonight'
    if (data.currentStreak === 1) return 'Great start! Keep it going'
    if (data.currentStreak === 2) return 'Two nights in a row!'
    if (data.currentStreak === 3) return 'Building a healthy habit'
    if (data.currentStreak === 7) return 'One week of consistent bedtime!'
    if (data.currentStreak === 14) return 'Two weeks! You\'re amazing'
    if (data.currentStreak === 21) return 'Three weeks of better sleep'
    if (data.currentStreak === 30) return 'One month! Sleep champion!'
    if (data.currentStreak >= 60) return 'Sleep master! Keep inspiring others'
    return `${data.currentStreak} nights and counting!`
  }

  getWeeklyCompletionRate(): number {
    const data = this.getStreakData()
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    
    const weekDates = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(oneWeekAgo)
      date.setDate(date.getDate() + i)
      weekDates.push(date.toISOString().split('T')[0])
    }

    const completedThisWeek = weekDates.filter(date => 
      data.completedDates.includes(date)
    ).length

    return Math.round((completedThisWeek / 7) * 100)
  }

  resetStreak(): void {
    const defaultData = this.getDefaultData()
    defaultData.bedtimeReminder = this.getStreakData().bedtimeReminder
    this.saveStreakData(defaultData)
  }

  getNextNotificationTime(): Date | null {
    if (typeof window === 'undefined') return null
    
    const stored = localStorage.getItem('nextNotificationTime')
    return stored ? new Date(stored) : null
  }

  isNotificationScheduled(): boolean {
    return this.getNextNotificationTime() !== null
  }
}

export const streakManager = new StreakManager()
