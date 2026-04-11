import React, { useState } from 'react';
import { Shield, Lock, Smartphone, Eye, EyeOff, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

type TFAStep = 'idle' | 'qr' | 'otp' | 'done';

const getStrength = (pwd: string): { score: number; label: string; color: string } => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 1) return { score, label: 'Very Weak', color: 'bg-red-500' };
  if (score === 2) return { score, label: 'Weak', color: 'bg-orange-400' };
  if (score === 3) return { score, label: 'Fair', color: 'bg-yellow-400' };
  if (score === 4) return { score, label: 'Strong', color: 'bg-blue-500' };
  return { score, label: 'Very Strong', color: 'bg-green-500' };
};

export const SecurityPage: React.FC = () => {
  const { user } = useAuth();
  const [tfaStep, setTfaStep] = useState<TFAStep>('idle');
  const [tfa2FAEnabled, set2FAEnabled] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [currentPwd, setCurrentPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [loginStep, setLoginStep] = useState<'credentials' | '2fa'>('credentials');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoPwd, setDemoPwd] = useState('');

  const strength = getStrength(newPwd);

  const handleOtpChange = (val: string, idx: number) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[idx] = val;
    setOtp(next);
    if (val && idx < 5) {
      const el = document.getElementById(`otp-${idx + 1}`);
      el?.focus();
    }
  };

  const verifyOtp = () => {
    const code = otp.join('');
    if (code === '123456' || code.length === 6) {
      set2FAEnabled(true); setTfaStep('done');
      toast.success('2FA enabled successfully!');
    } else {
      toast.error('Invalid code. Try 123456 for demo.');
    }
  };

  const handlePwdChange = async () => {
    if (newPwd !== confirmPwd) { toast.error('Passwords do not match'); return; }
    if (strength.score < 3) { toast.error('Password is too weak'); return; }
    setPwdLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setPwdLoading(false);
    toast.success('Password updated!');
    setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Security Center</h1>
        <p className="text-gray-600">Protect your account with advanced security features</p>
      </div>

      {/* Security score */}
      <Card className="bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-100">
        <CardBody>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-full">
              <Shield size={24} className="text-primary-700"/>
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-gray-900">Security Score</h2>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex-1 h-2 bg-gray-200 rounded-full">
                  <div className={`h-2 rounded-full transition-all ${tfa2FAEnabled ? 'bg-green-500 w-full' : 'bg-yellow-400 w-1/2'}`}/>
                </div>
                <span className="text-sm font-medium text-gray-700">{tfa2FAEnabled ? 'Excellent' : 'Fair'}</span>
              </div>
            </div>
            <Badge variant={tfa2FAEnabled ? 'success' : 'warning'}>{tfa2FAEnabled ? '🔒 Secured' : '⚠️ Improve'}</Badge>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2FA Setup */}
        <Card>
          <CardHeader><h2 className="text-lg font-medium text-gray-900">Two-Factor Authentication</h2></CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Add an extra layer of security via OTP.</p>
                <Badge variant={tfa2FAEnabled ? 'success' : 'error'} className="mt-1">{tfa2FAEnabled ? '✓ Enabled' : 'Not Enabled'}</Badge>
              </div>
              {!tfa2FAEnabled && tfaStep === 'idle' && (
                <Button onClick={() => setTfaStep('qr')} leftIcon={<Smartphone size={16}/>}>Enable 2FA</Button>
              )}
              {tfa2FAEnabled && <CheckCircle size={24} className="text-green-500"/>}
            </div>

            {tfaStep === 'qr' && (
              <div className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Step 1: Scan this QR code with your authenticator app</p>
                <div className="w-40 h-40 bg-white border-2 border-gray-300 rounded-lg mx-auto flex items-center justify-center">
                  {/* Mock QR */}
                  <div className="grid grid-cols-7 gap-0.5 p-2">
                    {Array.from({length: 49}).map((_, i) => (
                      <div key={i} className={`w-3 h-3 ${Math.random() > 0.5 ? 'bg-gray-900' : 'bg-white'} rounded-sm`}/>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-500 text-center">Or enter key: <strong>NEXUS-2FA-MOCK-KEY</strong></p>
                <Button fullWidth onClick={() => setTfaStep('otp')}>Next: Enter OTP</Button>
              </div>
            )}

            {tfaStep === 'otp' && (
              <div className="border border-primary-200 rounded-lg p-4 space-y-3 bg-primary-50">
                <p className="text-sm font-medium text-gray-700">Step 2: Enter the 6-digit code from your app</p>
                <p className="text-xs text-gray-500">Demo hint: use <strong>123456</strong></p>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, i) => (
                    <input key={i} id={`otp-${i}`} type="text" maxLength={1} value={digit}
                      onChange={e => handleOtpChange(e.target.value, i)}
                      className="w-10 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring-primary-500"/>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" fullWidth onClick={() => { setTfaStep('qr'); setOtp(['','','','','','']); }}>Back</Button>
                  <Button fullWidth onClick={verifyOtp} disabled={otp.join('').length < 6}>Verify</Button>
                </div>
              </div>
            )}

            {tfaStep === 'done' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <CheckCircle size={32} className="text-green-500 mx-auto mb-2"/>
                <p className="text-sm font-medium text-green-700">2FA is now active on your account!</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Password with strength meter */}
        <Card>
          <CardHeader><h2 className="text-lg font-medium text-gray-900">Change Password</h2></CardHeader>
          <CardBody className="space-y-4">
            <Input label="Current Password" type={showPwd ? 'text' : 'password'} value={currentPwd} onChange={e => setCurrentPwd(e.target.value)} fullWidth
              endAdornment={<button type="button" onClick={() => setShowPwd(p => !p)} className="pointer-events-auto">{showPwd ? <EyeOff size={16}/> : <Eye size={16}/>}</button>}/>
            <div>
              <Input label="New Password" type={showPwd ? 'text' : 'password'} value={newPwd} onChange={e => setNewPwd(e.target.value)} fullWidth/>
              {newPwd && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength.score ? strength.color : 'bg-gray-200'}`}/>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">Strength: <span className="font-medium">{strength.label}</span></p>
                  <ul className="text-xs text-gray-500 space-y-0.5 mt-1">
                    <li className={newPwd.length >= 8 ? 'text-green-600' : ''}>✓ At least 8 characters</li>
                    <li className={/[A-Z]/.test(newPwd) ? 'text-green-600' : ''}>✓ One uppercase letter</li>
                    <li className={/[0-9]/.test(newPwd) ? 'text-green-600' : ''}>✓ One number</li>
                    <li className={/[^A-Za-z0-9]/.test(newPwd) ? 'text-green-600' : ''}>✓ One special character</li>
                  </ul>
                </div>
              )}
            </div>
            <Input label="Confirm New Password" type={showPwd ? 'text' : 'password'} value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} fullWidth
              error={confirmPwd && newPwd !== confirmPwd ? 'Passwords do not match' : undefined}/>
            <Button fullWidth isLoading={pwdLoading} onClick={handlePwdChange} leftIcon={<Lock size={16}/>}>Update Password</Button>
          </CardBody>
        </Card>
      </div>

      {/* Multi-step login demo */}
      <Card>
        <CardHeader><h2 className="text-lg font-medium text-gray-900">Multi-Step Login Preview</h2></CardHeader>
        <CardBody>
          <p className="text-sm text-gray-500 mb-4">This shows how the enhanced login flow works with 2FA enabled.</p>
          <div className="max-w-sm mx-auto">
            {loginStep === 'credentials' && (
              <div className="space-y-3 border border-gray-200 rounded-xl p-5 bg-gray-50">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
                  <span className="text-sm font-medium text-gray-700">Enter Credentials</span>
                </div>
                <Input placeholder="Email" type="email" value={demoEmail} onChange={e => setDemoEmail(e.target.value)} fullWidth/>
                <Input placeholder="Password" type="password" value={demoPwd} onChange={e => setDemoPwd(e.target.value)} fullWidth/>
                <Button fullWidth onClick={() => setLoginStep('2fa')}>Continue →</Button>
              </div>
            )}
            {loginStep === '2fa' && (
              <div className="space-y-3 border border-primary-200 rounded-xl p-5 bg-primary-50">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
                  <span className="text-sm font-medium text-gray-700">Enter 2FA Code</span>
                </div>
                <p className="text-xs text-gray-500">A code has been sent to your authenticator app.</p>
                <div className="flex gap-2 justify-center">
                  {[0,1,2,3,4,5].map(i => (
                    <input key={i} type="text" maxLength={1} className="w-9 h-10 text-center text-lg font-bold border-2 border-primary-300 rounded-lg focus:border-primary-600"/>
                  ))}
                </div>
                <Button fullWidth onClick={() => { toast.success('Login successful!'); setLoginStep('credentials'); }}>Verify & Login</Button>
                <button className="text-xs text-primary-600 text-center w-full" onClick={() => setLoginStep('credentials')}>← Back</button>
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
