import React from 'react';
import { PaymentData } from '../types';

interface PaymentDetailsProps {
  payment: PaymentData;
  grandTotal: number;
  onPaymentChange: (payment: PaymentData) => void;
  formatCurrency: (amount: number) => string;
  isReadOnly?: boolean;
}

const PaymentDetails: React.FC<PaymentDetailsProps> = ({
  payment,
  grandTotal,
  onPaymentChange,
  formatCurrency,
  isReadOnly = false
}) => {

  const paymentMethods = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'card', label: 'Card', icon: '💳' },
    { value: 'upi', label: 'UPI/Digital', icon: '📱' },
    { value: 'cheque', label: 'Cheque', icon: '📝' },
    { value: 'bank-transfer', label: 'Bank Transfer', icon: '🏦' }
  ] as const;

  const handleMethodChange = (method: PaymentData['method']) => {
    onPaymentChange({
      ...payment,
      method,
      // Clear transaction ID if changing from digital methods
      transactionId: ['upi', 'card', 'bank-transfer'].includes(method) ? payment.transactionId : undefined
    });
  };

  const handleAmountChange = (amount: string) => {
    const numAmount = parseFloat(amount) || 0;
    onPaymentChange({
      ...payment,
      amount: Math.max(0, numAmount)
    });
  };

  const handleTransactionIdChange = (transactionId: string) => {
    onPaymentChange({
      ...payment,
      transactionId: transactionId.trim() || undefined
    });
  };

  const handleStatusChange = (status: PaymentData['status']) => {
    onPaymentChange({
      ...payment,
      status
    });
  };

  const isPaidInFull = payment.amount >= grandTotal;
  const remainingAmount = Math.max(0, grandTotal - payment.amount);
  const excessAmount = payment.amount > grandTotal ? payment.amount - grandTotal : 0;

  const needsTransactionId = ['upi', 'card', 'bank-transfer'].includes(payment.method);

  return (
    <section className="payment-section">
      <h3>Payment Details</h3>
      
      <div className="payment-container">
        <div className="payment-form">
          {/* Payment Method Selection */}
          <div className="form-group">
            <label className="section-label">Payment Method:</label>
            {isReadOnly ? (
              <div className="readonly-payment-method">
                <span className="payment-method-display">
                  {paymentMethods.find(m => m.value === payment.method)?.icon} {' '}
                  {paymentMethods.find(m => m.value === payment.method)?.label || payment.method}
                </span>
              </div>
            ) : (
              <div className="payment-methods">
                {paymentMethods.map((method) => (
                  <label key={method.value} className="payment-method-option">
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.value}
                      checked={payment.method === method.value}
                      onChange={(e) => handleMethodChange(e.target.value as PaymentData['method'])}
                      aria-label={`Pay by ${method.label}`}
                    />
                    <span className="method-button">
                      <span className="method-icon">{method.icon}</span>
                      <span className="method-label">{method.label}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Amount Paid */}
          <div className="payment-row">
            <div className="form-group">
              <label htmlFor="amount-paid">Amount Paid:</label>
              {isReadOnly ? (
                <span className="readonly-amount">{formatCurrency(payment.amount)}</span>
              ) : (
                <div className="input-group">
                  <span className="currency-symbol">₹</span>
                  <input
                    type="number"
                    id="amount-paid"
                    value={payment.amount || ''}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="amount-input"
                    aria-label="Amount paid by customer"
                  />
                  <button
                    type="button"
                    className="full-amount-btn"
                    onClick={() => handleAmountChange(grandTotal.toString())}
                    title="Set to full amount"
                    aria-label="Set amount to full bill total"
                  >
                    Full
                  </button>
                </div>
              )}
            </div>

            {/* Payment Status */}
            <div className="form-group">
              <label htmlFor="payment-status">Status:</label>
              {isReadOnly ? (
                <span className={`payment-status readonly ${payment.status}`}>
                  {payment.status === 'completed' ? '✅ Completed' : '⏳ Pending'}
                </span>
              ) : (
                <select
                  id="payment-status"
                  value={payment.status}
                  onChange={(e) => handleStatusChange(e.target.value as PaymentData['status'])}
                  className={`status-select ${payment.status}`}
                  aria-label="Payment status"
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="completed">✅ Completed</option>
                </select>
              )}
            </div>
          </div>

          {/* Transaction ID (for digital payments) */}
          {needsTransactionId && (
            <div className="form-group">
              <label htmlFor="transaction-id">
                Transaction ID:
                {payment.method === 'upi' && ' (UPI Ref No.)'}
                {payment.method === 'card' && ' (Card Ref No.)'}
                {payment.method === 'bank-transfer' && ' (Transfer Ref No.)'}
              </label>
              {isReadOnly ? (
                <span className="readonly-text">{payment.transactionId || 'Not provided'}</span>
              ) : (
                <input
                  type="text"
                  id="transaction-id"
                  value={payment.transactionId || ''}
                  onChange={(e) => handleTransactionIdChange(e.target.value)}
                  placeholder={`Enter ${payment.method} transaction ID`}
                  className="transaction-input"
                  aria-label="Transaction reference ID"
                />
              )}
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="payment-summary">
          <div className="summary-card">
            <h4>Payment Summary</h4>
            
            <div className="summary-row">
              <span>Total Bill Amount:</span>
              <span className="amount">{formatCurrency(grandTotal)}</span>
            </div>
            
            <div className="summary-row">
              <span>Amount Paid:</span>
              <span className="amount">{formatCurrency(payment.amount)}</span>
            </div>

            <hr className="summary-divider" />

            {isPaidInFull ? (
              <>
                <div className="summary-row payment-complete">
                  <span>✅ Payment Status:</span>
                  <span className="status complete">PAID IN FULL</span>
                </div>
                {excessAmount > 0 && (
                  <div className="summary-row change-due">
                    <span>Change Due:</span>
                    <span className="amount change">{formatCurrency(excessAmount)}</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="summary-row payment-pending">
                  <span>⏳ Payment Status:</span>
                  <span className="status pending">PARTIAL PAYMENT</span>
                </div>
                <div className="summary-row balance-due">
                  <span>Balance Due:</span>
                  <span className="amount due">{formatCurrency(remainingAmount)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile-friendly payment info */}
      <div className="payment-mobile-summary mobile-only">
        <div className="mobile-payment-item">
          <span>Method:</span>
          <span>
            {paymentMethods.find(m => m.value === payment.method)?.icon} {' '}
            {paymentMethods.find(m => m.value === payment.method)?.label}
          </span>
        </div>
        
        <div className="mobile-payment-item">
          <span>Amount Paid:</span>
          <span>{formatCurrency(payment.amount)}</span>
        </div>
        
        <div className="mobile-payment-item">
          <span>Status:</span>
          <span className={`status ${payment.status}`}>
            {payment.status === 'completed' ? '✅ Completed' : '⏳ Pending'}
          </span>
        </div>
        
        {!isPaidInFull && (
          <div className="mobile-payment-item balance">
            <span>Balance Due:</span>
            <span className="amount-due">{formatCurrency(remainingAmount)}</span>
          </div>
        )}
      </div>

      {/* Print-only payment details */}
      <div className="payment-print-summary print-only">
        <div className="print-payment-info">
          <p><strong>Payment Method:</strong> {paymentMethods.find(m => m.value === payment.method)?.label}</p>
          {payment.transactionId && (
            <p><strong>Transaction ID:</strong> {payment.transactionId}</p>
          )}
          <p><strong>Amount Paid:</strong> {formatCurrency(payment.amount)}</p>
          <p><strong>Payment Status:</strong> {payment.status.toUpperCase()}</p>
          {!isPaidInFull && (
            <p><strong>Balance Due:</strong> {formatCurrency(remainingAmount)}</p>
          )}
          {excessAmount > 0 && (
            <p><strong>Change Due:</strong> {formatCurrency(excessAmount)}</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default PaymentDetails;