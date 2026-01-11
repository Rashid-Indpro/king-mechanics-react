import React, { useRef, useCallback, useMemo } from 'react';
import { useBillData } from '../hooks/useBillData';
import { useCalculations } from '../hooks/useCalculations';
import { usePDFGeneration } from '../hooks/usePDFGeneration';
import Header from './Header';
import CustomerForm from './CustomerForm';
import ServiceTable from './ServiceTable';
import Calculations from './Calculations';
import PaymentDetails from './PaymentDetails';
import ActionButtons from './ActionButtons';
import { DEFAULT_PAYMENT } from '../types';
import '../styles/BillMaker.css';

const BillMaker: React.FC = () => {
  const billRef = useRef<HTMLDivElement>(null);

  // Custom hooks for state management
  const {
    billNumber,
    customer,
    vehicle,
    workshop,
    services,
    payment,
    isLoading,
    errors,
    setCustomer,
    setVehicle,
    setWorkshop,
    setPayment,
    addService,
    removeService,
    updateService,
    getBillData,
    saveBillToHistory,
    resetBill,
    validateBill,
    clearErrors
  } = useBillData();

  const {
    calculations,
    updateServiceCharge,
    updateDiscountAmount,
    updateGstPercentage,
    toggleGst,
    formatCurrency,
    formatNumber,
    numberToWords,
    validateCalculations
  } = useCalculations(services);

  const {
    isGenerating: isGeneratingPDF,
    error: pdfError,
    generatePDF,
    printBill,
    clearError: clearPDFError
  } = usePDFGeneration();

  // Memoize the complete bill data to prevent unnecessary recalculations
  const completeBillData = useMemo(() => {
    const billData = getBillData();
    billData.calculations = calculations;
    return billData;
  }, [getBillData, calculations]);

  // PDF Generation Handler
  const handleGeneratePDF = useCallback(async () => {
    if (!validateBill()) {
      return;
    }

    if (!billRef.current) {
      console.error('Bill reference not found');
      return;
    }

    clearPDFError();

    try {
      await generatePDF(billRef.current, completeBillData);
      saveBillToHistory(completeBillData);
    } catch (error) {
      console.error('PDF generation failed:', error);
    }
  }, [validateBill, generatePDF, completeBillData, saveBillToHistory, clearPDFError]);

  // Print Handler
  const handlePrint = useCallback(() => {
    if (!validateBill()) {
      return;
    }

    if (!billRef.current) {
      console.error('Bill reference not found');
      return;
    }

    printBill(billRef.current);
    saveBillToHistory(completeBillData);
  }, [validateBill, printBill, saveBillToHistory, completeBillData]);

  // New Bill Handler
  const handleNewBill = useCallback(() => {
    resetBill();
    setPayment(DEFAULT_PAYMENT);
    clearErrors();
    clearPDFError();
  }, [resetBill, setPayment, clearErrors, clearPDFError]);

  // Save Bill Handler
  const handleSaveBill = useCallback(() => {
    if (!validateBill()) {
      return;
    }
    saveBillToHistory(completeBillData);
  }, [validateBill, saveBillToHistory, completeBillData]);

  // Logo Upload Handler
  const handleLogoUpload = useCallback((logoBase64: string) => {
    setWorkshop({
      ...workshop,
      logo: logoBase64
    });
  }, [workshop, setWorkshop]);

  // Validation state - memoized to prevent unnecessary recalculations
  const isValid = useMemo(() => {
    return validateBill() && validateCalculations().isValid;
  }, [validateBill, validateCalculations]);
  
  const validationErrors = useMemo(() => {
    return validateCalculations().errors;
  }, [validateCalculations]);

  // Current date/time - memoized to prevent constant updates
  const currentDateTime = useMemo(() => {
    const now = new Date();
    return {
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString('en-IN')
    };
  }, []);

  return (
    <div className="bill-maker-container">
      <div className="bill-maker-wrapper">
        {/* Loading Overlay */}
        {(isLoading || isGeneratingPDF) && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>{isGeneratingPDF ? 'Generating PDF...' : 'Loading...'}</p>
            </div>
          </div>
        )}

        {/* Action Buttons - Top */}
        <ActionButtons
          billData={completeBillData}
          onGeneratePDF={handleGeneratePDF}
          onPrint={handlePrint}
          onNewBill={handleNewBill}
          onSaveBill={handleSaveBill}
          isGeneratingPDF={isGeneratingPDF}
          isValid={isValid}
          formatCurrency={formatCurrency}
          pdfError={pdfError}
        />

        {/* Main Bill Content */}
        <main className="bill-content" ref={billRef}>
          {/* Workshop Header */}
          <Header
            workshop={workshop}
            billNumber={billNumber}
            date={currentDateTime.date}
            time={currentDateTime.time}
            onLogoUpload={handleLogoUpload}
            isEditable={true}
          />

          {/* Customer & Vehicle Information */}
          <CustomerForm
            customer={customer}
            vehicle={vehicle}
            onCustomerChange={setCustomer}
            onVehicleChange={setVehicle}
            errors={errors}
          />

          {/* Service Items Table */}
          <ServiceTable
            services={services}
            onServiceAdd={addService}
            onServiceRemove={removeService}
            onServiceUpdate={updateService}
            errors={errors}
          />

          {/* Calculations Section */}
          <Calculations
            calculations={calculations}
            onServiceChargeChange={updateServiceCharge}
            onDiscountChange={updateDiscountAmount}
            onGstToggle={toggleGst}
            onGstPercentageChange={updateGstPercentage}
            formatCurrency={formatCurrency}
            formatNumber={formatNumber}
            numberToWords={numberToWords}
          />

          {/* Payment Details */}
          <PaymentDetails
            payment={payment}
            grandTotal={calculations?.grandTotal || 0}
            onPaymentChange={setPayment}
            formatCurrency={formatCurrency}
          />

          {/* Bill Footer (Print Only) */}
          <footer className="bill-footer print-only">
            <div className="footer-content">
              <div className="signatures-section">
                <div className="customer-signature">
                  <div className="signature-line"></div>
                  <p>Customer Signature</p>
                </div>
                
                <div className="workshop-signature">
                  <div className="signature-line"></div>
                  <p>{workshop.signatory}</p>
                  <small>{workshop.name}</small>
                </div>
              </div>
              
              <div className="footer-note">
                <p>Thank you for choosing {workshop.name}!</p>
                <small>This is a computer-generated bill.</small>
              </div>

              <div className="bill-meta print-only">
                <small>
                  Generated on: {new Date().toLocaleString('en-IN')} | 
                  Bill ID: {billNumber}
                </small>
              </div>
            </div>
          </footer>
        </main>

        {/* Error Summary */}
        {(Object.keys(errors).length > 0 || Object.keys(validationErrors).length > 0) && (
          <div className="error-summary no-print">
            <h4>Please fix the following issues:</h4>
            <ul>
              {Object.entries(errors).map(([key, error]) => (
                <li key={key} className="error-item">
                  {error}
                </li>
              ))}
              {Object.entries(validationErrors).map(([key, error]) => (
                <li key={key} className="error-item">
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Status Bar */}
        <div className="status-bar no-print">
          <div className="status-info">
            <span className="status-item">
              Bill: {billNumber}
            </span>
            <span className="status-item">
              Services: {services.filter(s => s.name.trim()).length}
            </span>
            <span className="status-item">
              Total: {formatCurrency(calculations.grandTotal)}
            </span>
            <span className={`status-item ${isValid ? 'status-valid' : 'status-invalid'}`}>
              {isValid ? '✅ Ready' : '⚠️ Incomplete'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillMaker;