import BottomNav from '@/components/BottomNav'
import AlarmClock from '@/components/AlarmClock'

export default function AlarmPage() {
  return (
    <div className="flex flex-col h-screen bg-deep-navy text-soft-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-serif text-warm-amber">Smart Alarm</h1>
            <p className="text-sm opacity-70">Wake up at your lightest sleep phase</p>
          </header>

          {/* Alarm Clock Component */}
          <AlarmClock />

          {/* Sleep Phase Info */}
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-4 text-warm-amber">Sleep Phases</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-warm-amber rounded-full opacity-80"></div>
                <div>
                  <div className="font-medium text-soft-white">Deep Sleep</div>
                  <div className="text-xs opacity-70">Restorative, minimal movement</div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-warm-amber rounded-full opacity-50"></div>
                <div>
                  <div className="font-medium text-soft-white">Light Sleep</div>
                  <div className="text-xs opacity-70">Transitional, some movement</div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-warm-amber rounded-full opacity-30"></div>
                <div>
                  <div className="font-medium text-soft-white">REM Sleep</div>
                  <div className="text-xs opacity-70">Dreaming, moderate movement</div>
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-warm-amber bg-opacity-10 border border-warm-amber border-opacity-20 rounded-xl">
              <p className="text-xs text-soft-white opacity-90">
                The smart alarm detects your movement patterns to identify sleep phases and wakes you during light sleep for a gentler morning.
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-4 text-warm-amber">Alarm Tips</h2>
            <div className="space-y-3 text-sm opacity-80">
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Place your phone on a stable surface near your bed</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Set a 20-30 minute window for best results</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Enable motion permissions when prompted</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Keep your phone plugged in overnight</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
