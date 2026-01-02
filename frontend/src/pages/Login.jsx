import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { AudioButton } from '../components/ui/audio-button';
import { toast } from 'sonner';

export const Login = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      const response = await auth.sendOTP(phone);
      toast.success(`OTP sent successfully! (Mock OTP: ${response.data.otp})`);
      setOtpSent(true);
    } catch (error) {
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await auth.verifyOTP(phone, otp);
      if (response.data.new_user) {
        navigate('/register', { state: { phone } });
      } else {
        login(response.data.token, response.data.user);
        toast.success('Login successful!');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="https://customer-assets.emergentagent.com/job_2311f294-bf6c-42c1-9134-83ca44df8301/artifacts/ta8ejr4x_Gemini_Generated_Image_zdex30zdex30zdex.png"
            alt="Ektara Logo"
            className="h-20 mx-auto mb-4"
            data-testid="login-logo"
          />
          <h1 className="text-3xl font-heading font-bold text-primary mb-2">Welcome to ektara</h1>
          <p className="text-slate-600">Login to access your account</p>
        </div>

        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 md:p-8 shadow-card">
          {!otpSent ? (
            <form onSubmit={handleSendOTP} data-testid="otp-form">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="phone" className="text-base font-semibold">
                      Phone Number
                    </Label>
                    <AudioButton text="Enter your phone number" />
                  </div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-14 text-lg"
                    data-testid="phone-input"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-lg font-medium"
                  disabled={loading}
                  data-testid="send-otp-button"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} data-testid="verify-form">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="otp" className="text-base font-semibold">
                      Enter OTP
                    </Label>
                    <AudioButton text="Enter the six digit OTP sent to your phone" />
                  </div>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="h-14 text-lg text-center tracking-widest"
                    data-testid="otp-input"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-lg font-medium"
                  disabled={loading}
                  data-testid="verify-otp-button"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOtpSent(false)}
                  className="w-full"
                  data-testid="change-phone-button"
                >
                  Change Phone Number
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-primary hover:underline" data-testid="back-home-link">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
