# Bosch Digital Christmas 2025 - Secret Santa Web Application

## Overview
A mobile-friendly Christmas event web application for Bosch Digital BD/SWD Christmas 2025. Designed for company participants to sign up during event check-in and engage in a Secret Santa matching game.

## Current State
**Status**: MVP Complete - Ready for Testing

## Tech Stack
- **Frontend**: React + TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon)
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
│   │   │   ├── register.tsx     # User registration form
│   │   │   ├── login.tsx        # User login form
│   │   │   ├── home.tsx         # User profile page
│   │   │   ├── your-santa.tsx   # Secret Santa game page
│   │   │   ├── admin.tsx        # Admin dashboard
│   │   │   └── not-found.tsx    # 404 page
│   │   ├── App.tsx              # Main app with routing
│   │   └── index.css            # Global styles
│   └── index.html
├── server/
│   ├── db.ts                    # Database connection
│   ├── index.ts                 # Server entry point
│   ├── routes.ts                # API routes
│   └── storage.ts               # Database storage interface
├── shared/
│   └── schema.ts                # Database schema & types
└── design_guidelines.md         # UI/UX design guidelines
```

## Database Schema
### Tables
1. **sessions** - Session storage for authentication
2. **participants** - Event participants (email, name, department, outfit, features, hobbies)
3. **matches** - Secret Santa pairings (santa_id, receiver_id, game completion status)
4. **app_settings** - Global settings (reveal toggle)

## Core Features
1. **User Registration** - Email, full name, department, outfit description, distinguishing features, hobbies
2. **Login** - Email + department combination authentication
3. **24-hour Session** - Auto-login after signup with session persistence
4. **Profile View** - Display registered user information
5. **Your Santa Tab** - Admin-controlled visibility, shows partner's clues (outfit, features, hobbies)
6. **Email Verification Game** - Guess partner's email from multiple choices to reveal their identity
7. **Admin Dashboard** - Total participants, matching status, top 10 fastest completions
8. **Admin Controls** - Toggle reveal status, create random matches

## API Endpoints
### Authentication
- `GET /api/auth/user` - Get current user
- `POST /api/register` - Register new participant
- `POST /api/login` - Login with email + department
- `POST /api/logout` - Logout

### Participant
- `GET /api/participants` - Get all participants (authenticated)

### Matches
- `GET /api/my-match` - Get current user's match (receiver's perspective)
- `POST /api/complete-game` - Complete the email guessing game

### Settings
- `GET /api/settings` - Get app settings

### Admin
- `GET /api/matches` - Get all matches (admin only)
- `POST /api/admin/toggle-reveal` - Toggle reveal status
- `POST /api/admin/create-matches` - Create random Secret Santa pairs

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
- Simple login without password (email + department verification)

## Recent Changes
- December 2025: Initial MVP implementation
  - Complete registration and login flow
  - Profile page with user details
  - Your Santa tab with email guessing game
  - Admin dashboard with stats and controls
  - Bottom navigation for authenticated users

## Running the Project
```bash
npm run dev          # Start development server
npm run db:push      # Push schema changes to database
```
