import React, { useState, useRef, useEffect } from 'react';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Monitor, Settings, Users, MessageCircle, Maximize2 } from 'lucide-react';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { users } from '../../data/users';

type CallStatus = 'idle' | 'calling' | 'in-call' | 'ended';

export const VideoCallPage: React.FC = () => {
  const { user } = useAuth();
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatMessages, setChatMessages] = useState<{from: string; text: string}[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const contacts = users.filter(u => u.id !== user?.id).slice(0, 6);
  const callee = contacts.find(c => c.id === selectedContact);

  useEffect(() => {
    if (callStatus === 'in-call') {
      timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (callStatus === 'idle') setCallDuration(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callStatus]);

  const formatDuration = (s: number) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const startCall = () => {
    if (!selectedContact) return;
    setCallStatus('calling');
    setTimeout(() => setCallStatus('in-call'), 2000);
  };

  const endCall = () => {
    setCallStatus('ended');
    setTimeout(() => setCallStatus('idle'), 1500);
  };

  const sendChat = () => {
    if (!chatMsg.trim()) return;
    setChatMessages(p => [...p, { from: user?.name || 'You', text: chatMsg }]);
    setChatMsg('');
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Video Calls</h1>
        <p className="text-gray-600">Connect face-to-face with your network</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Contacts list */}
        <Card className="lg:col-span-1">
          <div className="px-4 py-3 border-b border-gray-200">
            <h2 className="text-sm font-semibold text-gray-900">Contacts</h2>
          </div>
          <CardBody className="p-2 space-y-1">
            {contacts.map(c => (
              <button key={c.id} onClick={() => setSelectedContact(c.id)}
                className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors ${selectedContact === c.id ? 'bg-primary-50' : 'hover:bg-gray-50'}`}>
                <Avatar src={c.avatarUrl} alt={c.name} size="sm" status={c.isOnline ? 'online' : 'offline'}/>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{c.role}</p>
                </div>
              </button>
            ))}
          </CardBody>
        </Card>

        {/* Main video area */}
        <div className="lg:col-span-3 space-y-4">
          {/* Video windows */}
          <div className="relative bg-gray-900 rounded-xl overflow-hidden" style={{minHeight: '400px'}}>
            {/* Remote video (main) */}
            <div className="w-full h-full flex items-center justify-center" style={{minHeight:'400px'}}>
              {callStatus === 'in-call' ? (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  {callee && (
                    <div className="text-center">
                      <Avatar src={callee.avatarUrl} alt={callee.name} size="xl" className="mx-auto mb-3"/>
                      <p className="text-white font-medium">{callee.name}</p>
                      <p className="text-gray-400 text-sm mt-1">{videoEnabled ? 'Camera on' : 'Camera off'}</p>
                    </div>
                  )}
                </div>
              ) : callStatus === 'calling' ? (
                <div className="text-center">
                  {callee && <Avatar src={callee.avatarUrl} alt={callee.name} size="xl" className="mx-auto mb-4 ring-4 ring-primary-400 ring-offset-4 ring-offset-gray-900 animate-pulse"/>}
                  <p className="text-white text-lg font-medium">Calling {callee?.name}...</p>
                  <p className="text-gray-400 text-sm mt-1">Waiting for response</p>
                </div>
              ) : callStatus === 'ended' ? (
                <div className="text-center">
                  <p className="text-white text-lg">Call ended</p>
                  <p className="text-gray-400 text-sm mt-1">Duration: {formatDuration(callDuration)}</p>
                </div>
              ) : (
                <div className="text-center">
                  <Video size={64} className="text-gray-600 mx-auto mb-4"/>
                  <p className="text-gray-400 text-lg">{selectedContact ? `Ready to call ${callee?.name}` : 'Select a contact to start a call'}</p>
                </div>
              )}
            </div>

            {/* Self preview (picture-in-picture) */}
            {(callStatus === 'in-call' || callStatus === 'calling') && (
              <div className="absolute bottom-4 right-4 w-32 h-24 bg-gray-700 rounded-lg border-2 border-gray-500 flex items-center justify-center overflow-hidden">
                {videoEnabled ? (
                  <div className="w-full h-full bg-gradient-to-br from-primary-800 to-primary-900 flex items-center justify-center">
                    <Avatar src={user.avatarUrl} alt={user.name} size="md"/>
                  </div>
                ) : (
                  <VideoOff size={24} className="text-gray-400"/>
                )}
              </div>
            )}

            {/* Call duration */}
            {callStatus === 'in-call' && (
              <div className="absolute top-4 left-4 bg-black/60 rounded-full px-3 py-1 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"/>
                <span className="text-white text-sm font-mono">{formatDuration(callDuration)}</span>
              </div>
            )}

            {/* Screen share indicator */}
            {screenSharing && (
              <div className="absolute top-4 right-4 bg-blue-600/80 rounded-full px-3 py-1">
                <span className="text-white text-xs">Screen Sharing</span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between bg-gray-100 rounded-xl p-3">
            <div className="flex gap-2">
              <Button variant={audioEnabled ? 'outline' : 'error'} size="sm"
                className="rounded-full w-10 h-10 p-0" onClick={() => setAudioEnabled(p => !p)}>
                {audioEnabled ? <Mic size={18}/> : <MicOff size={18}/>}
              </Button>
              <Button variant={videoEnabled ? 'outline' : 'error'} size="sm"
                className="rounded-full w-10 h-10 p-0" onClick={() => setVideoEnabled(p => !p)}>
                {videoEnabled ? <Video size={18}/> : <VideoOff size={18}/>}
              </Button>
              <Button variant={screenSharing ? 'secondary' : 'outline'} size="sm"
                className="rounded-full w-10 h-10 p-0" onClick={() => setScreenSharing(p => !p)}>
                <Monitor size={18}/>
              </Button>
            </div>

            <div className="flex gap-2">
              {callStatus === 'idle' && (
                <Button onClick={startCall} disabled={!selectedContact} leftIcon={<Phone size={18}/>} className="bg-green-500 hover:bg-green-600 text-white">
                  Start Call
                </Button>
              )}
              {(callStatus === 'calling' || callStatus === 'in-call') && (
                <Button onClick={endCall} variant="error" leftIcon={<PhoneOff size={18}/>}>
                  End Call
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="rounded-full w-10 h-10 p-0" onClick={() => setShowChat(p => !p)}>
                <MessageCircle size={18}/>
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full w-10 h-10 p-0">
                <Settings size={18}/>
              </Button>
            </div>
          </div>

          {/* In-call chat */}
          {showChat && callStatus === 'in-call' && (
            <Card>
              <div className="px-4 py-2 border-b border-gray-200 text-sm font-medium text-gray-700">In-call Chat</div>
              <CardBody className="space-y-2 max-h-48 overflow-y-auto">
                {chatMessages.length === 0 && <p className="text-xs text-gray-400 text-center">No messages yet</p>}
                {chatMessages.map((m, i) => (
                  <div key={i} className="text-sm"><span className="font-medium text-primary-700">{m.from}: </span><span className="text-gray-700">{m.text}</span></div>
                ))}
              </CardBody>
              <div className="px-4 py-2 border-t border-gray-200 flex gap-2">
                <input className="flex-1 border border-gray-300 rounded-md px-3 py-1 text-sm" placeholder="Type a message..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()}/>
                <Button size="sm" onClick={sendChat}>Send</Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
