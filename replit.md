# Overview

ScreenTrade is a multilingual trading application focused on AI-assisted chart analysis for swing and scalp trading. The platform provides traders with automated chart pattern recognition, risk calculations, trade journaling, and educational resources. Built as a full-stack web application, it features a dark-themed interface optimized for traders and supports English, Portuguese, and Spanish languages.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for development and build tooling
- **Routing**: Wouter for client-side routing with a single-page application structure
- **UI Components**: shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: 
  - TanStack Query (React Query) for server state management and API caching
  - Context API for authentication and language preferences
  - Local state with React hooks for component-specific state
- **Styling**: Tailwind CSS with a custom dark theme configuration using CSS variables for consistent theming
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **Form Handling**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful API endpoints with JSON responses
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **File Handling**: Multipart form data support for chart image uploads
- **Development**: Hot module replacement with Vite integration for full-stack development

## Authentication & Authorization
- **Authentication**: Simple email/password authentication with session-based storage
- **Session Management**: Browser localStorage for client-side session persistence
- **User Management**: User profiles with trading preferences, language settings, and risk parameters
- **Authorization**: Route-level protection requiring authentication for dashboard access

## Data Models
- **Users**: Profile information, trading preferences, language/timezone settings
- **Chart Analyses**: AI analysis results with pattern recognition, confidence scores, and trade recommendations
- **Trade Journal**: Manual trade entries with outcomes, risk metrics, and notes
- **Learning Progress**: User progress tracking through educational content

## Trading Features
- **Chart Analysis**: Image upload with mock AI pattern recognition for swing and scalp trading
- **Risk Calculator**: Pre-trade position sizing and risk management tools
- **Trade Journal**: Manual trade logging with outcome tracking and statistics
- **Educational Content**: Structured learning topics with progress tracking

## Internationalization
- **Language Support**: English, Portuguese, and Spanish with persistent language selection
- **Content Localization**: Translation system with context-based language switching
- **Regional Settings**: Timezone and currency preferences per user

# External Dependencies

## UI & Styling
- **shadcn/ui**: Complete component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom dark theme
- **Radix UI**: Headless UI components for accessibility and interaction patterns
- **Lucide React**: Icon library for consistent iconography
- **Framer Motion**: Animation library for enhanced user experience

## Development Tools
- **Vite**: Fast build tool and development server with HMR
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## Data & API Management
- **TanStack Query**: Server state management with caching and synchronization
- **Drizzle ORM**: Type-safe PostgreSQL ORM with schema generation
- **Drizzle Kit**: Database migration and schema management tools
- **Zod**: Runtime type validation for API requests and responses

## Database
- **PostgreSQL**: Primary database (configured but using in-memory storage currently)
- **Neon Database**: Serverless PostgreSQL provider for production deployment

## Backend Dependencies
- **Express.js**: Web application framework for Node.js
- **Node.js**: JavaScript runtime environment
- **Connect-pg-simple**: PostgreSQL session store for Express sessions

## Development Environment
- **Replit**: Cloud development environment with live preview capabilities
- **ESLint**: Code linting for consistency and error prevention
- **Prettier**: Code formatting for consistent style