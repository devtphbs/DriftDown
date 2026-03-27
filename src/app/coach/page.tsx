import BottomNav from '@/components/BottomNav'
import AICoach from '@/components/AICoach'

export default function CoachPage() {
  return (
    <div className="flex flex-col h-screen bg-deep-navy text-soft-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-serif text-warm-amber">AI Sleep Coach</h1>
            <p className="text-sm opacity-70">Personalized insights for better rest</p>
          </header>

          {/* AI Coach Component */}
          <AICoach />
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
