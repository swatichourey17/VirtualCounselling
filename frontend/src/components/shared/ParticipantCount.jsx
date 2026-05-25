import { useParticipants } from '@livekit/components-react';
export default function ParticipantCount() {
  const p = useParticipants();
  return p.length + 1;
}
