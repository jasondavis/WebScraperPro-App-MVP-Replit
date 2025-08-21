# Website Analysis Tool

## Overview

This is a full-stack web application that analyzes websites by extracting metadata, content, and generating AI-powered insights. Users can input a URL and receive comprehensive analysis including SEO metrics, social media properties, extracted links and images, AI-generated summaries, and suggested tags. The application features a modern React frontend with shadcn/ui components and an Express.js backend with real-time analysis tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight React Router alternative)
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with CSS custom properties for theming
- **TanStack Query** for server state management and API caching
- **React Hook Form** with Zod validation for form handling

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with endpoints for analysis management
- **Background processing** for website analysis to prevent blocking
- **Memory storage** using in-memory data structures (MemStorage class)
- **Error handling middleware** with structured error responses
- **Request logging** with performance metrics

### Data Storage
- **Drizzle ORM** configured for PostgreSQL with schema definitions
- **In-memory storage** currently implemented for development
- **Database migrations** ready via drizzle-kit
- Structured schema for analysis data including metadata, AI insights, and extracted content

### External Service Integrations
- **OpenAI API** for generating content summaries and tag suggestions using GPT-4o model
- **Cheerio** for HTML parsing and content extraction
- **Puppeteer** for website screenshots and dynamic content rendering
- **Neon Database** as the intended PostgreSQL provider (via connection string)

### Analysis Pipeline
The system implements a multi-stage analysis process:
1. **Initial Request Processing** - URL validation and analysis record creation
2. **Web Scraping** - Content extraction, metadata parsing, and screenshot capture  
3. **AI Processing** - Summary generation and tag suggestion using OpenAI
4. **Real-time Updates** - Polling-based status updates until completion

### Authentication & Security
- Currently implements **session-based authentication** infrastructure
- **CORS handling** and request validation
- Input sanitization through Zod schemas
- Error boundary implementation for graceful failure handling

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless** - PostgreSQL database connectivity
- **drizzle-orm** & **drizzle-kit** - Database ORM and migration tools
- **express** - Web server framework
- **react** & **@vitejs/plugin-react** - Frontend framework and build tools

### UI & Styling
- **@radix-ui/** components - Accessible UI primitives (accordion, dialog, dropdown, etc.)
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** & **clsx** - Dynamic class name generation
- **lucide-react** - Icon library

### Data & Validation
- **zod** - Schema validation library
- **@hookform/resolvers** - Form validation integration
- **@tanstack/react-query** - Server state management

### Web Scraping & AI
- **openai** - AI content generation
- **cheerio** - Server-side HTML parsing
- **puppeteer** - Browser automation for screenshots
- **turndown** - HTML to Markdown conversion

### Development Tools
- **typescript** - Type safety and development experience
- **vite** - Fast development server and build tool
- **@replit/** plugins - Replit-specific development enhancements
