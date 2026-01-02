import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { repayments, loans as loansApi } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Wallet, CheckCircle, IndianRupee } from 'lucide-react';

export const Repayments = () => {
  const [myLoans, setMyLoans] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('upi');
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [loansRes, historyRes] = await Promise.all([
        loansApi.getMyLoans(),
        repayments.getHistory(),
      ]);
      const activeLoans = loansRes.data.loans.filter((l) =>
        ['approved', 'disbursed'].includes(l.status)
      );
      setMyLoans(activeLoans);
      setHistory(historyRes.data.repayments);
      if (activeLoans.length > 0) {
        setSelectedLoan(activeLoans[0].id);
      }
    } catch (error) {
      toast.error('Failed to load repayments');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!selectedLoan || !amount || parseFloat(amount) <= 0) {
      toast.error('Please fill all fields');
      return;
    }

    setPaying(true);
    try {
      const response = await repayments.pay({
        loan_id: selectedLoan,
        amount: parseFloat(amount),
        method,
      });
      toast.success(`Payment successful! New balance: ₹${response.data.new_balance}`);
      setAmount('');
      fetchData();
    } catch (error) {
      toast.error('Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const selectedLoanData = myLoans.find((l) => l.id === selectedLoan);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading repayments...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="repayments-page">
        <div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
            Repayments
          </h1>
          <p className="text-slate-600">Manage your loan repayments and track payment history</p>
        </div>

        {myLoans.length === 0 ? (
          <div
            className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center shadow-card"
            data-testid="no-loans-message"
          >
            <Wallet className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No Active Loans</h3>
            <p className="text-slate-600">You don't have any active loans requiring repayment.</p>
          </div>
        ) : (
          <>
            {/* Make Payment Section */}
            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 md:p-8 shadow-card"
              data-testid="payment-form"
            >
              <h2 className="text-xl font-heading font-semibold text-primary mb-6">Make a Payment</h2>
              <form onSubmit={handlePayment} className="space-y-6">
                <div>
                  <Label htmlFor="loan" className="text-base font-semibold mb-2 block">
                    Select Loan
                  </Label>
                  <Select value={selectedLoan} onValueChange={setSelectedLoan}>
                    <SelectTrigger className="h-14 text-lg" data-testid="loan-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {myLoans.map((loan) => (
                        <SelectItem key={loan.id} value={loan.id}>
                          {loan.loan_type.replace('_', ' ').toUpperCase()} - ₹
                          {loan.outstanding_balance.toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedLoanData && (
                    <div className="mt-2 text-sm text-slate-600">
                      Outstanding: ₹{selectedLoanData.outstanding_balance.toLocaleString()}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="amount" className="text-base font-semibold mb-2 block">
                    Amount to Pay
                  </Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-14 text-lg pl-12"
                      data-testid="amount-input"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="method" className="text-base font-semibold mb-2 block">
                    Payment Method
                  </Label>
                  <Select value={method} onValueChange={setMethod}>
                    <SelectTrigger className="h-14 text-lg" data-testid="method-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upi">UPI (Mock)</SelectItem>
                      <SelectItem value="cash">Cash (Agent)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-lg font-medium"
                  disabled={paying}
                  data-testid="pay-button"
                >
                  {paying ? 'Processing...' : 'Pay Now'}
                </Button>
              </form>
            </div>

            {/* Payment History */}
            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
              data-testid="payment-history"
            >
              <h2 className="text-xl font-heading font-semibold text-primary mb-4">
                Payment History
              </h2>
              {history.length === 0 ? (
                <p className="text-slate-600 text-center py-8">No payments made yet</p>
              ) : (
                <div className="space-y-3">
                  {history.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                      data-testid={`payment-${payment.id}`}
                    >
                      <div className="flex-1">
                        <div className="font-medium text-primary">
                          ₹{payment.amount.toLocaleString()}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          {new Date(payment.created_at).toLocaleDateString()} •{' '}
                          {payment.method.toUpperCase()}
                        </div>
                        {payment.transaction_id && (
                          <div className="text-xs text-slate-500 mt-1">
                            TXN: {payment.transaction_id}
                          </div>
                        )}
                      </div>
                      <div
                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                          payment.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : payment.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {payment.status === 'completed' && <CheckCircle className="h-4 w-4" />}
                        {payment.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};
