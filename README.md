# DriftDown - Silent Sleep Companion

A Progressive Web App (PWA) designed to help you achieve better sleep through calming routines, smart alarms, and personalized insights.

## Features

### 🌙 Wind-Down Gate
- Full-screen calming entry flow for bedtime
- Animated breathing exercises (4-4-6 technique)
- Daily journal prompts and gratitude check-ins
- Auto-dims screen and locks into fullscreen
- Tracks bedtime streak consistency

### 🎵 Spotify Integration
- OAuth 2.0 PKCE flow (secure, no client secret needed)
- In-app Spotify controller with play/pause/skip
- Volume control and track information
- Sleep playlist recommendations
- Works with Spotify Web Playback SDK and Connect API

### ⏰ Smart Silent Alarm
- DeviceMotion API detects sleep phases
- Wakes you during lightest sleep phase
- Time window selection (e.g., 7:00-7:20 AM)
- Screen brightness fade wake-up (no sound/vibration)
- Sleep quality rating on wake-up

### 📊 Sleep Log
- Automatic sleep tracking from alarm data
- Weekly and monthly statistics
- Sleep quality trends and patterns
- Export data functionality
- Detailed sleep history

### 🤖 AI Sleep Coach
- Weekly personalized insights via Requesty API
- Analyzes sleep patterns and trends
- Actionable recommendations
- Powered by Claude 4.5 Sonnet

### 🔥 Bedtime Streak
- Tracks consecutive nights of wind-down completion
- Visual progress indicators
- Push notification reminders at set bedtime
- Achievement milestones

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **PWA**: next-pwa
- **Storage**: localStorage
- **APIs**: Spotify Web API, Requesty AI, DeviceMotion API
- **Notifications**: Web Push API

## Getting Started

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Spotify Developer Account** (for music features)
3. **Requesty API Key** (for AI coach)

### Spotify App Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click "Create app"
3. Fill in:
   - App name: `DriftDown`
   - App description: `Sleep companion PWA`
   - Redirect URI: `http://127.0.0.1:3000/callback` (dev) and your production URL
   - APIs: Web API + Web Playback SDK
4. Copy the Client ID
5. Add redirect URIs in app settings

### Environment Variables

Create `.env.local` in the root:

```env
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id
NEXT_PUBLIC_SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/callback
REQUESTY_API_KEY=your_requesty_api_key
```

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd driftdown

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser.

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Usage

### First Time Setup

1. **Connect Spotify**: Go to Sleep page and connect your Spotify account
2. **Set Bedtime**: Configure your bedtime reminder in settings
3. **Enable Notifications**: Allow push notifications for bedtime reminders
4. **Complete Wind-Down**: Start your first wind-down ritual

### Daily Workflow

1. **Bedtime**: Receive push notification at your set time
2. **Wind-Down**: Complete breathing, journal, and gratitude exercises
3. **Sleep**: Use Spotify controller for sleep music
4. **Wake-Up**: Smart alarm wakes you gently
5. **Rate Sleep**: Rate your sleep quality
6. **View Insights**: Check AI coach and sleep log weekly

## API Integration

### Spotify

The app uses OAuth 2.0 PKCE flow for secure authentication:

- Scopes: `user-read-playback-state user-modify-playback-state user-read-currently-playing streaming playlist-read-private playlist-read-collaborative user-library-read user-read-private user-read-email`
- Token storage: localStorage with automatic refresh
- Fallback: Spotify Connect if Web Playback SDK unavailable

### Requesty AI

Weekly sleep analysis using Claude 4.5 Sonnet:

- Analyzes last 7 nights of sleep data
- Provides personalized recommendations
- Caches insights for 24 hours
- Graceful fallback if API unavailable

## PWA Features

- **Installable**: Can be installed as a native app
- **Offline**: Core features work offline
- **Background Sync**: Notifications and alarms work in background
- **Responsive**: Optimized for mobile and desktop

## Browser Support

- **Chrome/Edge**: Full support (recommended)
- **Safari**: PWA installable, limited motion detection
- **Firefox**: Basic support, no motion detection
- **Mobile**: Full support on modern browsers

## Security

- **HTTPS Required**: For PWA and Spotify OAuth
- **PKCE Flow**: No client secrets exposed
- **Local Storage**: Data stored locally, no server required
- **Permissions**: Motion and notification permissions requested on use

## Troubleshooting

### Spotify Issues
- Use `http://127.0.0.1:3000` NOT `localhost:3000`
- Ensure redirect URI matches exactly in Spotify dashboard
- Spotify Premium required for Web Playback SDK

### Motion Detection
- iOS 13+ requires motion permission
- Place phone on stable surface
- Works best when phone is not moving during sleep

### Notifications
- Must grant notification permission
- Some browsers restrict notification timing
- Check system notification settings

## Development

### Project Structure

```
src/
├── app/              # Next.js app router pages
├── components/       # React components
├── lib/             # Utility libraries
└── globals.css      # Global styles
```

### Adding Features

1. Create component in `src/components/`
2. Add page in `src/app/`
3. Update navigation in `BottomNav.tsx`
4. Add to PWA manifest if needed

### Styling

Uses custom Tailwind color palette:
- `deep-navy`: #0a0f1e
- `warm-amber`: #f59e0b
- `soft-white`: #f8f4ef

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check troubleshooting section
- Review browser compatibility
- Ensure environment variables are set
- Verify Spotify app configuration
