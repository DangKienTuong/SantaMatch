# BD/SWD Christmas Party - Jingle & Mingle

## Overview
A mobile-friendly Christmas event check-in web application for the BD/SWD Christmas Party ("Jingle & Mingle"). Participants check in with a simple 2-field registration (Code + Distinguishing Features) and engage in a Secret Santa matching game.

## Current State
**Status**: MVP Complete - Ready for Testing

## Tech Stack
- **Frontend**: React + TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL through the standard `pg` driver, with SQL migrations applied by the server at start
- **Hosting**: Render (Docker web service + Render Postgres), described in `render.yaml`
- **State Management**: TanStack React Query
- **Routing**: Wouter

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Shadcn UI components
│   │   │   └── bottom-nav.tsx   # Bottom navigation bar
│   │   ├── hooks/
│   │   │   ├── useAuth.ts       # Authentication hook
│   │   │   └── use-toast.ts     # Toast notifications
│   │   ├── lib/
│   │   │   ├── queryClient.ts   # React Query setup
│   │   │   ├── utils.ts         # Utility functions
│   │   │   └── authUtils.ts     # Auth utilities
│   │   ├── pages/
│   │   │   ├── landing.tsx      # Landing page for unauthenticated users
│   │   │   ├── register.tsx     # User check-in form (Code + Features)
│   │   │   ├── login.tsx        # User login form (Code only)
│   │   │   ├── home.tsx         # User profile page (with edit capability)
│   │   │   ├── your-santa.tsx   # Secret Santa game page
│   │   │   ├── leaderboard.tsx  # Public leaderboard page
│   │   │   ├── admin.tsx        # Admin dashboard with search/export
│   │   │   └── not-found.tsx    # 404 page
│   │   ├── App.tsx              # Main app with routing
│   │   └── index.css            # Global styles
│   └── index.html
├── server/
│   ├── db.ts                    # Database connection and migrations at start
│   ├── index.ts                 # Server entry point
│   ├── routes.ts                # API routes
│   └── storage.ts               # Database storage interface
├── shared/
│   └── schema.ts                # Database schema & types
├── migrations/                  # SQL migrations generated from the schema
├── Dockerfile                   # Production image (used by Render)
├── docker-compose.yml           # Local run with its own PostgreSQL
├── render.yaml                  # Render Blueprint (web service + database)
└── design_guidelines.md         # UI/UX design guidelines
```

## Database Schema
### Tables
1. **sessions** - Session storage for authentication
2. **participants** - Event participants (code, distinguishingFeatures, isAdmin, createdAt)
3. **matches** - Secret Santa pairings (santa_id, receiver_id, game completion status)
4. **app_settings** - Global settings (reveal toggle)

## Core Features
1. **User Check-in** - Simple 2-field registration: Code (unique identifier) + Distinguishing Features
2. **Login** - Code-only authentication (no password required)
3. **24-hour Session** - Auto-login after check-in with session persistence
4. **Profile View** - Display registered user information with edit capability
5. **Profile Editing** - Users can update distinguishing features before being matched
6. **Your Santa Tab** - Only visible to non-admin users when admin enables reveal, shows partner's clues
7. **Code Guessing Game** - Text input to guess partner's code and reveal their identity
8. **Public Leaderboard** - Only visible to non-admin users when reveal is enabled
9. **Admin Dashboard** - Total participants, matching status, top 10 fastest completions
10. **Admin Controls** - Toggle reveal status, create random matches (excludes admin accounts)
11. **Admin Search** - Search participants by code, filter by match status
12. **CSV Export** - Bulk export participants and matches data for event organizers
13. **Remove Participant** - Admin can remove a participant whose code is no longer valid

## Important Design Decisions
- **Code-based Identification**: Code serves as the unique identifier, stored in UPPERCASE for consistency
- **Case Normalization**: All code comparisons use toUpperCase() to ensure case-insensitive matching
- **Required Check-in Fields**: Code and Distinguishing Features must both be filled in (whitespace alone is rejected)
- **Circle Matching**: All non-admin participants form one random circle: A is Santa for B, B is Santa for C, ... and the last is Santa for A. Nobody is matched both ways with the same player, so everyone meets two people. Needs at least 3 players
- **Late Check-ins**: A participant who checks in after matches were created has no match and sees "special gift from BD/SWD"
- **Individual Leaderboard**: Ranks each player by the time from match creation until they found their Santa; the 3 fastest are highlighted
- **Removing a Participant**: An admin can remove any participant except themselves. If the participant is already matched, the circle is closed without them: their Santa becomes the Santa of the player they were giving to, who starts a new search
- Admin accounts are excluded from Secret Santa matching
- "Your Santa" and "Leaderboard" tabs are hidden by default, only visible when admin enables reveal
- Admins only see "Profile" and "Admin" tabs in navigation

## API Endpoints
### Authentication
- `GET /api/auth/user` - Get current user
- `POST /api/register` - Register/check-in new participant
- `POST /api/login` - Login with code only
- `POST /api/logout` - Logout

### Participant
- `GET /api/participants` - Get all participants (authenticated)
- `PUT /api/profile` - Update current user's profile (distinguishing features only)

### Matches
- `GET /api/my-match` - Get current user's match (receiver's perspective)
- `POST /api/complete-game` - Complete the code guessing game
- `GET /api/leaderboard` - Get public leaderboard of completed matches

### Settings
- `GET /api/settings` - Get app settings

### Hosting
- `GET /healthz` - Health check for the hosting platform (does not touch the database)

### Admin
- `GET /api/matches` - Get all matches (admin only)
- `GET /api/admin/participants` - Get participants with search/filter (admin only)
- `GET /api/admin/export/participants` - Export participants as CSV (admin only)
- `GET /api/admin/export/matches` - Export matches as CSV (admin only)
- `POST /api/admin/toggle-reveal` - Toggle reveal status
- `POST /api/admin/create-matches` - Match all non-admin participants in one random circle
- `DELETE /api/admin/participants/:id` - Remove a participant

## Design Theme
- **Primary Color**: #C41E3A (Christmas red)
- **Secondary Color**: #228B22 (Forest green)
- **Accent Color**: #FFD700 (Gold)
- **Font**: Inter / Roboto
- **Style**: Mobile-first, card-based layout, festive Christmas theme

## User Preferences
- Mobile-first responsive design
- Clean Material Design inspired UI
- Festive but professional appearance
- Simple code-only authentication (no password required)

## Recent Changes
- December 2025: Simplified registration system
  - Reduced to 2-field registration (Code + Distinguishing Features)
  - Renamed from "Register" to "Check-in" for event context
  - Login now uses only Code (no secondary field required)
  - Updated branding to "Engage X-Mas 2025 - BD/SWD Christmas Event"
  - Code-based guessing game instead of email-based
  - Case normalization: all codes stored/compared in uppercase

## Environment Variables
| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `SESSION_SECRET` | yes | Long random value that signs the session cookies |
| `ADMIN_CODES` | no | Codes to make admin accounts, separated by commas (see below) |
| `PORT` | no | Port to listen on (default 5000; Render sets it) |

## Running Locally
```bash
docker compose up -d --build   # App + its own PostgreSQL at http://localhost:5000
docker compose logs -f app     # Follow the server log
docker compose down            # Stop (add -v to also delete the local database)
```
Without Docker: set `DATABASE_URL` and `SESSION_SECRET`, then `npm install` and `npm run dev`.

The local run uses the dev server over plain http. The production build marks the session cookie `Secure`, so it only works behind HTTPS.

## Changing the Database Schema
The server applies the SQL files in `migrations/` when it starts. After changing `shared/schema.ts`:
```bash
npm run db:generate   # Writes a new SQL file into migrations/
```
Commit the new file. It is applied on the next start, locally and on Render.

## Admin Accounts
Login is by code only, so an admin's code works like a password: choose one that is hard to guess.

Set `ADMIN_CODES` (for example `ADMIN_CODES=MYSECRETCODE`). At start the server creates each listed code as an admin account, or gives the admin flag to an existing account with that code. Removing a code from the variable later does not take the admin flag away; remove that participant from the admin page instead.

## Deploying to Render
`render.yaml` is a Render Blueprint that creates the web service (built from the `Dockerfile`) and a PostgreSQL database, and connects them.

1. Push this repository to GitHub.
2. In the Render Dashboard choose **New > Blueprint** and select the repository.
3. When asked, enter a value for `ADMIN_CODES`. `DATABASE_URL` and `SESSION_SECRET` are filled in by Render.
4. Apply. Render builds the image, starts the server, and the server creates the tables.

Every push to the linked branch deploys again.

Notes on the free plan (see https://render.com/docs/free):
- The web service stops after 15 minutes without traffic; the next visit takes about a minute to wake it up.
- A free database expires 30 days after it is created.
- The region is set to `singapore` in `render.yaml`. The web service and the database must be in the same region, and the region cannot be changed after creation.
