import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { agent } from '../utils/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { Shield, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export const AgentHub = () => {
  const [tasks, setTasks] = useState({ pending_loans: [], pending_contingency: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await agent.getTasks();
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (loanId) => {
    try {
      await agent.verify(loanId);
      toast.success('Loan verified successfully');
      fetchTasks();
    } catch (error) {
      toast.error('Verification failed');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading tasks...</div>
        </div>
      </Layout>
    );
  }

  const totalTasks = tasks.pending_loans.length + tasks.pending_contingency.length;

  return (
    <Layout>
      <div className="space-y-6" data-testid="agent-hub-page">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <Shield className="h-10 w-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary">Agent Hub</h1>
          </div>
          <p className="text-slate-600">Manage verifications, onboarding, and field tasks</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Pending Tasks</span>
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">{totalTasks}</div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Loan Verifications</span>
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {tasks.pending_loans.length}
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Contingency Reviews</span>
              <AlertCircle className="h-5 w-5 text-accent" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {tasks.pending_contingency.length}
            </div>
          </div>
        </div>

        {/* Pending Loans */}
        {tasks.pending_loans.length > 0 && (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="pending-loans-section"
          >
            <h2 className="text-xl font-heading font-semibold text-primary mb-4">
              Pending Loan Verifications
            </h2>
            <div className="space-y-3">
              {tasks.pending_loans.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                  data-testid={`loan-${loan.id}`}
                >
                  <div className="flex-1">
                    <div className="font-medium text-primary capitalize">
                      {loan.loan_type.replace('_', ' ')}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      Amount: ₹{loan.principal.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Applied: {new Date(loan.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleVerify(loan.id)}
                    className="bg-primary hover:bg-primary/90 text-white"
                    data-testid={`verify-${loan.id}`}
                  >
                    Verify & Approve
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Contingency */}
        {tasks.pending_contingency.length > 0 && (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
            data-testid="pending-contingency-section"
          >
            <h2 className="text-xl font-heading font-semibold text-primary mb-4">
              Pending Contingency Reviews
            </h2>
            <div className="space-y-3">
              {tasks.pending_contingency.map((request) => (
                <div
                  key={request.id}
                  className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                  data-testid={`contingency-${request.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="font-medium text-primary">
                      ₹{request.requested_amount.toLocaleString()} Emergency Request
                    </div>
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                      Needs Coach Review
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-slate-500">What happened:</span>
                      <p className="text-slate-700 mt-1">{request.what_happened}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Use of funds:</span>
                      <p className="text-slate-700 mt-1">{request.use_of_funds}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Repayment plan:</span>
                      <p className="text-slate-700 mt-1">{request.repayment_plan}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-3">
                    Requested: {new Date(request.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {totalTasks === 0 && (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center shadow-card"
            data-testid="no-tasks-message"
          >
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">All Clear!</h3>
            <p className="text-slate-600">No pending tasks at the moment.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};
