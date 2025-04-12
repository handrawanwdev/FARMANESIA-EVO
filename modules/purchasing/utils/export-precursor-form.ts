import { format } from 'date-fns';

// Define types for export function
interface PrecursorOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  uom: string;  // Unit of Measure
}

interface PrecursorOrderData {
  poNumber: string;
  date: Date;
  pharmacy: {
    name: string;
    address: string;
    license: string;
    sipa: string;  // Surat Izin Praktek Apoteker
    pharmacist: string;  // Nama Apoteker
  };
  supplier: {
    name: string;
    address: string;
  };
  items: PrecursorOrderItem[];
}

/**
 * Generates a standardized precursor drug order form (Surat Pesanan Prekursor Farmasi)
 * following Indonesian government regulations (BPOM & Kemenkes)
 */
/**
 * Generate a precursor order form using HTML and CSS for printing
 * instead of relying on PDF libraries that might cause compatibility issues
 */
export const generatePrecursorOrderForm = (data: PrecursorOrderData): void => {
  try {
    // Format the date
    const formattedDate = format(data.date, 'dd MMMM yyyy');
    
    // Create HTML content for the precursor order form
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Surat Pesanan Prekursor - ${data.poNumber}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
          }
          .letterhead {
            text-align: center;
            margin-bottom: 20px;
          }
          .letterhead h1 {
            font-size: 18px;
            margin-bottom: 5px;
            color: #000;
          }
          .letterhead h2 {
            font-size: 16px;
            margin-top: 0;
            border-bottom: 1px solid #000;
            padding-bottom: 5px;
          }
          .document-info {
            margin-bottom: 20px;
          }
          .section {
            margin-bottom: 15px;
          }
          .section h3 {
            font-size: 14px;
            margin-bottom: 5px;
          }
          .section-content {
            margin-left: 20px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            background-color: #f39c12; /* Orange theme color */
            color: #000;
            font-weight: bold;
            text-align: left;
            padding: 8px;
          }
          td {
            border: 1px solid #ddd;
            padding: 8px;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          .signature {
            text-align: right;
            margin-top: 50px;
            margin-right: 50px;
          }
          .signature-line {
            width: 200px;
            border-bottom: 1px solid #000;
            margin-left: auto;
            margin-bottom: 5px;
          }
          .warning {
            margin-top: 50px;
            text-align: center;
            color: red;
            font-size: 12px;
            font-weight: bold;
          }
          .notes {
            margin-top: 20px;
          }
          @media print {
            body {
              padding: 0;
              margin: 20px;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 20px;">
          <button onclick="window.print()" style="padding: 10px; background: linear-gradient(to right, #f39c12, #e67e22); color: white; border: none; border-radius: 4px; cursor: pointer;">Cetak Dokumen</button>
          <button onclick="window.close()" style="padding: 10px; background: #f1f1f1; color: #333; border: none; border-radius: 4px; margin-left: 10px; cursor: pointer;">Tutup</button>
        </div>
        
        <div class="letterhead">
          <h1>SURAT PESANAN PREKURSOR FARMASI</h1>
          <h2></h2>
        </div>
        
        <div class="document-info">
          <div><strong>Nomor:</strong> ${data.poNumber}</div>
          <div><strong>Tanggal:</strong> ${formattedDate}</div>
        </div>
        
        <div class="section">
          <h3>DATA APOTEK / SARANA KESEHATAN:</h3>
          <div class="section-content">
            <div><strong>Nama:</strong> ${data.pharmacy.name}</div>
            <div><strong>Alamat:</strong> ${data.pharmacy.address}</div>
            <div><strong>No. SIA:</strong> ${data.pharmacy.license}</div>
            <div><strong>Apoteker Penanggung Jawab:</strong> ${data.pharmacy.pharmacist}</div>
            <div><strong>No. SIPA:</strong> ${data.pharmacy.sipa}</div>
          </div>
        </div>
        
        <div class="section">
          <h3>DITUJUKAN KEPADA:</h3>
          <div class="section-content">
            <div><strong>Nama:</strong> ${data.supplier.name}</div>
            <div><strong>Alamat:</strong> ${data.supplier.address}</div>
          </div>
        </div>
        
        <div class="section">
          <h3>DAFTAR PESANAN PREKURSOR:</h3>
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Produk</th>
                <th>Jumlah</th>
                <th>Satuan</th>
              </tr>
            </thead>
            <tbody>
              ${data.items.map((item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.productName}</td>
                  <td>${item.quantity}</td>
                  <td>${item.uom}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="notes">
          <strong>Catatan:</strong>
          <ol>
            <li>Surat pesanan ini berlaku untuk satu kali pemesanan dan tidak memerlukan surat pengantar/pengambilan.</li>
            <li>Surat pesanan ini hanya berlaku 30 hari sejak tanggal dikeluarkan.</li>
          </ol>
        </div>
        
        <div class="signature">
          <div>Hormat kami,</div>
          <div>Apoteker Penanggung Jawab</div>
          <div style="height: 70px;"></div>
          <div class="signature-line"></div>
          <div>${data.pharmacy.pharmacist}</div>
          <div>SIPA: ${data.pharmacy.sipa}</div>
        </div>
        
        <div class="warning">
          DILARANG MENGGUNAKAN FOTOKOPI ATAU SALINAN DOKUMEN INI UNTUK PEMESANAN
        </div>
      </body>
      </html>
    `;
    
    // Open a new window with the HTML content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Popup window blocked. Please allow popups for this website.');
    }
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Focus on the new window
    printWindow.focus();
    
  } catch (error) {
    console.error('Error generating precursor form:', error);
    throw error;
  }
};

/**
 * Generate a mock pharmacy data for development purposes
 */
export const getMockPharmacyData = () => {
  return {
    name: "Apotek FARMAX",
    address: "Jl. Kesehatan No. 123, Jakarta Selatan, DKI Jakarta",
    license: "SIA-123456/2024/DINKES",
    sipa: "SIPA-7890/2024/DINKES",
    pharmacist: "Dr. Apt. Ahmad Fauzi",
  };
};
