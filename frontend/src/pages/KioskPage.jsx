import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  ParticipantTile,
  RoomAudioRenderer,
  useTracks,
  useLocalParticipant,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track } from "livekit-client";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  MonitorOff,
  Smile,
  Hand,
  MoreHorizontal,
  GraduationCap,
  School,
  Copy,
  Check,
  Loader2,
  UserCheck,
  Timer,
  Maximize2,
  Minimize2,
  MessageSquare,
  Users,
  Settings,
} from "lucide-react";
import { SERVER_URL } from "../utils/constants";
import { formatTime } from "../utils/helpers";
import { useTimer } from "../hooks/useTimer";
import { useCopy } from "../hooks/useCopy";
import { createRoom, getVideoToken } from "../utils/api";

const STORAGE_KEY = "mypeegu_kiosk_session";

/* ══════════════════════════════════════════════════════════════
   ROOT — directly open video room, no form
══════════════════════════════════════════════════════════════ */
export default function KioskPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        /* ── 1. Try restoring saved session (< 10 h) ── */
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const { schoolName, meetingId, createdAt } = JSON.parse(raw);
          const TEN_H = 10 * 60 * 60 * 1000;
          if (
            schoolName &&
            meetingId &&
            Date.now() - new Date(createdAt).getTime() < TEN_H
          ) {
            const data = await getVideoToken(
              meetingId,
              `Student:${schoolName}`,
            );
            setSession({ token: data.token, meetingId, schoolName });
            setBooting(false);
            return;
          }
          localStorage.removeItem(STORAGE_KEY);
        }

        /* ── 2. No saved session → auto-create a new room ── */
        const schoolLabel = "School Kiosk";
        const room = await createRoom(schoolLabel, "");
        const auth = await getVideoToken(
          room.meetingId,
          `Student:${schoolLabel}`,
        );
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            schoolName: schoolLabel,
            meetingId: room.meetingId,
            createdAt: new Date().toISOString(),
          }),
        );
        setSession({
          token: auth.token,
          meetingId: room.meetingId,
          schoolName: schoolLabel,
        });
      } catch (e) {
        setError(e.message || "Could not connect. Please check server.");
      }
      setBooting(false);
    })();
  }, []);

  const handleLeave = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    navigate("/");
  };

  /* ── Loading splash ── */
  if (booting) {
    return (
      <div className="w-screen h-screen bg-white flex flex-col items-center justify-center gap-4 font-sans">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg">
          <GraduationCap size={26} className="text-white" />
        </div>
        <Loader2 size={22} className="text-blue-500 animate-spin" />
        <p className="text-gray-400 text-sm">Setting up your session…</p>
      </div>
    );
  }

  /* ── Error state ── */
  if (error) {
    return (
      <div className="w-screen h-screen bg-white flex flex-col items-center justify-center gap-4 font-sans px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
          <GraduationCap size={26} className="text-red-400" />
        </div>
        <div>
          <div className="text-gray-700 font-semibold mb-1">
            Connection Error
          </div>
          <div className="text-gray-400 text-sm max-w-xs">{error}</div>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  /* ── Session ready → straight to room ── */
  return <KioskRoom session={session} onLeave={handleLeave} />;
}

/* ══════════════════════════════════════════════════════════════
   KIOSK ROOM — full screen, white theme
══════════════════════════════════════════════════════════════ */
function KioskRoom({ session, onLeave }) {
  const { token, meetingId, schoolName } = session;
  const elapsed = useTimer();
  const { copied, copy } = useCopy();
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFS = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  return (
    <div className="w-screen h-screen bg-[#f5f6fa] flex flex-col font-sans overflow-hidden">
      {/* ── TOP NAV — white, MyPeegu style ── */}
      <header className="h-14 bg-white border-b border-gray-100 shadow-sm flex items-center px-5 gap-3 flex-shrink-0 z-20">
        {/* Left */}
        <div className="flex items-center gap-2.5 flex-1">
          <div className="w-px h-4 bg-gray-200" />

          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-500 text-[10px] font-black tracking-widest">
              LIVE
            </span>
          </div>

          <div className="w-px h-4 bg-gray-200" />

          {/* Room ID — click to copy, share this with counsellor */}
          <button
            onClick={() => copy(meetingId)}
            className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 hover:border-blue-200 transition-all group"
            title="Click to copy & share with counsellor"
          >
            <span className="text-gray-400 text-[10px]">Room ID:</span>
            <span className="text-gray-700 text-xs font-mono font-bold tracking-wider">
              {meetingId}
            </span>
            {copied ? (
              <Check size={10} className="text-green-500" />
            ) : (
              <Copy
                size={10}
                className="text-gray-300 group-hover:text-blue-500 transition-colors"
              />
            )}
          </button>

          {/* School name badge */}
          <span className="flex items-center gap-1.5 text-gray-500 text-xs bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1.5">
            <School size={11} className="text-blue-500" />
            {schoolName}
          </span>
        </div>

        {/* Center — Timer */}
        <div className="flex-1 flex items-center justify-center gap-2">
          <Timer size={13} className="text-gray-300" />
          <span className="text-gray-700 font-bold text-base tracking-[3px] tabular-nums">
            {formatTime(elapsed)}
          </span>
        </div>

        {/* Right — fullscreen */}
        <div className="flex-1 flex items-center justify-end">
          <button
            onClick={toggleFS}
            className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all"
          >
            {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </header>

      {/* ── VIDEO AREA ── */}
      <div className="flex-1 relative overflow-hidden">
        <LiveKitRoom
          video={true}
          audio={true}
          token={token}
          serverUrl={SERVER_URL}
          data-lk-theme="default"
          style={{ width: "100%", height: "100%" }}
          onDisconnected={onLeave}
        >
          <KioskVideoLayout onLeave={onLeave} meetingId={meetingId} />
          <RoomAudioRenderer />
        </LiveKitRoom>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   VIDEO LAYOUT — inside LiveKitRoom
══════════════════════════════════════════════════════════════ */
function KioskVideoLayout({ onLeave, meetingId }) {
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } =
    useLocalParticipant();
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const moreRef = useRef(null);

  const tracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false },
  );

  const remoteTracks = tracks.filter((t) => !t.participant?.isLocal);
  const localTrack = tracks.find((t) => t.participant?.isLocal);
  const mainTrack = remoteTracks[0];
  const hasRemote = remoteTracks.length > 0;

  const toggleMic = () =>
    localParticipant?.setMicrophoneEnabled(!isMicrophoneEnabled);
  const toggleCam = () => localParticipant?.setCameraEnabled(!isCameraEnabled);
  const toggleScreen = async () => {
    try {
      await localParticipant?.setScreenShareEnabled(!isScreenSharing);
      setIsScreenSharing((s) => !s);
    } catch {}
  };

  useEffect(() => {
    const handler = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target))
        setShowMore(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-[#f5f6fa]">
      <style>{`
  .lk-participant-tile { 
    width: 100% !important; 
    height: 100% !important; 
  }

  .lk-video-conference { 
    width: 100% !important; 
    height: 100% !important; 
  }

  /* Hide participant name */
  .lk-participant-metadata,
  .lk-participant-name,
  .lk-focus-toggle-button {
    display: none !important;
  }
`}</style>

      {/* MAIN VIDEO */}
      <div className="flex-1 relative overflow-hidden">
        {mainTrack ? (
          <div className="w-full h-full overflow-hidden">
            <ParticipantTile trackRef={mainTrack} />
          </div>
        ) : (
          /* ── Waiting screen — full light theme ── */
          <div className="w-full h-full flex flex-col items-center justify-center gap-5 bg-[#f5f6fa]">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full bg-white border-2 border-gray-100 shadow-md flex items-center justify-center">
              <UserCheck size={34} className="text-blue-300" />
            </div>

            <div className="text-center">
              <div className="text-gray-600 text-lg font-semibold mb-1">
                Waiting for counsellor to join…
              </div>
              <div className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
                Share the Room ID from the top bar with your counsellor to start
                the session
              </div>
            </div>

            {/* Animated dots */}
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-blue-300"
                  style={{
                    animation: `dotbounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
            <style>{`
              @keyframes dotbounce {
                0%,80%,100% { transform:translateY(0); opacity:.35; }
                40%         { transform:translateY(-6px); opacity:1; }
              }
            `}</style>
          </div>
        )}

        {/* Counsellor active label */}
        {hasRemote && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-white border border-green-100 shadow-sm text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-full z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Counsellor
          </div>
        )}

        {/* Self view — bottom left */}

        {localTrack && (
          <>
            <div className="absolute bottom-4 right-4 w-55 h-32 rounded-xl overflow-hidden border-2 border-blue-400 shadow-lg z-10 bg-white">
              <ParticipantTile trackRef={localTrack} disableSpeakingIndicator />
            </div>

            <div className="absolute bottom-[152px] right-4 bg-white/90 border border-gray-100 text-blue-600 text-[10px] font-semibold px-2.5 py-1 rounded-full z-10 shadow-sm">
              You (Student)
            </div>
          </>
        )}

        {/* Hand raised badge */}
        {handRaised && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-yellow-400 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">
            ✋ Hand Raised
          </div>
        )}
      </div>

      {/* ══ CONTROLS BAR — white, MyPeegu style ══ */}
      <div className="bg-white border-t border-gray-100 shadow-[0_-2px_12px_rgba(0,0,0,0.04)] flex-shrink-0 z-20">
        <div className="h-[72px] flex items-center justify-center gap-2 px-6">
          {/* Raise Hand */}
          <CtrlButton
            onClick={() => setHandRaised((h) => !h)}
            icon={<Hand size={19} />}
            label={handRaised ? "Lower" : "Raise"}
            variant={handRaised ? "active" : "default"}
          />

          <div className="w-px h-9 bg-gray-100 mx-1" />

          {/* End Call */}
          <button
            onClick={onLeave}
            className="flex flex-col items-center gap-0.5 px-5 py-2 rounded-2xl bg-red-500 hover:bg-red-600 text-white transition-all shadow-sm"
          >
            <PhoneOff size={19} />
            <span className="text-[10px] font-semibold">End Call</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Reusable control button ── */
function CtrlButton({ onClick, icon, label, variant = "default" }) {
  const styles = {
    default:
      "bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-blue-600 border border-gray-100 hover:border-blue-100",
    danger: "bg-red-50  text-red-500  hover:bg-red-100  border border-red-100",
    active: "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100",
  };
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-2xl transition-all ${styles[variant]}`}
    >
      {icon}
      <span className="text-[10px] font-semibold">{label}</span>
    </button>
  );
}
