import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { loans } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { AudioButton } from '../components/ui/audio-button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';
import { CreditCard, CheckCircle } from 'lucide-react';

export const StarterLoan = () => {
  const [amount, setAmount] = useState(3000);
  const [frequency, setFrequency] = useState('weekly');
  const [useCase, setUseCase] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!useCase || !acceptTerms) {
      toast.error('Please fill all fields and accept terms');
      return;
    }

    setLoading(true);
    try {
      const response = await loans.applyStarter({
        requested_amount: amount,
        repayment_frequency: frequency,
        use_case: useCase,
      });
      toast.success(response.data.message || 'Loan approved and disbursed!');
      setTimeout(() => navigate('/my-loans'), 1500);
    } catch (error) {
      const message = error.response?.data?.detail || 'Application failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto" data-testid="starter-loan-page">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
            Apply for Starter Loan
          </h1>
          <p className="text-slate-600">
            Tiny starter credit (₹2k-5k). Mandatory 1 coaching module completion required.
          </p>
        </div>

        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 md:p-8 shadow-card mb-6">
          <div className="flex items-start gap-4 p-4 bg-secondary/10 rounded-lg border border-secondary/30 mb-6">
            <CreditCard className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-primary mb-1">Starter Loan Benefits</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Quick approval for first-time borrowers</li>
                <li>• Build your credit history</li>
                <li>• Access to coaching and support</li>
                <li>• Flexible repayment options</li>
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="starter-loan-form">
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold">Loan Amount: ₹{amount.toLocaleString()}</Label>
                <AudioButton text={`Select loan amount. Currently set to ${amount} rupees`} />
              </div>
              <Slider
                value={[amount]}
                onValueChange={(val) => setAmount(val[0])}
                min={2000}
                max={5000}
                step={500}
                className="mb-2"
                data-testid="amount-slider"
              />
              <div className="flex justify-between text-sm text-slate-500">
                <span>₹2,000</span>
                <span>₹5,000</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="frequency" className="text-base font-semibold">
                  Repayment Frequency
                </Label>
                <AudioButton text="Select how often you want to make repayments" />
              </div>
              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger className="h-14 text-lg" data-testid="frequency-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="useCase" className="text-base font-semibold">
                  What will you use this loan for?
                </Label>
                <AudioButton text="Describe briefly what you will use this loan for" />
              </div>
              <Input
                id="useCase"
                type="text"
                placeholder="e.g., Buy fabric for my tailoring shop"
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                className="h-14 text-lg"
                data-testid="use-case-input"
              />
            </div>

            <div className="border-t border-slate-200 pt-6">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-primary mb-2">Terms & Conditions</h4>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Loan must be repaid as per agreed schedule</li>
                  <li>• At least 1 coaching module must be completed</li>
                  <li>• Late payments may affect your credit score</li>
                  <li>• Interest rate: 18% per annum</li>
                </ul>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="terms"
                  checked={acceptTerms}
                  onCheckedChange={setAcceptTerms}
                  data-testid="terms-checkbox"
                />
                <div className="flex-1">
                  <Label
                    htmlFor="terms"
                    className="text-sm font-medium leading-relaxed cursor-pointer"
                  >
                    I accept the terms and conditions and consent to use my data for credit assessment
                  </Label>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-lg font-medium"
              disabled={loading}
              data-testid="submit-loan-button"
            >
              {loading ? 'Processing...' : 'Submit Application'}
            </Button>
          </form>
        </div>

        <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 text-center">
          <CheckCircle className="h-6 w-6 text-accent mx-auto mb-2" />
          <p className="text-sm text-slate-700">
            Most applications are approved within minutes. You'll receive funds via UPI or agent.
          </p>
        </div>
      </div>
    </Layout>
  );
};
