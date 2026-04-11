import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Lightbulb } from 'lucide-react';
import { Button } from '../ui/Button';

interface TourStep {
  title: string;
  description: string;
  target?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  { title: 'Welcome to Business Nexus! 🎉', description: 'This guided tour will walk you through all the key features of the platform. Use the arrows to navigate.' },
  { title: 'Dashboard', description: 'Your dashboard shows collaboration requests, recommended connections, and key stats at a glance.' },
  { title: '📅 Meeting Scheduler', description: 'Schedule meetings with investors or entrepreneurs. Add availability slots and send/accept meeting requests.' },
  { title: '📹 Video Calls', description: 'Start a face-to-face video call with any contact. Toggle audio, video, and screen sharing.' },
  { title: '📄 Document Chamber', description: 'Upload deal documents, send them for review, and apply your e-signature — all in one place.' },
  { title: '💳 Payments & Wallet', description: 'Manage your wallet balance. Deposit, withdraw, transfer funds, or initiate funding deals.' },
  { title: '🔒 Security Center', description: 'Set up 2FA, use the password strength meter, and experience the multi-step login flow.' },
  { title: "You're all set! 🚀", description: 'Explore the sidebar to access all features. Click any icon or link to navigate. Good luck!' },
];

const STORAGE_KEY = 'nexus_tour_done';

export const GuidedTour: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) setTimeout(() => setVisible(true), 800);
  }, []);

  const close = () => { setVisible(false); localStorage.setItem(STORAGE_KEY, 'true'); };
  const next = () => { if (step < TOUR_STEPS.length - 1) setStep(s => s + 1); else close(); };
  const prev = () => setStep(s => Math.max(0, s - 1));

  if (!visible) {
    return (
      <button onClick={() => { setStep(0); setVisible(true); }}
        className="fixed bottom-6 right-6 bg-primary-600 text-white rounded-full p-3 shadow-lg hover:bg-primary-700 transition-all z-40 group"
        title="Open guided tour">
        <Lightbulb size={22}/>
        <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">Guided Tour</span>
      </button>
    );
  }

  const current = TOUR_STEPS[step];

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={close}/>
      <div className="fixed bottom-8 right-8 z-50 w-80 bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-in">
        {/* Progress bar */}
        <div className="h-1 bg-gray-200">
          <div className="h-1 bg-primary-600 transition-all duration-300" style={{ width: `${((step + 1) / TOUR_STEPS.length) * 100}%` }}/>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 text-xs font-bold">{step + 1}</span>
              </div>
              <span className="text-xs text-gray-400">{step + 1} of {TOUR_STEPS.length}</span>
            </div>
            <button onClick={close} className="text-gray-400 hover:text-gray-600"><X size={18}/></button>
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-2">{current.title}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{current.description}</p>
          <div className="flex justify-between items-center mt-5">
            <button onClick={close} className="text-xs text-gray-400 hover:text-gray-600">Skip tour</button>
            <div className="flex gap-2">
              {step > 0 && (
                <Button variant="outline" size="sm" onClick={prev} leftIcon={<ChevronLeft size={14}/>}>Back</Button>
              )}
              <Button size="sm" onClick={next} rightIcon={step < TOUR_STEPS.length - 1 ? <ChevronRight size={14}/> : undefined}>
                {step === TOUR_STEPS.length - 1 ? 'Finish 🎉' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
