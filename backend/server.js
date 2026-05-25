require('dotenv').config();
const mongoose = require("mongoose");
const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors());
app.use(express.json());

const LIVEKIT_URL        = process.env.LIVEKIT_URL    || 'wss://mypeegu-ifmli1z4.livekit.cloud';
const LIVEKIT_API_KEY    = process.env.LIVEKIT_API_KEY    || 'APIwaN77VX3sFpE';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || 'SGhKfoSjMXiQupkhBDhcdMAOmOvbyMCktkrW6AQ9qUS';
const PORT               = process.env.PORT || 5050;
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("✅ MongoDB Connected");
})
.catch((err) => {
  console.log("❌ MongoDB Error:", err.message);
});

// In-memory stores
const rooms = new Map();       // meetingId -> room data
const savedSchools = new Map(); // counsellorId -> [{ schoolName, meetingId, savedAt }]

function generateMeetingId() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const seg = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${seg(3)}-${seg(3)}-${seg(3)}`;
}

// Check if a meeting ID is still valid (10 hours)
function isRoomValid(room) {
  const TEN_HOURS = 10 * 60 * 60 * 1000;
  return Date.now() - new Date(room.createdAt).getTime() < TEN_HOURS;
}

// CREATE room (school kiosk generates this)
app.post('/api/create-room', (req, res) => {
  const { schoolName, studentName } = req.body;
  const meetingId = generateMeetingId();
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString();

  rooms.set(meetingId, {
    meetingId, schoolName: schoolName || 'School', studentName: studentName || '',
    createdAt, expiresAt, participants: [], status: 'waiting'
  });

  console.log(`🆕 Room: ${meetingId} | School: ${schoolName}`);
  res.json({ meetingId, createdAt, expiresAt, schoolName, studentName });
});

// VALIDATE room
app.get('/api/room/:meetingId', (req, res) => {
  const room = rooms.get(req.params.meetingId);
  if (!room) return res.status(404).json({ error: 'Meeting not found' });
  if (!isRoomValid(room)) return res.status(410).json({ error: 'Meeting ID has expired (10 hour limit)' });
  res.json({ valid: true, ...room });
});

// GET TOKEN (unified - auto creates if not exists)
app.post('/api/get-video-token', async (req, res) => {
  try {
    const { roomName, participantName } = req.body;
    if (!roomName || !participantName) return res.status(400).json({ error: 'roomName and participantName required' });

    if (!rooms.has(roomName)) {
      rooms.set(roomName, {
        meetingId: roomName, schoolName: '', studentName: '',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString(),
        participants: [], status: 'waiting'
      });
    }

    const room = rooms.get(roomName);
    if (!isRoomValid(room)) return res.status(410).json({ error: 'Meeting ID expired' });
    if (!room.participants.includes(participantName)) room.participants.push(participantName);
    room.status = 'live';

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, { identity: participantName, ttl: '10h' });
    at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true, canPublishData: true });
    const token = await at.toJwt();

    console.log(`✅ Token: ${participantName} → ${roomName}`);
    res.json({ token, serverUrl: LIVEKIT_URL });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// SAVE school for a counsellor
app.post('/api/save-school', (req, res) => {
  const { counsellorId, schoolName, meetingId } = req.body;
  if (!counsellorId || !schoolName || !meetingId) return res.status(400).json({ error: 'All fields required' });

  const list = savedSchools.get(counsellorId) || [];
  // Avoid duplicates by meetingId
  const exists = list.findIndex(s => s.meetingId === meetingId);
  const entry = { schoolName, meetingId, savedAt: new Date().toISOString() };
  if (exists >= 0) list[exists] = entry; else list.unshift(entry);
  savedSchools.set(counsellorId, list.slice(0, 20));

  console.log(`💾 Saved school "${schoolName}" (${meetingId}) for ${counsellorId}`);
  res.json({ success: true, schools: savedSchools.get(counsellorId) });
});

// GET saved schools for a counsellor
app.get('/api/saved-schools/:counsellorId', (req, res) => {
  const list = savedSchools.get(req.params.counsellorId) || [];
  res.json(list);
});

// DELETE a saved school
app.delete('/api/save-school', (req, res) => {
  const { counsellorId, meetingId } = req.body;
  const list = (savedSchools.get(counsellorId) || []).filter(s => s.meetingId !== meetingId);
  savedSchools.set(counsellorId, list);
  res.json({ success: true });
});

// END session
app.post('/api/end-room', (req, res) => {
  const room = rooms.get(req.body.meetingId);
  if (room) room.status = 'ended';
  res.json({ success: true });
});

app.get('/api/rooms', (req, res) => res.json(Array.from(rooms.values())));
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.listen(PORT, () => {
  console.log(`\n🚀 MyPeegu Counselling Backend`);
  console.log(`📡 http://localhost:${PORT}`);
  console.log(`🔗 LiveKit: ${LIVEKIT_URL}\n`);
});
