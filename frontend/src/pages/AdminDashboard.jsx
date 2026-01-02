import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { admin as adminApi } from '../utils/api';
import { toast } from 'sonner';
import { Users, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminApi.getDashboard();
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading admin dashboard...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="admin-dashboard-page">
        <div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
            Admin Dashboard
          </h1>
          <p className="text-slate-600">Platform overview and system management</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Total Borrowers</span>
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {data?.kpis?.total_borrowers || 0}
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Total Loans</span>
              <CreditCard className="h-5 w-5 text-secondary" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {data?.kpis?.total_loans || 0}
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Disbursed</span>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {data?.kpis?.total_disbursed || 0}
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-600">Active Loans</span>
              <AlertCircle className="h-5 w-5 text-accent" />
            </div>
            <div className="text-3xl font-heading font-bold text-primary">
              {data?.kpis?.active_loans || 0}
            </div>
          </div>
        </div>

        {/* Recent Loans */}
        <div
          className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
          data-testid="recent-loans-section"
        >
          <h2 className="text-xl font-heading font-semibold text-primary mb-4">Recent Loans</h2>
          {data?.recent_loans && data.recent_loans.length > 0 ? (
            <div className="space-y-3">
              {data.recent_loans.map((loan) => (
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
                      ₹{loan.principal.toLocaleString()} • {loan.status}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(loan.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8">No recent loans</p>
          )}
        </div>

        {/* Alerts */}
        <div
          className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
          data-testid="alerts-section"
        >
          <h2 className="text-xl font-heading font-semibold text-primary mb-4">Active Alerts</h2>
          {data?.alerts && data.alerts.length > 0 ? (
            <div className="space-y-3">
              {data.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${
                    alert.severity === 'high'
                      ? 'bg-red-50 border-red-300'
                      : alert.severity === 'medium'
                      ? 'bg-yellow-50 border-yellow-300'
                      : 'bg-blue-50 border-blue-300'
                  }`}
                  data-testid={`alert-${alert.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">{alert.message}</div>
                      <div className="text-xs text-slate-600 mt-1">
                        {new Date(alert.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded font-medium ${
                        alert.severity === 'high'
                          ? 'bg-red-200 text-red-800'
                          : alert.severity === 'medium'
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-blue-200 text-blue-800'
                      }`}
                    >
                      {alert.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8">No active alerts</p>
          )}
        </div>
      </div>
    </Layout>
  );
};
