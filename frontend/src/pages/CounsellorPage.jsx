import React, { useState, useEffect, useRef } from 'react';
import {
  LiveKitRoom, RoomAudioRenderer,
  useTracks, useLocalParticipant, ParticipantTile,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track } from 'livekit-client';
import { SERVER_URL } from '../utils/constants';
import { formatTime, formatClock } from '../utils/helpers';
import { useTimer } from '../hooks/useTimer';
import { getVideoToken } from '../utils/api';

import {
  Mic, MicOff, Video, VideoOff, MonitorUp,
  MoreVertical, PhoneOff, Activity, User,
  PanelRightOpen, PanelRightClose,
  ChevronDown, ChevronUp, LayoutDashboard,
  GraduationCap, UserCheck, Loader2,
  Maximize2, Minimize2, Brain, BookOpen, TrendingUp,
} from 'lucide-react';

export default function CounsellorPage() {
  const [session, setSession] = useState(null);
  if (session) return <CounsellorRoom session={session} onLeave={() => setSession(null)} />;
  return <PreJoinScreen onJoin={setSession} />;
}

/* ─── PRE-JOIN ─────────────────────────────────────────────────────────── */
function PreJoinScreen({ onJoin }) {
  const [schoolName, setSchoolName]   = useState('Delhi Public School, Indore');
  const [studentName, setStudentName] = useState('Rohit Kumar');
  const [meetingId, setMeetingId]     = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const videoRef  = useRef(null);
  const streamRef = useRef(null);

  // Start camera preview on mount
  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: true, audio: false })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {/* camera not available or denied */});
    return () => streamRef.current?.getTracks().forEach(t => t.stop());
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!meetingId.trim()) return;
    // Stop preview stream — LiveKit will take over
    streamRef.current?.getTracks().forEach(t => t.stop());
    setLoading(true); setError('');
    try {
      const data = await getVideoToken(meetingId.trim(), `Counsellor:Priya_Sharma`);
      onJoin({ token: data.token, meetingId: meetingId.trim(), counsellorName: 'Priya Sharma', studentName, schoolName });
    } catch (err) {
      setError(err.message || 'Could not connect. Check server.');
    } finally { setLoading(false); }
  };

  return (
    <div className="flex w-screen h-screen bg-[#f5f6fa] font-sans overflow-hidden">
      {/* Left: Camera preview */}
      <div className="flex-1 flex flex-col p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2 bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
            <GraduationCap size={13} /> MyPeegu
          </div>
          <span className="text-xs text-gray-400 bg-white border border-gray-100 px-3 py-1.5 rounded-lg">Counsellor Portal</span>
        </div>
        <div className="flex-1 bg-[#1a1f2e] rounded-2xl flex items-center justify-center relative overflow-hidden shadow-lg">
          {/* Live camera preview */}
          <video
            ref={videoRef}
            autoPlay muted playsInline
            className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            style={{ transform: 'scaleX(-1)' }}
          />
          {/* Overlay when no camera */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
            <UserCheck size={52} className="text-slate-400 opacity-20" />
            <p className="text-slate-300 text-sm opacity-20">Camera preview</p>
          </div>
          {/* Bottom label */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 text-xs font-bold text-white bg-black/50 backdrop-blur-md rounded-lg flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            You (Counsellor)
          </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-[320px] bg-white border-l border-gray-100 flex flex-col shrink-0">
        <div className="p-5 bg-blue-600">
          <div className="inline-flex items-center gap-1 px-2 py-1 mb-3 text-[10px] font-bold text-blue-600 bg-white rounded-lg">
            <GraduationCap size={9} /> myPeegu Virtual
          </div>
          <h2 className="text-lg font-extrabold text-white">Add School</h2>
          <p className="mt-1 text-xs text-blue-100">Enter the Room ID from the student kiosk screen.</p>
        </div>
        <form onSubmit={handleStart} className="p-5 flex flex-col flex-1 gap-3">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-red-600 bg-red-50 rounded-xl border border-red-100">{error}</div>
          )}
          <div>
            <label className="block mb-1 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Meeting ID *</label>
            <input
              className="w-full p-2.5 font-mono text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
              value={meetingId}
              onChange={e => setMeetingId(e.target.value)}
              placeholder="e.g. xyz-123-abc"
              autoFocus required
            />
            <p className="mt-1 text-[10px] text-gray-400">Copy this from the student's kiosk screen</p>
          </div>
          <div>
            <label className="block mb-1 text-[10px] font-bold text-gray-500 uppercase tracking-widest">School Name</label>
            <input
              className="w-full p-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
              value={schoolName}
              onChange={e => setSchoolName(e.target.value)}
              required
            />
          </div>
          <div className="mt-auto pt-3">
            <button
              type="submit" disabled={loading || !meetingId.trim()}
              className="w-full p-3 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-md disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={14} className="animate-spin" />Connecting…</> : '▶ Start Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── COUNSELLOR ROOM ──────────────────────────────────────────────────── */
function CounsellorRoom({ session, onLeave }) {
  const { token, studentName, schoolName } = session;
  const elapsed = useTimer();

  const [isRightOpen,  setIsRightOpen]  = useState(false);
  const [isBottomOpen, setIsBottomOpen] = useState(false);
  const [fullscreen,   setFullscreen]   = useState(false);
  const [activeCepra,  setActiveCepra]  = useState('E');
  const [mood,         setMood]         = useState(4);
  const [logs,         setLogs]         = useState([]);

  const addLog = (e) => setLogs(p => [{ time: formatTime(elapsed), event: e }, ...p]);

  const toggleFS = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); setFullscreen(true); }
    else { document.exitFullscreen(); setFullscreen(false); }
  };

  return (
    <div className="flex w-screen h-screen bg-[#f5f6fa] font-sans overflow-hidden">

      {/* ── MAIN ── */}
      <main className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">

        {/* TOP BAR */}
        <header className="h-12 flex items-center justify-between px-4 bg-white border-b border-gray-100 shadow-sm shrink-0 z-10">
          <div className="flex items-center gap-1.5 text-xs text-gray-600 font-semibold bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            {schoolName}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400">{formatClock(new Date())}</span>
            <button onClick={toggleFS}
              className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
              {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
            <button onClick={() => setIsRightOpen(o => !o)}
              className={`p-1.5 rounded-lg border transition-all ${isRightOpen ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}>
              {isRightOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
            </button>
          </div>
        </header>

        {/* ✅ FIX: LiveKitRoom wrapper added here so useTracks / useLocalParticipant work */}
        <div className="flex-1 min-h-[400px] p-2.5 overflow-hidden">
          <LiveKitRoom
            video={true}
            audio={true}
            token={token}
            serverUrl={SERVER_URL}
            data-lk-theme="default"
            style={{ width: '100%', height: '100%' }}
            onDisconnected={onLeave}
          >
            <CounsellorVideoLayout
              studentName={studentName}
              onLeave={onLeave}
              isBottomOpen={isBottomOpen}
              setIsBottomOpen={setIsBottomOpen}
            />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </div>

        {/* BOTTOM TRACKING */}
        <div className={`bg-white border-t border-gray-100 shrink-0 transition-all duration-300 overflow-hidden ${isBottomOpen ? 'h-[260px]' : 'h-0'}`}>
          <div className="h-full overflow-y-auto px-5 py-3">

            {/* AI bar */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-100 rounded-xl flex-1 mr-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shrink-0" />
                <span className="text-xs font-bold text-blue-700">Peegu AI listening</span>
                <span className="text-xs text-gray-400">— tap any signal to log it.</span>
              </div>
              <div className="text-right text-[9px] font-bold text-gray-400 uppercase tracking-wide leading-relaxed shrink-0">
                TAP TO LOG · UNDER 2 SEC<br />
                <span className="font-normal normal-case text-gray-300">Student never sees this</span>
              </div>
            </div>

            {/* CEPRA */}
            <div className="mb-3">
              <div className="text-[9px] font-bold tracking-widest text-gray-400 uppercase mb-1.5">CEPRA Phase — Tap to mark</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { id:'C', label:'Connect',  bg:'bg-teal-500',   ring:'ring-teal-200'   },
                  { id:'E', label:'Explore',  bg:'bg-blue-600',   ring:'ring-blue-200'   },
                  { id:'P', label:'Practise', bg:'bg-orange-500', ring:'ring-orange-200' },
                  { id:'R', label:'Reflect',  bg:'bg-purple-600', ring:'ring-purple-200' },
                  { id:'A', label:'Act',      bg:'bg-red-500',    ring:'ring-red-200'    },
                ].map(c => <CepraBtn key={c.id} {...c} active={activeCepra} set={setActiveCepra} />)}
              </div>
            </div>

            {/* Mood slider */}
            <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl mb-3">
              <span className="text-xs font-bold text-gray-500 shrink-0">Mood now</span>
              <input type="range" min="0" max="10" value={mood} onChange={e => setMood(e.target.value)}
                className="flex-1 accent-blue-600 cursor-pointer h-1.5 rounded-lg appearance-none" />
              <span className="text-lg font-black text-blue-600 w-6 text-right tabular-nums">{mood}</span>
            </div>

            {/* Signals + Events */}
            <div className="grid grid-cols-[1fr_160px] gap-3">
              <div>
                <div className="text-[9px] font-bold tracking-widest text-gray-400 uppercase mb-1.5">What You Are Observing — Student Signals</div>
                <div className="flex flex-wrap gap-1">
                  {[
                    ['Student worries','bg-yellow-400'],['Risk signal','bg-red-500'],['Breakthrough','bg-emerald-500'],
                    ['Long silence','bg-slate-400'],['Avoiding topic','bg-slate-400'],['Flat affect','bg-yellow-500'],
                    ['Highly engaged','bg-purple-500'],['New disclosure','bg-blue-500'],['Distracted','bg-slate-400'],
                    ['Resistant','bg-yellow-400'],['Act agreed','bg-emerald-500'],
                  ].map(([label, color]) => (
                    <button key={label} onClick={() => addLog(label)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all">
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${color}`} />{label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[9px] font-bold tracking-widest text-gray-400 uppercase mb-1.5">Session Events</div>
                <div className="flex flex-col gap-1">
                  {[['Tech issue','bg-slate-400'],['Student left room','bg-red-400'],['Activity done','bg-emerald-500'],['Needs follow-up','bg-blue-500']].map(([label, color]) => (
                    <button key={label} onClick={() => addLog(label)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all w-full">
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${color}`} />{label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── RIGHT PANEL ── */}
      <aside className={`bg-white border-l border-gray-100 flex flex-col shrink-0 transition-all duration-300 overflow-hidden ${isRightOpen ? 'w-[320px]' : 'w-0'}`}>
        <div className="flex items-center justify-between px-4 py-3 bg-blue-600 shrink-0 min-w-[320px]">
          <h3 className="font-bold text-white flex items-center gap-2 text-xs">
            <Activity size={13} className="text-blue-200" /> Student Details
          </h3>
          <button onClick={() => setIsRightOpen(false)} className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-blue-500 transition-colors">
            <PanelRightClose size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto min-w-[320px]">
          {/* Stats */}
          <div className="px-4 py-3 border-b border-gray-50">
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              <TrendingUp size={9} className="text-blue-500" /> Session Stats
            </div>
            <div className="flex flex-col gap-2">
              <StatRow label="Last mood"      val="4/10" />
              <StatRow label="Mood today"     val={`${mood}/10`} />
              <StatRow label="Last Act"       val={<span className="text-xs italic font-semibold text-gray-700">"Tell a friend…"</span>} />
              <StatRow label="Last Act done?" val={<span className="px-1.5 py-0.5 text-[9px] font-bold text-red-600 bg-red-50 rounded-full border border-red-100">Not completed</span>} />
              <StatRow label="COPE"           val="14 — avoidance" />
            </div>
            <div className="mt-2.5">
              <div className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Mood trend (S1–S4)</div>
              <div className="w-full h-1.5 bg-gradient-to-r from-red-400 via-yellow-400 to-yellow-400 rounded-full" />
            </div>
          </div>

          {/* AI insight */}
          <div className="px-4 py-3 border-b border-gray-50">
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              <Brain size={9} className="text-blue-500" /> AI Insight
            </div>
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1.5 text-[10px] font-bold text-blue-800">
                <div className="flex items-center justify-center w-4 h-4 text-[8px] text-white bg-blue-600 rounded-full font-black">AI</div>
                Peegu AI — session ready
              </div>
              <p className="text-[10px] leading-relaxed text-blue-700/90">
                Rohit's last 3 sessions show declining mood and no Act completion. Explore phase: stay with open questions. Watch for avoidance.
              </p>
            </div>
          </div>

          {/* Session log */}
          <div className="px-4 py-3">
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              <BookOpen size={9} className="text-blue-500" /> Session Log
              <span className="ml-auto text-[9px] font-medium text-gray-300 bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded-full normal-case">{logs.length} events</span>
            </div>
            {logs.length === 0 ? (
              <div className="py-4 text-[10px] italic text-center text-gray-300 bg-gray-50 rounded-xl">Tap any signal to begin logging</div>
            ) : logs.map((log, i) => (
              <div key={i} className="flex gap-2 py-1.5 text-[10px] border-b border-gray-50 last:border-0">
                <span className="font-mono text-gray-300 shrink-0">{log.time}</span>
                <span className="font-medium text-gray-600">{log.event}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

/* ─── VIDEO LAYOUT ─────────────────────────────────────────────────────── */
function CounsellorVideoLayout({ studentName, onLeave, isBottomOpen, setIsBottomOpen }) {
  const remoteTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: false }],
    { onlySubscribed: true }
  );
  const localTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false }
  );

  const remoteTrackList = remoteTracks.filter(t => !t.participant?.isLocal);
  const localTrack      = localTracks.find(t => t.participant?.isLocal);
  const mainTrack       = remoteTrackList[0];
  const hasRemote       = remoteTrackList.length > 0;

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-md" style={{ minHeight: 400 }}>
      <style>{`
        .lk-participant-tile { width:100%!important; height:100%!important; border-radius:0!important; }
        .lk-participant-tile video { object-fit:cover!important; width:100%!important; height:100%!important; }
        .lk-participant-name { display:none!important; }
        .lk-participant-metadata { display:none!important; }
      `}</style>

      {/* Student video — full area */}
      <div className={`absolute inset-0 flex items-center justify-center ${hasRemote ? 'bg-[#0f1117]' : 'bg-[#f0f2f5]'}`}>
        {mainTrack ? (
          <div className="w-full h-full"><ParticipantTile trackRef={mainTrack} /></div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-white border-2 border-gray-200 shadow-md flex items-center justify-center">
              <UserCheck size={40} className="text-blue-300" />
            </div>
            <div className="text-center">
              <div className="text-gray-600 text-base font-semibold mb-1">Waiting for student to join…</div>
              <div className="text-gray-400 text-sm">Student will appear here once they enter the session room</div>
            </div>
            <div className="flex items-center gap-1.5">
              {[0,1,2].map(i => (
                <span key={i} className="w-2 h-2 rounded-full bg-blue-300"
                  style={{ animation: `dotb 1.2s ease-in-out ${i*0.2}s infinite` }} />
              ))}
            </div>
            <style>{`@keyframes dotb{0%,80%,100%{transform:translateY(0);opacity:.35;}40%{transform:translateY(-6px);opacity:1;}}`}</style>
          </div>
        )}
      </div>

      {/* Counsellor PiP — bottom right */}
      <div className="absolute bottom-16 right-4 w-48 aspect-video bg-slate-800 rounded-xl overflow-hidden shadow-2xl border-2 border-white/10 z-10">
        {localTrack
          ? <ParticipantTile trackRef={localTrack} disableSpeakingIndicator />
          : <div className="flex items-center justify-center h-full opacity-30"><User size={24} className="text-blue-400" /></div>
        }
      </div>

      {/* Controls */}
      <div className="absolute bottom-0 left-0 right-0 px-4 py-3.5 bg-gradient-to-t from-black/65 via-black/20 to-transparent flex justify-center items-center z-20">
        <MeetControls onLeave={onLeave} />
        <button onClick={() => setIsBottomOpen(o => !o)}
          className="absolute right-4 flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full transition-all">
          <LayoutDashboard size={12} />
          {isBottomOpen ? 'Hide Tracking' : 'Show Tracking'}
          {isBottomOpen ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
        </button>
      </div>
    </div>
  );
}

/* ─── MEET CONTROLS ─────────────────────────────────────────────────────── */
function MeetControls({ onLeave }) {
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } = useLocalParticipant();
  const toggleMic = () => localParticipant?.setMicrophoneEnabled(!isMicrophoneEnabled);
  const toggleCam = () => localParticipant?.setCameraEnabled(!isCameraEnabled);

  return (
    <div className="flex items-center gap-2">
      <MeetBtn onClick={toggleMic} danger={!isMicrophoneEnabled}>
        {isMicrophoneEnabled ? <Mic size={18} /> : <MicOff size={18} />}
      </MeetBtn>
      <MeetBtn onClick={toggleCam} danger={!isCameraEnabled}>
        {isCameraEnabled ? <Video size={18} /> : <VideoOff size={18} />}
      </MeetBtn>
      <MeetBtn><MonitorUp size={18} /></MeetBtn>
      <MeetBtn><MoreVertical size={18} /></MeetBtn>
      <button onClick={onLeave}
        className="flex items-center justify-center w-12 h-10 ml-1 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg">
        <PhoneOff size={18} />
      </button>
    </div>
  );
}

function MeetBtn({ onClick, danger = false, children }) {
  return (
    <button onClick={onClick}
      className={`flex items-center justify-center w-10 h-10 rounded-full transition-all shadow-md ${danger ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-[#3c4043] hover:bg-slate-600 text-white'}`}>
      {children}
    </button>
  );
}

/* ─── HELPERS ───────────────────────────────────────────────────────────── */
function CepraBtn({ id, label, bg, ring, active, set }) {
  const isActive = active === id;
  return (
    <button onClick={() => set(id)}
      className={`flex flex-col items-center justify-center py-2.5 rounded-xl border-2 transition-all duration-200 ${
        isActive ? `${bg} border-transparent text-white shadow-md ring-2 ${ring}` : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
      }`}>
      <div className="text-base font-black leading-none">{id}</div>
      <div className="text-[8px] uppercase tracking-wider font-bold mt-0.5 opacity-90">{label}</div>
    </button>
  );
}

function StatRow({ label, val }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-[10px] font-medium text-gray-400 shrink-0">{label}</span>
      <div className="text-[10px] font-semibold text-right text-gray-700">{val}</div>
    </div>
  );
}