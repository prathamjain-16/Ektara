import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { contingency } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { AudioButton } from '../components/ui/audio-button';
import { toast } from 'sonner';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

export const Contingency = () => {
  const [formData, setFormData] = useState({
    requested_amount: '',
    what_happened: '',
    use_of_funds: '',
    repayment_plan: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.requested_amount ||
      !formData.what_happened ||
      !formData.use_of_funds ||
      !formData.repayment_plan
    ) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await contingency.request({
        ...formData,
        requested_amount: parseFloat(formData.requested_amount),
        evidence_urls: [],
      });

      if (response.data.auto_approved) {
        toast.success('Request auto-approved! Funds will be disbursed shortly.');
      } else {
        toast.success('Request submitted. A coach will call you within 4 hours.');
      }

      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto" data-testid="contingency-page">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="h-10 w-10 text-accent" />
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary">
              Emergency Request
            </h1>
          </div>
          <p className="text-slate-600">
            Fast access to funds when unexpected expenses arise. Fill the one-page plan below.
          </p>
        </div>

        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 md:p-8 shadow-card mb-6">
          <div className="flex items-start gap-4 p-4 bg-accent/10 rounded-lg border border-accent/30 mb-6">
            <Clock className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-primary mb-1">How It Works</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Submit your one-page emergency plan</li>
                <li>• Eligible requests are auto-approved instantly</li>
                <li>• Others reviewed by coach within 4 hours</li>
                <li>• Funds disbursed immediately upon approval</li>
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="contingency-form">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="amount" className="text-base font-semibold">
                  Amount Needed *
                </Label>
                <AudioButton text="Enter the amount you need for this emergency" />
              </div>
              <Input
                id="amount"
                type="number"
                placeholder="e.g., 5000"
                value={formData.requested_amount}
                onChange={(e) => handleChange('requested_amount', e.target.value)}
                className="h-14 text-lg"
                data-testid="amount-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="what_happened" className="text-base font-semibold">
                  What happened? *
                </Label>
                <AudioButton text="Describe briefly what emergency situation occurred" />
              </div>
              <Textarea
                id="what_happened"
                placeholder="e.g., My sewing machine broke down and I need urgent repairs"
                value={formData.what_happened}
                onChange={(e) => handleChange('what_happened', e.target.value)}
                className="min-h-24 text-lg"
                maxLength={150}
                data-testid="what-happened-input"
              />
              <div className="text-xs text-slate-500 mt-1">
                {formData.what_happened.length}/150 characters
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="use_of_funds" className="text-base font-semibold">
                  How will you use the funds? *
                </Label>
                <AudioButton text="Explain how you will use the money" />
              </div>
              <Textarea
                id="use_of_funds"
                placeholder="e.g., Pay mechanic to repair machine and buy spare parts"
                value={formData.use_of_funds}
                onChange={(e) => handleChange('use_of_funds', e.target.value)}
                className="min-h-24 text-lg"
                data-testid="use-funds-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="repayment_plan" className="text-base font-semibold">
                  How will you repay? *
                </Label>
                <AudioButton text="Describe your plan to repay this loan" />
              </div>
              <Textarea
                id="repayment_plan"
                placeholder="e.g., I have a big order due next week, will pay back from that income"
                value={formData.repayment_plan}
                onChange={(e) => handleChange('repayment_plan', e.target.value)}
                className="min-h-24 text-lg"
                data-testid="repayment-plan-input"
              />
            </div>

            <div className="border-t border-slate-200 pt-6">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Auto-Approval Criteria
                </h4>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Request ≤ 25% of your contingency limit</li>
                  <li>• Last 3 loans repaid on time</li>
                  <li>• At least 1 coaching module completed</li>
                  <li>• Evidence uploaded (optional for auto-approval)</li>
                </ul>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-accent hover:bg-accent/90 text-white h-14 text-lg font-medium"
              disabled={loading}
              data-testid="submit-request"
            >
              {loading ? 'Submitting...' : 'Submit Emergency Request'}
            </Button>
          </form>
        </div>

        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 text-center">
          <p className="text-sm text-slate-700">
            <strong>Note:</strong> This is your break-glass emergency fund. Use it wisely to maintain access for future needs.
          </p>
        </div>
      </div>
    </Layout>
  );
};
