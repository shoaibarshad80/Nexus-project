import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, PieChart, Filter, Search, PlusCircle, Calendar, CreditCard, Video, Shield } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EntrepreneurCard } from '../../components/entrepreneur/EntrepreneurCard';
import { useAuth } from '../../context/AuthContext';
import { Entrepreneur } from '../../types';
import { entrepreneurs } from '../../data/users';
import { getRequestsFromInvestor } from '../../data/collaborationRequests';
import { getMeetingsForUser } from '../../data/calendar';
import { getWalletBalance } from '../../data/payments';

export const InvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);

  if (!user) return null;

  const sentRequests = getRequestsFromInvestor(user.id);
  const upcomingMeetings = getMeetingsForUser(user.id).filter(m => m.status === 'upcoming');
  const walletBalance = getWalletBalance(user.id);

  const filteredEntrepreneurs = entrepreneurs.filter(e => {
    const matchesSearch = searchQuery === '' ||
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.startupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.industry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = selectedIndustries.length === 0 || selectedIndustries.includes(e.industry);
    return matchesSearch && matchesIndustry;
  });

  const industries = Array.from(new Set(entrepreneurs.map(e => e.industry)));

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prev =>
      prev.includes(industry) ? prev.filter(i => i !== industry) : [...prev, industry]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investor Dashboard</h1>
          <p className="text-gray-600">Find and connect with promising entrepreneurs</p>
        </div>
        <Link to="/entrepreneurs">
          <Button leftIcon={<PlusCircle size={18}/>}>View All Startups</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary-50 border border-primary-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full mr-4"><Users size={20} className="text-primary-700"/></div>
              <div>
                <p className="text-sm font-medium text-primary-700">Total Startups</p>
                <h3 className="text-xl font-semibold text-primary-900">{entrepreneurs.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-secondary-50 border border-secondary-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-secondary-100 rounded-full mr-4"><PieChart size={20} className="text-secondary-700"/></div>
              <div>
                <p className="text-sm font-medium text-secondary-700">Your Connections</p>
                <h3 className="text-xl font-semibold text-secondary-900">{sentRequests.filter(r => r.status === 'accepted').length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Link to="/calendar">
          <Card className="bg-accent-50 border border-accent-100 hover:shadow-md transition-shadow cursor-pointer">
            <CardBody>
              <div className="flex items-center">
                <div className="p-3 bg-accent-100 rounded-full mr-4"><Calendar size={20} className="text-accent-700"/></div>
                <div>
                  <p className="text-sm font-medium text-accent-700">Meetings</p>
                  <h3 className="text-xl font-semibold text-accent-900">{upcomingMeetings.length}</h3>
                </div>
              </div>
            </CardBody>
          </Card>
        </Link>

        <Link to="/payments">
          <Card className="bg-green-50 border border-green-100 hover:shadow-md transition-shadow cursor-pointer">
            <CardBody>
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-full mr-4"><CreditCard size={20} className="text-green-700"/></div>
                <div>
                  <p className="text-sm font-medium text-green-700">Wallet</p>
                  <h3 className="text-xl font-semibold text-green-900">${walletBalance.toLocaleString()}</h3>
                </div>
              </div>
            </CardBody>
          </Card>
        </Link>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Link to="/calendar"><Button variant="outline" size="sm" leftIcon={<Calendar size={16}/>}>Schedule Meeting</Button></Link>
        <Link to="/video-call"><Button variant="outline" size="sm" leftIcon={<Video size={16}/>}>Video Call</Button></Link>
        <Link to="/document-chamber"><Button variant="outline" size="sm" leftIcon={<PieChart size={16}/>}>Doc Chamber</Button></Link>
        <Link to="/payments"><Button variant="outline" size="sm" leftIcon={<CreditCard size={16}/>}>Fund a Deal</Button></Link>
        <Link to="/security"><Button variant="outline" size="sm" leftIcon={<Shield size={16}/>}>Security</Button></Link>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-2/3">
          <Input placeholder="Search startups, industries, or keywords..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} fullWidth startAdornment={<Search size={18}/>}/>
        </div>
        <div className="w-full md:w-1/3 flex items-center gap-2 flex-wrap">
          <Filter size={18} className="text-gray-500"/>
          {industries.map(industry => (
            <Badge key={industry} variant={selectedIndustries.includes(industry) ? 'primary' : 'gray'}
              className="cursor-pointer" onClick={() => toggleIndustry(industry)}>
              {industry}
            </Badge>
          ))}
        </div>
      </div>

      {/* Startups grid */}
      <Card>
        <CardHeader><h2 className="text-lg font-medium text-gray-900">Featured Startups</h2></CardHeader>
        <CardBody>
          {filteredEntrepreneurs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEntrepreneurs.map(entrepreneur => (
                <EntrepreneurCard key={entrepreneur.id} entrepreneur={entrepreneur}/>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">No startups match your filters</p>
              <Button variant="outline" className="mt-2" onClick={() => { setSearchQuery(''); setSelectedIndustries([]); }}>Clear filters</Button>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
