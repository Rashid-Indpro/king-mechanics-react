import React from 'react';
import { CalculationData } from '../types';

interface CalculationsProps {
  calculations: CalculationData;
  onServiceChargeChange: (amount: number) => void;
  onDiscountChange: (amount: number) => void;
  onGstToggle: () => void;
  onGstPercentageChange: (percentage: number) => void;
  isReadOnly?: boolean;
  formatCurrency: (amount: number) => string;
  formatNumber: (amount: number) => string;
  numberToWords?: (amount: number) => string;
}

const Calculations: React.FC<CalculationsProps> = ({
  calculations,
  onServiceChargeChange,
  onDiscountChange,
  onGstToggle,
  onGstPercentageChange,
  isReadOnly = false,
  formatCurrency,
  formatNumber,
  numberToWords
}) => {

  const handleServiceChargeChange = (value: string) => {
    const amount = parseFloat(value) || 0;
    onServiceChargeChange(Math.max(0, amount));
  };

  const handleDiscountChange = (value: string) => {
    const amount = parseFloat(value) || 0;
    onDiscountChange(Math.max(0, amount));
  };

  const handleGstPercentageChange = (value: string) => {
    const percentage = parseFloat(value) || 0;
    onGstPercentageChange(Math.max(0, Math.min(100, percentage)));
  };

  const applyPercentageDiscount = (percentage: number) => {
    const discountAmount = ((calculations.subtotal + calculations.serviceCharge) * percentage) / 100;
    onDiscountChange(discountAmount);
  };

  const taxableAmount = calculations.subtotal + calculations.serviceCharge - calculations.discountAmount;

  return (
    <section className="calculations-section">
      <h3>Bill Calculations</h3>
      
      <div className="calculations-container">
        <div className="calculation-inputs">
          {/* Service Charge */}
          <div className="calculation-row">
            <label htmlFor="service-charge">Service Charge:</label>
            <div className="input-group">
              {isReadOnly ? (
                <span className="readonly-amount">
                  {formatCurrency(calculations.serviceCharge)}
                </span>
              ) : (
                <>
                  <span className="currency-symbol">₹</span>
                  <input
                    type="number"
                    id="service-charge"
                    value={calculations.serviceCharge || ''}
                    onChange={(e) => handleServiceChargeChange(e.target.value)}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="amount-input"
                    aria-label="Additional service charge amount"
                  />
                </>
              )}
            </div>
          </div>

          {/* Discount */}
          <div className="calculation-row">
            <label htmlFor="discount-amount">Discount Amount:</label>
            <div className="input-group">
              {isReadOnly ? (
                <span className="readonly-amount discount">
                  -{formatCurrency(calculations.discountAmount)}
                </span>
              ) : (
                <>
                  <span className="currency-symbol">₹</span>
                  <input
                    type="number"
                    id="discount-amount"
                    value={calculations.discountAmount || ''}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                    min="0"
                    max={calculations.subtotal + calculations.serviceCharge}
                    step="0.01"
                    placeholder="0.00"
                    className="amount-input"
                    aria-label="Discount amount"
                  />
                </>
              )}
            </div>
          </div>

          {/* Quick Discount Buttons */}
          {!isReadOnly && (calculations.subtotal + calculations.serviceCharge) > 0 && (
            <div className="quick-discount-buttons no-print">
              <span className="quick-discount-label">Quick Discount:</span>
              <div className="discount-buttons">
                {[5, 10, 15, 20].map((percentage) => (
                  <button
                    key={percentage}
                    type="button"
                    className="discount-btn"
                    onClick={() => applyPercentageDiscount(percentage)}
                    title={`Apply ${percentage}% discount`}
                  >
                    {percentage}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* GST Settings */}
          <div className="calculation-row gst-row">
            <div className="gst-toggle">
              {isReadOnly ? (
                <span className="readonly-text">
                  GST: {calculations.gstEnabled ? 'Enabled' : 'Disabled'}
                </span>
              ) : (
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={calculations.gstEnabled}
                    onChange={onGstToggle}
                    aria-label="Enable or disable GST calculation"
                  />
                  <span className="checkbox-text">Include GST</span>
                </label>
              )}
            </div>
            
            {calculations.gstEnabled && (
              <div className="gst-percentage">
                <label htmlFor="gst-percentage">GST %:</label>
                {isReadOnly ? (
                  <span className="readonly-amount">{calculations.gstPercentage}%</span>
                ) : (
                  <div className="input-group">
                    <input
                      type="number"
                      id="gst-percentage"
                      value={calculations.gstPercentage}
                      onChange={(e) => handleGstPercentageChange(e.target.value)}
                      min="0"
                      max="100"
                      step="0.01"
                      className="percentage-input"
                      aria-label="GST percentage rate"
                    />
                    <span className="percentage-symbol">%</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Calculation Summary */}
        <div className="calculation-summary">
          <div className="summary-card">
            <h4>Bill Summary</h4>
            
            <div className="summary-row">
              <span>Services Subtotal:</span>
              <span className="amount">{formatCurrency(calculations.subtotal)}</span>
            </div>

            {calculations.serviceCharge > 0 && (
              <div className="summary-row">
                <span>Service Charge:</span>
                <span className="amount">{formatCurrency(calculations.serviceCharge)}</span>
              </div>
            )}

            {calculations.discountAmount > 0 && (
              <div className="summary-row discount-row">
                <span>Discount Applied:</span>
                <span className="amount discount">-{formatCurrency(calculations.discountAmount)}</span>
              </div>
            )}

            <div className="summary-row taxable-amount">
              <span>Taxable Amount:</span>
              <span className="amount">{formatCurrency(taxableAmount)}</span>
            </div>

            {calculations.gstEnabled && (
              <div className="summary-row gst-row">
                <span>GST ({calculations.gstPercentage}%):</span>
                <span className="amount">{formatCurrency(calculations.gstAmount)}</span>
              </div>
            )}

            <hr className="summary-divider" />

            <div className="summary-row grand-total">
              <span>Grand Total:</span>
              <span className="amount total">{formatCurrency(calculations.grandTotal)}</span>
            </div>

            {/* Amount in words */}
            {numberToWords && calculations.grandTotal > 0 && (
              <div className="amount-in-words">
                <small>
                  <strong>Amount in words:</strong><br />
                  {numberToWords(calculations.grandTotal)}
                </small>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile-friendly summary */}
      <div className="calculations-mobile-summary mobile-only">
        <div className="mobile-calc-item">
          <span>Subtotal:</span>
          <span>{formatCurrency(calculations.subtotal)}</span>
        </div>
        
        {calculations.serviceCharge > 0 && (
          <div className="mobile-calc-item">
            <span>Service Charge:</span>
            <span>{formatCurrency(calculations.serviceCharge)}</span>
          </div>
        )}
        
        {calculations.discountAmount > 0 && (
          <div className="mobile-calc-item discount">
            <span>Discount:</span>
            <span>-{formatCurrency(calculations.discountAmount)}</span>
          </div>
        )}
        
        {calculations.gstEnabled && (
          <div className="mobile-calc-item">
            <span>GST ({calculations.gstPercentage}%):</span>
            <span>{formatCurrency(calculations.gstAmount)}</span>
          </div>
        )}
        
        <div className="mobile-calc-item grand-total">
          <span>Grand Total:</span>
          <span>{formatCurrency(calculations.grandTotal)}</span>
        </div>
      </div>

      {/* Print-only detailed breakdown */}
      <div className="calculation-breakdown print-only">
        <table className="breakdown-table">
          <tbody>
            <tr>
              <td>Services Subtotal:</td>
              <td className="text-right">{formatCurrency(calculations.subtotal)}</td>
            </tr>
            {calculations.serviceCharge > 0 && (
              <tr>
                <td>Service Charge:</td>
                <td className="text-right">+ {formatCurrency(calculations.serviceCharge)}</td>
              </tr>
            )}
            {calculations.discountAmount > 0 && (
              <tr>
                <td>Discount Applied:</td>
                <td className="text-right discount">- {formatCurrency(calculations.discountAmount)}</td>
              </tr>
            )}
            <tr className="taxable-row">
              <td><strong>Taxable Amount:</strong></td>
              <td className="text-right"><strong>{formatCurrency(taxableAmount)}</strong></td>
            </tr>
            {calculations.gstEnabled && (
              <tr>
                <td>GST @ {calculations.gstPercentage}%:</td>
                <td className="text-right">+ {formatCurrency(calculations.gstAmount)}</td>
              </tr>
            )}
            <tr className="grand-total-row">
              <td><strong>GRAND TOTAL:</strong></td>
              <td className="text-right"><strong>{formatCurrency(calculations.grandTotal)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default Calculations;