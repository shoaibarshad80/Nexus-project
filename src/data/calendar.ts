import { AvailabilitySlot, MeetingRequest, Meeting } from '../types';

export const availabilitySlots: AvailabilitySlot[] = [
  { id: 's1', userId: 'i1', date: '2025-04-14', startTime: '09:00', endTime: '09:30', isBooked: false },
  { id: 's2', userId: 'i1', date: '2025-04-14', startTime: '10:00', endTime: '10:30', isBooked: true },
  { id: 's3', userId: 'i1', date: '2025-04-15', startTime: '14:00', endTime: '14:30', isBooked: false },
  { id: 's4', userId: 'i2', date: '2025-04-14', startTime: '11:00', endTime: '11:30', isBooked: false },
  { id: 's5', userId: 'i2', date: '2025-04-16', startTime: '15:00', endTime: '15:30', isBooked: false },
  { id: 's6', userId: 'e1', date: '2025-04-14', startTime: '13:00', endTime: '13:30', isBooked: false },
  { id: 's7', userId: 'e1', date: '2025-04-15', startTime: '09:00', endTime: '09:30', isBooked: false },
];

export const meetingRequests: MeetingRequest[] = [
  {
    id: 'mr1', requesterId: 'e1', recipientId: 'i1', slotId: 's2',
    title: 'TechWave AI Investment Discussion',
    description: 'Would love to walk you through our latest traction and financials.',
    status: 'accepted', createdAt: '2025-04-10T08:00:00Z'
  },
  {
    id: 'mr2', requesterId: 'i3', recipientId: 'e3', slotId: 's5',
    title: 'HealthPulse Due Diligence Call',
    description: 'Following up on our initial conversation about the mental health platform.',
    status: 'pending', createdAt: '2025-04-11T10:00:00Z'
  },
];

export const meetings: Meeting[] = [
  {
    id: 'meet1', participants: ['e1', 'i1'],
    title: 'TechWave AI Investment Discussion',
    date: '2025-04-14', startTime: '10:00', endTime: '10:30',
    status: 'upcoming', meetingRequestId: 'mr1'
  },
  {
    id: 'meet2', participants: ['e3', 'i3'],
    title: 'HealthPulse — Intro Call',
    date: '2025-04-08', startTime: '15:00', endTime: '15:30',
    status: 'completed'
  },
  {
    id: 'meet3', participants: ['e2', 'i2'],
    title: 'GreenLife — Seed Round Review',
    date: '2025-04-20', startTime: '11:00', endTime: '11:30',
    status: 'upcoming'
  },
];

export const getMeetingsForUser = (userId: string): Meeting[] =>
  meetings.filter(m => m.participants.includes(userId));

export const getSlotsForUser = (userId: string): AvailabilitySlot[] =>
  availabilitySlots.filter(s => s.userId === userId);

export const addSlot = (slot: Omit<AvailabilitySlot, 'id'>): AvailabilitySlot => {
  const newSlot: AvailabilitySlot = { ...slot, id: `s${availabilitySlots.length + 1}` };
  availabilitySlots.push(newSlot);
  return newSlot;
};

export const createMeetingRequest = (req: Omit<MeetingRequest, 'id' | 'createdAt'>): MeetingRequest => {
  const newReq: MeetingRequest = { ...req, id: `mr${meetingRequests.length + 1}`, createdAt: new Date().toISOString() };
  meetingRequests.push(newReq);
  return newReq;
};
