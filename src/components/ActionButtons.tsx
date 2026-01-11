import React, { useState } from 'react';
import { BillData } from '../types';

interface ActionButtonsProps {
  billData: BillData;
  onGeneratePDF: () => Promise<void>;
  onPrint: () => void;
  onNewBill: () => void;
  onSaveBill?: () => void;
  isGeneratingPDF: boolean;
  isValid: boolean;
  formatCurrency: (amount: number) => string;
  pdfError?: string | null;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  billData,
  onGeneratePDF,
  onPrint,
  onNewBill,
  onSaveBill,
  isGeneratingPDF,
  isValid,
  formatCurrency,
  pdfError
}) => {
  
  const [showConfirmNew, setShowConfirmNew] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleGeneratePDF = async () => {
    if (!isValid) {
      showNotification('error', 'Please fill in all required fields before generating PDF');
      return;
    }

    try {
      await onGeneratePDF();
      showNotification('success', `PDF generated successfully for Bill ${billData.billNumber}`);
    } catch (error) {
      showNotification('error', 'Failed to generate PDF. Please try again.');
    }
  };

  const handlePrint = () => {
    if (!isValid) {
      showNotification('error', 'Please fill in all required fields before printing');
      return;
    }

    onPrint();
    showNotification('info', 'Print dialog opened');
  };

  const handleNewBill = () => {
    if (billData.customer.name || billData.services.some(s => s.name.trim())) {
      setShowConfirmNew(true);
    } else {
      onNewBill();
      showNotification('info', 'New bill created');
    }
  };

  const confirmNewBill = () => {
    onNewBill();
    setShowConfirmNew(false);
    showNotification('success', 'New bill created successfully');
  };

  const handleSaveBill = () => {
    if (!isValid) {
      showNotification('error', 'Please fill in all required fields before saving');
      return;
    }

    if (onSaveBill) {
      onSaveBill();
      showNotification('success', 'Bill saved to history');
    }
  };

  const hasValidData = billData.customer.name && billData.vehicle.number && 
    billData.services.some(s => s.name.trim() && s.rate > 0);

  return (
    <div className="action-buttons-section no-print">
      {/* Notification Toast */}
      {notification && (
        <div className={`notification toast ${notification.type}`} role="alert">
          <span className="notification-icon">
            {notification.type === 'success' && '✅'}
            {notification.type === 'error' && '❌'}
            {notification.type === 'info' && 'ℹ️'}
          </span>
          <span className="notification-message">{notification.message}</span>
          <button
            className="notification-close"
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* PDF Error Display */}
      {pdfError && (
        <div className="error-banner" role="alert">
          <span className="error-icon">⚠️</span>
          <span className="error-message">PDF Error: {pdfError}</span>
        </div>
      )}

      {/* Bill Summary Bar */}
      <div className="bill-summary-bar">
        <div className="bill-info">
          <span className="bill-number">Bill: {billData.billNumber}</span>
          <span className="bill-total">
            Total: {formatCurrency(billData.calculations.grandTotal)}
          </span>
          {billData.customer.name && (
            <span className="customer-name">Customer: {billData.customer.name}</span>
          )}
        </div>
        
        <div className="bill-status">
          <span className={`status-indicator ${isValid ? 'valid' : 'invalid'}`}>
            {isValid ? '✅ Ready' : '⚠️ Incomplete'}
          </span>
        </div>
      </div>

      {/* Main Action Buttons */}
      <div className="action-buttons">
        <div className="primary-actions">
          {/* Generate PDF Button */}
          <button
            type="button"
            className={`action-btn pdf-btn ${!isValid || isGeneratingPDF ? 'disabled' : ''}`}
            onClick={handleGeneratePDF}
            disabled={!isValid || isGeneratingPDF}
            aria-label="Generate PDF bill"
          >
            <span className="btn-icon">📄</span>
            <span className="btn-text">
              {isGeneratingPDF ? 'Generating PDF...' : 'Generate PDF'}
            </span>
            {isGeneratingPDF && <span className="spinner"></span>}
          </button>

          {/* Print Button */}
          <button
            type="button"
            className={`action-btn print-btn ${!isValid ? 'disabled' : ''}`}
            onClick={handlePrint}
            disabled={!isValid}
            aria-label="Print bill"
          >
            <span className="btn-icon">🖨️</span>
            <span className="btn-text">Print</span>
          </button>

          {/* Save to History Button */}
          {onSaveBill && (
            <button
              type="button"
              className={`action-btn save-btn ${!isValid ? 'disabled' : ''}`}
              onClick={handleSaveBill}
              disabled={!isValid}
              aria-label="Save bill to history"
            >
              <span className="btn-icon">💾</span>
              <span className="btn-text">Save</span>
            </button>
          )}
        </div>

        <div className="secondary-actions">
          {/* New Bill Button */}
          <button
            type="button"
            className="action-btn new-bill-btn"
            onClick={handleNewBill}
            aria-label="Create new bill"
          >
            <span className="btn-icon">📝</span>
            <span className="btn-text">New Bill</span>
          </button>

          {/* Quick Actions Dropdown */}
          <div className="dropdown-container">
            <button
              type="button"
              className="action-btn dropdown-toggle"
              aria-label="More actions"
            >
              <span className="btn-icon">⚙️</span>
              <span className="btn-text">More</span>
            </button>
            
            <div className="dropdown-menu">
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  navigator.clipboard.writeText(
                    `Bill ${billData.billNumber} - ${billData.customer.name} - ${formatCurrency(billData.calculations.grandTotal)}`
                  );
                  showNotification('success', 'Bill details copied to clipboard');
                }}
                disabled={!hasValidData}
              >
                📋 Copy Details
              </button>
              
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  const mailBody = `Bill Details:\nBill Number: ${billData.billNumber}\nCustomer: ${billData.customer.name}\nVehicle: ${billData.vehicle.number}\nTotal Amount: ${formatCurrency(billData.calculations.grandTotal)}`;
                  window.open(`mailto:?subject=Bill ${billData.billNumber}&body=${encodeURIComponent(mailBody)}`);
                }}
                disabled={!hasValidData}
              >
                📧 Email Details
              </button>
              
              <hr className="dropdown-divider" />
              
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  if (window.confirm('This will reload the page and you may lose unsaved changes. Continue?')) {
                    window.location.reload();
                  }
                }}
              >
                🔄 Refresh Page
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Action Bar */}
      <div className="mobile-action-bar mobile-only">
        <button
          type="button"
          className={`mobile-action-btn pdf-mobile ${!isValid || isGeneratingPDF ? 'disabled' : ''}`}
          onClick={handleGeneratePDF}
          disabled={!isValid || isGeneratingPDF}
        >
          {isGeneratingPDF ? '⏳' : '📄'}
          <span>PDF</span>
        </button>
        
        <button
          type="button"
          className={`mobile-action-btn print-mobile ${!isValid ? 'disabled' : ''}`}
          onClick={handlePrint}
          disabled={!isValid}
        >
          🖨️
          <span>Print</span>
        </button>
        
        <button
          type="button"
          className="mobile-action-btn new-mobile"
          onClick={handleNewBill}
        >
          📝
          <span>New</span>
        </button>
      </div>

      {/* Confirmation Modal for New Bill */}
      {showConfirmNew && (
        <div className="modal-overlay" onClick={() => setShowConfirmNew(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Bill?</h3>
            <p>
              You have unsaved changes in the current bill. Creating a new bill will clear all current data.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirmNew(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmNewBill}
              >
                Create New Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="keyboard-shortcuts no-print">
        <small>
          <strong>Shortcuts:</strong> 
          Ctrl+P (Print) | Ctrl+S (Save) | Ctrl+N (New Bill)
        </small>
      </div>
    </div>
  );
};

export default ActionButtons;