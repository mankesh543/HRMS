# HRMS - Full Stack Task Management System

This repository contains both the Backend and Frontend of the HRMS Task Management System.

## Project Structure

- **/backend**: NestJS API with Prisma and PostgreSQL.
- **/frontend**: React + Vite + Tailwind CSS dashboard.

## Getting Started

### Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Set up your `.env` file (refer to `.env.example`).
4. Run migrations: `npx prisma migrate dev`
5. Start the server: `npm run dev`

### Frontend Setup
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Set up your `.env` file (refer to `.env.example`).
4. Start the development server: `npm run dev`

## Deployment
Recommended platforms:
- **Backend**: Render, Railway, or Vercel (with serverless functions).
- **Frontend**: Vercel or Netlify.
