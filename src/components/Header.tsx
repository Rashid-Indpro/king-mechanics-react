import React from 'react';
import { WorkshopData } from '../types';

interface HeaderProps {
  workshop: WorkshopData;
  billNumber: string;
  date: string;
  time: string;
  onLogoUpload?: (logoBase64: string) => void;
  isEditable?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  workshop,
  billNumber,
  date,
  time,
  onLogoUpload,
  isEditable = false
}) => {

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onLogoUpload) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onLogoUpload(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <header className="bill-header">
      <div className="workshop-info">
        <div className="logo-section">
          {workshop.logo && (
            <img 
              src={workshop.logo} 
              alt={`${workshop.name} Logo`}
              className="workshop-logo"
            />
          )}
          {isEditable && !workshop.logo && (
            <div className="logo-upload">
              <input
                type="file"
                id="logo-upload"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="logo-upload" className="upload-label">
                📷 Add Logo
              </label>
            </div>
          )}
        </div>
        
        <div className="workshop-details">
          <h1 className="workshop-name">{workshop.name}</h1>
          <p className="workshop-subtitle">{workshop.subtitle}</p>
          <div className="contact-info">
            <p className="address">{workshop.address}</p>
            <p className="contact">
              <span>📞 {workshop.phone}</span>
              {workshop.email && <span> | ✉️ {workshop.email}</span>}
            </p>
          </div>
        </div>
      </div>

      <div className="bill-info">
        <div className="bill-number">
          <h2>Bill No: <span>{billNumber}</span></h2>
        </div>
        <div className="bill-date-time">
          <p><strong>Date:</strong> {date}</p>
          <p><strong>Time:</strong> {time}</p>
        </div>
      </div>
    </header>
  );
};

export default Header;