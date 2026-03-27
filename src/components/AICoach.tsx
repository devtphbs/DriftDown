'use client'

import { useState, useEffect } from 'react'
import { requestyAPI, type SleepInsight } from '@/lib/requesty'
import { sleepLogManager } from '@/lib/sleepLog'
import { Brain, RefreshCw, Sparkles, AlertCircle } from 'lucide-react'

export default function AICoach() {
  const [insight, setInsight] = useState<SleepInsight | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null)

  useEffect(() => {
    // Load cached insight and generate new one if needed
    loadCachedInsight()
    generateInsight()
  }, [])

  const loadCachedInsight = () => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('aiCoachInsight')
      const lastGen = localStorage.getItem('aiCoachLastGenerated')
      
      if (cached && lastGen) {
        setInsight(JSON.parse(cached))
        setLastGenerated(new Date(lastGen))
        
        // Generate new insight if cached one is older than 24 hours
        const hoursSinceLastGen = (Date.now() - new Date(lastGen).getTime()) / (1000 * 60 * 60)
        if (hoursSinceLastGen > 24) {
          generateInsight()
        }
      }
    }
  }

  const generateInsight = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const entries = sleepLogManager.getEntries()
      const stats = sleepLogManager.getStats()

      if (entries.length === 0) {
        setError('No sleep data available. Start tracking your sleep to get personalized insights!')
        return
      }

      const sleepData = {
        entries: entries.slice(-7).map(entry => ({
          ...entry,
          duration: entry.duration || 0,
        })),
        stats,
      }

      const newInsight = await requestyAPI.generateSleepInsight(sleepData)
      
      setInsight(newInsight)
      setLastGenerated(new Date())
      
      // Cache the insight
      if (typeof window !== 'undefined') {
        localStorage.setItem('aiCoachInsight', JSON.stringify(newInsight))
        localStorage.setItem('aiCoachLastGenerated', new Date().toISOString())
      }
    } catch (err) {
      console.error('Failed to generate AI insight:', err)
      setError('Unable to generate insights right now. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }

  const formatLastGenerated = () => {
    if (!lastGenerated) return ''
    
    const now = new Date()
    const diffMs = now.getTime() - lastGenerated.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    
    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60))
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    } else {
      const diffDays = Math.floor(diffHours / 24)
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="text-warm-amber animate-pulse" size={24} />
            <h3 className="font-serif text-lg text-warm-amber">AI Sleep Coach</h3>
          </div>
          <div className="text-center py-8">
            <RefreshCw className="animate-spin text-warm-amber mx-auto mb-4" size={32} />
            <p className="text-soft-white opacity-70">Analyzing your sleep patterns...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="text-red-500" size={24} />
            <h3 className="font-serif text-lg text-warm-amber">AI Sleep Coach</h3>
          </div>
          <div className="text-center py-8">
            <AlertCircle className="text-red-500 mx-auto mb-4" size={32} />
            <p className="text-soft-white opacity-70 mb-4">{error}</p>
            <button
              onClick={generateInsight}
              className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!insight) {
    return (
      <div className="space-y-6">
        <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="text-warm-amber" size={24} />
            <h3 className="font-serif text-lg text-warm-amber">AI Sleep Coach</h3>
          </div>
          <div className="text-center py-8">
            <Brain className="text-soft-white opacity-30 mx-auto mb-4" size={48} />
            <p className="text-soft-white opacity-70 mb-4">Ready to analyze your sleep patterns</p>
            <button
              onClick={generateInsight}
              className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px]"
            >
              Generate Insights
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* AI Coach Card */}
      <div className="bg-gradient-to-r from-warm-amber from-opacity-10 to-transparent border border-warm-amber border-opacity-20 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Sparkles className="text-warm-amber" size={24} />
            <h3 className="font-serif text-lg text-warm-amber">Your Personal Sleep Coach</h3>
          </div>
          <div className="flex items-center space-x-2">
            {lastGenerated && (
              <span className="text-xs text-soft-white opacity-50">
                {formatLastGenerated()}
              </span>
            )}
            <button
              onClick={generateInsight}
              disabled={isLoading}
              className="p-2 rounded-lg bg-deep-navy border border-soft-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 disabled:opacity-50"
              title="Generate new insights"
            >
              <RefreshCw size={16} className="text-soft-white opacity-70" />
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="mb-6">
          <h4 className="font-medium text-warm-amber mb-2">Summary</h4>
          <p className="text-soft-white opacity-90 leading-relaxed">
            {insight.summary}
          </p>
        </div>

        {/* Recommendations */}
        <div className="mb-6">
          <h4 className="font-medium text-warm-amber mb-3">Recommendations</h4>
          <div className="space-y-2">
            {insight.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2">
                <span className="text-warm-amber mt-1">•</span>
                <p className="text-soft-white opacity-90 text-sm leading-relaxed">
                  {recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Trends */}
        <div>
          <h4 className="font-medium text-warm-amber mb-2">Trends</h4>
          <p className="text-soft-white opacity-90 leading-relaxed">
            {insight.trends}
          </p>
        </div>
      </div>

      {/* About AI Coach */}
      <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
        <h4 className="font-serif text-lg mb-3 text-warm-amber">About Your AI Coach</h4>
        <div className="space-y-3 text-sm text-soft-white opacity-80">
          <p>
            Your AI sleep coach analyzes your sleep patterns to provide personalized insights and recommendations based on your unique data.
          </p>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Brain size={16} className="text-warm-amber" />
              <span>Powered by advanced AI analysis</span>
            </div>
            <div className="flex items-center space-x-2">
              <Sparkles size={16} className="text-warm-amber" />
              <span>Updated daily with your latest data</span>
            </div>
            <div className="flex items-center space-x-2">
              <RefreshCw size={16} className="text-warm-amber" />
              <span>Generates new insights every 24 hours</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
