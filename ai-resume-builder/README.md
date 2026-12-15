# AI Resume Builder

A beginner-friendly React + Express resume builder with OpenAI-powered writing assistance.

## Requirements
- Node.js 18+
- VS Code
- OpenAI API key

## Run the backend
Open a VS Code terminal:
```bash
cd backend
npm install
```
Copy `backend/.env.example` to `backend/.env` and add your key:
```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
```
Then run:
```bash
npm run dev
```

## Run the frontend
Open a second VS Code terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal, usually http://localhost:5173.

## Features
- Personal details, summary, skills, experience, education, and projects
- AI-generated professional summary
- AI-improved experience bullet points
- Live resume preview
- Print / Save as PDF
- Automatic browser draft saving

AI features need the backend and a valid API key. Your API key belongs only in `backend/.env`; never put it in frontend code or commit it to Git.

## Deployment
Deploy the backend to Render or Railway and set `OPENAI_API_KEY` as a server environment variable. Deploy the frontend to Vercel or Netlify and set `VITE_API_URL` to the deployed backend URL. Restrict backend CORS to your frontend domain before production use.
