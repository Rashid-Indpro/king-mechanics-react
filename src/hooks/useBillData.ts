import { useState, useEffect, useCallback } from 'react';
import { 
  BillData, 
  Service, 
  CustomerData, 
  VehicleData, 
  WorkshopData, 
  PaymentData,
  DEFAULT_WORKSHOP,
  DEFAULT_PAYMENT,
  STORAGE_KEYS 
} from '../types';

export const useBillData = () => {
  // State for bill data
  const [billNumber, setBillNumber] = useState<string>('');
  const [customer, setCustomer] = useState<CustomerData>({ name: '', phone: '' });
  const [vehicle, setVehicle] = useState<VehicleData>({ number: '', model: '', serviceType: '' });
  const [workshop, setWorkshop] = useState<WorkshopData>(DEFAULT_WORKSHOP);
  const [services, setServices] = useState<Service[]>([
    { id: 1, name: '', quantity: 1, rate: 0, amount: 0 }
  ]);
  const [payment, setPayment] = useState<PaymentData>(DEFAULT_PAYMENT);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Generate unique bill number
  const generateBillNumber = useCallback(() => {
    const storedCounter = localStorage.getItem(STORAGE_KEYS.BILL_COUNTER);
    const counter = storedCounter ? parseInt(storedCounter, 10) + 1 : 1;
    const newBillNumber = `KM${counter.toString().padStart(3, '0')}`;
    localStorage.setItem(STORAGE_KEYS.BILL_COUNTER, counter.toString());
    setBillNumber(newBillNumber);
    return newBillNumber;
  }, []);

  // Initialize bill on component mount
  useEffect(() => {
    generateBillNumber();
    
    // Load workshop data from localStorage
    const savedWorkshop = localStorage.getItem(STORAGE_KEYS.WORKSHOP_DATA);
    if (savedWorkshop) {
      try {
        setWorkshop(JSON.parse(savedWorkshop));
      } catch (error) {
        console.warn('Failed to parse saved workshop data:', error);
      }
    }
  }, [generateBillNumber]);

  // Save workshop data to localStorage when changed
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WORKSHOP_DATA, JSON.stringify(workshop));
  }, [workshop]);

  // Service management functions
  const addService = useCallback(() => {
    const newService: Service = {
      id: Math.max(...services.map(s => s.id), 0) + 1,
      name: '',
      quantity: 1,
      rate: 0,
      amount: 0
    };
    setServices(prev => [...prev, newService]);
  }, [services]);

  const removeService = useCallback((id: number) => {
    setServices(prev => prev.filter(service => service.id !== id));
  }, []);

  const updateService = useCallback((id: number, updates: Partial<Service>) => {
    setServices(prev =>
      prev.map(service => {
        if (service.id === id) {
          const updated = { ...service, ...updates };
          // Auto-calculate amount when quantity or rate changes
          if ('quantity' in updates || 'rate' in updates) {
            updated.amount = updated.quantity * updated.rate;
          }
          return updated;
        }
        return service;
      })
    );
  }, []);

  // Create complete bill data object
  const getBillData = useCallback((): BillData => {
    const now = new Date();
    return {
      billNumber,
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString('en-IN'),
      customer,
      vehicle,
      workshop,
      services: services.filter(service => service.name.trim() !== ''),
      calculations: {
        subtotal: 0, // Will be calculated by useCalculations hook
        serviceCharge: 0,
        discountAmount: 0,
        gstEnabled: true,
        gstPercentage: 18,
        gstAmount: 0,
        grandTotal: 0
      },
      payment
    };
  }, [billNumber, customer, vehicle, workshop, services, payment]);

  // Save bill to history
  const saveBillToHistory = useCallback((billData: BillData) => {
    setIsLoading(true);
    try {
      const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.BILL_HISTORY) || '[]');
      const newHistory = [billData, ...history.slice(0, 99)]; // Keep only last 100 bills
      localStorage.setItem(STORAGE_KEYS.BILL_HISTORY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Failed to save bill to history:', error);
      setErrors(prev => ({ ...prev, save: 'Failed to save bill to history' }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load bill from history
  const loadBillFromHistory = useCallback((billData: BillData) => {
    setBillNumber(billData.billNumber);
    setCustomer(billData.customer);
    setVehicle(billData.vehicle);
    setServices(billData.services.length > 0 ? billData.services : [{ id: 1, name: '', quantity: 1, rate: 0, amount: 0 }]);
    setPayment(billData.payment);
  }, []);

  // Reset form for new bill
  const resetBill = useCallback(() => {
    generateBillNumber();
    setCustomer({ name: '', phone: '' });
    setVehicle({ number: '', model: '', serviceType: '' });
    setServices([{ id: 1, name: '', quantity: 1, rate: 0, amount: 0 }]);
    setPayment(DEFAULT_PAYMENT);
    setErrors({});
  }, [generateBillNumber]);

  // Form validation
  const validateBill = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customer.name.trim()) {
      newErrors['customer.name'] = 'Customer name is required';
    }

    if (!customer.phone.trim()) {
      newErrors['customer.phone'] = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(customer.phone.replace(/\D/g, ''))) {
      newErrors['customer.phone'] = 'Please enter a valid 10-digit phone number';
    }

    if (!vehicle.number.trim()) {
      newErrors['vehicle.number'] = 'Vehicle number is required';
    }

    if (!vehicle.model.trim()) {
      newErrors['vehicle.model'] = 'Vehicle model is required';
    }

    if (!vehicle.serviceType.trim()) {
      newErrors['vehicle.serviceType'] = 'Service type is required';
    }

    // Validate at least one service with positive rate
    const validServices = services.filter(s => s.name.trim() && s.rate > 0);
    if (validServices.length === 0) {
      newErrors['services'] = 'At least one service with valid rate is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [customer, vehicle, services]);

  return {
    // State
    billNumber,
    customer,
    vehicle,
    workshop,
    services,
    payment,
    isLoading,
    errors,

    // Actions
    setCustomer,
    setVehicle,
    setWorkshop,
    setPayment,
    addService,
    removeService,
    updateService,
    getBillData,
    saveBillToHistory,
    loadBillFromHistory,
    resetBill,
    validateBill,
    generateBillNumber,
    clearErrors: () => setErrors({})
  };
};