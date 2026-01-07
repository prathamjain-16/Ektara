import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { AudioButton } from '../components/ui/audio-button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

export const Register = () => {
  const location = useLocation();
  const phone = location.state?.phone || '';
  const [formData, setFormData] = useState({
    phone,
    name: '',
    language: 'en',
    role: 'borrower',
    village_city: '',
    pin_code: '',
    occupation: '',
    monthly_revenue_bracket: '',
    smartphone_owner: true,
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.village_city) {
      toast.error('Please fill required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await auth.register(formData);
      login(response.data.token, response.data.user);
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <img
            src="https://customer-assets.emergentagent.com/job_2311f294-bf6c-42c1-9134-83ca44df8301/artifacts/ta8ejr4x_Gemini_Generated_Image_zdex30zdex30zdex.png"
            alt="Ektara Logo"
            className="h-20 mx-auto mb-4"
            data-testid="register-logo"
          />
          <h1 className="text-3xl font-heading font-bold text-primary mb-2">Complete Your Profile</h1>
          <p className="text-slate-600">Help us understand your business better</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 md:p-8 shadow-card space-y-6"
          data-testid="register-form"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="name" className="text-base font-semibold">
                Full Name *
              </Label>
              <AudioButton text="Enter your full name" />
            </div>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="h-14 text-lg"
              data-testid="name-input"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="language" className="text-base font-semibold">
                Preferred Language
              </Label>
              <AudioButton text="Select your preferred language" />
            </div>
            <Select value={formData.language} onValueChange={(val) => handleChange('language', val)}>
              <SelectTrigger className="h-14 text-lg" data-testid="language-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="village_city" className="text-base font-semibold">
                Village / City *
              </Label>
              <AudioButton text="Enter your village or city name" />
            </div>
            <Input
              id="village_city"
              type="text"
              value={formData.village_city}
              onChange={(e) => handleChange('village_city', e.target.value)}
              className="h-14 text-lg"
              data-testid="village-input"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="pin_code" className="text-base font-semibold">
                Pin Code
              </Label>
              <AudioButton text="Enter your postal pin code" />
            </div>
            <Input
              id="pin_code"
              type="text"
              value={formData.pin_code}
              onChange={(e) => handleChange('pin_code', e.target.value)}
              className="h-14 text-lg"
              data-testid="pincode-input"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="occupation" className="text-base font-semibold">
                Occupation
              </Label>
              <AudioButton text="Select your occupation or business type" />
            </div>
            <Select value={formData.occupation} onValueChange={(val) => handleChange('occupation', val)}>
              <SelectTrigger className="h-14 text-lg" data-testid="occupation-select">
                <SelectValue placeholder="Select occupation" />
              </SelectTrigger>
              <SelectContent className="bg-white/90 backdrop-blur-sm">
                <SelectItem value="tailor">Tailor</SelectItem>
                <SelectItem value="shopkeeper">Shopkeeper</SelectItem>
                <SelectItem value="tea_stall">Tea Stall Owner</SelectItem>
                <SelectItem value="farmer">Farmer</SelectItem>
                <SelectItem value="t_shirt_printer">T-Shirt Printer</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="revenue" className="text-base font-semibold">
                Typical Monthly Revenue
              </Label>
              <AudioButton text="Select how much cash your business earns in a typical month" />
            </div>
            <Select
              value={formData.monthly_revenue_bracket}
              onValueChange={(val) => handleChange('monthly_revenue_bracket', val)}
            >
              <SelectTrigger className="h-14 text-lg" data-testid="revenue-select">
                <SelectValue placeholder="Select range" />
              </SelectTrigger>
              <SelectContent className="bg-white/90 backdrop-blur-sm">
                <SelectItem value="0-10k">₹0 - ₹10,000</SelectItem>
                <SelectItem value="10-25k">₹10,000 - ₹25,000</SelectItem>
                <SelectItem value="25-50k">₹25,000 - ₹50,000</SelectItem>
                <SelectItem value="50k+">₹50,000+</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-lg font-medium"
            disabled={loading}
            data-testid="submit-registration"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </Button>
        </form>
      </div>
    </div>
  );
};
