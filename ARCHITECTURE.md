# Learning Cards App - Architecture Documentation

## Overview
The Learning Cards app is a study flashcard application built with Next.js that allows users to create and practice language learning flashcards with spaced repetition algorithms. Users can input word pairs in two languages, attach images, and organize cards into decks for structured learning.

## Technology Stack

### Frontend
- **Next.js 15.5.0** - React framework with App Router
- **React 19.1.0** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Styling framework
- **Framer Motion 12.23.12** - Animations
- **Lucide React 0.541.0** - Icons
- **React Dropzone 14.3.8** - File upload interface
- **Recharts 3.1.2** - Charts and statistics visualization

### Backend
- **Next.js API Routes** - Server-side API endpoints
- **Prisma 6.14.0** - ORM and database management
- **SQLite** - Database (development)
- **Multer 2.0.2** - File upload handling
- **Sharp 0.34.3** - Image processing
- **bcryptjs 3.0.2** - Password hashing

### Authentication & Authorization
- **NextAuth.js 4.24.11** - Authentication framework
- **@auth/prisma-adapter 2.10.0** - Prisma adapter for NextAuth

## Application Architecture

### Directory Structure
```
src/
├── app/
│   ├── api/                 # API routes
│   │   ├── cards/          # Card CRUD operations
│   │   ├── decks/          # Deck management
│   │   ├── practice/       # Practice session tracking
│   │   ├── stats/          # Statistics endpoints
│   │   ├── upload/         # File upload handlers
│   │   ├── upload-cards/   # Bulk card upload
│   │   └── upload-image/   # Image upload
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout component
│   └── page.tsx            # Main application page
├── components/             # React components
│   ├── Dashboard.tsx       # Main dashboard view
│   ├── EditDeck.tsx        # Deck editing interface
│   ├── FileUpload.tsx      # File upload component
│   ├── FlashCard.tsx       # Individual flashcard component
│   ├── PracticeSession.tsx # Practice session handler
│   ├── Statistics.tsx      # Statistics visualization
│   ├── TableUpload.tsx     # Table-based upload interface
│   └── UploadTabs.tsx      # Upload method selector
├── lib/                    # Utility libraries
│   ├── prisma.ts          # Prisma client configuration
│   ├── spaced-repetition.ts # Spaced repetition algorithm
│   └── upload.ts          # Upload utilities
└── types/
    └── index.ts           # TypeScript type definitions
```

## Database Schema

### Models
- **Card**: Individual flashcards with foreign word, translation, optional image, spaced repetition fields
- **Deck**: Collections of cards with name and description
- **PracticeSession**: Tracks user practice history with correctness and timing data

### Key Features
- **Spaced Repetition**: Implements SuperMemo SM-2 algorithm with ease factor, interval, and repetition tracking
- **Image Support**: Cards can include images stored in the public/uploads directory
- **Practice Tracking**: Detailed session history for performance analytics

## Core Features

### 1. Card Management
- Create cards with foreign word/translation pairs
- Optional image attachment
- Organization into decks
- CRUD operations via REST API

### 2. Upload Methods
- **Individual Upload**: Single card creation with form interface
- **Bulk Upload**: CSV file import for multiple cards
- **Table Upload**: Interactive table for batch card entry

### 3. Practice System
- Spaced repetition algorithm for optimal learning
- Review-only mode for due cards
- Practice session tracking with timing and accuracy
- Difficulty-based card filtering

### 4. Statistics & Analytics
- Practice session history
- Performance metrics (accuracy, timing, streaks)
- Visual charts using Recharts
- Deck-specific statistics

### 5. Deck Management
- Create and organize card collections
- Edit deck metadata
- Track deck-specific progress
- Due card counts per deck

## API Endpoints

- `GET/POST /api/cards` - Card CRUD operations
- `GET/POST /api/decks` - Deck management
- `POST /api/decks/[deckId]/cards` - Deck-specific card operations
- `POST /api/practice` - Practice session tracking
- `GET /api/stats` - Statistics retrieval
- `POST /api/upload` - General file upload
- `POST /api/upload-cards` - Bulk card upload
- `POST /api/upload-image` - Image upload handling

## State Management
- **Client-side**: React hooks (useState, useEffect) for local component state
- **Server state**: API calls with manual refetching for data synchronization
- **Navigation**: View-based routing using state management in main page component

## Spaced Repetition Algorithm
Implements the SuperMemo SM-2 algorithm:
- **Ease Factor**: Adjusts based on answer quality (1.3 minimum)
- **Intervals**: 1 day → 6 days → calculated based on ease factor
- **Reset Logic**: Failed cards reset to 1-day interval
- **Review Scheduling**: Cards due for review based on calculated intervals

## File Handling
- **Image Storage**: Local filesystem in `public/uploads/`
- **Supported Formats**: Common image formats via Sharp processing
- **CSV Import**: Structured import with foreign word/translation columns

## Development Configuration
- **Build Tool**: Turbopack for faster development builds
- **Linting**: ESLint with Next.js configuration
- **Type Checking**: TypeScript with strict configuration
- **Database**: SQLite for development (easily configurable for production databases)

## Security Considerations
- File upload validation and processing
- Image optimization and security via Sharp
- Database queries through Prisma ORM (prevents SQL injection)
- NextAuth.js for secure authentication flows

This architecture provides a scalable foundation for a language learning application with efficient study algorithms and comprehensive progress tracking.