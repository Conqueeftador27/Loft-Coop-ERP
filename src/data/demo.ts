// Central demo dataset for LOFT COOP ERP.
// All figures are fictional and shared across modules so the demo stays internally consistent.

export const COOP = {
  name: 'LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE',
  shortName: 'Loft Community MPC',
  location: 'San Fernando City, La Union',
  address: '2/F Loft Corporate Center, Quezon Ave., San Fernando City, La Union 2500',
  tin: '009-482-117-000',
  regNo: 'C-2016-011428',
  email: 'info@loftcoop.demo',
  phone: '(072) 682-4411',
  currency: 'PHP',
  fiscalYear: 'Calendar Year',
}

export const BRANCHES = [
  { code: 'MAIN', name: 'Main Office', city: 'San Fernando City', manager: 'Rebecca V. Tolentino', members: 1420, savings: 11_240_000, loans: 24_860_000 },
  { code: 'BR2', name: 'Branch 2', city: 'Bauang', manager: 'Dennis M. Olario', members: 640, savings: 4_180_000, loans: 9_720_000 },
  { code: 'BR3', name: 'Branch 3', city: 'Agoo', manager: 'Marilou S. Fontanilla', members: 440, savings: 3_080_000, loans: 7_420_000 },
]

export type Member = {
  id: string
  name: string
  email: string
  phone: string
  branch: string
  category: string
  status: string
  joined: string
  shareCapital: number
  savings: number
  loans: number
  address: string
  birthdate: string
  occupation: string
  tin: string
  civilStatus: string
}

export const MEMBERS: Member[] = [
  { id: 'M-2016-0001', name: 'Maria Elena B. Dela Cruz', email: 'mel.delacruz@gmail.com', phone: '0917-845-2231', branch: 'Main Office', category: 'Regular', status: 'Active', joined: '2016-03-14', shareCapital: 485_000, savings: 262_400, loans: 185_000, address: 'Blk 4 Lot 12, Brgy. Sevilla, San Fernando City, La Union', birthdate: '1978-06-12', occupation: 'School Principal', tin: '214-587-003-000', civilStatus: 'Married' },
  { id: 'M-2017-0114', name: 'Juan P. Santos', email: 'juanpsantos@yahoo.com', phone: '0918-332-7740', branch: 'Main Office', category: 'Regular', status: 'Active', joined: '2017-08-22', shareCapital: 312_000, savings: 188_750, loans: 420_000, address: '18 Bonifacio St., Brgy. II, San Fernando City, La Union', birthdate: '1982-01-30', occupation: 'Hardware Owner', tin: '138-220-441-000', civilStatus: 'Married' },
  { id: 'M-2018-0207', name: 'Ana Marie C. Rosario', email: 'anamarie.rosario@gmail.com', phone: '0915-778-9012', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2018-01-09', shareCapital: 268_500, savings: 154_300, loans: 96_000, address: 'Purok 3, Brgy. Central East, Bauang, La Union', birthdate: '1986-11-04', occupation: 'Nurse', tin: '287-114-552-000', civilStatus: 'Single' },
  { id: 'M-2018-0261', name: 'Ricardo S. Agustin', email: 'rsagustin@gmail.com', phone: '0921-456-3388', branch: 'Branch 3 – Agoo', category: 'Associate', status: 'Active', joined: '2018-09-17', shareCapital: 96_000, savings: 48_200, loans: 45_000, address: 'Brgy. Sta. Rita, Agoo, La Union', birthdate: '1971-04-25', occupation: 'Farmer', tin: '164-902-337-000', civilStatus: 'Married' },
  { id: 'M-2019-0388', name: 'Lourdes T. Bacani', email: 'lourdes.bacani@gmail.com', phone: '0917-221-5566', branch: 'Main Office', category: 'Regular', status: 'Active', joined: '2019-05-03', shareCapital: 572_000, savings: 341_800, loans: 0, address: '45 Gov. Luna St., San Fernando City, La Union', birthdate: '1969-09-18', occupation: 'Retired Bank Manager', tin: '102-771-884-000', civilStatus: 'Widowed' },
  { id: 'M-2019-0412', name: 'Emmanuel D. Padilla', email: 'emmanuel.padilla@gmail.com', phone: '0995-884-2210', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2019-07-26', shareCapital: 214_000, savings: 97_650, loans: 260_000, address: 'Brgy. Paringao, Bauang, La Union', birthdate: '1984-02-11', occupation: 'Tricycle Operator', tin: '219-558-010-000', civilStatus: 'Married' },
  { id: 'M-2020-0531', name: 'Cristina M. Villanueva', email: 'cristina.v@gmail.com', phone: '0916-673-8845', branch: 'Main Office', category: 'Regular', status: 'Active', joined: '2020-02-14', shareCapital: 158_000, savings: 120_400, loans: 55_000, address: 'Brgy. Carlatan, San Fernando City, La Union', birthdate: '1990-12-02', occupation: 'Sari-sari Store Owner', tin: '304-118-720-000', civilStatus: 'Married' },
  { id: 'M-2020-0588', name: 'Florante G. Estrada', email: 'fg.estrada@gmail.com', phone: '0920-441-7788', branch: 'Branch 3 – Agoo', category: 'Associate', status: 'Suspended', joined: '2020-06-30', shareCapital: 42_000, savings: 12_800, loans: 78_500, address: 'Brgy. San Antonio, Agoo, La Union', birthdate: '1975-07-21', occupation: 'Fisherman', tin: '188-332-901-000', civilStatus: 'Married' },
  { id: 'M-2021-0644', name: 'Rowena A. Marquez', email: 'rowena.marquez@gmail.com', phone: '0917-556-1209', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2021-03-08', shareCapital: 128_000, savings: 76_500, loans: 140_000, address: 'Brgy. Taberna, Bauang, La Union', birthdate: '1993-08-15', occupation: 'Public School Teacher', tin: '341-882-015-000', civilStatus: 'Single' },
  { id: 'M-2022-0719', name: 'Benjamin L. Dinglasan', email: 'ben.dinglasan@gmail.com', phone: '0998-112-4477', branch: 'Main Office', category: 'Regular', status: 'Inactive', joined: '2022-11-19', shareCapital: 64_000, savings: 9_450, loans: 0, address: 'Brgy. Catbangen, San Fernando City, La Union', birthdate: '1966-03-07', occupation: 'Retired Government Employee', tin: '117-440-228-000', civilStatus: 'Married' },
  { id: 'M-2023-0821', name: 'Teresita Q. Abad', email: 'terez.abad@gmail.com', phone: '0935-886-1277', branch: 'Branch 3 – Agoo', category: 'Regular', status: 'Active', joined: '2023-01-25', shareCapital: 186_000, savings: 88_900, loans: 210_000, address: 'Brgy. Nazareno, Agoo, La Union', birthdate: '1979-10-29', occupation: 'Market Vendor', tin: '227-118-664-000', civilStatus: 'Married' },
  { id: 'M-2024-0912', name: 'Mark Anthony V. Soriano', email: 'mark.soriano@gmail.com', phone: '0906-334-5566', branch: 'Main Office', category: 'Associate', status: 'Pending', joined: '2024-10-12', shareCapital: 8_000, savings: 3_500, loans: 0, address: 'Brgy. Lingsat, San Fernando City, La Union', birthdate: '1998-05-23', occupation: 'Freelance Graphic Designer', tin: '382-551-117-000', civilStatus: 'Single' },
  { id: 'M-2021-0688', name: 'Perla D. Manaois', email: 'perla.manaois@gmail.com', phone: '0917-332-8890', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2021-09-02', shareCapital: 72_000, savings: 41_200, loans: 18_000, address: 'Brgy. Payocpoc, Bauang, La Union', birthdate: '1981-03-17', occupation: 'Sari-sari Store Owner', tin: '221-663-884-000', civilStatus: 'Married' },
  { id: 'M-2022-0744', name: 'Alvin R. Torcida', email: 'alvin.torcida@gmail.com', phone: '0995-778-1140', branch: 'Branch 3 – Agoo', category: 'Associate', status: 'Active', joined: '2022-03-21', shareCapital: 24_000, savings: 15_800, loans: 0, address: 'Brgy. San Julian, Agoo, La Union', birthdate: '1992-07-08', occupation: 'Tricycle Driver', tin: '340-118-772-000', civilStatus: 'Married' },
  { id: 'M-2023-0801', name: 'Jasmin K. Rivera', email: 'jasmin.rivera@gmail.com', phone: '0916-220-9941', branch: 'Main Office', category: 'Regular', status: 'Active', joined: '2023-02-11', shareCapital: 118_000, savings: 67_300, loans: 95_000, address: 'Brgy. Ilocanos Sur, San Fernando City, La Union', birthdate: '1989-12-19', occupation: 'Pharmacist', tin: '281-440-996-000', civilStatus: 'Single' },
  { id: 'M-2023-0866', name: 'Ronel B. Sarmiento', email: 'ronel.sarmiento@gmail.com', phone: '0918-556-2277', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2023-06-16', shareCapital: 96_000, savings: 54_100, loans: 120_000, address: 'Brgy. Central West, Bauang, La Union', birthdate: '1979-10-02', occupation: 'Rice Miller', tin: '164-228-005-000', civilStatus: 'Married' },
  { id: 'M-2024-0940', name: 'Editha M. Lazo', email: 'editha.lazo@gmail.com', phone: '0920-441-3388', branch: 'Branch 3 – Agoo', category: 'Associate', status: 'Active', joined: '2024-01-19', shareCapital: 18_000, savings: 8_900, loans: 42_000, address: 'Brgy. Daeng, Agoo, La Union', birthdate: '1972-06-25', occupation: 'Fish Vendor', tin: '150-992-771-000', civilStatus: 'Widowed' },
  { id: 'M-2024-0977', name: 'Vicente P. Galang', email: 'v.galang@gmail.com', phone: '0917-889-0055', branch: 'Main Office', category: 'Regular', status: 'Inactive', joined: '2024-04-08', shareCapital: 140_000, savings: 22_400, loans: 0, address: 'Brgy. Madayegdeg, San Fernando City, La Union', birthdate: '1959-01-30', occupation: 'Retired Teacher', tin: '102-558-223-000', civilStatus: 'Married' },
  { id: 'M-2025-1012', name: 'Carmelita R. Bautista', email: 'carmelita.bautista@gmail.com', phone: '0906-112-7744', branch: 'Main Office', category: 'Associate', status: 'Pending', joined: '2025-11-04', shareCapital: 4_000, savings: 2_000, loans: 0, address: 'Brgy. Tanqui, San Fernando City, La Union', birthdate: '1995-09-14', occupation: 'Call Center Agent', tin: '390-112-664-000', civilStatus: 'Single' },
  { id: 'M-2025-1031', name: 'Rogelio M. Valencia', email: 'rogelio.valencia@gmail.com', phone: '0918-664-1199', branch: 'Branch 2 – Bauang', category: 'Regular', status: 'Active', joined: '2025-05-26', shareCapital: 58_000, savings: 31_500, loans: 60_000, address: 'Brgy. Nagsimplean, Bauang, La Union', birthdate: '1983-11-11', occupation: 'Construction Foreman', tin: '205-778-441-000', civilStatus: 'Married' },
]

export const LOAN_PRODUCTS = [
  { code: 'LP-REG', name: 'Regular Loan', rate: 12, term: 36, min: 20_000, max: 500_000, status: 'Active', count: 412, portfolio: 24_180_000 },
  { code: 'LP-EMR', name: 'Emergency Loan', rate: 8, term: 12, min: 5_000, max: 50_000, status: 'Active', count: 186, portfolio: 4_120_000 },
  { code: 'LP-SAL', name: 'Salary Loan', rate: 10, term: 24, min: 10_000, max: 150_000, status: 'Active', count: 244, portfolio: 6_880_000 },
  { code: 'LP-BIZ', name: 'Business Loan', rate: 14, term: 24, min: 50_000, max: 1_000_000, status: 'Active', count: 98, portfolio: 4_360_000 },
  { code: 'LP-AGR', name: 'Agricultural Loan', rate: 9, term: 36, min: 15_000, max: 300_000, status: 'Active', count: 76, portfolio: 1_640_000 },
  { code: 'LP-MPS', name: 'Multipurpose Loan', rate: 11, term: 18, min: 10_000, max: 250_000, status: 'Inactive', count: 31, portfolio: 820_000 },
]

export type Loan = {
  id: string
  member: string
  memberId: string
  product: string
  principal: number
  balance: number
  rate: number
  term: number
  amortization: number
  applied: string
  released: string | null
  status: string
  approval: string
  disbursement: string
  branch: string
  purpose: string
  origin?: 'ERP' | 'Member Portal'
}

export const LOANS: Loan[] = [
  { id: 'LN-2025-0418', member: 'Maria Elena B. Dela Cruz', memberId: 'M-2016-0001', product: 'Regular Loan', principal: 200_000, balance: 185_000, rate: 12, term: 36, amortization: 6_643.81, applied: '2025-11-02', released: '2025-11-10', status: 'Released', approval: 'Approved', disbursement: 'Disbursed', branch: 'Main Office', purpose: 'Tuition and home repair' },
  { id: 'LN-2025-0421', member: 'Juan P. Santos', memberId: 'M-2017-0114', product: 'Business Loan', principal: 450_000, balance: 420_000, rate: 14, term: 24, amortization: 21_600.00, applied: '2025-11-05', released: '2025-11-12', status: 'Released', approval: 'Approved', disbursement: 'Disbursed', branch: 'Main Office', purpose: 'Hardware inventory expansion' },
  { id: 'LN-2025-0433', member: 'Ana Marie C. Rosario', memberId: 'M-2018-0207', product: 'Salary Loan', principal: 100_000, balance: 96_000, rate: 10, term: 24, amortization: 4_614.49, applied: '2025-11-08', released: '2025-11-14', status: 'Released', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 2 – Bauang', purpose: 'Medical expenses' },
  { id: 'LN-2025-0438', member: 'Emmanuel D. Padilla', memberId: 'M-2019-0412', product: 'Regular Loan', principal: 280_000, balance: 260_000, rate: 12, term: 36, amortization: 9_301.33, applied: '2025-11-10', released: '2025-11-18', status: 'Released', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 2 – Bauang', purpose: 'Tricycle unit acquisition' },
  { id: 'LN-2025-0441', member: 'Rowena A. Marquez', memberId: 'M-2021-0644', product: 'Emergency Loan', principal: 50_000, balance: 44_200, rate: 8, term: 12, amortization: 4_349.87, applied: '2025-11-12', released: '2025-11-16', status: 'Released', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 2 – Bauang', purpose: 'Typhoon damage repair' },
  { id: 'LN-2025-0462', member: 'Teresita Q. Abad', memberId: 'M-2023-0821', product: 'Multipurpose Loan', principal: 220_000, balance: 210_000, rate: 11, term: 18, amortization: 13_365.40, applied: '2025-11-20', released: null, status: 'In Review', approval: 'Pending', disbursement: 'Not yet', branch: 'Branch 3 – Agoo', purpose: 'Market stall expansion' },
  { id: 'LN-2025-0465', member: 'Cristina M. Villanueva', memberId: 'M-2020-0531', product: 'Regular Loan', principal: 60_000, balance: 55_000, rate: 12, term: 36, amortization: 1_993.14, applied: '2025-11-21', released: null, status: 'For Evaluation', approval: 'Pending', disbursement: 'Not yet', branch: 'Main Office', purpose: 'Store restocking' },
  { id: 'LN-2025-0469', member: 'Ricardo S. Agustin', memberId: 'M-2018-0261', product: 'Agricultural Loan', principal: 80_000, balance: 45_000, rate: 9, term: 36, amortization: 2_545.67, applied: '2025-11-24', released: null, status: 'Past Due', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 3 – Agoo', purpose: 'Farm inputs and irrigation' },
  { id: 'LN-2025-0472', member: 'Florante G. Estrada', memberId: 'M-2020-0588', product: 'Emergency Loan', principal: 30_000, balance: 78_500, rate: 8, term: 12, amortization: 2_609.92, applied: '2025-11-25', released: null, status: 'Delinquent', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 3 – Agoo', purpose: 'Boat repair' },
  { id: 'LN-2025-0478', member: 'Lourdes T. Bacani', memberId: 'M-2019-0388', product: 'Business Loan', principal: 150_000, balance: 0, rate: 14, term: 24, amortization: 7_200.00, applied: '2025-10-01', released: '2025-10-06', status: 'Fully Paid', approval: 'Approved', disbursement: 'Disbursed', branch: 'Main Office', purpose: 'Working capital' },
  { id: 'LN-2025-0481', member: 'Ana Marie C. Rosario', memberId: 'M-2018-0207', product: 'Regular Loan', principal: 120_000, balance: 0, rate: 12, term: 36, amortization: 3_986.27, applied: '2025-09-14', released: '2025-09-20', status: 'Fully Paid', approval: 'Approved', disbursement: 'Disbursed', branch: 'Branch 2 – Bauang', purpose: 'House renovation' },
  { id: 'LN-2025-0484', member: 'Maria Elena B. Dela Cruz', memberId: 'M-2016-0001', product: 'Salary Loan', principal: 90_000, balance: 82_400, rate: 10, term: 24, amortization: 4_153.04, applied: '2025-11-28', released: null, status: 'Submitted', approval: 'Pending', disbursement: 'Not yet', branch: 'Main Office', purpose: 'Emergency fund' },
  { id: 'LN-2025-0486', member: 'Emmanuel D. Padilla', memberId: 'M-2019-0412', product: 'Emergency Loan', principal: 25_000, balance: 0, rate: 8, term: 12, amortization: 2_174.94, applied: '2025-11-29', released: null, status: 'Rejected', approval: 'Rejected', disbursement: 'Not yet', branch: 'Branch 2 – Bauang', purpose: 'Unspecified' },
]

export type SavingsAccount = {
  id: string
  member: string
  type: string
  balance: number
  rate: number
  branch: string
  status: string
  opened: string
}

export const SAVINGS: SavingsAccount[] = [
  { id: 'SA-0001-018', member: 'Maria Elena B. Dela Cruz', type: 'Regular Savings', balance: 112_400, rate: 2.5, branch: 'Main Office', status: 'Active', opened: '2016-03-14' },
  { id: 'SA-0001-019', member: 'Maria Elena B. Dela Cruz', type: 'Time Deposit', balance: 150_000, rate: 6.5, branch: 'Main Office', status: 'Active', opened: '2024-06-01' },
  { id: 'SA-0114-007', member: 'Juan P. Santos', type: 'Regular Savings', balance: 138_750, rate: 2.5, branch: 'Main Office', status: 'Active', opened: '2017-08-22' },
  { id: 'SA-0114-008', member: 'Juan P. Santos', type: 'Special Savings', balance: 50_000, rate: 4.0, branch: 'Main Office', status: 'Active', opened: '2022-02-10' },
  { id: 'SA-0207-003', member: 'Ana Marie C. Rosario', type: 'Regular Savings', balance: 154_300, rate: 2.5, branch: 'Branch 2 – Bauang', status: 'Active', opened: '2018-01-09' },
  { id: 'SA-0388-002', member: 'Lourdes T. Bacani', type: 'Time Deposit', balance: 341_800, rate: 6.5, branch: 'Main Office', status: 'Active', opened: '2023-03-15' },
  { id: 'SA-0412-006', member: 'Emmanuel D. Padilla', type: 'Regular Savings', balance: 97_650, rate: 2.5, branch: 'Branch 2 – Bauang', status: 'Active', opened: '2019-07-26' },
  { id: 'SA-0531-004', member: 'Cristina M. Villanueva', type: 'Regular Savings', balance: 86_400, rate: 2.5, branch: 'Main Office', status: 'Active', opened: '2020-02-14' },
  { id: 'SA-0531-005', member: 'Cristina M. Villanueva', type: 'Special Savings', balance: 34_000, rate: 4.0, branch: 'Main Office', status: 'Active', opened: '2023-08-11' },
  { id: 'SA-0588-009', member: 'Florante G. Estrada', type: 'Regular Savings', balance: 12_800, rate: 2.5, branch: 'Branch 3 – Agoo', status: 'Dormant', opened: '2020-06-30' },
  { id: 'SA-0644-002', member: 'Rowena A. Marquez', type: 'Regular Savings', balance: 76_500, rate: 2.5, branch: 'Branch 2 – Bauang', status: 'Active', opened: '2021-03-08' },
  { id: 'SA-0821-001', member: 'Teresita Q. Abad', type: 'Regular Savings', balance: 88_900, rate: 2.5, branch: 'Branch 3 – Agoo', status: 'Active', opened: '2023-01-25' },
]

export const SHARE_ACCOUNTS = [
  { id: 'SC-0001', member: 'Maria Elena B. Dela Cruz', subscribed: 500_000, paidUp: 485_000, certificates: 12, status: 'Active', lastPayment: '2025-11-28' },
  { id: 'SC-0114', member: 'Juan P. Santos', subscribed: 320_000, paidUp: 312_000, certificates: 9, status: 'Active', lastPayment: '2025-11-25' },
  { id: 'SC-0207', member: 'Ana Marie C. Rosario', subscribed: 275_000, paidUp: 268_500, certificates: 8, status: 'Active', lastPayment: '2025-11-20' },
  { id: 'SC-0261', member: 'Ricardo S. Agustin', subscribed: 100_000, paidUp: 96_000, certificates: 5, status: 'Active', lastPayment: '2025-10-30' },
  { id: 'SC-0388', member: 'Lourdes T. Bacani', subscribed: 600_000, paidUp: 572_000, certificates: 14, status: 'Active', lastPayment: '2025-11-29' },
  { id: 'SC-0412', member: 'Emmanuel D. Padilla', subscribed: 220_000, paidUp: 214_000, certificates: 7, status: 'Active', lastPayment: '2025-11-12' },
  { id: 'SC-0531', member: 'Cristina M. Villanueva', subscribed: 160_000, paidUp: 158_000, certificates: 6, status: 'Active', lastPayment: '2025-11-18' },
  { id: 'SC-0588', member: 'Florante G. Estrada', subscribed: 50_000, paidUp: 42_000, certificates: 3, status: 'Restricted', lastPayment: '2025-06-14' },
  { id: 'SC-0644', member: 'Rowena A. Marquez', subscribed: 130_000, paidUp: 128_000, certificates: 5, status: 'Active', lastPayment: '2025-11-22' },
  { id: 'SC-0821', member: 'Teresita Q. Abad', subscribed: 190_000, paidUp: 186_000, certificates: 6, status: 'Active', lastPayment: '2025-11-27' },
]

export const SUPPLIERS = [
  { code: 'SUP-001', name: 'Ilocos Agri Supply Corporation', contact: 'Marissa N. Lim', phone: '(072) 700-1123', address: 'San Fernando City, La Union', category: 'Agricultural supplies', status: 'Accredited' },
  { code: 'SUP-002', name: 'North Luzon Office Solutions', contact: 'Peter C. Tan', phone: '0917-883-4400', address: 'San Juan, La Union', category: 'Office & IT equipment', status: 'Accredited' },
  { code: 'SUP-003', name: 'Bauang Grocers Wholesale', contact: 'Elena M. Ramos', phone: '(072) 242-8871', address: 'Bauang, La Union', category: 'Consumer goods', status: 'Accredited' },
  { code: 'SUP-004', name: 'La Union Hardware Depot', contact: 'Roberto S. Uy', phone: '0916-332-0091', address: 'Agoo, La Union', category: 'Hardware & construction', status: 'On probation' },
  { code: 'SUP-005', name: 'Prime Print & Packaging', contact: 'Grace A. Bautista', phone: '0920-774-1122', address: 'San Fernando City, La Union', category: 'Printing services', status: 'Accredited' },
  { code: 'SUP-006', name: 'Highland Coffee Traders', contact: 'Noel B. Garcia', phone: '0995-220-7710', address: 'Baguio City, Benguet', category: 'Merchandise', status: 'Suspended' },
]

export type Product = {
  code: string
  name: string
  category: string
  warehouse: string
  stock: number
  reorder: number
  unit: string
  cost: number
  price: number
  status: string
}

export const PRODUCTS: Product[] = [
  { code: 'PRD-1001', name: 'Premium Rice 25kg', category: 'Grocery', warehouse: 'Main Warehouse', stock: 142, reorder: 50, unit: 'sack', cost: 1_250, price: 1_420, status: 'In Stock' },
  { code: 'PRD-1002', name: 'Canned Sardines 155g', category: 'Grocery', warehouse: 'Main Warehouse', stock: 380, reorder: 120, unit: 'can', cost: 22, price: 29, status: 'In Stock' },
  { code: 'PRD-1003', name: 'Instant Coffee 100g', category: 'Beverages', warehouse: 'Main Warehouse', stock: 24, reorder: 60, unit: 'jar', cost: 82, price: 105, status: 'Low Stock' },
  { code: 'PRD-1004', name: 'Laundry Powder 1kg', category: 'Household', warehouse: 'Bauang Warehouse', stock: 96, reorder: 40, unit: 'pack', cost: 68, price: 89, status: 'In Stock' },
  { code: 'PRD-1005', name: 'Cooking Oil 1L', category: 'Grocery', warehouse: 'Main Warehouse', stock: 12, reorder: 45, unit: 'bottle', cost: 78, price: 98, status: 'Low Stock' },
  { code: 'PRD-1006', name: 'Notebook 200 leaves', category: 'School supplies', warehouse: 'Bauang Warehouse', stock: 210, reorder: 80, unit: 'pc', cost: 32, price: 45, status: 'In Stock' },
  { code: 'PRD-1007', name: 'Ballpen (black) box of 12', category: 'School supplies', warehouse: 'Main Warehouse', stock: 0, reorder: 30, unit: 'box', cost: 60, price: 84, status: 'Out of Stock' },
  { code: 'PRD-1008', name: 'Bottled Water 500ml', category: 'Beverages', warehouse: 'Main Warehouse', stock: 320, reorder: 100, unit: 'bottle', cost: 8, price: 15, status: 'In Stock' },
  { code: 'PRD-1009', name: 'Brown Sugar 1kg', category: 'Grocery', warehouse: 'Agoo Warehouse', stock: 58, reorder: 40, unit: 'kg', cost: 62, price: 78, status: 'In Stock' },
  { code: 'PRD-1010', name: 'Face Mask (box of 50)', category: 'Health', warehouse: 'Bauang Warehouse', stock: 18, reorder: 25, unit: 'box', cost: 90, price: 120, status: 'Low Stock' },
  { code: 'PRD-1011', name: 'LED Bulb 9W', category: 'Hardware', warehouse: 'Main Warehouse', stock: 74, reorder: 30, unit: 'pc', cost: 85, price: 120, status: 'In Stock' },
  { code: 'PRD-1012', name: 'Dishwashing Liquid 500ml', category: 'Household', warehouse: 'Agoo Warehouse', stock: 65, reorder: 30, unit: 'bottle', cost: 45, price: 62, status: 'In Stock' },
  { code: 'PRD-1013', name: 'Fresh Milk 1L', category: 'Beverages', warehouse: 'Main Warehouse', stock: 48, reorder: 20, unit: 'bottle', cost: 95, price: 120, status: 'In Stock' },
  { code: 'PRD-1014', name: 'Instant Noodles (pack)', category: 'Grocery', warehouse: 'Main Warehouse', stock: 240, reorder: 100, unit: 'pack', cost: 12, price: 18, status: 'In Stock' },
  { code: 'PRD-1015', name: 'White Sugar 1kg', category: 'Grocery', warehouse: 'Agoo Warehouse', stock: 90, reorder: 40, unit: 'kg', cost: 70, price: 88, status: 'In Stock' },
  { code: 'PRD-1016', name: 'Shampoo 180ml', category: 'Personal care', warehouse: 'Main Warehouse', stock: 36, reorder: 20, unit: 'bottle', cost: 110, price: 145, status: 'In Stock' },
  { code: 'PRD-1017', name: 'Toothpaste 100g', category: 'Personal care', warehouse: 'Main Warehouse', stock: 54, reorder: 25, unit: 'tube', cost: 65, price: 85, status: 'In Stock' },
  { code: 'PRD-1018', name: 'Soy Sauce 385ml', category: 'Grocery', warehouse: 'Main Warehouse', stock: 72, reorder: 30, unit: 'bottle', cost: 38, price: 52, status: 'In Stock' },
  { code: 'PRD-1019', name: 'Laundry Bar 380g', category: 'Household', warehouse: 'Bauang Warehouse', stock: 110, reorder: 40, unit: 'bar', cost: 28, price: 38, status: 'In Stock' },
  { code: 'PRD-1020', name: 'Assorted Biscuits', category: 'Grocery', warehouse: 'Main Warehouse', stock: 160, reorder: 60, unit: 'pack', cost: 25, price: 35, status: 'In Stock' },
  { code: 'PRD-1021', name: 'Canned Tuna 155g', category: 'Grocery', warehouse: 'Main Warehouse', stock: 130, reorder: 50, unit: 'can', cost: 32, price: 45, status: 'In Stock' },
  { code: 'PRD-1022', name: 'Eggs (tray of 30)', category: 'Grocery', warehouse: 'Agoo Warehouse', stock: 26, reorder: 15, unit: 'tray', cost: 210, price: 250, status: 'In Stock' },
  { code: 'PRD-1023', name: 'Powdered Milk 300g', category: 'Beverages', warehouse: 'Main Warehouse', stock: 64, reorder: 24, unit: 'can', cost: 118, price: 145, status: 'In Stock' },
  { code: 'PRD-1024', name: 'Corned Beef 150g', category: 'Grocery', warehouse: 'Main Warehouse', stock: 88, reorder: 40, unit: 'can', cost: 48, price: 62, status: 'In Stock' },
  { code: 'PRD-1025', name: 'Fabric Conditioner 1L', category: 'Household', warehouse: 'Bauang Warehouse', stock: 44, reorder: 20, unit: 'bottle', cost: 92, price: 118, status: 'In Stock' },
  { code: 'PRD-1026', name: 'Hand Soap 100g', category: 'Personal care', warehouse: 'Main Warehouse', stock: 72, reorder: 30, unit: 'bar', cost: 32, price: 45, status: 'In Stock' },
  { code: 'PRD-1027', name: 'Ballpen 0.5mm (blue)', category: 'School supplies', warehouse: 'Bauang Warehouse', stock: 240, reorder: 100, unit: 'pc', cost: 6, price: 10, status: 'In Stock' },
  { code: 'PRD-1028', name: 'Foldable Umbrella', category: 'Household', warehouse: 'Agoo Warehouse', stock: 28, reorder: 12, unit: 'pc', cost: 145, price: 185, status: 'In Stock' },
  { code: 'PRD-1029', name: 'Peanut Butter 340g', category: 'Grocery', warehouse: 'Main Warehouse', stock: 52, reorder: 20, unit: 'jar', cost: 98, price: 125, status: 'In Stock' },
  { code: 'PRD-1030', name: 'Face Towel', category: 'Household', warehouse: 'Bauang Warehouse', stock: 96, reorder: 30, unit: 'pc', cost: 38, price: 55, status: 'In Stock' },
  { code: 'PRD-1031', name: 'Cheese Slices 200g', category: 'Dairy Products', warehouse: 'Main Warehouse', stock: 40, reorder: 15, unit: 'pack', cost: 120, price: 155, status: 'In Stock' },
  { code: 'PRD-1032', name: 'Yogurt 500ml', category: 'Dairy Products', warehouse: 'Main Warehouse', stock: 32, reorder: 12, unit: 'bottle', cost: 85, price: 110, status: 'In Stock' },
  { code: 'PRD-1033', name: 'Frozen Mixed Vegetables 500g', category: 'Frozen Goods', warehouse: 'Main Warehouse', stock: 46, reorder: 20, unit: 'pack', cost: 65, price: 85, status: 'In Stock' },
  { code: 'PRD-1034', name: 'Ice Cream 1.5L', category: 'Frozen Goods', warehouse: 'Main Warehouse', stock: 22, reorder: 10, unit: 'tub', cost: 150, price: 195, status: 'In Stock' },
  { code: 'PRD-1035', name: 'Pork Belly 1kg', category: 'Meat & Seafood', warehouse: 'Main Warehouse', stock: 18, reorder: 8, unit: 'kg', cost: 280, price: 340, status: 'In Stock' },
  { code: 'PRD-1036', name: 'Bangus (Milkfish) 1kg', category: 'Meat & Seafood', warehouse: 'Main Warehouse', stock: 24, reorder: 10, unit: 'kg', cost: 160, price: 210, status: 'In Stock' },
  { code: 'PRD-1037', name: 'Chicken Breast 1kg', category: 'Meat & Seafood', warehouse: 'Main Warehouse', stock: 20, reorder: 8, unit: 'kg', cost: 230, price: 285, status: 'In Stock' },
  { code: 'PRD-1038', name: 'Carrots 1kg', category: 'Fruits & Vegetables', warehouse: 'Agoo Warehouse', stock: 35, reorder: 15, unit: 'kg', cost: 60, price: 85, status: 'In Stock' },
  { code: 'PRD-1039', name: 'Bananas 1kg', category: 'Fruits & Vegetables', warehouse: 'Agoo Warehouse', stock: 42, reorder: 15, unit: 'kg', cost: 45, price: 65, status: 'In Stock' },
  { code: 'PRD-1040', name: 'Apples 1kg', category: 'Fruits & Vegetables', warehouse: 'Agoo Warehouse', stock: 30, reorder: 12, unit: 'kg', cost: 110, price: 145, status: 'In Stock' },
]

export const PURCHASE_ORDERS = [
  { id: 'PO-2025-0188', supplier: 'Bauang Grocers Wholesale', date: '2025-11-24', amount: 186_500, approval: 'Approved', delivery: 'Delivered', branch: 'Main Office' },
  { id: 'PO-2025-0189', supplier: 'North Luzon Office Solutions', date: '2025-11-25', amount: 74_800, approval: 'For Approval', delivery: 'Pending', branch: 'Main Office' },
  { id: 'PO-2025-0190', supplier: 'Ilocos Agri Supply Corporation', date: '2025-11-26', amount: 122_300, approval: 'Approved', delivery: 'Partially Delivered', branch: 'Branch 3 – Agoo' },
  { id: 'PO-2025-0191', supplier: 'La Union Hardware Depot', date: '2025-11-27', amount: 58_900, approval: 'Pending', delivery: 'Pending', branch: 'Branch 2 – Bauang' },
  { id: 'PO-2025-0192', supplier: 'Prime Print & Packaging', date: '2025-11-28', amount: 16_400, approval: 'Approved', delivery: 'Delivered', branch: 'Main Office' },
  { id: 'PO-2025-0193', supplier: 'Bauang Grocers Wholesale', date: '2025-11-29', amount: 94_200, approval: 'Rejected', delivery: 'Cancelled', branch: 'Branch 2 – Bauang' },
]

export const EMPLOYEES = [
  { id: 'EMP-001', name: 'Rebecca V. Tolentino', position: 'General Manager', department: 'Executive', branch: 'Main Office', status: 'Regular', hired: '2016-01-05', salary: 78_000 },
  { id: 'EMP-002', name: 'Arnel P. Bautista', position: 'Finance & Accounting Head', department: 'Accounting', branch: 'Main Office', status: 'Regular', hired: '2016-03-01', salary: 62_000 },
  { id: 'EMP-003', name: 'Jocelyn R. Fernandez', position: 'Loan Officer', department: 'Loans', branch: 'Main Office', status: 'Regular', hired: '2017-06-12', salary: 42_000 },
  { id: 'EMP-004', name: 'Marlon T. Cabrera', position: 'Cashier', department: 'Treasury', branch: 'Main Office', status: 'Regular', hired: '2018-02-19', salary: 32_000 },
  { id: 'EMP-005', name: 'Dennis M. Olario', position: 'Branch Manager', department: 'Operations', branch: 'Branch 2 – Bauang', status: 'Regular', hired: '2018-08-03', salary: 48_000 },
  { id: 'EMP-006', name: 'Marilou S. Fontanilla', position: 'Branch Manager', department: 'Operations', branch: 'Branch 3 – Agoo', status: 'Regular', hired: '2019-01-15', salary: 46_000 },
  { id: 'EMP-007', name: 'Kevin A. Mercado', position: 'Membership Officer', department: 'Membership', branch: 'Main Office', status: 'Probationary', hired: '2025-05-02', salary: 28_000 },
  { id: 'EMP-008', name: 'Sheila M. Ramos', position: 'Inventory Officer', department: 'Warehouse', branch: 'Main Office', status: 'Regular', hired: '2020-10-08', salary: 30_000 },
  { id: 'EMP-009', name: 'Paolo J. Reyes', position: 'Field Collector', department: 'Collections', branch: 'Branch 2 – Bauang', status: 'Regular', hired: '2021-04-26', salary: 24_000 },
  { id: 'EMP-010', name: 'Grace L. Aquino', position: 'HR Officer', department: 'Human Resources', branch: 'Main Office', status: 'On Leave', hired: '2022-07-11', salary: 34_000 },
]

export const ASSETS = [
  { id: 'FA-0001', name: 'Toyota Hilux (Service Vehicle)', category: 'Transportation', assignedTo: 'Operations', location: 'Main Office', acquired: '2021-05-18', cost: 1_450_000, bookValue: 986_000, status: 'In Use' },
  { id: 'FA-0002', name: 'Head Office Building', category: 'Land & Building', assignedTo: 'Administration', location: 'San Fernando City', acquired: '2019-01-01', cost: 9_800_000, bookValue: 8_240_000, status: 'In Use' },
  { id: 'FA-0003', name: 'Server Rack & UPS', category: 'IT Equipment', assignedTo: 'IT', location: 'Main Office', acquired: '2022-03-11', cost: 480_000, bookValue: 262_000, status: 'In Use' },
  { id: 'FA-0004', name: 'POS Terminal Set (x6)', category: 'IT Equipment', assignedTo: 'Consumer Store', location: 'All Branches', acquired: '2023-08-02', cost: 360_000, bookValue: 245_000, status: 'In Use' },
  { id: 'FA-0005', name: 'Office Furniture Set', category: 'Furniture & Fixtures', assignedTo: 'Administration', location: 'Main Office', acquired: '2020-11-20', cost: 220_000, bookValue: 88_000, status: 'In Use' },
  { id: 'FA-0006', name: 'Delivery Motorcycle', category: 'Transportation', assignedTo: 'Warehouse', location: 'Branch 2 – Bauang', acquired: '2022-09-14', cost: 135_000, bookValue: 62_000, status: 'Under Maintenance' },
  { id: 'FA-0007', name: 'Generator Set 20kVA', category: 'Machinery', assignedTo: 'Facilities', location: 'Main Office', acquired: '2024-02-06', cost: 420_000, bookValue: 372_000, status: 'In Use' },
  { id: 'FA-0008', name: 'Photocopier Machine', category: 'Office Equipment', assignedTo: 'Administration', location: 'Main Office', acquired: '2018-07-30', cost: 180_000, bookValue: 0, status: 'Disposed' },
]

export const MEETINGS = [
  { id: 'BM-2025-011', title: 'Regular Board Meeting – November', date: '2025-12-05', type: 'Board Meeting', status: 'Scheduled', attendees: 11 },
  { id: 'BM-2025-010', title: 'Finance & Audit Committee', date: '2025-12-10', type: 'Committee', status: 'Scheduled', attendees: 5 },
  { id: 'GA-2026-01', title: 'Annual General Assembly 2026', date: '2026-01-24', type: 'General Assembly', status: 'Scheduled', attendees: 2500 },
  { id: 'BM-2025-009', title: 'Regular Board Meeting – October', date: '2025-11-07', type: 'Board Meeting', status: 'Completed', attendees: 10 },
  { id: 'BM-2025-008', title: 'Credit Committee', date: '2025-10-28', type: 'Committee', status: 'Completed', attendees: 5 },
  { id: 'BM-2025-007', title: 'Special Board Meeting – 2026 Budget', date: '2025-10-15', type: 'Board Meeting', status: 'Completed', attendees: 9 },
]

export const BOARD = [
  { name: 'Hon. Alfonso R. Valdez', role: 'Chairperson', committee: 'Board', term: '2024 – 2026' },
  { name: 'Rebecca V. Tolentino', role: 'Vice Chairperson', committee: 'Board', term: '2024 – 2026' },
  { name: 'Lourdes T. Bacani', role: 'Treasurer', committee: 'Finance & Audit', term: '2024 – 2026' },
  { name: 'Maria Elena B. Dela Cruz', role: 'Secretary', committee: 'Governance', term: '2024 – 2026' },
  { name: 'Atty. Fernando C. Lim', role: 'Directors', committee: 'Legal & Ethics', term: '2024 – 2026' },
  { name: 'Juan P. Santos', role: 'Director', committee: 'Credit Committee', term: '2024 – 2026' },
  { name: 'Teresita Q. Abad', role: 'Director', committee: 'Membership', term: '2024 – 2026' },
  { name: 'Engr. Ramon D. Bello', role: 'Director', committee: 'Operations', term: '2024 – 2026' },
  { name: 'Cecilia M. Panganiban', role: 'Director', committee: 'Education', term: '2024 – 2026' },
]

export const ANNOUNCEMENTS = [
  { id: 'ANN-001', title: 'Annual General Assembly 2026', body: 'Notice is hereby given that the Annual General Assembly will be held on January 24, 2026, 9:00 AM at the Loft Community Hall, San Fernando City. Members in good standing may attend and vote.', date: '2025-12-01', audience: 'All Members', category: 'Governance' },
  { id: 'ANN-002', title: 'Dividend and Patronage Refund Release', body: 'The 2025 dividend (5.2%) and patronage refund will be posted to member share capital accounts starting December 18, 2025. Please bring a valid ID when transacting.', date: '2025-11-26', audience: 'All Members', category: 'Finance' },
  { id: 'ANN-003', title: 'Main Office Holiday Hours', body: 'All branches will be closed on December 25 and January 1. Regular banking hours resume the following business day. Online transactions through the Member Portal remain available.', date: '2025-11-20', audience: 'All Members', category: 'Operations' },
  { id: 'ANN-004', title: 'Loan Amnesty Program – Extension', body: 'The loan penalty amnesty has been extended until December 31, 2025. Visit your branch or the Member Portal to check your eligibility.', date: '2025-11-14', audience: 'Borrowers', category: 'Loans' },
  { id: 'ANN-005', title: '2026 Membership Dues', body: 'Annual membership dues of ₱240 will be posted on January 2, 2026. Please keep your savings account funded to avoid dormancy.', date: '2025-11-05', audience: 'All Members', category: 'Membership' },
]

export const RECENT_TXNS = [
  { id: 'TX-20251205-0041', date: '2025-12-05', member: 'Maria Elena B. Dela Cruz', type: 'Loan Payment', reference: 'OR-448201', amount: 6_643.81, branch: 'Main Office', status: 'Posted' },
  { id: 'TX-20251205-0040', date: '2025-12-05', member: 'Juan P. Santos', type: 'Savings Deposit', reference: 'OR-448200', amount: 15_000.00, branch: 'Main Office', status: 'Posted' },
  { id: 'TX-20251205-0039', date: '2025-12-05', member: 'Teresita Q. Abad', type: 'Share Capital', reference: 'OR-448199', amount: 5_000.00, branch: 'Branch 3 – Agoo', status: 'Posted' },
  { id: 'TX-20251205-0038', date: '2025-12-05', member: 'Rowena A. Marquez', type: 'Time Deposit', reference: 'OR-448198', amount: 50_000.00, branch: 'Branch 2 – Bauang', status: 'Posted' },
  { id: 'TX-20251204-0037', date: '2025-12-04', member: 'Emmanuel D. Padilla', type: 'Loan Release', reference: 'CV-220114', amount: 280_000.00, branch: 'Branch 2 – Bauang', status: 'Posted' },
  { id: 'TX-20251204-0036', date: '2025-12-04', member: 'Cristina M. Villanueva', type: 'Savings Withdrawal', reference: 'CV-220113', amount: 8_500.00, branch: 'Main Office', status: 'Posted' },
  { id: 'TX-20251204-0035', date: '2025-12-04', member: 'Ana Marie C. Rosario', type: 'Loan Payment', reference: 'OR-448197', amount: 4_614.49, branch: 'Branch 2 – Bauang', status: 'Posted' },
  { id: 'TX-20251203-0034', date: '2025-12-03', member: 'Walk-in Customer', type: 'Store Sale', reference: 'POS-091882', amount: 1_245.50, branch: 'Main Office', status: 'Posted' },
]

export const APPROVALS = [
  { id: 'AP-1042', type: 'Loan Application', title: 'LN-2025-0462 · Teresita Q. Abad', requester: 'Jocelyn R. Fernandez', amount: 220_000, date: '2025-12-04', priority: 'High' },
  { id: 'AP-1041', type: 'Withdrawal Request', title: 'WD-2025-0311 · Lourdes T. Bacani', requester: 'Marlon T. Cabrera', amount: 45_000, date: '2025-12-04', priority: 'Normal' },
  { id: 'AP-1040', type: 'Purchase Order', title: 'PO-2025-0189 · North Luzon Office Solutions', requester: 'Sheila M. Ramos', amount: 74_800, date: '2025-12-03', priority: 'Normal' },
  { id: 'AP-1039', type: 'Share Redemption', title: 'SR-2025-0088 · Benjamin L. Dinglasan', requester: 'Kevin A. Mercado', amount: 16_000, date: '2025-12-03', priority: 'Low' },
  { id: 'AP-1038', type: 'Loan Restructuring', title: 'LN-2025-0469 · Ricardo S. Agustin', requester: 'Jocelyn R. Fernandez', amount: 45_000, date: '2025-12-02', priority: 'High' },
]

export const COA = [
  { code: '1000', name: 'Cash and Cash Equivalents', type: 'Asset', normal: 'Debit', balance: 8_420_000 },
  { code: '1100', name: 'Loans Receivable', type: 'Asset', normal: 'Debit', balance: 42_000_000 },
  { code: '1150', name: 'Allowance for Loan Losses', type: 'Asset', normal: 'Credit', balance: -750_000 },
  { code: '1200', name: 'Accounts Receivable', type: 'Asset', normal: 'Debit', balance: 2_440_000 },
  { code: '1300', name: 'Inventory – Consumer Store', type: 'Asset', normal: 'Debit', balance: 1_850_000 },
  { code: '1400', name: 'Investments', type: 'Asset', normal: 'Debit', balance: 5_000_000 },
  { code: '1500', name: 'Property and Equipment', type: 'Asset', normal: 'Debit', balance: 12_300_000 },
  { code: '2000', name: 'Savings Deposits Payable', type: 'Liability', normal: 'Credit', balance: 18_500_000 },
  { code: '2100', name: 'Time Deposits Payable', type: 'Liability', normal: 'Credit', balance: 4_200_000 },
  { code: '2200', name: 'Accounts Payable', type: 'Liability', normal: 'Credit', balance: 1_250_000 },
  { code: '2300', name: 'Borrowings', type: 'Liability', normal: 'Credit', balance: 8_000_000 },
  { code: '3000', name: 'Share Capital', type: 'Equity', normal: 'Credit', balance: 35_000_000 },
  { code: '3100', name: 'Statutory Reserves', type: 'Equity', normal: 'Credit', balance: 1_200_000 },
  { code: '3200', name: 'Retained Earnings', type: 'Equity', normal: 'Credit', balance: 800_000 },
  { code: '4000', name: 'Interest Income – Loans', type: 'Revenue', normal: 'Credit', balance: 4_850_000 },
  { code: '4100', name: 'Service Fees', type: 'Revenue', normal: 'Credit', balance: 380_000 },
  { code: '4200', name: 'Store Sales', type: 'Revenue', normal: 'Credit', balance: 1_560_000 },
  { code: '5000', name: 'Interest Expense – Deposits', type: 'Expense', normal: 'Debit', balance: 620_000 },
  { code: '5100', name: 'Salaries and Benefits', type: 'Expense', normal: 'Debit', balance: 1_680_000 },
  { code: '5200', name: 'Provision for Loan Losses', type: 'Expense', normal: 'Debit', balance: 250_000 },
]

export const JOURNAL_ENTRIES = [
  { id: 'JE-2025-0441', date: '2025-12-04', ref: 'OR-448197', description: 'Loan payment – A. Rosario', debit: '1000', credit: '1100', amount: 4_614.49, status: 'Posted' },
  { id: 'JE-2025-0442', date: '2025-12-04', ref: 'CV-220114', description: 'Loan release – E. Padilla', debit: '1100', credit: '1000', amount: 280_000, status: 'Posted' },
  { id: 'JE-2025-0443', date: '2025-12-05', ref: 'OR-448200', description: 'Savings deposit – J. Santos', debit: '1000', credit: '2000', amount: 15_000, status: 'Posted' },
  { id: 'JE-2025-0444', date: '2025-12-05', ref: 'OR-448201', description: 'Loan payment – M. Dela Cruz', debit: '1000', credit: '1100', amount: 6_643.81, status: 'Posted' },
  { id: 'JE-2025-0445', date: '2025-12-05', ref: 'POS-091882', description: 'Store sales – daily summary', debit: '1000', credit: '4200', amount: 1_245.50, status: 'Posted' },
  { id: 'JE-2025-0446', date: '2025-12-05', ref: 'AJ-0012', description: 'Interest accrual – loan portfolio', debit: '1100', credit: '4000', amount: 38_500, status: 'Draft' },
]

export const PAYROLL = EMPLOYEES.map((e, i) => {
  const allowances = Math.round(e.salary * 0.08)
  const gross = e.salary + allowances
  const sss = Math.min(1_125, Math.round(e.salary * 0.045))
  const philhealth = Math.round(e.salary * 0.02)
  const pagibig = 200
  const tax = e.salary > 60_000 ? 8_400 : e.salary > 40_000 ? 4_100 : e.salary > 30_000 ? 1_900 : 500
  const loan = i % 3 === 0 ? 3_500 : i % 3 === 1 ? 2_000 : 0
  return {
    id: e.id, name: e.name, position: e.position, gross, sss, philhealth, pagibig, tax, loan,
    net: gross - sss - philhealth - pagibig - tax - loan,
  }
})

export const AUDIT_FINDINGS = [
  { id: 'AF-2025-014', area: 'Loan Documentation', finding: 'Three loan files lacked updated credit investigation reports.', risk: 'High', status: 'With findings', owner: 'Loans Department', due: '2025-12-20' },
  { id: 'AF-2025-013', area: 'Cash Count', finding: 'Minor variance of ₱120 in branch cash count on Oct 30.', risk: 'Low', status: 'Resolved', owner: 'Treasury', due: '2025-11-15' },
  { id: 'AF-2025-012', area: 'Inventory Count', finding: 'Six SKUs showed system vs physical variance exceeding tolerance.', risk: 'Medium', status: 'In Progress', owner: 'Warehouse', due: '2025-12-31' },
  { id: 'AF-2025-011', area: 'Board Minutes', finding: 'September board minutes pending signatures from two directors.', risk: 'Low', status: 'With findings', owner: 'Corporate Secretary', due: '2025-12-15' },
]

export const SERVICE_REQUESTS = [
  { id: 'SR-2025-0421', type: 'Statement of Account', subject: 'Certified statement for visa application', date: '2025-11-28', status: 'Processing', assignee: 'Membership Desk' },
  { id: 'SR-2025-0419', type: 'Certificate Request', subject: 'Certificate of Good Standing', date: '2025-11-22', status: 'Completed', assignee: 'Membership Desk' },
  { id: 'SR-2025-0415', type: 'Account Inquiry', subject: 'Question on dividend posting', date: '2025-11-15', status: 'Completed', assignee: 'Accounting' },
  { id: 'SR-2025-0412', type: 'Update Details', subject: 'Change of mobile number', date: '2025-11-08', status: 'Completed', assignee: 'Membership Desk' },
]

export const DEMO_ROLES = [
  { id: 'super-admin', name: 'Super Administrator', person: 'Rebecca V. Tolentino', title: 'General Manager / System Owner', scope: 'Full system access' },
  { id: 'gm', name: 'General Manager', person: 'Rebecca V. Tolentino', title: 'General Manager', scope: 'All operations, approvals' },
  { id: 'accounting', name: 'Accounting Officer', person: 'Arnel P. Bautista', title: 'Finance & Accounting Head', scope: 'Accounting, savings, shares' },
  { id: 'loan-officer', name: 'Loan Officer', person: 'Jocelyn R. Fernandez', title: 'Loan Officer', scope: 'Loans, members, collections' },
  { id: 'cashier', name: 'Cashier', person: 'Marlon T. Cabrera', title: 'Cashier', scope: 'Teller, POS, savings' },
  { id: 'membership', name: 'Membership Officer', person: 'Kevin A. Mercado', title: 'Membership Officer', scope: 'Members, shares, portal' },
  { id: 'inventory', name: 'Inventory Officer', person: 'Sheila M. Ramos', title: 'Inventory Officer', scope: 'Inventory, procurement, POS' },
  { id: 'board', name: 'Board Member', person: 'Hon. Alfonso R. Valdez', title: 'Board Chairperson', scope: 'Governance, reports' },
  { id: 'member', name: 'Cooperative Member', person: 'Maria Elena B. Dela Cruz', title: 'Member · M-2016-0001', scope: 'Member self-service portal' },
]

export const EXEC_KPIS = {
  members: 2500,
  activeMembers: 2180,
  shareCapital: 35_000_000,
  savings: 18_500_000,
  loans: 42_000_000,
  collections: 8_500_000,
  pastDue: 2_500_000,
  branches: 3,
}

export const MONTHLY_SERIES = [
  { month: 'Jan', members: 2190, savings: 13.9, loans: 34.2, collections: 6.9, pastDue: 1.8 },
  { month: 'Feb', members: 2224, savings: 14.4, loans: 35.1, collections: 7.1, pastDue: 1.9 },
  { month: 'Mar', members: 2258, savings: 14.9, loans: 36.0, collections: 7.2, pastDue: 2.0 },
  { month: 'Apr', members: 2281, savings: 15.2, loans: 36.8, collections: 7.4, pastDue: 2.1 },
  { month: 'May', members: 2310, savings: 15.8, loans: 37.7, collections: 7.5, pastDue: 2.2 },
  { month: 'Jun', members: 2346, savings: 16.1, loans: 38.4, collections: 7.7, pastDue: 2.2 },
  { month: 'Jul', members: 2372, savings: 16.6, loans: 39.2, collections: 7.9, pastDue: 2.3 },
  { month: 'Aug', members: 2405, savings: 17.1, loans: 39.9, collections: 8.0, pastDue: 2.4 },
  { month: 'Sep', members: 2431, savings: 17.5, loans: 40.6, collections: 8.1, pastDue: 2.4 },
  { month: 'Oct', members: 2456, savings: 17.9, loans: 41.2, collections: 8.2, pastDue: 2.5 },
  { month: 'Nov', members: 2482, savings: 18.2, loans: 41.7, collections: 8.4, pastDue: 2.5 },
  { month: 'Dec', members: 2500, savings: 18.5, loans: 42.0, collections: 8.5, pastDue: 2.5 },
]
