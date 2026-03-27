import BottomNav from '@/components/BottomNav'
import SleepLog from '@/components/SleepLog'

export default function LogPage() {
  return (
    <div className="flex flex-col h-screen bg-deep-navy text-soft-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-serif text-warm-amber">Sleep Log</h1>
            <p className="text-sm opacity-70">Track your sleep patterns and insights</p>
          </header>

          {/* Sleep Log Component */}
          <SleepLog />
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
