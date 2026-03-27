// Requesty API integration for AI sleep coach

const API_BASE_URL = 'https://router.requesty.ai/v1'
const API_KEY = process.env.REQUESTY_API_KEY
const MODEL = 'anthropic/claude-sonnet-4-5'

export interface SleepInsight {
  summary: string
  recommendations: string[]
  trends: string
  confidence: number
}

export interface SleepDataForAI {
  entries: Array<{
    date: string
    bedtime: string
    wakeTime: string
    quality: number
    duration: number
    journal?: string
  }>
  stats: {
    averageQuality: number
    averageDuration: number
    totalNights: number
    currentStreak: number
    weeklyTrend: 'improving' | 'declining' | 'stable'
  }
}

class RequestyAPI {
  private apiKey: string

  constructor() {
    this.apiKey = API_KEY || ''
  }

  async generateSleepInsight(sleepData: SleepDataForAI): Promise<SleepInsight> {
    if (!this.apiKey) {
      throw new Error('Requesty API key not configured')
    }

    const prompt = this.buildPrompt(sleepData)
    
    try {
      const response = await fetch(`${API_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: 'system',
              content: `You are a compassionate and knowledgeable sleep coach. Analyze the provided sleep data and give personalized, actionable insights. Be encouraging but realistic. Focus on patterns and practical improvements. Keep your response concise and empathetic.`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        throw new Error(`Requesty API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content

      if (!content) {
        throw new Error('No content received from Requesty API')
      }

      return this.parseResponse(content)
    } catch (error) {
      console.error('Error generating sleep insight:', error)
      
      // Fallback insight
      return {
        summary: 'Keep tracking your sleep to see personalized insights.',
        recommendations: [
          'Maintain a consistent sleep schedule',
          'Create a relaxing bedtime routine',
          'Keep your bedroom cool and dark'
        ],
        trends: 'Continue monitoring your sleep patterns.',
        confidence: 0.5
      }
    }
  }

  private buildPrompt(sleepData: SleepDataForAI): string {
    const { entries, stats } = sleepData
    
    const recentEntries = entries.slice(-7) // Last 7 nights
    const entriesText = recentEntries.map(entry => {
      const date = new Date(entry.date).toLocaleDateString()
      const qualityStars = '⭐'.repeat(entry.quality)
      return `${date}: ${entry.bedtime} - ${entry.wakeTime}, ${entry.duration}min, ${qualityStars} (${entry.quality}/5)`
    }).join('\n')

    return `Here's my sleep data for the past week:

${entriesText}

Overall stats:
- Average quality: ${stats.averageQuality.toFixed(1)}/5 stars
- Average duration: ${Math.round(stats.averageDuration)} minutes
- Current streak: ${stats.currentStreak} nights
- Weekly trend: ${stats.weeklyTrend}

Please provide:
1. A brief summary of my sleep patterns
2. 2-3 specific, actionable recommendations
3. An observation about trends
4. Be encouraging and focus on what I can improve

Keep it concise and personal.`
  }

  private parseResponse(content: string): SleepInsight {
    // Simple parsing - in production, you might want more sophisticated parsing
    const lines = content.split('\n').filter(line => line.trim())
    
    let summary = ''
    const recommendations: string[] = []
    let trends = ''
    
    let currentSection = ''
    
    for (const line of lines) {
      const trimmed = line.trim()
      
      if (trimmed.toLowerCase().includes('summary') || trimmed.toLowerCase().includes('overall')) {
        currentSection = 'summary'
        continue
      } else if (trimmed.toLowerCase().includes('recommend') || trimmed.toLowerCase().includes('suggest')) {
        currentSection = 'recommendations'
        continue
      } else if (trimmed.toLowerCase().includes('trend') || trimmed.toLowerCase().includes('pattern')) {
        currentSection = 'trends'
        continue
      }
      
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.match(/^\d+\./)) {
        const recommendation = trimmed.replace(/^[•\-\d.\s]+/, '').trim()
        if (recommendation && currentSection === 'recommendations') {
          recommendations.push(recommendation)
        }
      } else if (trimmed && currentSection === 'summary' && !summary) {
        summary = trimmed
      } else if (trimmed && currentSection === 'trends' && !trends) {
        trends = trimmed
      }
    }
    
    // Fallback if parsing failed
    if (!summary) summary = content.split('.')[0] + '.'
    if (!trends) trends = 'Keep tracking your sleep patterns for better insights.'
    if (recommendations.length === 0) {
      recommendations.push('Maintain a consistent sleep schedule')
      recommendations.push('Create a relaxing bedtime routine')
    }
    
    return {
      summary: summary.substring(0, 200), // Limit length
      recommendations: recommendations.slice(0, 3), // Max 3 recommendations
      trends: trends.substring(0, 150), // Limit length
      confidence: 0.8 // Default confidence
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.apiKey) return false
    
    try {
      const response = await fetch(`${API_BASE_URL}/models`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      })
      
      return response.ok
    } catch (error) {
      console.error('Requesty API connection test failed:', error)
      return false
    }
  }
}

export const requestyAPI = new RequestyAPI()
