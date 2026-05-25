import { BACKEND } from './constants';

export async function createRoom(schoolName, studentName) {
  const r = await fetch(`${BACKEND}/api/create-room`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ schoolName, studentName }),
  });
  if (!r.ok) throw new Error('Failed to create room');
  return r.json();
}

export async function validateRoom(meetingId) {
  const r = await fetch(`${BACKEND}/api/room/${meetingId}`);
  if (!r.ok) return null;
  return r.json();
}

export async function getVideoToken(roomName, participantName) {
  const r = await fetch(`${BACKEND}/api/get-video-token`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomName, participantName }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Token failed');
  return data;
}

export async function saveSchool(counsellorId, schoolName, meetingId) {
  const r = await fetch(`${BACKEND}/api/save-school`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ counsellorId, schoolName, meetingId }),
  });
  return r.json();
}

export async function getSavedSchools(counsellorId) {
  const r = await fetch(`${BACKEND}/api/saved-schools/${counsellorId}`);
  return r.json();
}

export async function deleteSavedSchool(counsellorId, meetingId) {
  const r = await fetch(`${BACKEND}/api/save-school`, {
    method: 'DELETE', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ counsellorId, meetingId }),
  });
  return r.json();
}

export async function endRoom(meetingId) {
  await fetch(`${BACKEND}/api/end-room`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ meetingId }),
  });
}
