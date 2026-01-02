import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { loans } from '../utils/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { Wallet, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export const MyLoans = () => {
  const [myLoans, setMyLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const response = await loans.getMyLoans();
      setMyLoans(response.data.loans);
    } catch (error) {
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'approved':
      case 'disbursed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'repaid':
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case 'defaulted':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'approved':
      case 'disbursed':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'repaid':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'defaulted':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading loans...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="my-loans-page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
              My Loans
            </h1>
            <p className="text-slate-600">Track all your loan applications and repayment status</p>
          </div>
        </div>

        {myLoans.length === 0 ? (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center shadow-card"
            data-testid="no-loans-message"
          >
            <Wallet className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No Loans Yet</h3>
            <p className="text-slate-600 mb-6">You haven't applied for any loans yet.</p>
            <Button
              onClick={() => (window.location.href = '/apply-loan')}
              className="bg-primary hover:bg-primary/90 text-white"
              data-testid="apply-first-loan"
            >
              Apply for Your First Loan
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {myLoans.map((loan) => (
              <div
                key={loan.id}
                className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
                data-testid={`loan-card-${loan.id}`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-heading font-semibold text-primary capitalize">
                        {loan.loan_type.replace('_', ' ')}
                      </h3>
                      <div
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${
                          getStatusColor(loan.status)
                        }`}
                      >
                        {getStatusIcon(loan.status)}
                        {loan.status}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-slate-500">Principal:</span>
                        <div className="font-semibold text-primary">
                          ₹{loan.principal.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">Outstanding:</span>
                        <div className="font-semibold text-primary">
                          ₹{loan.outstanding_balance.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">Frequency:</span>
                        <div className="font-semibold text-primary capitalize">
                          {loan.repayment_frequency || 'N/A'}
                        </div>
                      </div>
                      {loan.next_due_date && (
                        <div>
                          <span className="text-slate-500">Next Due:</span>
                          <div className="font-semibold text-primary">
                            {new Date(loan.next_due_date).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-3">
                      Applied on: {new Date(loan.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  {['approved', 'disbursed'].includes(loan.status) && loan.outstanding_balance > 0 && (
                    <Button
                      onClick={() => (window.location.href = '/repayments')}
                      className="bg-primary hover:bg-primary/90 text-white"
                      data-testid={`repay-${loan.id}`}
                    >
                      Make Payment
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
