import React from 'react';
import { CustomerData, VehicleData } from '../types';

interface CustomerFormProps {
  customer: CustomerData;
  vehicle: VehicleData;
  onCustomerChange: (customer: CustomerData) => void;
  onVehicleChange: (vehicle: VehicleData) => void;
  errors: Record<string, string>;
  isReadOnly?: boolean;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  customer,
  vehicle,
  onCustomerChange,
  onVehicleChange,
  errors,
  isReadOnly = false
}) => {

  const handleCustomerFieldChange = (field: keyof CustomerData, value: string) => {
    onCustomerChange({ ...customer, [field]: value });
  };

  const handleVehicleFieldChange = (field: keyof VehicleData, value: string) => {
    onVehicleChange({ ...vehicle, [field]: value });
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Limit to 10 digits
    const truncated = digits.substring(0, 10);
    
    // Format as 99999 99999
    if (truncated.length > 5) {
      return `${truncated.substring(0, 5)} ${truncated.substring(5)}`;
    }
    return truncated;
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    handleCustomerFieldChange('phone', formatted);
  };

  const serviceTypeOptions = [
    'General Service',
    'Oil Change',
    'Brake Service',
    'Engine Repair',
    'Electrical Work',
    'Body Work',
    'Tire Service',
    'Chain & Sprocket',
    'Carburetor Cleaning',
    'Full Service',
    'Emergency Repair',
    'Custom Work'
  ];

  return (
    <section className="customer-section">
      <h3>Customer & Vehicle Details</h3>
      
      <div className="form-grid">
        {/* Customer Information */}
        <div className="form-group-section">
          <h4>Customer Information</h4>
          
          <div className="form-group">
            <label htmlFor="customer-name" className="required">
              Customer Name
            </label>
            <input
              type="text"
              id="customer-name"
              value={customer.name}
              onChange={(e) => handleCustomerFieldChange('name', e.target.value)}
              placeholder="Enter customer name"
              className={errors['customer.name'] ? 'error' : ''}
              readOnly={isReadOnly}
              required
              aria-describedby={errors['customer.name'] ? 'customer-name-error' : undefined}
            />
            {errors['customer.name'] && (
              <span id="customer-name-error" className="error-message" role="alert">
                {errors['customer.name']}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="customer-phone" className="required">
              Phone Number
            </label>
            <input
              type="tel"
              id="customer-phone"
              value={customer.phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="Enter 10-digit phone number"
              className={errors['customer.phone'] ? 'error' : ''}
              readOnly={isReadOnly}
              required
              maxLength={11} // Formatted length: "99999 99999"
              aria-describedby={errors['customer.phone'] ? 'customer-phone-error' : undefined}
            />
            {errors['customer.phone'] && (
              <span id="customer-phone-error" className="error-message" role="alert">
                {errors['customer.phone']}
              </span>
            )}
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="form-group-section">
          <h4>Vehicle Information</h4>
          
          <div className="form-group">
            <label htmlFor="vehicle-number" className="required">
              Vehicle Number
            </label>
            <input
              type="text"
              id="vehicle-number"
              value={vehicle.number}
              onChange={(e) => handleVehicleFieldChange('number', e.target.value.toUpperCase())}
              placeholder="Enter vehicle number (e.g., MH12AB1234)"
              className={errors['vehicle.number'] ? 'error' : ''}
              readOnly={isReadOnly}
              required
              style={{ textTransform: 'uppercase' }}
              aria-describedby={errors['vehicle.number'] ? 'vehicle-number-error' : undefined}
            />
            {errors['vehicle.number'] && (
              <span id="vehicle-number-error" className="error-message" role="alert">
                {errors['vehicle.number']}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="vehicle-model" className="required">
              Vehicle Model
            </label>
            <input
              type="text"
              id="vehicle-model"
              value={vehicle.model}
              onChange={(e) => handleVehicleFieldChange('model', e.target.value)}
              placeholder="Enter vehicle model (e.g., Honda Activa 6G)"
              className={errors['vehicle.model'] ? 'error' : ''}
              readOnly={isReadOnly}
              required
              aria-describedby={errors['vehicle.model'] ? 'vehicle-model-error' : undefined}
            />
            {errors['vehicle.model'] && (
              <span id="vehicle-model-error" className="error-message" role="alert">
                {errors['vehicle.model']}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="service-type" className="required">
              Service Type
            </label>
            {isReadOnly ? (
              <input
                type="text"
                value={vehicle.serviceType}
                readOnly
                className="readonly-field"
              />
            ) : (
              <select
                id="service-type"
                value={vehicle.serviceType}
                onChange={(e) => handleVehicleFieldChange('serviceType', e.target.value)}
                className={errors['vehicle.serviceType'] ? 'error' : ''}
                required
                aria-describedby={errors['vehicle.serviceType'] ? 'service-type-error' : undefined}
              >
                <option value="">Select service type</option>
                {serviceTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            )}
            {errors['vehicle.serviceType'] && (
              <span id="service-type-error" className="error-message" role="alert">
                {errors['vehicle.serviceType']}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Info Summary for Print/PDF */}
      <div className="customer-summary print-only">
        <div className="summary-row">
          <span><strong>Customer:</strong> {customer.name}</span>
          <span><strong>Phone:</strong> {customer.phone}</span>
        </div>
        <div className="summary-row">
          <span><strong>Vehicle:</strong> {vehicle.number}</span>
          <span><strong>Model:</strong> {vehicle.model}</span>
          <span><strong>Service:</strong> {vehicle.serviceType}</span>
        </div>
      </div>
    </section>
  );
};

export default CustomerForm;