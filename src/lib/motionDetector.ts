// DeviceMotion API for sleep phase detection

export interface MotionData {
  timestamp: number
  acceleration: {
    x: number
    y: number
    z: number
  }
  rotationRate?: {
    alpha: number
    beta: number
    gamma: number
  }
}

export interface SleepPhase {
  timestamp: number
  phase: 'deep' | 'light' | 'rem' | 'awake'
  confidence: number
  motionLevel: number
}

class MotionDetector {
  private isMonitoring: boolean = false
  private motionData: MotionData[] = []
  private sleepPhases: SleepPhase[] = []
  private onPhaseChange?: (phase: SleepPhase) => void
  private motionThreshold: number = 0.5
  private deepSleepThreshold: number = 0.2
  private remSleepThreshold: number = 0.8

  constructor() {
    // Request permission for iOS 13+
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        // This will be called when user initiates the feature
        this.requestPermission = this.requestPermission.bind(this)
      }
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        const permission = await (DeviceMotionEvent as any).requestPermission()
        return permission === 'granted'
      }
      return true // Permission not required on this platform
    } catch (error) {
      console.error('Error requesting device motion permission:', error)
      return false
    }
  }

  startMonitoring(onPhaseChange?: (phase: SleepPhase) => void): void {
    if (this.isMonitoring) return

    this.onPhaseChange = onPhaseChange
    this.isMonitoring = true
    this.motionData = []
    this.sleepPhases = []

    if (window.DeviceMotionEvent) {
      window.addEventListener('devicemotion', this.handleMotion.bind(this))
    } else {
      console.warn('DeviceMotion API not supported')
    }

    // Start phase analysis interval
    setInterval(() => {
      if (this.isMonitoring) {
        this.analyzeSleepPhase()
      }
    }, 30000) // Analyze every 30 seconds
  }

  stopMonitoring(): void {
    this.isMonitoring = false
    if (window.DeviceMotionEvent) {
      window.removeEventListener('devicemotion', this.handleMotion.bind(this))
    }
  }

  private handleMotion(event: DeviceMotionEvent): void {
    if (!this.isMonitoring) return

    const acceleration = event.acceleration
    const rotationRate = event.rotationRate

    if (acceleration && (acceleration.x !== null || acceleration.y !== null || acceleration.z !== null)) {
      const motionData: MotionData = {
        timestamp: Date.now(),
        acceleration: {
          x: acceleration.x || 0,
          y: acceleration.y || 0,
          z: acceleration.z || 0,
        },
        rotationRate: rotationRate ? {
          alpha: rotationRate.alpha || 0,
          beta: rotationRate.beta || 0,
          gamma: rotationRate.gamma || 0,
        } : undefined,
      }

      this.motionData.push(motionData)

      // Keep only last 5 minutes of data
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
      this.motionData = this.motionData.filter(data => data.timestamp > fiveMinutesAgo)
    }
  }

  private analyzeSleepPhase(): void {
    if (this.motionData.length < 10) return // Not enough data

    const recentData = this.motionData.slice(-60) // Last 60 readings
    const motionLevel = this.calculateMotionLevel(recentData)

    let phase: SleepPhase['phase']
    let confidence: number

    if (motionLevel < this.deepSleepThreshold) {
      phase = 'deep'
      confidence = Math.max(0, 1 - (motionLevel / this.deepSleepThreshold))
    } else if (motionLevel < this.motionThreshold) {
      phase = 'light'
      confidence = Math.max(0, 1 - Math.abs(motionLevel - this.motionThreshold) / this.motionThreshold)
    } else if (motionLevel < this.remSleepThreshold) {
      phase = 'rem'
      confidence = Math.max(0, 1 - Math.abs(motionLevel - 0.65) / 0.15)
    } else {
      phase = 'awake'
      confidence = Math.min(1, motionLevel / this.remSleepThreshold)
    }

    const sleepPhase: SleepPhase = {
      timestamp: Date.now(),
      phase,
      confidence,
      motionLevel,
    }

    this.sleepPhases.push(sleepPhase)

    // Keep only last 8 hours of phases
    const eightHoursAgo = Date.now() - 8 * 60 * 60 * 1000
    this.sleepPhases = this.sleepPhases.filter(phase => phase.timestamp > eightHoursAgo)

    // Notify of phase change
    if (this.onPhaseChange) {
      this.onPhaseChange(sleepPhase)
    }
  }

  private calculateMotionLevel(data: MotionData[]): number {
    if (data.length === 0) return 0

    let totalMotion = 0
    for (const reading of data) {
      const acceleration = reading.acceleration
      const magnitude = Math.sqrt(
        acceleration.x * acceleration.x +
        acceleration.y * acceleration.y +
        acceleration.z * acceleration.z
      )
      totalMotion += magnitude
    }

    return totalMotion / data.length
  }

  getCurrentSleepPhase(): SleepPhase | null {
    return this.sleepPhases.length > 0 ? this.sleepPhases[this.sleepPhases.length - 1] : null
  }

  getBestWakeTime(windowStart: Date, windowEnd: Date): Date | null {
    if (this.sleepPhases.length === 0) return null

    const windowStartTime = windowStart.getTime()
    const windowEndTime = windowEnd.getTime()

    // Find light sleep phases within the window
    const lightSleepPhases = this.sleepPhases.filter(phase => 
      phase.phase === 'light' &&
      phase.timestamp >= windowStartTime &&
      phase.timestamp <= windowEndTime &&
      phase.confidence > 0.6
    )

    if (lightSleepPhases.length === 0) {
      // No light sleep found, return the end of the window
      return windowEnd
    }

    // Find the phase with highest confidence
    const bestPhase = lightSleepPhases.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    )

    return new Date(bestPhase.timestamp)
  }

  getSleepPhases(): SleepPhase[] {
    return [...this.sleepPhases]
  }

  clearData(): void {
    this.motionData = []
    this.sleepPhases = []
  }
}

export const motionDetector = new MotionDetector()
