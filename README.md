# Job-Jarvis 🚀 — Personal AI Job Hunting Assistant

Job-Jarvis is a premium personal career copilot built with React 18 (Vite/Tailwind) and Node.js (Express/Nodemailer). It provides a full-fledged Chat interface to manage your resume, analyze skill gaps, discover and rank job vacancies, verify HR contact details, and send personalized bulk outreach emails via Gmail.

---

## 🛠️ Tech Stack & Key Libraries

### Frontend
- **React 18 + Vite** (Fast Hot Module Replacement)
- **TailwindCSS** (Sleek dark-mode custom palette)
- **Zustand** (Global state management)
- **React Router v6** (Client routing)
- **React Dropzone** (Drag-and-drop resume uploading)
- **React Markdown** (Pristine AI markdown outputs rendering)
- **Lucide React** (Modern clean outline iconography)

### Backend
- **Node.js + Express** (Dynamic routes routing)
- **Multer** (Multipart files uploading middleware)
- **pdf-parse & Mammoth** (PDF / DOCX binary text extraction)
- **Cheerio + Axios** (Indeed & Naukri web scraping scrapers)
- **Nodemailer** (SMTP Gmail mailing agent)
- **Node Cache** (In-memory search caching)

---

## 🔑 Prerequisites & API Setup

To run Job-Jarvis at full performance, obtain the following credentials:

1. **OpenAI API Key**: Create an API Key in the [OpenAI Platform Dashboard](https://platform.openai.com/api-keys). Input this key dynamically in the application interface (stored strictly in your browser's `localStorage`).
2. **Gmail App Password**:
   - Go to your [Google Account settings](https://myaccount.google.com/).
   - Enable **2-Step Verification** under Security.
   - Search for **App Passwords** in the search bar.
   - Select "Other (Custom name)" and input "Job-Jarvis".
   - Copy the 16-character code and place it inside your backend `.env`.
3. **Google Custom Search API Key + Engine ID (CX)** (For broad web discover/Glassdoor searches):
   - Access the [Custom Search JSON API dashboard](https://developers.google.com/custom-search/v1/overview) to retrieve your Key.
   - Configure a search engine on the [Programmable Search Engine dashboard](https://programmablesearchengine.google.com/) to get your CX ID.
4. **Hunter.io API Key** (Optional): Register at [Hunter.io](https://hunter.io/) to get a free API key for validating corporate HR email formats.

---

## 📦 Installation & Getting Started

Follow these steps to configure and launch the project:

### 1. Clone and install root helper packages
```bash
cd job-jarvis
npm install
```

### 2. Configure environment parameters
Copy the template `.env.example` in the backend folder to `.env`:
```bash
cp backend/.env.example backend/.env
```
Edit the values inside `backend/.env` with your real keys:
```env
PORT=3001
GOOGLE_CUSTOM_SEARCH_API_KEY=AIzaSy...
GOOGLE_SEARCH_ENGINE_ID=12345...
GMAIL_USER=your.gmail@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
HUNTER_API_KEY=optional_hunter_key
NODE_ENV=development
```

### 3. Install frontend and backend folders
```bash
# Install frontend
cd frontend
npm install --legacy-peer-deps

# Install backend
cd ../backend
npm install
```

### 4. Run development servers concurrently
From the root folder, launch the concurrent execution script:
```bash
cd ..
npm run dev
```
- **React Client**: Running on [http://localhost:5173](http://localhost:5173) (or next available port)
- **Express Backend**: Running on [http://localhost:3001](http://localhost:3001)

---

## 📂 Project Architecture

```
job-jarvis/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/        ← Window, bubbles, composers
│   │   │   ├── jobs/        ← Cards, listings grids
│   │   │   ├── resume/      ← Uploaders, viewers, gap analyses
│   │   │   ├── email/       ← Composers, HR checkers, bulk send logs
│   │   │   └── layout/      ← Sidebars, Headers, API Key modals
│   │   ├── pages/           ← Routed page containers
│   │   ├── store/           ← Zustand localStorage cached stores
│   │   └── App.jsx
│   └── index.html
├── backend/
│   ├── routes/              ← Express API routers
│   ├── services/            ← Scraping, SMTP mailing, and GPT extractors
│   ├── uploads/             ← Directory for active resume uploads
│   └── server.js            ← Backend server initializer
├── package.json             ← Root script coordinator
└── README.md
```

---

## 🤖 Feature Verification Flows

Test the following scenarios to ensure the app is fully operational:

1. **Gatekeeping Modal**: Opening the app for the first time should lock the screen with the API Key modal. Inputting a valid OpenAI Key verifies against their endpoint and unlocks the app.
2. **Resume upload**: Drag a PDF or DOCX resume into the Chat or upload via the **Resume Hub**. The parser will extract personal info, work history, and skills instantly.
3. **Intent Discoveries**: Ask Jarvis *"Find me React jobs in Pune"* or *"Show me SWIGGY salary for Lead Engineer"*. The classifier will trigger search aggregations and render stylized interactive widgets.
4. **Email Outreach**: Select HR recruiter emails from the discovered lists, preview template drafts, toggle the attachment check, and click **Send via Gmail** to test SMTP delivery.
5. **Kanban board**: Move cards between wishlist and interviewing pipelines, add notes, and click **Export CSV** to verify backup exports.
