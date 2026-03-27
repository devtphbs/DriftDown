import BottomNav from '@/components/BottomNav'
import SpotifyController from '@/components/SpotifyController'

export default function SleepPage() {
  return (
    <div className="flex flex-col h-screen bg-deep-navy text-soft-white">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-serif text-warm-amber">Sleep Sounds</h1>
            <p className="text-sm opacity-70">Your personal sleep music</p>
          </header>

          {/* Spotify Controller */}
          <SpotifyController />

          {/* Sleep Tips */}
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-4 text-warm-amber">Sleep Tips</h2>
            <div className="space-y-3 text-sm opacity-80">
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Keep your music volume low - around 30-40% is ideal for sleep</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Choose instrumental or ambient music without lyrics</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Set a sleep timer to stop music after 30-60 minutes</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-warm-amber">•</span>
                <p>Avoid screens 30 minutes before bedtime</p>
              </div>
            </div>
          </div>

          {/* Recommended Playlists */}
          <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6">
            <h2 className="font-serif text-lg mb-4 text-warm-amber">Sleep Playlists</h2>
            <div className="space-y-3">
              {[
                { name: 'Peaceful Piano', description: 'Soft piano melodies for relaxation' },
                { name: 'Deep Focus', description: 'Ambient sounds for concentration' },
                { name: 'Nature Sounds', description: 'Rain, ocean, and forest sounds' },
                { name: 'Classical Sleep', description: 'Gentle classical compositions' },
              ].map((playlist, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-deep-navy bg-opacity-30 rounded-xl">
                  <div>
                    <h3 className="font-medium text-soft-white">{playlist.name}</h3>
                    <p className="text-xs opacity-70">{playlist.description}</p>
                  </div>
                  <button className="text-warm-amber opacity-70 hover:opacity-100 transition-opacity">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
