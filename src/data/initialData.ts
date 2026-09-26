import { Member, Transaction, MandalSettings } from '../types';

export const initialSettings: MandalSettings = {
  mandalName: 'श्री स्वराज्य प्रतिष्ठान (रजि.)',
  tagline: 'संस्कृती जतन आणि सामाजिक बांधिलकी',
  address: 'मुख्य चौक, गणेश मंदिर रोड, पुणे - ४११००१',
  presidentName: 'राजेश शिंदें',
  treasurerName: 'संतोष माने',
  secretaryName: 'किरण देशमुख',
  financialYear: '२०२५-२०२६',
  upiId: 'swarajya.mandal@paytm',
  phone: '+91 98220 12345'
};

export const initialMembers: Member[] = [
  {
    id: 'M-101',
    name: 'राजेश बाबुराव शिंदे',
    phone: '9822012345',
    role: 'President',
    address: 'फ्लॅट नं. ४, शिवनेरी अपार्टमेंट, पुणे',
    joinDate: '2023-01-15',
    totalContribution: 15000,
    status: 'Active'
  },
  {
    id: 'M-102',
    name: 'संतोष जयसिंग माने',
    phone: '9422334455',
    role: 'Treasurer',
    address: 'गुरुवार पेठ, पुणे',
    joinDate: '2023-01-15',
    totalContribution: 11000,
    status: 'Active'
  },
  {
    id: 'M-103',
    name: 'किरण दत्तात्रय देशमुख',
    phone: '9765432109',
    role: 'Secretary',
    address: 'सदाशिव पेठ, पुणे',
    joinDate: '2023-02-10',
    totalContribution: 10000,
    status: 'Active'
  },
  {
    id: 'M-104',
    name: 'विजय अनाजी पवार',
    phone: '9888776655',
    role: 'Core Member',
    address: 'वारजे मालवाडी, पुणे',
    joinDate: '2024-05-20',
    totalContribution: 5100,
    status: 'Active'
  },
  {
    id: 'M-105',
    name: 'सुनील तानाजी जाधव',
    phone: '9112233445',
    role: 'General Member',
    address: 'कोथरूड, पुणे',
    joinDate: '2024-06-11',
    totalContribution: 2500,
    status: 'Active'
  },
  {
    id: 'M-106',
    name: 'अमित आनंदराव पाटणकर',
    phone: '9923456789',
    role: 'Patron',
    address: 'डेक्कन जिमखाना, पुणे',
    joinDate: '2023-08-01',
    totalContribution: 25000,
    status: 'Active'
  }
];

export const initialTransactions: Transaction[] = [
  {
    id: 'TXN-501',
    date: '2026-09-01',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 5000,
    paymentMode: 'Online (UPI)',
    memberId: 'M-101',
    memberName: 'राजेश बाबुराव शिंदे',
    description: 'गणेशोत्सव वर्गणी वर्ष २०२६ - प्रथम हप्ता',
    referenceNo: 'UPI/4241928374',
  },
  {
    id: 'TXN-502',
    date: '2026-09-02',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 11000,
    paymentMode: 'Online (UPI)',
    memberId: 'M-102',
    memberName: 'संतोष जयसिंग माने',
    description: 'गणेशोत्सव वर्गणी पूर्ण',
    referenceNo: 'UPI/9837465213',
  },
  {
    id: 'TXN-503',
    date: '2026-09-03',
    type: 'Expense',
    category: 'Mandap & Decoration',
    amount: 25000,
    paymentMode: 'Bank Transfer',
    description: 'श्री साई मंडप डेकोरेटर्स - एडवांस पेमेंट',
    referenceNo: 'NEFT/HDFC000128',
  },
  {
    id: 'TXN-504',
    date: '2026-09-05',
    type: 'Expense',
    category: 'Sound System & Lighting',
    amount: 12000,
    paymentMode: 'Cash',
    description: 'डीजे व साऊंड सिस्टीम बुकिंग बुकिंग',
  },
  {
    id: 'TXN-505',
    date: '2026-09-10',
    type: 'Income',
    category: 'Donation (General)',
    amount: 15000,
    paymentMode: 'Online (UPI)',
    memberId: 'M-106',
    memberName: 'अमित आनंदराव पाटणकर',
    description: 'विशेष महाप्रसाद निधीसाठी देणगी',
    referenceNo: 'UPI/5564738291',
  },
  {
    id: 'TXN-506',
    date: '2026-09-12',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 8500,
    paymentMode: 'Cash',
    description: 'फुले, नैवेद्य व पूजेचे साहित्य खरेदी',
  },
  {
    id: 'TXN-507',
    date: '2026-09-15',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 5100,
    paymentMode: 'Online (UPI)',
    memberId: 'M-104',
    memberName: 'विजय अनाजी पवार',
    description: 'वर्गणी सन २०२६',
    referenceNo: 'UPI/1122334455',
  }
];
