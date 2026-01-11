import { useState, useEffect, useCallback, useMemo } from 'react';
import { Service, CalculationData, DEFAULT_CALCULATION } from '../types';

export const useCalculations = (services: Service[]) => {
  const [calculations, setCalculations] = useState<CalculationData>(DEFAULT_CALCULATION);
  const [serviceCharge, setServiceCharge] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [gstEnabled, setGstEnabled] = useState<boolean>(true);
  const [gstPercentage, setGstPercentage] = useState<number>(18);

  // Calculate subtotal from all services
  const subtotal = useMemo(() => {
    return services
      .filter(service => service.name.trim() !== '' && service.rate > 0)
      .reduce((sum, service) => sum + service.amount, 0);
  }, [services]);

  // Calculate GST amount
  const gstAmount = useMemo(() => {
    if (!gstEnabled) return 0;
    const taxableAmount = subtotal + serviceCharge - discountAmount;
    return (taxableAmount * gstPercentage) / 100;
  }, [subtotal, serviceCharge, discountAmount, gstEnabled, gstPercentage]);

  // Calculate grand total
  const grandTotal = useMemo(() => {
    return subtotal + serviceCharge - discountAmount + gstAmount;
  }, [subtotal, serviceCharge, discountAmount, gstAmount]);

  // Update calculations whenever dependencies change
  useEffect(() => {
    setCalculations({
      subtotal,
      serviceCharge,
      discountAmount,
      gstEnabled,
      gstPercentage,
      gstAmount,
      grandTotal
    });
  }, [subtotal, serviceCharge, discountAmount, gstEnabled, gstPercentage, gstAmount, grandTotal]);

  // Helper functions to update calculation parameters
  const updateServiceCharge = useCallback((amount: number) => {
    setServiceCharge(Math.max(0, amount));
  }, []);

  const updateDiscountAmount = useCallback((amount: number) => {
    const maxDiscount = subtotal + serviceCharge;
    setDiscountAmount(Math.max(0, Math.min(amount, maxDiscount)));
  }, [subtotal, serviceCharge]);

  const updateGstPercentage = useCallback((percentage: number) => {
    setGstPercentage(Math.max(0, Math.min(percentage, 100)));
  }, []);

  const toggleGst = useCallback(() => {
    setGstEnabled(prev => !prev);
  }, []);

  // Reset calculations
  const resetCalculations = useCallback(() => {
    setServiceCharge(0);
    setDiscountAmount(0);
    setGstEnabled(true);
    setGstPercentage(18);
  }, []);

  // Apply percentage discount
  const applyPercentageDiscount = useCallback((percentage: number) => {
    const discountAmount = ((subtotal + serviceCharge) * percentage) / 100;
    updateDiscountAmount(discountAmount);
  }, [subtotal, serviceCharge, updateDiscountAmount]);

  // Get calculation summary for display
  const getCalculationSummary = useCallback(() => {
    return {
      itemsCount: services.filter(s => s.name.trim() && s.rate > 0).length,
      subtotal,
      serviceCharge,
      discountAmount,
      taxableAmount: subtotal + serviceCharge - discountAmount,
      gstEnabled,
      gstPercentage,
      gstAmount,
      grandTotal,
      totalSavings: discountAmount
    };
  }, [services, subtotal, serviceCharge, discountAmount, gstEnabled, gstPercentage, gstAmount, grandTotal]);

  // Format currency for display
  const formatCurrency = useCallback((amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, []);

  // Format number with commas
  const formatNumber = useCallback((num: number): string => {
    return new Intl.NumberFormat('en-IN').format(num);
  }, []);

  // Convert number to words (for bill printing)
  const numberToWords = useCallback((amount: number): string => {
    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen'
    ];
    
    const tens = [
      '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    const convertHundreds = (num: number): string => {
      let result = '';
      
      if (num > 99) {
        result += ones[Math.floor(num / 100)] + ' Hundred ';
        num %= 100;
      }
      
      if (num > 19) {
        result += tens[Math.floor(num / 10)] + ' ';
        num %= 10;
      }
      
      if (num > 0) {
        result += ones[num] + ' ';
      }
      
      return result;
    };

    if (amount === 0) return 'Zero Rupees Only';
    
    let rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);
    
    let words = '';
    
    if (rupees >= 10000000) {
      words += convertHundreds(Math.floor(rupees / 10000000)) + 'Crore ';
      rupees %= 10000000;
    }
    
    if (rupees >= 100000) {
      words += convertHundreds(Math.floor(rupees / 100000)) + 'Lakh ';
      rupees %= 100000;
    }
    
    if (rupees >= 1000) {
      words += convertHundreds(Math.floor(rupees / 1000)) + 'Thousand ';
      rupees %= 1000;
    }
    
    if (rupees > 0) {
      words += convertHundreds(rupees);
    }
    
    words += 'Rupees';
    
    if (paise > 0) {
      words += ' and ' + convertHundreds(paise) + 'Paise';
    }
    
    return words.trim() + ' Only';
  }, []);

  // Validate calculation inputs
  const validateCalculations = useCallback(() => {
    const errors: Record<string, string> = {};
    
    if (serviceCharge < 0) {
      errors.serviceCharge = 'Service charge cannot be negative';
    }
    
    if (discountAmount < 0) {
      errors.discountAmount = 'Discount amount cannot be negative';
    }
    
    if (discountAmount > subtotal + serviceCharge) {
      errors.discountAmount = 'Discount amount cannot exceed subtotal + service charge';
    }
    
    if (gstPercentage < 0 || gstPercentage > 100) {
      errors.gstPercentage = 'GST percentage must be between 0 and 100';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }, [serviceCharge, discountAmount, subtotal, gstPercentage]);

  return {
    // Current calculations
    calculations,
    
    // Individual calculation components
    subtotal,
    serviceCharge,
    discountAmount,
    gstEnabled,
    gstPercentage,
    gstAmount,
    grandTotal,

    // Update functions
    updateServiceCharge,
    updateDiscountAmount,
    updateGstPercentage,
    toggleGst,
    resetCalculations,
    applyPercentageDiscount,

    // Utility functions
    getCalculationSummary,
    formatCurrency,
    formatNumber,
    numberToWords,
    validateCalculations
  };
};