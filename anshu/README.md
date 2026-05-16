# AI Mock Interview Analyzer (MERN)

Production-ready final-year project built with MERN stack and Gemini AI integration.

## Project Structure

- `client` - React + Vite frontend
- `server` - Node + Express backend

## Backend Setup

```bash
cd server
copy .env.example .env
npm install
npm run dev
```

## Frontend Setup

```bash
cd client
copy .env.example .env
npm install
npm run dev
```

## MongoDB Atlas Setup

1. Create MongoDB Atlas cluster.
2. Create DB user and whitelist your IP.
3. Paste connection string in `server/.env` as `MONGO_URI`.

## Gemini Setup

1. Create API key from Google AI Studio / Google Cloud.
2. Put it in `server/.env` as `GEMINI_API_KEY`.

## Deployment

### Render (Backend)
- Build: `npm install`
- Start: `npm start`
- Root directory: `server`
- Env vars: all values from `.env`

### Vercel (Frontend)
- Framework preset: Vite
- Root directory: `client`
- Build: `npm run build`
- Output: `dist`
- Env var: `VITE_API_URL=https://your-render-service-url/api`
