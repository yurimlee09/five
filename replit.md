# Resume Builder Application

## Overview

This is a full-stack Korean resume builder application that allows users to create professional resumes from natural language input. The application features a React/TypeScript frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration. Users can input casual text descriptions of their experience and the system automatically extracts and formats the information into a structured resume format.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with **React 18** and **TypeScript**, using **Vite** as the build tool and development server. The UI layer leverages the **shadcn/ui** component library built on top of **Radix UI** primitives and styled with **TailwindCSS**. The application uses **Wouter** for lightweight client-side routing and **React Hook Form** with **Zod** for form validation and schema management.

State management is handled through **React Query (TanStack Query)** for server state synchronization and caching. The application features a responsive design optimized for both desktop and mobile devices, with print-friendly resume output capabilities.

### Backend Architecture
The server is an **Express.js** application written in **TypeScript** that provides a RESTful API for user management and resume operations. The backend implements session-based authentication using HTTP-only cookies with **cookie-parser** middleware.

The application follows a layered architecture with:
- Route handlers for API endpoints
- Storage abstraction layer supporting both in-memory and database implementations
- Shared schema definitions using **Zod** for validation
- Session management for user authentication

### Data Storage Solutions
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations and migrations. The database schema is defined in TypeScript with automatic type generation. The system includes a **NeonDB** serverless PostgreSQL adapter for cloud deployment.

For development and fallback scenarios, an in-memory storage implementation provides the same interface as the database layer, allowing for flexible deployment options.

### Authentication and Authorization
Authentication is implemented using session-based cookies with secure HTTP-only settings. The system supports:
- User registration with profile information (name, email, phone, address)
- Session creation and validation
- Secure logout functionality
- Authentication middleware for protected routes

User sessions are stored in the database with expiration timestamps for automatic cleanup.

### Natural Language Processing
The application features a client-side Korean text parser that extracts structured resume information from free-form text input. The parser identifies:
- Personal information (names, contact details)
- Professional titles and roles
- Geographic locations
- Experience summaries

This enables users to input casual descriptions and automatically generate formatted resume sections.

## External Dependencies

### UI and Styling
- **@radix-ui/* components**: Comprehensive set of accessible UI primitives for forms, dialogs, navigation, and interactive elements
- **TailwindCSS**: Utility-first CSS framework with custom design tokens and responsive design
- **Noto Sans KR**: Korean font family for proper text rendering
- **Lucide React**: Icon library for consistent visual elements

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL adapter for cloud deployment
- **Drizzle ORM**: Type-safe ORM with migration support and PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Development and Build Tools
- **Vite**: Fast build tool with HMR and optimized production builds
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast bundling for server-side code
- **@replit/vite-plugin-***: Replit-specific development plugins for enhanced debugging

### Form Handling and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Integration layer for schema validation
- **Zod**: TypeScript-first schema declaration and validation library

The application is designed for deployment on Replit with specific optimizations for the platform's development environment and hosting capabilities.