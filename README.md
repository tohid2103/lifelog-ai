# LifeLog AI

An AI-powered personal memory assistant. Save photos, notes, documents and ideas in one place, then search for them or ask the AI to find and explain them.

## Why this project?

Students keep their study material scattered across WhatsApp, galleries and drives, and later forget where they saved it. LifeLog AI keeps everything in one place, with the date and time, and lets you retrieve it using search or AI chat.

## Features

- Signup and login (JWT)
- Drag-and-drop upload for images, PDFs, DOCX and TXT
- Auto-sorting into Images, Documents, Notes and Ideas
- Date and time saved with every item
- AI-generated tags and a short description for each file
- Search and category filters
- AI chat assistant: find files, explain them, answer questions and make quizzes
- Chat replies in English or Hinglish, matching the user's language

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB |
| File storage | Cloudinary |
| AI | Google Gemini API |
| Auth | JWT, bcrypt |

## How it works

1. The user uploads a file.
2. The file is stored in Cloudinary, and its details go to MongoDB.
3. In the background, Gemini creates tags and a short description.
4. In chat, the server finds the user's matching files and gives them to Gemini, which answers from that data.

## Setup

**1. Clone**

```bash
git clone https://github.com/YOUR_USERNAME/lifelog-ai.git
cd lifelog-ai
```

**2. Backend**

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_key
GEMINI_MODELS=gemini-3.1-flash-lite,gemini-3.5-flash,gemini-3.8-flash
```

```bash
npm run dev
```

**3. Frontend** (new terminal)

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/files/upload` | Upload a file |
| POST | `/api/files/note` | Save a note or idea |
| GET | `/api/files` | List and search files |
| DELETE | `/api/files/:id` | Delete a file |
| POST | `/api/chat` | Ask the AI assistant |



