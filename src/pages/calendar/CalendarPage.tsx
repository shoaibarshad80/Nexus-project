import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Check, X, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import {
  getMeetingsForUser, getSlotsForUser, addSlot,
  meetingRequests, createMeetingRequest, availabilitySlots
} from '../../data/calendar';
import { findUserById } from '../../data/users';
import { Meeting, AvailabilitySlot } from '../../types';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date(2025, 3, 1)); // April 2025
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [mySlots, setMySlots] = useState<AvailabilitySlot[]>([]);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [newSlotTime, setNewSlotTime] = useState({ start: '09:00', end: '09:30' });
  const [requestForm, setRequestForm] = useState({ title: '', description: '', slotId: '' });
  const [activeTab, setActiveTab] = useState<'calendar'|'requests'|'availability'>('calendar');

  useEffect(() => {
    if (user) {
      setMeetings(getMeetingsForUser(user.id));
      setMySlots(getSlotsForUser(user.id));
    }
  }, [user]);

  if (!user) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const toISO = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const hasMeeting = (day: number) =>
    meetings.some(m => m.date === toISO(year, month, day));

  const handleDayClick = (day: number) => {
    setSelectedDate(toISO(year, month, day));
    setShowAddSlot(false);
  };

  const dayMeetings = selectedDate ? meetings.filter(m => m.date === selectedDate) : [];

  const handleAddSlot = () => {
    if (!selectedDate) return;
    const slot = addSlot({ userId: user.id, date: selectedDate, startTime: newSlotTime.start, endTime: newSlotTime.end, isBooked: false });
    setMySlots([...mySlots, slot]);
    setShowAddSlot(false);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'upcoming') return <Badge variant="primary">Upcoming</Badge>;
    if (status === 'completed') return <Badge variant="success">Completed</Badge>;
    return <Badge variant="error">Cancelled</Badge>;
  };

  const myRequests = meetingRequests.filter(r => r.requesterId === user.id || r.recipientId === user.id);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meeting Scheduler</h1>
          <p className="text-gray-600">Manage your availability and meeting requests</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowRequestModal(true)} leftIcon={<Plus size={16}/>}>
            Request Meeting
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {(['calendar','requests','availability'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${activeTab === tab ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">{MONTHS[month]} {year}</h2>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={prevMonth}><ChevronLeft size={18}/></Button>
                  <Button variant="ghost" size="sm" onClick={nextMonth}><ChevronRight size={18}/></Button>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map(d => <div key={d} className="text-center text-xs font-medium text-gray-500 py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const iso = toISO(year, month, day);
                  const isSelected = selectedDate === iso;
                  const hasEvt = hasMeeting(day);
                  const isToday = iso === '2025-04-10';
                  return (
                    <button key={day} onClick={() => handleDayClick(day)}
                      className={`relative p-2 rounded-lg text-sm font-medium text-center transition-all ${isSelected ? 'bg-primary-600 text-white' : isToday ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100 text-gray-700'}`}>
                      {day}
                      {hasEvt && <span className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-primary-500'}`} />}
                    </button>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          {/* Day Detail */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                {selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Select a day'}
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              {selectedDate && (
                <>
                  {dayMeetings.length === 0 && <p className="text-sm text-gray-500">No meetings scheduled.</p>}
                  {dayMeetings.map(m => {
                    const partner = m.participants.find(p => p !== user.id);
                    const partnerUser = partner ? findUserById(partner) : null;
                    return (
                      <div key={m.id} className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900">{m.title}</span>
                          {getStatusBadge(m.status)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock size={12}/> {m.startTime} – {m.endTime}
                        </div>
                        {partnerUser && (
                          <div className="flex items-center gap-2 mt-2">
                            <Avatar src={partnerUser.avatarUrl} alt={partnerUser.name} size="xs"/>
                            <span className="text-xs text-gray-600">{partnerUser.name}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <Button variant="outline" size="sm" fullWidth onClick={() => setShowAddSlot(!showAddSlot)} leftIcon={<Plus size={14}/>}>
                    Add Availability Slot
                  </Button>
                  {showAddSlot && (
                    <div className="p-3 border border-primary-200 bg-primary-50 rounded-lg space-y-2">
                      <div className="flex gap-2">
                        <Input label="Start" type="time" value={newSlotTime.start} onChange={e => setNewSlotTime(p => ({...p, start: e.target.value}))} className="flex-1"/>
                        <Input label="End" type="time" value={newSlotTime.end} onChange={e => setNewSlotTime(p => ({...p, end: e.target.value}))} className="flex-1"/>
                      </div>
                      <Button size="sm" fullWidth onClick={handleAddSlot}>Save Slot</Button>
                    </div>
                  )}
                </>
              )}
              {!selectedDate && <p className="text-sm text-gray-400 text-center py-8">Click a day to view meetings and add slots.</p>}
            </CardBody>
          </Card>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-4">
          {myRequests.length === 0 && <Card><CardBody><p className="text-gray-500 text-center py-8">No meeting requests yet.</p></CardBody></Card>}
          {myRequests.map(req => {
            const other = req.requesterId === user.id ? req.recipientId : req.requesterId;
            const otherUser = findUserById(other);
            const isIncoming = req.recipientId === user.id;
            return (
              <Card key={req.id}>
                <CardBody className="flex items-start gap-4">
                  {otherUser && <Avatar src={otherUser.avatarUrl} alt={otherUser.name} size="md"/>}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{req.title}</span>
                      <Badge variant={req.status === 'accepted' ? 'success' : req.status === 'declined' ? 'error' : 'warning'}>
                        {req.status}
                      </Badge>
                      {isIncoming && <Badge variant="gray" size="sm">Incoming</Badge>}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{req.description}</p>
                    {otherUser && <p className="text-xs text-gray-500 mt-1">with {otherUser.name}</p>}
                    {isIncoming && req.status === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" leftIcon={<Check size={14}/>}>Accept</Button>
                        <Button size="sm" variant="outline" leftIcon={<X size={14}/>}>Decline</Button>
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === 'availability' && (
        <Card>
          <CardHeader><h2 className="text-lg font-medium text-gray-900">My Availability Slots</h2></CardHeader>
          <CardBody>
            {mySlots.length === 0 && <p className="text-gray-500 text-center py-8">No slots added yet. Select a day on the calendar to add slots.</p>}
            <div className="space-y-2">
              {mySlots.map(slot => (
                <div key={slot.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Calendar size={16} className="text-primary-600"/>
                    <span className="text-sm text-gray-700">{slot.date}</span>
                    <span className="text-sm text-gray-500">{slot.startTime} – {slot.endTime}</span>
                  </div>
                  <Badge variant={slot.isBooked ? 'error' : 'success'}>{slot.isBooked ? 'Booked' : 'Available'}</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Request Meeting Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Request a Meeting</h2>
              <button onClick={() => setShowRequestModal(false)}><X size={20}/></button>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input label="Meeting Title" placeholder="e.g. Investment Discussion" value={requestForm.title} onChange={e => setRequestForm(p => ({...p, title: e.target.value}))}/>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="w-full border border-gray-300 rounded-md p-2 text-sm" rows={3} placeholder="Briefly describe the purpose..." value={requestForm.description} onChange={e => setRequestForm(p => ({...p, description: e.target.value}))}/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Available Slot</label>
                <select className="w-full border border-gray-300 rounded-md p-2 text-sm" value={requestForm.slotId} onChange={e => setRequestForm(p => ({...p, slotId: e.target.value}))}>
                  <option value="">Select a slot...</option>
                  {availabilitySlots.filter(s => s.userId !== user.id && !s.isBooked).map(s => {
                    const owner = findUserById(s.userId);
                    return <option key={s.id} value={s.id}>{owner?.name} — {s.date} {s.startTime}–{s.endTime}</option>;
                  })}
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowRequestModal(false)}>Cancel</Button>
                <Button onClick={() => {
                  if (requestForm.slotId && requestForm.title) {
                    const slot = availabilitySlots.find(s => s.id === requestForm.slotId)!;
                    createMeetingRequest({ requesterId: user.id, recipientId: slot.userId, slotId: requestForm.slotId, title: requestForm.title, description: requestForm.description, status: 'pending' });
                    setShowRequestModal(false);
                    setRequestForm({ title: '', description: '', slotId: '' });
                  }
                }}>Send Request</Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};
