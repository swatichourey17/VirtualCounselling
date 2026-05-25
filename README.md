# CIRRA Virtual Counselling System

A complete virtual counselling video conference system for schools, built with React, Node.js, and LiveKit WebRTC.

---

## 📁 Folder Structure

```
cirra-counselling/
├── package.json                    ← Root: scripts to run both servers
│
├── backend/                        ← Node.js + Express server
│   ├── package.json
│   ├── .env                        ← LiveKit credentials (edit this)
│   └── server.js                   ← All API routes & token generation
│
└── frontend/                       ← React app
    ├── package.json
    ├── .env                        ← Frontend environment vars
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js                ← React entry point
        ├── App.jsx                 ← Router setup
        │
        ├── pages/                  ← Page-level components (routed)
        │   ├── HomePage.jsx        ← Landing page with hero + features
        │   ├── KioskPage.jsx       ← Orchestrates kiosk flow
        │   └── CounsellorPage.jsx  ← Orchestrates counsellor flow
        │
        ├── components/
        │   ├── shared/             ← Reusable across both panels
        │   │   ├── Avatar.jsx
        │   │   ├── ControlButton.jsx
        │   │   ├── LiveBadge.jsx
        │   │   ├── ConnectionStatus.jsx
        │   │   └── ParticipantCount.jsx
        │   │
        │   ├── kiosk/              ← School Kiosk components
        │   │   ├── KioskSetup.jsx  ← Meeting ID generation + student name form
        │   │   └── KioskRoom.jsx   ← Fullscreen video conference (student side)
        │   │
        │   └── counsellor/         ← Counsellor Dashboard components
        │       ├── CounsellorDashboard.jsx  ← Sidebar + waiting area
        │       └── CounsellorRoom.jsx       ← Split-screen video + info panel
        │
        ├── hooks/
        │   ├── useTimer.js         ← Session elapsed time counter
        │   └── useCopy.js          ← Clipboard copy with feedback
        │
        ├── utils/
        │   ├── constants.js        ← ROUTES, SERVER_URL, BACKEND URL
        │   ├── helpers.js          ← generateMeetingId, formatTime, etc.
        │   └── api.js              ← All fetch calls to backend
        │
        └── styles/
            └── global.css          ← CSS variables, fonts, resets
```

---

## 🚀 Quick Start

### 1. Clone / unzip the project

### 2. Install dependencies

```bash
# Install everything at once (root + backend + frontend)
npm run install:all

# Or manually:
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure Backend

Edit `backend/.env`:
```env
LIVEKIT_URL=wss://mypeegu-ifmli1z4.livekit.cloud
LIVEKIT_API_KEY=APIwaN77VX3sFpE
LIVEKIT_API_SECRET=SGhKfoSjMXiQupkhBDhcdMAOmOvbyMCktkrW6AQ9qUS
PORT=5050
```

### 4. Configure Frontend

Edit `frontend/.env`:
```env
REACT_APP_LIVEKIT_URL=wss://mypeegu-ifmli1z4.livekit.cloud
REACT_APP_BACKEND_URL=http://localhost:5050
```

### 5. Run Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server runs at http://localhost:5050
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
# App opens at http://localhost:3000
```

Or from root (runs both):
```bash
npm run dev
```

---

## 🌐 Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | HomePage | Landing page with portal selector |
| `/kiosk` | KioskPage | School kiosk — student side |
| `/counsellor` | CounsellorPage | Counsellor dashboard |

---

## 🔌 Backend API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/create-room` | Create a named room |
| `GET`  | `/api/room/:id` | Validate / get room info |
| `POST` | `/api/join-room` | Get token for a room (strict) |
| `POST` | `/api/get-video-token` | Get token (auto-creates room) |
| `POST` | `/api/end-room` | Mark session as ended |
| `GET`  | `/api/rooms` | List all rooms (debug) |
| `GET`  | `/health` | Health check |

---

## 🎯 User Flow

### Student (School Kiosk)
1. Open `http://localhost:3000/kiosk`
2. A unique Meeting ID is auto-generated (e.g. `xkb-mta-qrz`)
3. Enter your name → Click "Start Session"
4. Share the Meeting ID with your counsellor
5. Wait in the video room for the counsellor to join

### Counsellor (Dashboard)
1. Open `http://localhost:3000/counsellor`
2. Enter your name, student info, school name
3. Paste the Meeting ID from the student
4. Click "Connect to School"
5. Live video session starts instantly

---

## 🎨 Design System

- **Fonts:** Sora (headings) + DM Sans (body)
- **Student/Kiosk:** Dark theme (`#0a0f1a`) — focused, minimal
- **Counsellor:** Light theme (`#f8fafc`) — professional dashboard
- **LiveKit Components:** Standard `VideoConference` with `data-lk-theme="default"`
- **Glassmorphism control bars** on both video rooms

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + React Router v6 |
| Video | LiveKit Components React + LiveKit Client |
| Backend | Node.js + Express |
| Auth | LiveKit Server SDK (JWT tokens) |
| Styling | Inline CSS + CSS Variables |
| Fonts | Google Fonts (Sora + DM Sans) |

---

## 📞 Support

If backend connection fails:
- Make sure `node server.js` is running in `/backend`
- Check that port 5050 is not blocked
- Verify your LiveKit credentials in `backend/.env`
