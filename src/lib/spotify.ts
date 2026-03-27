// Spotify OAuth PKCE implementation and token management

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!
const REDIRECT_URI = process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI!
const AUTH_URL = 'https://accounts.spotify.com/authorize'
const TOKEN_URL = 'https://accounts.spotify.com/api/token'

const SCOPES = [
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'streaming',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-library-read',
  'user-read-private',
  'user-read-email'
].join(' ')

export interface SpotifyTokens {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
  scope: string
  expires_at: number
}

export interface SpotifyTrack {
  id: string
  name: string
  artists: { name: string }[]
  album: {
    name: string
    images: { url: string }[]
  }
  duration_ms: number
  uri: string
}

export interface PlaybackState {
  is_playing: boolean
  item: SpotifyTrack | null
  device: {
    id: string
    is_active: boolean
    name: string
  }
  volume_percent: number
  shuffle_state: boolean
  repeat_state: 'off' | 'track' | 'context'
}

class SpotifyAPI {
  private tokens: SpotifyTokens | null = null

  constructor() {
    this.loadTokens()
  }

  private loadTokens() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('spotify_tokens')
      if (stored) {
        this.tokens = JSON.parse(stored)
        // Check if tokens are expired
        if (this.tokens && Date.now() > this.tokens.expires_at) {
          this.refreshTokens()
        }
      }
    }
  }

  private saveTokens(tokens: SpotifyTokens) {
    this.tokens = tokens
    if (typeof window !== 'undefined') {
      localStorage.setItem('spotify_tokens', JSON.stringify(tokens))
    }
  }

  private async generateCodeVerifier(length: number = 128): Promise<string> {
    const array = new Uint8Array(length)
    crypto.getRandomValues(array)
    return btoa(String.fromCharCode.apply(null, Array.from(array)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '')
  }

  private async generateCodeChallenge(codeVerifier: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(codeVerifier)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(digest))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '')
  }

  async initiateAuth(): Promise<void> {
    const codeVerifier = await this.generateCodeVerifier()
    const codeChallenge = await this.generateCodeChallenge(codeVerifier)
    
    // Store code verifier for callback
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('spotify_code_verifier', codeVerifier)
    }

    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
    })

    window.location.href = `${AUTH_URL}?${params.toString()}`
  }

  async handleCallback(code: string): Promise<void> {
    const codeVerifier = sessionStorage.getItem('spotify_code_verifier')
    if (!codeVerifier) {
      throw new Error('No code verifier found')
    }

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        code_verifier: codeVerifier,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to exchange code for tokens')
    }

    const tokens = await response.json()
    this.saveTokens({
      ...tokens,
      expires_at: Date.now() + tokens.expires_in * 1000,
    })

    // Clean up
    sessionStorage.removeItem('spotify_code_verifier')
  }

  async refreshTokens(): Promise<void> {
    if (!this.tokens?.refresh_token) {
      throw new Error('No refresh token available')
    }

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: 'refresh_token',
        refresh_token: this.tokens.refresh_token,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to refresh tokens')
    }

    const newTokens = await response.json()
    this.saveTokens({
      ...newTokens,
      refresh_token: newTokens.refresh_token || this.tokens.refresh_token,
      expires_at: Date.now() + newTokens.expires_in * 1000,
    })
  }

  private async ensureValidTokens(): Promise<void> {
    if (!this.tokens) {
      throw new Error('No tokens available')
    }

    if (Date.now() > this.tokens.expires_at) {
      await this.refreshTokens()
    }
  }

  private async makeRequest<T>(url: string, options?: RequestInit): Promise<T> {
    await this.ensureValidTokens()
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.tokens!.access_token}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (response.status === 401) {
      // Token might be expired, try refreshing
      await this.refreshTokens()
      // Retry the request
      return this.makeRequest(url, options)
    }

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.statusText}`)
    }

    return response.json()
  }

  async getPlaybackState(): Promise<PlaybackState> {
    return this.makeRequest<PlaybackState>('https://api.spotify.com/v1/me/player')
  }

  async play(uris?: string[], deviceId?: string): Promise<void> {
    const body = uris ? { uris } : {}
    if (deviceId) {
      (body as any).device_id = deviceId
    }

    await this.makeRequest('https://api.spotify.com/v1/me/player/play', {
      method: 'PUT',
      body: JSON.stringify(body),
    })
  }

  async pause(): Promise<void> {
    await this.makeRequest('https://api.spotify.com/v1/me/player/pause', {
      method: 'PUT',
    })
  }

  async next(): Promise<void> {
    await this.makeRequest('https://api.spotify.com/v1/me/player/next', {
      method: 'POST',
    })
  }

  async previous(): Promise<void> {
    await this.makeRequest('https://api.spotify.com/v1/me/player/previous', {
      method: 'POST',
    })
  }

  async setVolume(percent: number): Promise<void> {
    await this.makeRequest(`https://api.spotify.com/v1/me/player/volume?volume_percent=${percent}`, {
      method: 'PUT',
    })
  }

  async search(query: string, type: string = 'track', limit: number = 10): Promise<any> {
    return this.makeRequest(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=${type}&limit=${limit}`)
  }

  async getPlaylists(limit: number = 20): Promise<any> {
    return this.makeRequest(`https://api.spotify.com/v1/me/playlists?limit=${limit}`)
  }

  isConnected(): boolean {
    return !!this.tokens && Date.now() < this.tokens.expires_at
  }

  disconnect(): void {
    this.tokens = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('spotify_tokens')
    }
  }
}

export const spotifyAPI = new SpotifyAPI()
