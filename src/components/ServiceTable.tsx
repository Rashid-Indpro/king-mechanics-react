import React, { useMemo } from 'react';
import { Service } from '../types';

interface ServiceTableProps {
  services: Service[];
  onServiceAdd: () => void;
  onServiceRemove: (id: number) => void;
  onServiceUpdate: (id: number, updates: Partial<Service>) => void;
  errors: Record<string, string>;
  isReadOnly?: boolean;
}

const ServiceTable: React.FC<ServiceTableProps> = ({
  services,
  onServiceAdd,
  onServiceRemove,
  onServiceUpdate,
  errors,
  isReadOnly = false
}) => {

  const commonServices = [
    'Engine Oil Change',
    'Air Filter Replacement',
    'Spark Plug Replacement',
    'Chain Cleaning & Lubrication',
    'Brake Pad Replacement',
    'Tire Air Pressure Check',
    'Carburetor Cleaning',
    'Battery Check',
    'Headlight Adjustment',
    'General Inspection',
    'Coolant Top-up',
    'Brake Oil Change',
    'Clutch Adjustment',
    'Chain & Sprocket Replacement',
    'Electrical Wiring Check'
  ];

  const handleServiceNameChange = (id: number, name: string) => {
    onServiceUpdate(id, { name });
  };

  const handleQuantityChange = (id: number, quantity: string) => {
    const numQuantity = parseInt(quantity, 10);
    if (!isNaN(numQuantity) && numQuantity > 0) {
      onServiceUpdate(id, { quantity: numQuantity });
    } else if (quantity === '') {
      onServiceUpdate(id, { quantity: 1 });
    }
  };

  const handleRateChange = (id: number, rate: string) => {
    const numRate = parseFloat(rate);
    if (!isNaN(numRate) && numRate >= 0) {
      onServiceUpdate(id, { rate: numRate });
    } else if (rate === '') {
      onServiceUpdate(id, { rate: 0 });
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const totalAmount = useMemo(() => {
    return services
      .filter(service => service.name.trim() !== '' && service.rate > 0)
      .reduce((sum, service) => sum + service.amount, 0);
  }, [services]);

  const canRemoveService = services.length > 1;

  return (
    <section className="services-section">
      <div className="section-header">
        <h3>Service Details</h3>
        {!isReadOnly && (
          <button
            type="button"
            onClick={onServiceAdd}
            className="add-service-btn"
            aria-label="Add new service"
          >
            ➕ Add Service
          </button>
        )}
      </div>

      {errors['services'] && (
        <div className="error-message section-error" role="alert">
          {errors['services']}
        </div>
      )}

      <div className="services-table-container">
        <table className="services-table">
          <thead>
            <tr>
              <th style={{ width: '5%' }}>#</th>
              <th style={{ width: '45%' }}>Service Description</th>
              <th style={{ width: '15%' }}>Quantity</th>
              <th style={{ width: '15%' }}>Rate (₹)</th>
              <th style={{ width: '15%' }}>Amount (₹)</th>
              {!isReadOnly && <th style={{ width: '5%' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {services.map((service, index) => (
              <tr key={service.id} className="service-row">
                <td className="serial-number">{index + 1}</td>
                
                {/* Service Name */}
                <td className="service-name-cell">
                  {isReadOnly ? (
                    <span className="readonly-text">{service.name}</span>
                  ) : (
                    <div className="service-name-input-group">
                      <input
                        type="text"
                        value={service.name}
                        onChange={(e) => handleServiceNameChange(service.id, e.target.value)}
                        placeholder="Enter service description"
                        className={`service-name-input ${
                          errors[`services.${service.id}.name`] ? 'error' : ''
                        }`}
                        list={`service-suggestions-${service.id}`}
                        aria-label={`Service name for row ${index + 1}`}
                      />
                      <datalist id={`service-suggestions-${service.id}`}>
                        {commonServices.map((suggestion) => (
                          <option key={suggestion} value={suggestion} />
                        ))}
                      </datalist>
                      {errors[`services.${service.id}.name`] && (
                        <span className="error-message" role="alert">
                          {errors[`services.${service.id}.name`]}
                        </span>
                      )}
                    </div>
                  )}
                </td>

                {/* Quantity */}
                <td className="quantity-cell">
                  {isReadOnly ? (
                    <span className="readonly-text text-center">{service.quantity}</span>
                  ) : (
                    <input
                      type="number"
                      value={service.quantity}
                      onChange={(e) => handleQuantityChange(service.id, e.target.value)}
                      min="1"
                      max="100"
                      className={`quantity-input ${
                        errors[`services.${service.id}.quantity`] ? 'error' : ''
                      }`}
                      aria-label={`Quantity for ${service.name || 'service'} ${index + 1}`}
                    />
                  )}
                </td>

                {/* Rate */}
                <td className="rate-cell">
                  {isReadOnly ? (
                    <span className="readonly-text text-right">
                      {formatCurrency(service.rate)}
                    </span>
                  ) : (
                    <input
                      type="number"
                      value={service.rate || ''}
                      onChange={(e) => handleRateChange(service.id, e.target.value)}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className={`rate-input ${
                        errors[`services.${service.id}.rate`] ? 'error' : ''
                      }`}
                      aria-label={`Rate for ${service.name || 'service'} ${index + 1}`}
                    />
                  )}
                </td>

                {/* Amount */}
                <td className="amount-cell">
                  <span className="amount-display text-right">
                    {formatCurrency(service.amount)}
                  </span>
                </td>

                {/* Actions */}
                {!isReadOnly && (
                  <td className="action-cell">
                    <button
                      type="button"
                      onClick={() => onServiceRemove(service.id)}
                      className="remove-service-btn"
                      disabled={!canRemoveService}
                      aria-label={`Remove service ${index + 1}`}
                      title={canRemoveService ? 'Remove this service' : 'At least one service is required'}
                    >
                      🗑️
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          
          {/* Subtotal Row */}
          <tfoot>
            <tr className="subtotal-row">
              <td colSpan={isReadOnly ? 4 : 5} className="subtotal-label">
                <strong>Services Subtotal:</strong>
              </td>
              <td className="subtotal-amount">
                <strong>{formatCurrency(totalAmount)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Quick add buttons for common services (only in edit mode) */}
      {!isReadOnly && (
        <div className="quick-services no-print">
          <h4>Quick Add Common Services:</h4>
          <div className="quick-service-buttons">
            {commonServices.slice(0, 6).map((serviceName) => (
              <button
                key={serviceName}
                type="button"
                className="quick-service-btn"
                onClick={() => {
                  onServiceAdd();
                  // Find the newly added service (last one) and update its name
                  setTimeout(() => {
                    const lastService = services[services.length - 1];
                    if (lastService && !lastService.name) {
                      onServiceUpdate(lastService.id, { name: serviceName });
                    }
                  }, 10);
                }}
              >
                {serviceName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile-friendly service summary for small screens */}
      <div className="services-mobile-summary mobile-only">
        <h4>Services Summary</h4>
        {services.filter(s => s.name.trim()).map((service, index) => (
          <div key={service.id} className="mobile-service-item">
            <div className="mobile-service-header">
              <span className="service-number">#{index + 1}</span>
              <span className="service-name">{service.name}</span>
            </div>
            <div className="mobile-service-details">
              <span>Qty: {service.quantity}</span>
              <span>Rate: {formatCurrency(service.rate)}</span>
              <span className="service-amount">Amount: {formatCurrency(service.amount)}</span>
            </div>
          </div>
        ))}
        <div className="mobile-subtotal">
          <strong>Subtotal: {formatCurrency(totalAmount)}</strong>
        </div>
      </div>
    </section>
  );
};

export default ServiceTable;