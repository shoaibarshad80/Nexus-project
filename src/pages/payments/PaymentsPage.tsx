import React, { useState } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownLeft, RefreshCw, TrendingUp, CreditCard, Send, Plus, Minus } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { getTransactionsForUser, getWalletBalance, addTransaction, walletBalances } from '../../data/payments';
import { users } from '../../data/users';
import { Transaction, TransactionType } from '../../types';

type ModalType = 'deposit' | 'withdraw' | 'transfer' | 'funding' | null;

const txIcon = (type: TransactionType) => {
  if (type === 'deposit') return <ArrowDownLeft size={16} className="text-green-600"/>;
  if (type === 'withdraw') return <ArrowUpRight size={16} className="text-red-500"/>;
  if (type === 'transfer') return <RefreshCw size={16} className="text-blue-500"/>;
  return <TrendingUp size={16} className="text-purple-500"/>;
};

export const PaymentsPage: React.FC = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(user ? getWalletBalance(user.id) : 0);
  const [txList, setTxList] = useState<Transaction[]>(user ? getTransactionsForUser(user.id) : []);
  const [modal, setModal] = useState<ModalType>(null);
  const [amount, setAmount] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!user) return null;

  const otherUsers = users.filter(u => u.id !== user.id);

  const handleAction = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const num = parseFloat(amount);
    let tx: Omit<Transaction, 'id' | 'createdAt'>;
    if (modal === 'deposit') {
      tx = { type: 'deposit', amount: num, senderId: 'external', receiverId: user.id, status: 'completed', description: description || 'Wallet deposit' };
    } else if (modal === 'withdraw') {
      tx = { type: 'withdraw', amount: num, senderId: user.id, receiverId: 'external', status: 'pending', description: description || 'Withdrawal' };
    } else if (modal === 'transfer' || modal === 'funding') {
      tx = { type: modal, amount: num, senderId: user.id, receiverId: recipientId || otherUsers[0]?.id, status: 'completed', description: description || `${modal} to ${recipientId}` };
    } else { setIsLoading(false); return; }
    addTransaction(tx);
    setBalance(getWalletBalance(user.id));
    setTxList(getTransactionsForUser(user.id));
    setModal(null); setAmount(''); setDescription(''); setRecipientId('');
    setIsLoading(false);
  };

  const totalIn = txList.filter(t => t.receiverId === user.id && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalOut = txList.filter(t => t.senderId === user.id && t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
        <p className="text-gray-600">Manage funds, transfers, and investment flows</p>
      </div>

      {/* Wallet hero */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-900 rounded-2xl p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-primary-200 text-sm font-medium">Wallet Balance</p>
            <h2 className="text-4xl font-bold mt-1">${balance.toLocaleString()}</h2>
            <p className="text-primary-300 text-sm mt-2">{user.name}</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3">
            <CreditCard size={28} className="text-white"/>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button size="sm" className="bg-white text-primary-700 hover:bg-primary-50" leftIcon={<Plus size={15}/>} onClick={() => setModal('deposit')}>Deposit</Button>
          <Button size="sm" className="bg-white/20 text-white hover:bg-white/30" leftIcon={<Minus size={15}/>} onClick={() => setModal('withdraw')}>Withdraw</Button>
          <Button size="sm" className="bg-white/20 text-white hover:bg-white/30" leftIcon={<Send size={15}/>} onClick={() => setModal('transfer')}>Transfer</Button>
          {user.role === 'investor' && (
            <Button size="sm" className="bg-accent-400 text-accent-900 hover:bg-accent-300" leftIcon={<TrendingUp size={15}/>} onClick={() => setModal('funding')}>Fund Deal</Button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg"><ArrowDownLeft size={20} className="text-green-600"/></div>
              <div>
                <p className="text-sm text-gray-500">Total Received</p>
                <p className="text-lg font-semibold text-gray-900">${totalIn.toLocaleString()}</p>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg"><ArrowUpRight size={20} className="text-red-500"/></div>
              <div>
                <p className="text-sm text-gray-500">Total Sent</p>
                <p className="text-lg font-semibold text-gray-900">${totalOut.toLocaleString()}</p>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg"><TrendingUp size={20} className="text-purple-500"/></div>
              <div>
                <p className="text-sm text-gray-500">Transactions</p>
                <p className="text-lg font-semibold text-gray-900">{txList.length}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Transaction history */}
      <Card>
        <CardHeader><h2 className="text-lg font-medium text-gray-900">Transaction History</h2></CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase">
                  <th className="py-3 px-4 text-left">Type</th>
                  <th className="py-3 px-4 text-left">Description</th>
                  <th className="py-3 px-4 text-left">From / To</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {txList.map(tx => {
                  const isIn = tx.receiverId === user.id;
                  const otherId = isIn ? tx.senderId : tx.receiverId;
                  const other = users.find(u => u.id === otherId);
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {txIcon(tx.type)}
                          <span className="capitalize text-gray-700">{tx.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{tx.description}</td>
                      <td className="py-3 px-4">
                        {other ? (
                          <div className="flex items-center gap-2">
                            <Avatar src={other.avatarUrl} alt={other.name} size="xs"/>
                            <span className="text-gray-700">{other.name}</span>
                          </div>
                        ) : <span className="text-gray-400 text-xs">External</span>}
                      </td>
                      <td className={`py-3 px-4 text-right font-semibold ${isIn ? 'text-green-600' : 'text-red-500'}`}>
                        {isIn ? '+' : '-'}${tx.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={tx.status === 'completed' ? 'success' : tx.status === 'pending' ? 'warning' : 'error'} size="sm">
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-semibold capitalize">{modal}</h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </CardHeader>
            <CardBody className="space-y-4">
              {(modal === 'transfer' || modal === 'funding') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recipient</label>
                  <select className="w-full border border-gray-300 rounded-md p-2 text-sm" value={recipientId} onChange={e => setRecipientId(e.target.value)}>
                    <option value="">Select recipient...</option>
                    {otherUsers.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
              )}
              <Input label="Amount (USD)" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} startAdornment={<DollarSign size={16}/>} fullWidth/>
              <Input label="Description (optional)" placeholder="Add a note..." value={description} onChange={e => setDescription(e.target.value)} fullWidth/>
              {modal === 'withdraw' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                  Withdrawals are processed within 1–3 business days.
                </div>
              )}
              {modal === 'funding' && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm text-purple-800">
                  This initiates a funding transfer to the entrepreneur's wallet.
                </div>
              )}
              <Button fullWidth isLoading={isLoading} onClick={handleAction} leftIcon={<DollarSign size={16}/>}>
                Confirm {modal}
              </Button>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};
