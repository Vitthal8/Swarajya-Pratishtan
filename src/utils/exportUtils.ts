import { Transaction, Member, MandalSettings } from '../types';

// Heavy export libraries (xlsx ~400KB, jspdf ~350KB) are loaded on demand via
// dynamic import() so they stay out of the initial bundle. Each function is
// only invoked from user-clicked "Export" / "Download PDF" buttons.

export const exportTransactionsToExcel = async (transactions: Transaction[], filename: string = 'Swarajya_Pratishtan_Ledger.xlsx') => {
  const XLSX = await import('xlsx');
  const dataToExport = transactions.map((t, index) => ({
    'Sr No': index + 1,
    'Date': t.date,
    'Type': t.type,
    'Category': t.category,
    'Amount (₹)': t.amount,
    'Payment Mode': t.paymentMode,
    'Member / Donor Name': t.memberName || 'External / Other',
    'Description / Narration': t.description,
    'Reference / Ref No': t.referenceNo || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Ledger');

  // Auto-fit column widths
  const maxChars = (arr: string[]) => Math.max(...arr.map(v => (v ? v.toString().length : 10)));
  const cols = Object.keys(dataToExport[0] || {}).map(key => ({
    wch: Math.max(15, maxChars(dataToExport.map(row => String(row[key as keyof typeof row]))))
  }));
  worksheet['!cols'] = cols;

  XLSX.writeFile(workbook, filename);
};

export const exportMembersToExcel = async (members: Member[], filename: string = 'Swarajya_Pratishtan_Members.xlsx') => {
  const XLSX = await import('xlsx');
  const dataToExport = members.map((m, index) => ({
    'Sr No': index + 1,
    'Member ID': m.id,
    'Full Name': m.name,
    'Phone': m.phone,
    'Role': m.role,
    'Address': m.address,
    'Join Date': m.joinDate,
    'Total Contribution (₹)': m.totalContribution,
    'Status': m.status
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Member Directory');
  XLSX.writeFile(workbook, filename);
};

export const generateReceiptPDF = async (transaction: Transaction, settings: MandalSettings) => {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF();

  // Header Box
  doc.setFillColor(255, 107, 0); // Saffron accent
  doc.rect(15, 15, 180, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(settings.mandalName || 'Swarajya Pratishtan', 105, 25, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(settings.tagline || 'Ganpati Utsav & Samajik Upkram', 105, 32, { align: 'center' });
  doc.text(settings.address || 'Maharashtra, India', 105, 38, { align: 'center' });

  // Receipt Meta
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('OFFICIAL CONTRIBUTION / RECEIPT', 105, 55, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Receipt No: ${transaction.id}`, 20, 68);
  doc.text(`Date: ${transaction.date}`, 145, 68);

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(20, 74, 190, 74);

  // Details
  let startY = 86;
  const addRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 25, startY);
    doc.setFont('helvetica', 'normal');
    doc.text(value || '-', 75, startY);
    startY += 10;
  };

  // Ensure non-ASCII Marathi strings don't break standard Helvetica PDF fonts by showing English/transliterated fallback or clean text
  const cleanMemberName = transaction.memberName || 'General Donor / Contributor';
  const cleanCategory = transaction.category || 'Vargani';
  const cleanDescription = transaction.description || transaction.category;

  addRow('Received From:', cleanMemberName);
  addRow('Payment Type:', transaction.type);
  addRow('Category:', cleanCategory);
  addRow('Payment Mode:', transaction.paymentMode);
  if (transaction.referenceNo) {
    addRow('Reference No:', transaction.referenceNo);
  }
  addRow('Description:', cleanDescription);

  // Amount Highlight Box
  doc.setFillColor(245, 247, 250);
  doc.rect(20, startY + 5, 170, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(26, 35, 126); // Deep Blue
  doc.text(`Amount Received: Rs. ${transaction.amount.toLocaleString('en-IN')}/-`, 28, startY + 17);

  // Signatures
  startY += 45;
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(10);
  doc.text('Authorized Signatory', 30, startY);
  doc.text(settings.treasurerName || 'Treasurer', 30, startY + 6);
  doc.text('(Treasurer)', 30, startY + 12);

  doc.text('President / Secretary', 145, startY);
  doc.text(settings.presidentName || 'President', 145, startY + 6);
  doc.text('(President)', 145, startY + 12);

  // Footer note
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('This is a computer-generated digital receipt from Swarajya Pratishtan Management System.', 105, 280, { align: 'center' });

  doc.save(`Receipt_${transaction.id}_${transaction.date}.pdf`);
};
