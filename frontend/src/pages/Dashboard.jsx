import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { dashboard } from '../utils/api';
import { Button } from '../components/ui/button';
import {
  CreditCard,
  TrendingUp,
  AlertCircle,
  GraduationCap,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';
import { toast } from 'sonner';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await dashboard.get();
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading dashboard...</div>
        </div>
      </Layout>
    );
  }

  const healthColor =
    data?.health_score >= 70 ? 'text-green-600' : data?.health_score >= 40 ? 'text-yellow-600' : 'text-red-600';
  const healthBg =
    data?.health_score >= 70 ? 'bg-green-100' : data?.health_score >= 40 ? 'bg-yellow-100' : 'bg-red-100';

  return (
    <Layout>
      <div className="space-y-6" data-testid="dashboard-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary">Dashboard</h1>
            <p className="text-slate-600 mt-1">Welcome back! Here's your financial overview.</p>
          </div>
          <Link to="/contingency">
            <Button className="bg-accent hover:bg-accent/90 text-white h-12" data-testid="emergency-cta">
              <AlertCircle className="h-5 w-5 mr-2" />
              Request Emergency
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="health-score-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Health Score</span>
              <TrendingUp className="h-5 w-5 text-slate-400" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">{data?.health_score || 50}</div>
            <div className={`mt-2 text-xs font-medium ${healthColor} ${healthBg} px-2 py-1 rounded inline-block`}>
              {data?.health_score >= 70 ? 'Good' : data?.health_score >= 40 ? 'Fair' : 'Needs Attention'}
            </div>
          </div>

          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="contingency-limit-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Contingency Limit</span>
              <AlertCircle className="h-5 w-5 text-accent" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              ₹{(data?.contingency_limit || 0).toLocaleString()}
            </div>
            <div className="mt-2 text-xs text-slate-500">Available for emergencies</div>
          </div>

          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="outstanding-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Outstanding Balance</span>
              <CreditCard className="h-5 w-5 text-secondary" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              ₹{(data?.total_outstanding || 0).toLocaleString()}
            </div>
            {data?.next_due_date && (
              <div className="mt-2 text-xs text-slate-500">
                Next due: {new Date(data.next_due_date).toLocaleDateString()}
              </div>
            )}
          </div>

          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="coaching-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Coaching Progress</span>
              <GraduationCap className="h-5 w-5 text-secondary" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">{data?.coaching_completions || 0}</div>
            <div className="mt-2 text-xs text-slate-500">Modules completed</div>
          </div>
        </div>

        {/* AI Suggestions */}
        <div
          className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
          data-testid="ai-suggestions-section"
        >
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="h-6 w-6 text-secondary" />
            <h2 className="text-xl font-heading font-semibold text-primary">AI-Powered Suggestions</h2>
          </div>
          <div className="space-y-3">
            {data?.ai_suggestions?.map((suggestion, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                data-testid={`ai-suggestion-${index}`}
              >
                <div className="flex-1">
                  <div className="font-medium text-primary">{suggestion.action}</div>
                  <div className="text-sm text-slate-600 mt-1">Impact: {suggestion.impact}</div>
                </div>
                <div className="text-xs bg-secondary/20 text-secondary px-2 py-1 rounded font-medium">
                  {suggestion.confidence}% confidence
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Loans */}
        {data?.active_loans && data.active_loans.length > 0 && (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="active-loans-section"
          >
            <h2 className="text-xl font-heading font-semibold text-primary mb-4">Active Loans</h2>
            <div className="space-y-3">
              {data.active_loans.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                  data-testid={`loan-${loan.id}`}
                >
                  <div>
                    <div className="font-medium text-primary capitalize">{loan.loan_type.replace('_', ' ')}</div>
                    <div className="text-sm text-slate-600 mt-1">
                      Outstanding: ₹{loan.outstanding_balance.toLocaleString()}
                    </div>
                  </div>
                  <Link to={`/my-loans`}>
                    <Button variant="ghost" size="sm" data-testid="view-loan-button">
                      View <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/apply-loan" className="block">
            <div
              className="bg-white dark:bg-surface-dark border-2 border-primary hover:shadow-hover transition-all rounded-xl p-6 text-center cursor-pointer"
              data-testid="apply-loan-card"
            >
              <CreditCard className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-heading font-semibold text-primary">Apply for Loan</h3>
              <p className="text-sm text-slate-600 mt-1">Start your loan application</p>
            </div>
          </Link>

          <Link to="/coaching" className="block">
            <div
              className="bg-white dark:bg-surface-dark border-2 border-secondary hover:shadow-hover transition-all rounded-xl p-6 text-center cursor-pointer"
              data-testid="coaching-modules-card"
            >
              <GraduationCap className="h-8 w-8 text-secondary mx-auto mb-3" />
              <h3 className="font-heading font-semibold text-primary">Coaching Modules</h3>
              <p className="text-sm text-slate-600 mt-1">Learn and grow your skills</p>
            </div>
          </Link>

          <Link to="/repayments" className="block">
            <div
              className="bg-white dark:bg-surface-dark border-2 border-accent hover:shadow-hover transition-all rounded-xl p-6 text-center cursor-pointer"
              data-testid="make-payment-card"
            >
              <TrendingUp className="h-8 w-8 text-accent mx-auto mb-3" />
              <h3 className="font-heading font-semibold text-primary">Make Payment</h3>
              <p className="text-sm text-slate-600 mt-1">Repay your loans</p>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
};
