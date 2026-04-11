import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Home, Building2, CircleDollarSign, Users, MessageCircle, 
  Bell, FileText, Settings, HelpCircle, Calendar, Video,
  Shield, CreditCard, Briefcase
} from 'lucide-react';

interface SidebarItemProps {
  to: string;
  icon: React.ReactNode;
  text: string;
  badge?: string;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ to, icon, text, badge }) => (
  <NavLink to={to}
    className={({ isActive }) =>
      `flex items-center py-2.5 px-4 rounded-md transition-colors duration-200 ${
        isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`
    }>
    <span className="mr-3">{icon}</span>
    <span className="text-sm font-medium flex-1">{text}</span>
    {badge && <span className="text-xs bg-primary-100 text-primary-700 rounded-full px-1.5 py-0.5">{badge}</span>}
  </NavLink>
);

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const entrepreneurItems = [
    { to: '/dashboard/entrepreneur', icon: <Home size={20}/>, text: 'Dashboard' },
    { to: '/profile/entrepreneur/' + user.id, icon: <Building2 size={20}/>, text: 'My Startup' },
    { to: '/investors', icon: <CircleDollarSign size={20}/>, text: 'Find Investors' },
    { to: '/messages', icon: <MessageCircle size={20}/>, text: 'Messages' },
    { to: '/notifications', icon: <Bell size={20}/>, text: 'Notifications' },
    { to: '/documents', icon: <FileText size={20}/>, text: 'Documents' },
  ];

  const investorItems = [
    { to: '/dashboard/investor', icon: <Home size={20}/>, text: 'Dashboard' },
    { to: '/profile/investor/' + user.id, icon: <CircleDollarSign size={20}/>, text: 'My Portfolio' },
    { to: '/entrepreneurs', icon: <Users size={20}/>, text: 'Find Startups' },
    { to: '/messages', icon: <MessageCircle size={20}/>, text: 'Messages' },
    { to: '/notifications', icon: <Bell size={20}/>, text: 'Notifications' },
    { to: '/deals', icon: <Briefcase size={20}/>, text: 'Deals' },
  ];

  const sidebarItems = user.role === 'entrepreneur' ? entrepreneurItems : investorItems;

  const newFeatureItems = [
    { to: '/calendar', icon: <Calendar size={20}/>, text: 'Scheduler', badge: 'New' },
    { to: '/video-call', icon: <Video size={20}/>, text: 'Video Calls', badge: 'New' },
    { to: '/document-chamber', icon: <FileText size={20}/>, text: 'Doc Chamber', badge: 'New' },
    { to: '/payments', icon: <CreditCard size={20}/>, text: 'Payments', badge: 'New' },
    { to: '/security', icon: <Shield size={20}/>, text: 'Security', badge: 'New' },
  ];

  const commonItems = [
    { to: '/settings', icon: <Settings size={20}/>, text: 'Settings' },
    { to: '/help', icon: <HelpCircle size={20}/>, text: 'Help & Support' },
  ];

  return (
    <div className="w-64 bg-white h-full border-r border-gray-200 hidden md:block">
      <div className="h-full flex flex-col">
        <div className="flex-1 py-4 overflow-y-auto">
          <div className="px-3 space-y-1">
            {sidebarItems.map((item, i) => (
              <SidebarItem key={i} to={item.to} icon={item.icon} text={item.text}/>
            ))}
          </div>

          <div className="mt-6 px-3">
            <h3 className="px-4 text-xs font-semibold text-primary-600 uppercase tracking-wider mb-2">New Features</h3>
            <div className="space-y-1">
              {newFeatureItems.map((item, i) => (
                <SidebarItem key={i} to={item.to} icon={item.icon} text={item.text} badge={item.badge}/>
              ))}
            </div>
          </div>

          <div className="mt-6 px-3">
            <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Account</h3>
            <div className="space-y-1">
              {commonItems.map((item, i) => (
                <SidebarItem key={i} to={item.to} icon={item.icon} text={item.text}/>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="bg-primary-50 rounded-md p-3">
            <p className="text-xs text-primary-600 font-medium">Need assistance?</p>
            <a href="mailto:support@businessnexus.com" className="mt-1 text-xs text-primary-700 hover:underline block">
              support@businessnexus.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
