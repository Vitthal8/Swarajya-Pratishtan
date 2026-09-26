import { Member, Transaction, MandalSettings } from '../types';

export const initialSettings: MandalSettings = {
  mandalName: 'श्री स्वराज्य प्रतिष्ठान (रजि.)',
  tagline: 'संस्कृती जतन आणि सामाजिक बांधिलकी',
  address: 'पुणे',
  presidentName: 'प्रवीण परडे (Pravin Parde)',
  treasurerName: 'योगेश गंजें (Yogesh Ganje)',
  secretaryName: 'विठ्ठल माळी (Vitthal Mali - Admin)',
  financialYear: '२०२५-२०२६',
  upiId: 'swarajya.mandal@paytm',
  phone: '+91 98220 12345'
};

export const initialMembers: Member[] = [
  {
    id: 'M-100',
    name: 'प्रवीण परडे (Pravin Parde)',
    phone: '9822099999',
    role: 'President',
    address: 'पुणे',
    joinDate: '2026-01-01',
    totalContribution: 5000,
    status: 'Active'
  },
  {
    id: 'M-101',
    name: 'योगेश गंजें (Yogesh Ganje)',
    phone: '9822088888',
    role: 'Core Member',
    address: 'पुणे',
    joinDate: '2026-01-01',
    totalContribution: 5000,
    status: 'Active'
  },
  {
    id: 'M-102',
    name: 'विठ्ठल माळी (Vitthal Mali - Admin)',
    phone: '9822077777',
    role: 'Core Member',
    address: 'पुणे',
    joinDate: '2026-01-01',
    totalContribution: 5000,
    status: 'Active'
  },
  {
    id: 'M-103',
    name: 'निशांत पाटील',
    phone: '9822011111',
    role: 'Patron',
    address: 'पुणे',
    joinDate: '2026-08-01',
    totalContribution: 15500,
    status: 'Active'
  },
  {
    id: 'M-104',
    name: 'रमेश डोळे',
    phone: '9822022222',
    role: 'Patron',
    address: 'पुणे',
    joinDate: '2026-08-01',
    totalContribution: 7000,
    status: 'Active'
  },
  {
    id: 'M-105',
    name: 'सागर कांबळे',
    phone: '9822033333',
    role: 'Patron',
    address: 'पुणे',
    joinDate: '2026-08-01',
    totalContribution: 5000,
    status: 'Active'
  }
];

export const initialTransactions: Transaction[] = [
  // Income
  {
    id: 'TXN-301',
    date: '2026-08-15',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 2503,
    paymentMode: 'Cash',
    description: 'हनुमान नगर ची वर्गणी'
  },
  {
    id: 'TXN-302',
    date: '2026-08-15',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 1597,
    paymentMode: 'Online (UPI)',
    description: 'हनुमान नगर ची वर्गणी (Total 4100)',
    referenceNo: 'UPI/H1508'
  },
  {
    id: 'TXN-303',
    date: '2026-08-16',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 3036,
    paymentMode: 'Cash',
    description: 'वर्गणी'
  },
  {
    id: 'TXN-304',
    date: '2026-08-16',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 502,
    paymentMode: 'Online (UPI)',
    description: 'वर्गणी (Total 3538)',
    referenceNo: 'UPI/H1608'
  },
  {
    id: 'TXN-305',
    date: '2026-08-19',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 500,
    paymentMode: 'Cash',
    description: 'वर्गणी'
  },
  {
    id: 'TXN-306',
    date: '2026-08-22',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 3066,
    paymentMode: 'Cash',
    description: 'वर्गणी (Total 4425)'
  },
  {
    id: 'TXN-307',
    date: '2026-08-22',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 1259,
    paymentMode: 'Online (UPI)',
    description: 'वर्गणी',
    referenceNo: 'UPI/H2208'
  },
  {
    id: 'TXN-308',
    date: '2026-08-23',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 4425,
    paymentMode: 'Cash',
    description: 'Cash 4300 + coin 125'
  },
  {
    id: 'TXN-309',
    date: '2026-08-23',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 1457,
    paymentMode: 'Online (UPI)',
    description: 'वर्गणी (Total for day: 5882)',
    referenceNo: 'UPI/H2308'
  },
  {
    id: 'TXN-310',
    date: '2026-09-06',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 1925,
    paymentMode: 'Cash',
    description: 'Cash 1910 + coin 15'
  },
  {
    id: 'TXN-311',
    date: '2026-08-25',
    type: 'Income',
    category: 'Vargani (Festival Contribution)',
    amount: 17850,
    paymentMode: 'Cash',
    description: 'पोरांची वर्गणी (एकूण जमा)'
  },
  {
    id: 'TXN-312',
    date: '2026-08-25',
    type: 'Income',
    category: 'Sponsorship',
    amount: 15500,
    paymentMode: 'Bank Transfer',
    memberId: 'M-101',
    memberName: 'निशांत पाटील',
    description: 'Sponsorship निधी',
    referenceNo: 'NEFT/NISHANT'
  },
  {
    id: 'TXN-313',
    date: '2026-08-25',
    type: 'Income',
    category: 'Sponsorship',
    amount: 7000,
    paymentMode: 'Bank Transfer',
    memberId: 'M-102',
    memberName: 'रमेश डोळे',
    description: 'Sponsorship निधी',
    referenceNo: 'NEFT/RAMESH'
  },
  {
    id: 'TXN-314',
    date: '2026-08-25',
    type: 'Income',
    category: 'Sponsorship',
    amount: 5000,
    paymentMode: 'Bank Transfer',
    memberId: 'M-103',
    memberName: 'सागर कांबळे',
    description: 'Sponsorship निधी',
    referenceNo: 'NEFT/SAGAR'
  },

  // Expenses
  {
    id: 'TXN-401',
    date: '2026-08-06',
    type: 'Expense',
    category: 'Mandap & Decoration',
    amount: 13000,
    paymentMode: 'Bank Transfer',
    description: 'मूर्ती बुकिंग - Advance: 3000 (Amol Mali 2500, Nayan 500), Baki 10000. पूर्ण केले 13000.'
  },
  {
    id: 'TXN-402',
    date: '2026-09-04',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 300,
    paymentMode: 'Cash',
    description: 'दही हंडी मटका रासी खर्च 2'
  },
  {
    id: 'TXN-403',
    date: '2026-09-04',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 120,
    paymentMode: 'Cash',
    description: '१० मीटर रासी'
  },
  {
    id: 'TXN-404',
    date: '2026-09-04',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 118,
    paymentMode: 'Cash',
    description: 'दही 50, फुगा 20, दूध 48'
  },
  {
    id: 'TXN-405',
    date: '2026-09-04',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 120,
    paymentMode: 'Cash',
    description: 'नारळ 2/50, खायच पान 20, अगरबत्ती 10, देवाच हार 40'
  },
  {
    id: 'TXN-406',
    date: '2026-09-07',
    type: 'Expense',
    category: 'Visarjan / Procession',
    amount: 2200,
    paymentMode: 'Cash',
    description: 'फटाके'
  },
  {
    id: 'TXN-407',
    date: '2026-09-07',
    type: 'Expense',
    category: 'Sound System & Lighting',
    amount: 14000,
    paymentMode: 'Online (UPI)',
    description: 'बेंजो - Advance Online 4000, Baki 10000, पूर्ण केले 14000',
    referenceNo: 'UPI/BANJO'
  },
  {
    id: 'TXN-408',
    date: '2026-09-08',
    type: 'Expense',
    category: 'Visarjan / Procession',
    amount: 1000,
    paymentMode: 'Cash',
    description: 'Rainbow fog 8 short'
  },
  {
    id: 'TXN-409',
    date: '2026-09-09',
    type: 'Expense',
    category: 'Sound System & Lighting',
    amount: 950,
    paymentMode: 'Online (UPI)',
    description: 'ढोलकी - कॅश = 800, ऑनलाईन = 150'
  },
  {
    id: 'TXN-410',
    date: '2026-09-09',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 200,
    paymentMode: 'Cash',
    description: 'गणपती पाट'
  },
  {
    id: 'TXN-411',
    date: '2026-09-12',
    type: 'Expense',
    category: 'Printing & Publicity',
    amount: 350,
    paymentMode: 'Online (UPI)',
    description: 'लोगो'
  },
  {
    id: 'TXN-412',
    date: '2026-09-12',
    type: 'Expense',
    category: 'Printing & Publicity',
    amount: 150,
    paymentMode: 'Cash',
    description: 'पाटी'
  },
  {
    id: 'TXN-413',
    date: '2026-09-12',
    type: 'Expense',
    category: 'Printing & Publicity',
    amount: 1950,
    paymentMode: 'Cash',
    description: 'बॅनर 10/2 (10/2 chy 3)'
  },
  {
    id: 'TXN-414',
    date: '2026-09-13',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 75,
    paymentMode: 'Cash',
    description: 'पेपर रद्दी 2kg'
  },
  {
    id: 'TXN-415',
    date: '2026-09-13',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 1500,
    paymentMode: 'Cash',
    description: 'डिझेल'
  },
  {
    id: 'TXN-416',
    date: '2026-09-13',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 100,
    paymentMode: 'Cash',
    description: 'पाणी बॉटल - बेंजो वाले साठी'
  },
  {
    id: 'TXN-417',
    date: '2026-09-14',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 160,
    paymentMode: 'Cash',
    description: 'अगरबत्ती छोटी, हळद कुंकू, पान 10'
  },
  {
    id: 'TXN-418',
    date: '2026-09-14',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 420,
    paymentMode: 'Cash',
    description: 'मोदक'
  },
  {
    id: 'TXN-419',
    date: '2026-09-14',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 50,
    paymentMode: 'Cash',
    description: 'टाचणी पिन, शेपटी पिन'
  },
  {
    id: 'TXN-420',
    date: '2026-09-15',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 800,
    paymentMode: 'Cash',
    description: 'अगरबत्ती मोठी 3, छोटी 2, कपूर 1, धूप 1'
  },
  {
    id: 'TXN-421',
    date: '2026-09-15',
    type: 'Expense',
    category: 'Printing & Publicity',
    amount: 340,
    paymentMode: 'Cash',
    description: 'बॅनर'
  },
  {
    id: 'TXN-422',
    date: '2026-09-15',
    type: 'Expense',
    category: 'Mandap & Decoration',
    amount: 80,
    paymentMode: 'Cash',
    description: 'ऑरेंज झेंडा'
  },
  {
    id: 'TXN-423',
    date: '2026-09-17',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 200,
    paymentMode: 'Cash',
    description: 'कॅट'
  },
  {
    id: 'TXN-424',
    date: '2026-09-18',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 700,
    paymentMode: 'Online (UPI)',
    description: 'शौल (600 कॅश, ऑनलाईन 100rs)'
  },
  {
    id: 'TXN-425',
    date: '2026-09-19',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 82,
    paymentMode: 'Cash',
    description: 'पोरान साठी चाय'
  },
  {
    id: 'TXN-426',
    date: '2026-09-19',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 100,
    paymentMode: 'Cash',
    description: 'जेवणाच सामान आणले'
  },
  {
    id: 'TXN-427',
    date: '2026-09-19',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 18110,
    paymentMode: 'Cash',
    description: 'जेवणाच खर्च (टोटल 20,310 rs, 20,310 - 2,200 = 18,110)'
  },
  {
    id: 'TXN-428',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 700,
    paymentMode: 'Cash',
    description: 'फळे'
  },
  {
    id: 'TXN-429',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 740,
    paymentMode: 'Cash',
    description: 'सत्यनारायण पूजा समान'
  },
  {
    id: 'TXN-430',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 120,
    paymentMode: 'Cash',
    description: 'पोरान साठी आणि chef साठी चाय थंड'
  },
  {
    id: 'TXN-431',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 160,
    paymentMode: 'Cash',
    description: 'जेवण रॅपर'
  },
  {
    id: 'TXN-432',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 285,
    paymentMode: 'Cash',
    description: 'दुध'
  },
  {
    id: 'TXN-433',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 1650,
    paymentMode: 'Cash',
    description: 'पत्रावळी (1925 - 275 = 1650)'
  },
  {
    id: 'TXN-434',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 50,
    paymentMode: 'Cash',
    description: 'निरमा अँड स्कॉच बारस'
  },
  {
    id: 'TXN-435',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 700,
    paymentMode: 'Cash',
    description: 'जिलेबी'
  },
  {
    id: 'TXN-436',
    date: '2026-09-21',
    type: 'Expense',
    category: 'Mandap & Decoration',
    amount: 2860,
    paymentMode: 'Cash',
    description: 'जेवणाची भांडी'
  },
  {
    id: 'TXN-437',
    date: '2026-09-24',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 1500,
    paymentMode: 'Cash',
    description: 'अजय किचन'
  },
  {
    id: 'TXN-438',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 60,
    paymentMode: 'Cash',
    description: 'नसता'
  },
  {
    id: 'TXN-439',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Mandap & Decoration',
    amount: 70,
    paymentMode: 'Cash',
    description: 'पताके'
  },
  {
    id: 'TXN-440',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 1590,
    paymentMode: 'Cash',
    description: 'मिठाई'
  },
  {
    id: 'TXN-441',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 40,
    paymentMode: 'Cash',
    description: 'सील'
  },
  {
    id: 'TXN-442',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 170,
    paymentMode: 'Cash',
    description: 'चुरमुरे अँड तिळगुळ'
  },
  {
    id: 'TXN-443',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Pooja & Prasad',
    amount: 251,
    paymentMode: 'Cash',
    description: 'दक्षिणा'
  },
  {
    id: 'TXN-444',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Visarjan / Procession',
    amount: 1200,
    paymentMode: 'Cash',
    description: 'टेम्पो'
  },
  {
    id: 'TXN-445',
    date: '2026-09-25',
    type: 'Expense',
    category: 'Miscellaneous Expense',
    amount: 80,
    paymentMode: 'Cash',
    description: 'थंड (Daily Note)'
  }
];
