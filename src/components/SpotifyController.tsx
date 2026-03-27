'use client'

import { useState, useEffect } from 'react'
import { spotifyAPI, type PlaybackState, type SpotifyTrack } from '@/lib/spotify'
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react'

export default function SpotifyController() {
  const [playbackState, setPlaybackState] = useState<PlaybackState | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [volume, setVolume] = useState(50)
  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    if (spotifyAPI.isConnected()) {
      fetchPlaybackState()
    }
  }, [])

  const fetchPlaybackState = async () => {
    try {
      const state = await spotifyAPI.getPlaybackState()
      setPlaybackState(state)
      if (state.volume_percent !== null) {
        setVolume(state.volume_percent)
      }
    } catch (error) {
      console.error('Failed to fetch playback state:', error)
    }
  }

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      await spotifyAPI.initiateAuth()
    } catch (error) {
      console.error('Failed to connect to Spotify:', error)
      setIsConnecting(false)
    }
  }

  const handlePlay = async () => {
    setIsLoading(true)
    try {
      await spotifyAPI.play()
      await fetchPlaybackState()
    } catch (error) {
      console.error('Failed to play:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePause = async () => {
    setIsLoading(true)
    try {
      await spotifyAPI.pause()
      await fetchPlaybackState()
    } catch (error) {
      console.error('Failed to pause:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNext = async () => {
    setIsLoading(true)
    try {
      await spotifyAPI.next()
      await fetchPlaybackState()
    } catch (error) {
      console.error('Failed to skip to next:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrevious = async () => {
    setIsLoading(true)
    try {
      await spotifyAPI.previous()
      await fetchPlaybackState()
    } catch (error) {
      console.error('Failed to skip to previous:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVolumeChange = async (newVolume: number) => {
    setVolume(newVolume)
    try {
      await spotifyAPI.setVolume(newVolume)
    } catch (error) {
      console.error('Failed to set volume:', error)
    }
  }

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (!spotifyAPI.isConnected()) {
    return (
      <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6 text-center">
        <div className="space-y-4">
          <div className="text-2xl">🎵</div>
          <h3 className="font-serif text-warm-amber">Connect to Spotify</h3>
          <p className="text-sm text-soft-white opacity-70">
            Connect your Spotify account to play sleep music
          </p>
          <button
            onClick={handleConnect}
            disabled={isConnecting}
            className="bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 rounded-2xl px-6 py-3 text-soft-white hover:bg-opacity-30 transition-all duration-300 min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConnecting ? 'Connecting...' : 'Connect Spotify'}
          </button>
        </div>
      </div>
    )
  }

  const currentTrack = playbackState?.item

  return (
    <div className="bg-deep-navy bg-opacity-50 border border-soft-white border-opacity-10 rounded-2xl p-6 space-y-6">
      {/* Current Track Info */}
      {currentTrack && (
        <div className="flex items-center space-x-4">
          {currentTrack.album.images[0] && (
            <img
              src={currentTrack.album.images[0].url}
              alt={currentTrack.album.name}
              className="w-16 h-16 rounded-lg object-cover opacity-70"
            />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-serif text-warm-amber truncate">
              {currentTrack.name}
            </h4>
            <p className="text-sm text-soft-white opacity-70 truncate">
              {currentTrack.artists.map(a => a.name).join(', ')}
            </p>
            <p className="text-xs text-soft-white opacity-50 truncate">
              {currentTrack.album.name}
            </p>
          </div>
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex items-center justify-center space-x-6">
        <button
          onClick={handlePrevious}
          disabled={isLoading}
          className="p-3 rounded-full bg-deep-navy border border-soft-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SkipBack size={20} className="text-soft-white" />
        </button>

        <button
          onClick={playbackState?.is_playing ? handlePause : handlePlay}
          disabled={isLoading || !currentTrack}
          className="p-4 rounded-full bg-warm-amber bg-opacity-20 border border-warm-amber border-opacity-30 hover:bg-opacity-30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {playbackState?.is_playing ? (
            <Pause size={24} className="text-soft-white" />
          ) : (
            <Play size={24} className="text-soft-white" />
          )}
        </button>

        <button
          onClick={handleNext}
          disabled={isLoading}
          className="p-3 rounded-full bg-deep-navy border border-soft-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SkipForward size={20} className="text-soft-white" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Volume2 size={16} className="text-soft-white opacity-70" />
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="flex-1 h-2 bg-deep-navy bg-opacity-50 rounded-lg appearance-none cursor-pointer accent-warm-amber"
          />
          <span className="text-sm text-soft-white opacity-70 w-10 text-right">
            {volume}%
          </span>
        </div>
      </div>

      {/* Device Info */}
      {playbackState?.device && (
        <div className="text-xs text-soft-white opacity-50 text-center">
          Playing on {playbackState.device.name}
        </div>
      )}
    </div>
  )
}
