import { useCallback, useState } from 'react';
import html2pdf from 'html2pdf.js';
import { BillData, ExportOptions } from '../types';

export const usePDFGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate PDF from HTML element
  const generatePDF = useCallback(async (
    element: HTMLElement,
    billData: BillData,
    options: Partial<ExportOptions> = {}
  ): Promise<void> => {
    setIsGenerating(true);
    setError(null);

    try {
      const {
        filename = `Bill_${billData.billNumber}_${billData.customer.name.replace(/\s+/g, '_')}`,
        quality = 1,
        paperSize = 'a4'
      } = options;

      // Configure html2pdf options
      const pdfOptions = {
        margin: [10, 10, 10, 10] as [number, number, number, number], // 10mm margins
        filename: `${filename}.pdf`,
        image: { 
          type: 'jpeg' as const, 
          quality: quality 
        },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794, // A4 width in pixels at 96dpi
          windowHeight: 1123 // A4 height in pixels at 96dpi
        },
        jsPDF: { 
          unit: 'mm', 
          format: paperSize, 
          orientation: 'portrait' as const,
          compress: true
        },
        pagebreak: { 
          mode: ['avoid-all', 'css', 'legacy'],
          before: '.page-break-before',
          after: '.page-break-after',
          avoid: '.no-break'
        }
      };

      // Clone the element to avoid modifying the original
      const clonedElement = element.cloneNode(true) as HTMLElement;
      
      // Apply print-specific styles to cloned element
      clonedElement.style.width = '210mm';
      clonedElement.style.minHeight = '297mm';
      clonedElement.style.backgroundColor = '#ffffff';
      clonedElement.style.color = '#000000';
      clonedElement.style.fontFamily = 'Arial, sans-serif';
      clonedElement.style.fontSize = '14px';
      clonedElement.style.lineHeight = '1.4';

      // Hide elements that shouldn't appear in PDF
      const elementsToHide = clonedElement.querySelectorAll('.no-print, .action-buttons, button, .edit-mode');
      elementsToHide.forEach(el => {
        (el as HTMLElement).style.display = 'none';
      });

      // Ensure tables and content fit properly
      const tables = clonedElement.querySelectorAll('table');
      tables.forEach(table => {
        (table as HTMLElement).style.pageBreakInside = 'auto';
        (table as HTMLElement).style.borderCollapse = 'collapse';
      });

      // Add timestamp to document
      const timestamp = new Date().toISOString();
      console.log(`Generating PDF for bill ${billData.billNumber} at ${timestamp}`);

      // Generate the PDF
      await html2pdf()
        .set(pdfOptions)
        .from(clonedElement)
        .save();

      console.log(`PDF generated successfully for bill ${billData.billNumber}`);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate PDF';
      setError(errorMessage);
      console.error('PDF generation error:', err);
      throw new Error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Generate PDF from bill data without DOM element (for server-side rendering)
  const generatePDFFromData = useCallback(async (
    billData: BillData,
    options: Partial<ExportOptions> = {}
  ): Promise<void> => {
    setIsGenerating(true);
    setError(null);

    try {
      // Create a temporary HTML structure for the bill
      const billHTML = createBillHTML(billData);
      
      // Create temporary div element
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = billHTML;
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.width = '210mm';
      
      document.body.appendChild(tempDiv);

      try {
        await generatePDF(tempDiv, billData, options);
      } finally {
        // Clean up temporary element
        document.body.removeChild(tempDiv);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate PDF from data';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  }, [generatePDF]);

  // Create HTML structure for bill (used in generatePDFFromData)
  const createBillHTML = (billData: BillData): string => {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 210mm; margin: 0 auto; padding: 10mm; background: white;">
        <!-- Header -->
        <div style="text-align: center; border-bottom: 2px solid #2c5530; padding-bottom: 10px; margin-bottom: 20px;">
          <h1 style="color: #2c5530; margin: 0; font-size: 24px;">${billData.workshop.name}</h1>
          <p style="margin: 5px 0; color: #4a7c59; font-size: 16px;">${billData.workshop.subtitle}</p>
          <p style="margin: 0; font-size: 14px;">${billData.workshop.address}</p>
          <p style="margin: 5px 0; font-size: 14px;">Phone: ${billData.workshop.phone} | Email: ${billData.workshop.email}</p>
        </div>

        <!-- Bill Details -->
        <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
          <div>
            <h2 style="color: #2c5530; margin: 0 0 10px 0;">Bill No: ${billData.billNumber}</h2>
            <p style="margin: 5px 0;"><strong>Date:</strong> ${billData.date}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${billData.time}</p>
          </div>
          <div style="text-align: right;">
            <h3 style="color: #2c5530; margin: 0 0 10px 0;">Customer Details</h3>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${billData.customer.name}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${billData.customer.phone}</p>
            <p style="margin: 5px 0;"><strong>Vehicle:</strong> ${billData.vehicle.number}</p>
            <p style="margin: 5px 0;"><strong>Model:</strong> ${billData.vehicle.model}</p>
          </div>
        </div>

        <!-- Services Table -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8f9fa; border: 1px solid #ddd;">
              <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">#</th>
              <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Service</th>
              <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Qty</th>
              <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Rate</th>
              <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${billData.services.map((service, index) => `
              <tr style="border: 1px solid #ddd;">
                <td style="padding: 8px; border: 1px solid #ddd;">${index + 1}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${service.name}</td>
                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${service.quantity}</td>
                <td style="padding: 8px; text-align: right; border: 1px solid #ddd;">₹${service.rate.toFixed(2)}</td>
                <td style="padding: 8px; text-align: right; border: 1px solid #ddd;">₹${service.amount.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Calculations -->
        <div style="display: flex; justify-content: flex-end;">
          <div style="width: 300px; border: 1px solid #ddd; padding: 15px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
              <span>Subtotal:</span>
              <span>₹${billData.calculations.subtotal.toFixed(2)}</span>
            </div>
            ${billData.calculations.serviceCharge > 0 ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>Service Charge:</span>
                <span>₹${billData.calculations.serviceCharge.toFixed(2)}</span>
              </div>
            ` : ''}
            ${billData.calculations.discountAmount > 0 ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>Discount:</span>
                <span>-₹${billData.calculations.discountAmount.toFixed(2)}</span>
              </div>
            ` : ''}
            ${billData.calculations.gstEnabled ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>GST (${billData.calculations.gstPercentage}%):</span>
                <span>₹${billData.calculations.gstAmount.toFixed(2)}</span>
              </div>
            ` : ''}
            <hr style="margin: 10px 0; border: 1px solid #2c5530;">
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 16px;">
              <span>Grand Total:</span>
              <span>₹${billData.calculations.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div style="margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
          <div style="display: flex; justify-content: space-between;">
            <div>
              <p style="margin: 0; font-weight: bold;">Payment Method: ${billData.payment.method.toUpperCase()}</p>
              <p style="margin: 5px 0 0 0; font-size: 12px;">Thank you for choosing King Mechanics!</p>
            </div>
            <div style="text-align: center; border-top: 1px solid #333; width: 200px; padding-top: 5px;">
              <p style="margin: 0; font-size: 12px;">Authorized Signature</p>
              <p style="margin: 5px 0 0 0; font-size: 10px;">${billData.workshop.signatory}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // Print functionality
  const printBill = useCallback((element: HTMLElement): void => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setError('Unable to open print window. Please check popup blocker settings.');
      return;
    }

    const clonedElement = element.cloneNode(true) as HTMLElement;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill Print</title>
          <style>
            @media print {
              @page { 
                margin: 10mm; 
                size: A4; 
              }
              body { 
                font-family: Arial, sans-serif; 
                font-size: 14px; 
                line-height: 1.4; 
                margin: 0;
                padding: 0;
              }
              .no-print, .action-buttons, button, .edit-mode { 
                display: none !important; 
              }
              table { 
                border-collapse: collapse; 
                width: 100%; 
              }
              th, td { 
                border: 1px solid #000; 
                padding: 4px 8px; 
                text-align: left; 
              }
              .text-center { text-align: center; }
              .text-right { text-align: right; }
            }
            body { font-family: Arial, sans-serif; margin: 20px; }
            .no-print { display: none; }
          </style>
        </head>
        <body>
          ${clonedElement.outerHTML}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isGenerating,
    error,
    generatePDF,
    generatePDFFromData,
    printBill,
    clearError
  };
};