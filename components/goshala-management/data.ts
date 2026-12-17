export const DEMO_GOSHALA_ID = '22222222-2222-4222-8222-222222222222'
export const DEMO_GOSHALA_NAME = 'Shree Krishna Gauseva Dham'
export const DEMO_EMAIL = 'demo@goshala.in'
export const DEMO_PASSWORD = 'GoshalaDemo@2026'
export const DEMO_SESSION_KEY = 'goshala-demo-session'

export type CattleStatus = 'Milking' | 'Dry' | 'Calf' | 'Sick/Quarantined' | 'Elderly'
export type StaffStatus = 'Present' | 'Absent' | 'Leave'

export type Cattle = {
  id: string
  tenant_id: string
  tag_id: string
  name: string
  breed: string
  age: string
  shed: string
  status: CattleStatus
  health: string
  arrival: 'Born' | 'Rescued' | 'Surrendered'
  last_vaccination: string
  lineage: string
  medical_history: string[]
}

export type InventoryItem = {
  id: string
  tenant_id: string
  name: string
  hindi: string
  unit: string
  stock: number
  threshold: number
}

export type StockMovement = {
  id: string
  tenant_id: string
  item_id: string
  direction: 'Inward' | 'Outward'
  quantity: number
  note: string
  created_at: string
}

export type GoshalaStaff = {
  id: string
  tenant_id: string
  name: string
  role: string
  shift: string
  status: StaffStatus
  salary: number
}

export type Donation = {
  id: string
  tenant_id: string
  donor: string
  pan: string
  phone: string
  amount: number
  mode: 'Cash' | 'UPI' | 'Bank'
  purpose: string
  receipt_no: string
  created_at: string
}

export type Expense = {
  id: string
  tenant_id: string
  category: 'Fodder' | 'Medicines' | 'Salaries' | 'Electricity' | 'Shed Maintenance'
  description: string
  amount: number
  created_at: string
}

export type GoshalaDemoData = {
  goshala: { id: string; name: string; city_state: string }
  cattle: Cattle[]
  inventory: InventoryItem[]
  movements: StockMovement[]
  staff: GoshalaStaff[]
  donations: Donation[]
  expenses: Expense[]
  attendance: Array<{ id: string; tenant_id: string; staff_id: string; timestamp: string }>
}

export function createGoshalaSeedData(
  tenantId = DEMO_GOSHALA_ID,
  name = DEMO_GOSHALA_NAME,
  cityState = 'Jaipur, Rajasthan',
): GoshalaDemoData {
  const cattleSeed: Array<Omit<Cattle, 'id' | 'tenant_id'>> = [
    { tag_id: 'RFID-0421 · 123456789012', name: 'Gauri', breed: 'Gir', age: '6 yr', shed: 'Shed 01', status: 'Milking', health: 'Healthy', arrival: 'Born', last_vaccination: '12 Nov 2026', lineage: 'Mata: Kamdhenu · Pita: Nandlal', medical_history: ['FMD booster · 12 Nov 2026', 'Deworming · 04 Sep 2026'] },
    { tag_id: 'RFID-0386 · 123456789038', name: 'Radha', breed: 'Sahiwal', age: '4 yr', shed: 'Shed 01', status: 'Milking', health: 'Healthy', arrival: 'Rescued', last_vaccination: '05 Oct 2026', lineage: 'Lineage not recorded · Rescued from Jaipur', medical_history: ['HS vaccine · 05 Oct 2026', 'Routine check-up · 21 Aug 2026'] },
    { tag_id: 'RFID-0512 · 123456789051', name: 'Nandini', breed: 'Tharparkar', age: '3 yr', shed: 'Shed 02', status: 'Milking', health: 'Healthy', arrival: 'Born', last_vaccination: '18 Oct 2026', lineage: 'Mata: Ganga · Pita: Shyam', medical_history: ['FMD booster · 18 Oct 2026'] },
    { tag_id: 'RFID-0263 · 123456789026', name: 'Kamdhenu', breed: 'Gir', age: '8 yr', shed: 'Shed 02', status: 'Dry', health: 'Healthy', arrival: 'Surrendered', last_vaccination: '09 Sep 2026', lineage: 'Mata: Lakshmi · Pita: Govind', medical_history: ['Deworming · 09 Sep 2026', 'Calving check · 17 Jul 2026'] },
    { tag_id: 'RFID-0604 · 123456789060', name: 'Mohan', breed: 'Gir', age: '8 mo', shed: 'Calf Barn', status: 'Calf', health: 'Healthy', arrival: 'Born', last_vaccination: '02 Dec 2026', lineage: 'Mata: Gauri · Pita: Nandlal', medical_history: ['Calf starter vaccine · 02 Dec 2026'] },
    { tag_id: 'RFID-0198 · 123456789019', name: 'Sita', breed: 'Rathi', age: '5 yr', shed: 'Quarantine', status: 'Sick/Quarantined', health: 'Under veterinary care', arrival: 'Rescued', last_vaccination: '20 Nov 2026', lineage: 'Lineage not recorded · Rescued from Ajmer', medical_history: ['Wound dressing · 15 Dec 2026', 'Veterinary observation · 16 Dec 2026'] },
    { tag_id: 'RFID-0107 · 123456789010', name: 'Lalita', breed: 'Sahiwal', age: '14 yr', shed: 'Shed 03', status: 'Elderly', health: 'Stable · special feed', arrival: 'Surrendered', last_vaccination: '22 Aug 2026', lineage: 'Mata: Parvati · Pita: Mohan', medical_history: ['Senior wellness exam · 08 Dec 2026', 'Joint supplement · Daily'] },
    { tag_id: 'RFID-0557 · 123456789055', name: 'Bansi', breed: 'Gir', age: '2 yr', shed: 'Shed 03', status: 'Dry', health: 'Healthy', arrival: 'Born', last_vaccination: '30 Oct 2026', lineage: 'Mata: Yamuna · Pita: Nandlal', medical_history: ['FMD booster · 30 Oct 2026'] },
  ]

  const inventorySeed: Array<Omit<InventoryItem, 'tenant_id'>> = [
    { id: 'fodder-green', name: 'Green Fodder', hindi: 'Hara Chara', unit: 'kg', stock: 1850, threshold: 500 },
    { id: 'fodder-hay', name: 'Dry Hay', hindi: 'Bhusa', unit: 'kg', stock: 420, threshold: 600 },
    { id: 'khal', name: 'Khal / Churi', hindi: 'खल / चूरी', unit: 'kg', stock: 275, threshold: 150 },
    { id: 'jaggery', name: 'Jaggery', hindi: 'गुड़', unit: 'kg', stock: 95, threshold: 80 },
    { id: 'medicines', name: 'Veterinary Medicines', hindi: 'पशु औषधि', unit: 'packs', stock: 38, threshold: 20 },
    { id: 'groceries', name: 'Staff Groceries', hindi: 'राशन', unit: 'kg', stock: 72, threshold: 100 },
  ]

  const staffSeed: Array<Omit<GoshalaStaff, 'id' | 'tenant_id'>> = [
    { name: 'Ramesh Gurjar', role: 'Manager', shift: '06:00 – 14:00', status: 'Present', salary: 26000 },
    { name: 'Suresh Meena', role: 'Storekeeper', shift: '07:00 – 15:00', status: 'Present', salary: 18000 },
    { name: 'Dr. Kavita Joshi', role: 'Vet', shift: '08:00 – 12:00', status: 'Present', salary: 38000 },
    { name: 'Mohan Lal', role: 'Gwala / Caretaker', shift: '05:00 – 13:00', status: 'Present', salary: 16500 },
    { name: 'Bhagwan Singh', role: 'Gwala / Caretaker', shift: '13:00 – 21:00', status: 'Absent', salary: 16500 },
    { name: 'Poonam Sharma', role: 'Accountant', shift: '09:00 – 17:00', status: 'Leave', salary: 24000 },
  ]

  const today = new Date().toISOString()
  return {
    goshala: { id: tenantId, name, city_state: cityState },
    cattle: cattleSeed.map((cow, index) => ({ ...cow, id: `cow-${index + 1}`, tenant_id: tenantId })),
    inventory: inventorySeed.map((item) => ({ ...item, tenant_id: tenantId })),
    movements: [],
    staff: staffSeed.map((member, index) => ({ ...member, id: `staff-${index + 1}`, tenant_id: tenantId })),
    donations: [
      { id: 'donation-1', tenant_id: tenantId, donor: 'Anita Agarwal', pan: 'ABCPA1234K', phone: '+91 98XXX 42015', amount: 51000, mode: 'UPI', purpose: 'Gau Seva · Monthly', receipt_no: 'GSH-2026-0047', created_at: today },
      { id: 'donation-2', tenant_id: tenantId, donor: 'Mahesh & Sons', pan: 'AABCM6789F', phone: '+91 98XXX 87120', amount: 21000, mode: 'Bank', purpose: 'Fodder Seva', receipt_no: 'GSH-2026-0046', created_at: today },
      { id: 'donation-3', tenant_id: tenantId, donor: 'Ritu Sharma', pan: '—', phone: '+91 98XXX 24680', amount: 11000, mode: 'Cash', purpose: 'Medical Care', receipt_no: 'GSH-2026-0045', created_at: today },
    ],
    expenses: [
      { id: 'expense-1', tenant_id: tenantId, category: 'Fodder', description: 'Green fodder · weekly supply', amount: 38500, created_at: today },
      { id: 'expense-2', tenant_id: tenantId, category: 'Medicines', description: 'Vaccines and veterinary supplies', amount: 12400, created_at: today },
      { id: 'expense-3', tenant_id: tenantId, category: 'Salaries', description: 'Staff salary · December', amount: 139000, created_at: today },
      { id: 'expense-4', tenant_id: tenantId, category: 'Electricity', description: 'Shed and water pump · November', amount: 8700, created_at: today },
      { id: 'expense-5', tenant_id: tenantId, category: 'Shed Maintenance', description: 'Roof and drain repairs', amount: 15600, created_at: today },
    ],
    attendance: [],
  }
}
