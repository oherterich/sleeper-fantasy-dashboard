# Fantasy Football League Dashboard

A modern, responsive web application for viewing fantasy football league data from the Sleeper API. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

- **Home Page**: Current season standings and all-time records
- **Season Pages**: Detailed view of each fantasy season with week-by-week results
- **Team Pages**: Individual team statistics and career performance
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Season Participation Tracking**: Visual indicators for teams who haven't participated in all seasons
- **Real-time Data**: Automatically fetches latest data from Sleeper API

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **API**: Sleeper API
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure your league:
Edit `src/config/league.ts` with your Sleeper league ID (currently configured):
```typescript
export const LEAGUE_CONFIG = {
  leagueId: '1257070057935085568',
  // ... other settings
};
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                      # Next.js app router pages
│   ├── page.tsx             # Home page
│   ├── layout.tsx           # Root layout with navigation
│   ├── seasons/[year]/      # Season detail pages
│   └── teams/[teamId]/      # Team detail pages
├── components/              # React components (flat structure)
│   ├── ui/                  # shadcn/ui components
│   ├── standings-table.tsx
│   ├── all-time-records.tsx
│   └── navigation.tsx
├── lib/                     # Utility functions and API
│   ├── sleeper/
│   │   ├── api.ts          # Sleeper API client
│   │   └── types.ts        # TypeScript types
│   └── utils.ts            # Helper functions
└── config/
    └── league.ts           # League configuration
```

## Features Breakdown

### Home Page
- Current season standings with playoff indicators
- All-time records across all seasons
- Season participation badges for teams who haven't been in all seasons
- Quick stats cards (total seasons, leaders, etc.)

### Season Pages
- Final standings for the season
- Champion highlight
- Week-by-week matchup results
- Season statistics (highest scoring week, averages, etc.)
- Navigation to other seasons

### Team Pages
- Career statistics (total wins, points, win percentage)
- Best and worst seasons
- Season-by-season performance table
- Playoff appearance tracking
- Championship badges

### Navigation
- Dropdown menus for easy access to all seasons and teams
- Responsive mobile menu
- Breadcrumb navigation on detail pages

## Data Caching

The app uses Next.js Incremental Static Regeneration (ISR) with a 1-hour revalidation period:
- Historical data is cached (doesn't change)
- Current season data refreshes every hour
- Optimal balance between freshness and performance

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub

2. Import the project in Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository
   - Deploy!

3. Vercel will automatically:
   - Detect Next.js configuration
   - Install dependencies
   - Build and deploy your app
   - Provide a production URL

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Cloudflare Pages
- Self-hosted with Node.js

## Customization

### League Configuration

Edit `src/config/league.ts`:
```typescript
export const LEAGUE_CONFIG = {
  leagueId: 'YOUR_LEAGUE_ID',
  leagueName: 'My League Name',      // Optional
  regularSeasonLength: 14,            // Adjust as needed
  playoffTeams: 6,                    // Number of playoff teams
  playoffWeekStart: 15,
};
```

### Styling

- Colors and themes are configured in `src/app/globals.css`
- Component styles use Tailwind utility classes
- shadcn/ui components can be customized via `components.json`

## Finding Your Sleeper League ID

1. Go to [sleeper.com](https://sleeper.com) and log in
2. Navigate to your league
3. The league ID is in the URL: `sleeper.com/leagues/YOUR_LEAGUE_ID`

## API Reference

The app uses the public Sleeper API:
- Base URL: `https://api.sleeper.app/v1`
- No authentication required
- Rate limits: Generous for read operations
- Documentation: [docs.sleeper.com](https://docs.sleeper.com)

## Future Enhancements

Potential features to add:
- Player statistics and pages
- Trade history
- Weekly awards and superlatives
- Charts and visualizations (Recharts integration)
- Head-to-head comparison tools
- Dark mode toggle
- Export data as CSV/PDF
- Advanced analytics (strength of schedule, luck factor)

## Acknowledgments

- Data powered by [Sleeper](https://sleeper.com)
- UI components by [shadcn/ui](https://ui.shadcn.com)
- Built with [Next.js](https://nextjs.org)
