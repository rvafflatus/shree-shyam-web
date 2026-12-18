'use client'

import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  BadgeIndianRupee,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  HeartPulse,
  IndianRupee,
  LogOut,
  Menu,
  Package,
  PawPrint,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Users,
  Wheat,
  X,
} from 'lucide-react'
import type {
  Cattle,
  CattleStatus,
  Donation,
  Expense,
  GoshalaDemoData,
  GoshalaStaff,
  InventoryItem,
} from './data'
import { createGoshalaSeedData } from './data'
import styles from './GoshalaManagement.module.css'

type SectionId = 'overview' | 'cattle' | 'inventory' | 'staff' | 'accounts'
type InventoryMode = 'Inward Stock' | 'Outward Issue'
type AccountMode = 'Income & Donations' | 'Expenses & Petty Cash'

type GoshalaManagementProps = {
  tenantId: string
  goshalaName: string
  cityState: string
  isDemo: boolean
  onLogout: () => Promise<void>
}

const navigation: Array<{ id: SectionId; title: string; subtitle: string; icon: typeof PawPrint }> = [
  { id: 'overview', title: 'Overview Dashboard', subtitle: 'आज की झलक', icon: Activity },
  { id: 'cattle', title: 'Cattle Registry', subtitle: 'RFID · QR · INAPH', icon: PawPrint },
  { id: 'inventory', title: 'Fodder & Inventory', subtitle: 'आवक · जावक', icon: Wheat },
  { id: 'staff', title: 'Staff & Workers', subtitle: 'ग्वाला · उपस्थिति', icon: Users },
  { id: 'accounts', title: 'Accounts & 80G', subtitle: 'गौ दान · खर्च', icon: BadgeIndianRupee },
]

const cattleStatuses: CattleStatus[] = ['Milking', 'Dry', 'Calf', 'Sick/Quarantined', 'Elderly']
const expenseCategories: Expense['category'][] = ['Fodder', 'Medicines', 'Salaries', 'Electricity', 'Shed Maintenance']
const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
const dateLabel = (value: string) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
const timeLabel = (value: string) =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const makeId = () => crypto.randomUUID()

export default function GoshalaManagement({
  tenantId,
  goshalaName,
  cityState,
  isDemo,
  onLogout,
}: GoshalaManagementProps) {
  const [data, setData] = useState<GoshalaDemoData>(() =>
    createGoshalaSeedData(tenantId, goshalaName, cityState),
  )
  const [activeSection, setActiveSection] = useState<SectionId>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedCow, setSelectedCow] = useState<Cattle | null>(null)
  const [addingCow, setAddingCow] = useState(false)
  const [movementMode, setMovementMode] = useState<InventoryMode>('Inward Stock')
  const [accountMode, setAccountMode] = useState<AccountMode>('Income & Donations')
  const [cattleSearch, setCattleSearch] = useState('')
  const [shedFilter, setShedFilter] = useState('All sheds')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [inventoryItemId, setInventoryItemId] = useState('fodder-green')
  const [movementQuantity, setMovementQuantity] = useState('')
  const [movementNote, setMovementNote] = useState('')
  const [movementError, setMovementError] = useState('')
  const [donationDraft, setDonationDraft] = useState({ donor: '', pan: '', phone: '', amount: '', mode: 'UPI' as Donation['mode'], purpose: 'Gau Seva' })
  const [expenseDraft, setExpenseDraft] = useState({ category: 'Fodder' as Expense['category'], description: '', amount: '' })
  const [receiptPreview, setReceiptPreview] = useState<Donation | null>(null)
  const [attendanceNote, setAttendanceNote] = useState('')
  const [logoutError, setLogoutError] = useState('')

  const sheds = useMemo(() => ['All sheds', ...new Set(data.cattle.map((cow) => cow.shed))], [data.cattle])
  const filteredCattle = useMemo(() => data.cattle.filter((cow) => {
    const matchesText = `${cow.tag_id} ${cow.name} ${cow.breed}`.toLowerCase().includes(cattleSearch.toLowerCase())
    return matchesText && (shedFilter === 'All sheds' || cow.shed === shedFilter) &&
      (statusFilter === 'All statuses' || cow.status === statusFilter)
  }), [cattleSearch, data.cattle, shedFilter, statusFilter])
  const donationTotal = data.donations.reduce((sum, donation) => sum + donation.amount, 0)
  const expenseTotal = data.expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const sickCount = data.cattle.filter((cow) => cow.status === 'Sick/Quarantined').length
  const milkingCount = data.cattle.filter((cow) => cow.status === 'Milking').length
  const nonMilkingCount = data.cattle.length - milkingCount
  const presentCount = data.staff.filter((staff) => staff.status === 'Present').length
  const selectedStockItem = data.inventory.find((item) => item.id === inventoryItemId) ?? data.inventory[0]

  function goTo(section: SectionId) {
    setActiveSection(section)
    setMobileMenuOpen(false)
    setLogoutError('')
  }

  function submitStockMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const quantity = Number(movementQuantity)
    setMovementError('')
    if (!selectedStockItem || !Number.isFinite(quantity) || quantity <= 0) {
      setMovementError('Enter a quantity greater than zero.')
      return
    }
    if (movementMode === 'Outward Issue' && quantity > selectedStockItem.stock) {
      setMovementError(`Only ${selectedStockItem.stock.toLocaleString('en-IN')} ${selectedStockItem.unit} is currently available.`)
      return
    }

    const movement = {
      id: makeId(),
      tenant_id: tenantId,
      item_id: selectedStockItem.id,
      direction: movementMode === 'Inward Stock' ? 'Inward' as const : 'Outward' as const,
      quantity,
      note: movementNote.trim() || (movementMode === 'Inward Stock' ? 'Stock received' : 'Daily shed consumption'),
      created_at: new Date().toISOString(),
    }
    setData((current) => ({
      ...current,
      inventory: current.inventory.map((item) =>
        item.id === selectedStockItem.id
          ? { ...item, stock: item.stock + (movement.direction === 'Inward' ? quantity : -quantity) }
          : item,
      ),
      movements: [movement, ...current.movements],
    }))
    setMovementQuantity('')
    setMovementNote('')
  }

  function submitDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const amount = Number(donationDraft.amount)
    if (!donationDraft.donor.trim() || !Number.isFinite(amount) || amount <= 0) return
    const highestReceipt = data.donations.reduce((highest, donation) => {
      const suffix = Number(donation.receipt_no.split('-').at(-1))
      return Number.isFinite(suffix) ? Math.max(highest, suffix) : highest
    }, 0)
    const donation: Donation = {
      id: makeId(),
      tenant_id: tenantId,
      donor: donationDraft.donor.trim(),
      pan: donationDraft.pan.trim().toUpperCase() || '—',
      phone: donationDraft.phone.trim() || '—',
      amount,
      mode: donationDraft.mode,
      purpose: donationDraft.purpose.trim() || 'Gau Seva',
      receipt_no: `GSH-${new Date().getFullYear()}-${String(highestReceipt + 1).padStart(4, '0')}`,
      created_at: new Date().toISOString(),
    }
    setData((current) => ({ ...current, donations: [donation, ...current.donations] }))
    setReceiptPreview(donation)
    setDonationDraft({ donor: '', pan: '', phone: '', amount: '', mode: 'UPI', purpose: 'Gau Seva' })
  }

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const amount = Number(expenseDraft.amount)
    if (!expenseDraft.description.trim() || !Number.isFinite(amount) || amount <= 0) return
    const expense: Expense = {
      id: makeId(),
      tenant_id: tenantId,
      category: expenseDraft.category,
      description: expenseDraft.description.trim(),
      amount,
      created_at: new Date().toISOString(),
    }
    setData((current) => ({ ...current, expenses: [expense, ...current.expenses] }))
    setExpenseDraft({ category: 'Fodder', description: '', amount: '' })
  }

  function markAttendance(staffId?: string) {
    const staff = data.staff.find((member) => member.id === (staffId ?? data.staff.find((person) => person.role === 'Manager')?.id))
    if (!staff) return
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      staff: current.staff.map((member) => member.id === staff.id ? { ...member, status: 'Present' } : member),
      attendance: [{ id: makeId(), tenant_id: tenantId, staff_id: staff.id, timestamp: now }, ...current.attendance],
    }))
    setAttendanceNote(`${staff.name} checked in at ${timeLabel(now)} · Inside Goshala Boundary`)
  }

  function addCow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const tag = String(formData.get('tag') ?? '').trim()
    if (!name || !tag) return
    const cow: Cattle = {
      id: makeId(),
      tenant_id: tenantId,
      tag_id: tag,
      name,
      breed: String(formData.get('breed') ?? 'Gir'),
      age: String(formData.get('age') ?? ''),
      shed: String(formData.get('shed') ?? 'Shed 01'),
      status: String(formData.get('status') ?? 'Milking') as CattleStatus,
      health: 'Healthy',
      arrival: String(formData.get('arrival') ?? 'Born') as Cattle['arrival'],
      last_vaccination: 'Not recorded',
      lineage: 'Lineage details to be added',
      medical_history: [],
    }
    setData((current) => ({ ...current, cattle: [cow, ...current.cattle] }))
    setAddingCow(false)
    setSelectedCow(cow)
  }

  async function logout() {
    setLogoutError('')
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.')
    }
  }

  return (
    <main className={styles.appShell}>
      <header className={styles.topbar}>
        <a className={styles.brandLockup} href="/goshala" aria-label="Goshala Management home">
          <span className={styles.brandSymbol}><PawPrint size={21} /></span>
          <span><strong>SHREE SHYAM</strong><small>GAU SEVA MANAGEMENT</small></span>
        </a>
        <div className={styles.topbarCenter}><span className={styles.propertyDot} /><span>{data.goshala.name}</span><ChevronDown size={14} /></div>
        <div className={styles.headerActions}>
          <span className={`${styles.connectionBadge} ${isDemo ? styles.connectionDemo : styles.connectionLive}`}>
            <i />{isDemo ? 'Presentation demo' : 'Private workspace'}
          </span>
          <button type="button" className={styles.logoutButton} onClick={() => void logout()}><LogOut size={15} /><span>Sign out</span></button>
          <button type="button" className={styles.mobileMenuButton} onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle navigation">
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ''}`}>
          <div className={styles.sidebarLabel}>GOSHALA OPERATIONS</div>
          <nav aria-label="Goshala sections">
            {navigation.map(({ id, title, subtitle, icon: Icon }) => (
              <button type="button" key={id} onClick={() => goTo(id)} className={`${styles.navItem} ${activeSection === id ? styles.navActive : ''}`}>
                <Icon size={18} /><span><b>{title}</b><small>{subtitle}</small></span>
                {activeSection === id && <ChevronRight size={16} />}
              </button>
            ))}
          </nav>
          <div className={styles.sidebarBottom}>
            <span className={styles.avatar}>गौ</span>
            <span><b>{isDemo ? 'Goshala Demo' : 'Workspace Manager'}</b><small>{isDemo ? 'Sample data · session only' : 'Private tenant workspace'}</small></span>
          </div>
          <div className={styles.sidebarTag}><ShieldCheck size={14} /><span>{isDemo ? 'DEMO · SAMPLE DATA' : 'PRIVATE · TENANT ISOLATED'}</span></div>
        </aside>

        <section className={styles.mainWorkspace}>
          <div className={styles.mobileProperty}><PawPrint size={17} /> {data.goshala.name}</div>
          <div className={styles.demoNotice}><ShieldCheck size={16} /><span>
            {isDemo
              ? <><b>Presentation demo</b> · Sample records are local to this session and aren&apos;t saved to a live database.</>
              : <><b>Private workspace preview</b> · Tenant-specific sample records are shown for setup; edits are session-only until connected to live data tables.</>}
          </span></div>
          {logoutError && <p className={styles.errorNotice} role="alert">{logoutError}</p>}

          {activeSection === 'overview' && (
            <OverviewSection
              cattle={data.cattle}
              inventory={data.inventory}
              donations={donationTotal}
              expenses={expenseTotal}
              milkingCount={milkingCount}
              nonMilkingCount={nonMilkingCount}
              sickCount={sickCount}
              staffPresent={presentCount}
              onAction={(section, action) => {
                goTo(section)
                if (action === 'add-cow') setAddingCow(true)
                if (action === 'donate') setAccountMode('Income & Donations')
                if (action === 'stock') setMovementMode('Inward Stock')
              }}
            />
          )}

          {activeSection === 'cattle' && (
            <CattleSection
              cattle={filteredCattle}
              allCattle={data.cattle}
              search={cattleSearch}
              shedFilter={shedFilter}
              statusFilter={statusFilter}
              sheds={sheds}
              onSearch={setCattleSearch}
              onShedFilter={setShedFilter}
              onStatusFilter={setStatusFilter}
              onSelect={setSelectedCow}
              onAdd={() => setAddingCow(true)}
            />
          )}

          {activeSection === 'inventory' && (
            <InventorySection
              items={data.inventory}
              movements={data.movements}
              mode={movementMode}
              selectedItemId={inventoryItemId}
              quantity={movementQuantity}
              note={movementNote}
              error={movementError}
              onMode={setMovementMode}
              onItem={setInventoryItemId}
              onQuantity={setMovementQuantity}
              onNote={setMovementNote}
              onSubmit={submitStockMovement}
            />
          )}

          {activeSection === 'staff' && (
            <StaffSection
              staff={data.staff}
              attendance={data.attendance}
              attendanceNote={attendanceNote}
              onCheckIn={() => markAttendance()}
              onMarkPresent={markAttendance}
            />
          )}

          {activeSection === 'accounts' && (
            <AccountsSection
              mode={accountMode}
              donations={data.donations}
              expenses={data.expenses}
              donationDraft={donationDraft}
              expenseDraft={expenseDraft}
              onMode={setAccountMode}
              onDonationDraft={setDonationDraft}
              onExpenseDraft={setExpenseDraft}
              onDonationSubmit={submitDonation}
              onExpenseSubmit={submitExpense}
              onPreview={setReceiptPreview}
            />
          )}

          <footer className={styles.appFooter}>
            <span>© {new Date().getFullYear()} Shree Shyam · Goshala Management</span>
            <nav aria-label="More Shree Shyam pages">
              <Link href="/">Home</Link>
              <a href="/shree-shyam-goshala">Goshala story</a>
              <a href="/hotel-demo">Hotel Management Demo</a>
              <a href="/resort-demo">Resort Demo</a>
              <a href="/travel-demo">Travel Demo</a>
            </nav>
            <span>गौ सेवा · पारदर्शी प्रबंधन</span>
          </footer>
        </section>
      </div>

      {selectedCow && <CowProfile cow={selectedCow} onClose={() => setSelectedCow(null)} />}
      {addingCow && <AddCowModal onClose={() => setAddingCow(false)} onSubmit={addCow} />}
      {receiptPreview && <ReceiptModal donation={receiptPreview} goshalaName={data.goshala.name} cityState={data.goshala.city_state} onClose={() => setReceiptPreview(null)} />}
    </main>
  )
}

function SectionIntro({ eyebrow, title, subtitle, actions }: { eyebrow: string; title: string; subtitle: string; actions?: ReactNode }) {
  return <header className={styles.sectionIntro}><div><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>{actions && <div className={styles.introActions}>{actions}</div>}</header>
}

function OverviewSection({
  cattle,
  inventory,
  donations,
  expenses,
  milkingCount,
  nonMilkingCount,
  sickCount,
  staffPresent,
  onAction,
}: {
  cattle: Cattle[]
  inventory: InventoryItem[]
  donations: number
  expenses: number
  milkingCount: number
  nonMilkingCount: number
  sickCount: number
  staffPresent: number
  onAction: (section: SectionId, action: string) => void
}) {
  const fodderStock = inventory.filter((item) => item.id === 'fodder-green' || item.id === 'fodder-hay')
    .reduce((sum, item) => sum + item.stock, 0)
  const stats = [
    { title: 'Total Cattle', subtitle: 'कुल गौवंश', value: cattle.length, detail: '+2 this month', icon: <PawPrint size={19} />, tone: 'green' },
    { title: 'Milking Cows', subtitle: 'दुधारू गाय', value: milkingCount, detail: '3 active milk records', icon: <PawPrint size={19} />, tone: 'blue' },
    { title: 'Calves / Non-Milking', subtitle: 'बछड़े · अन्य', value: nonMilkingCount, detail: 'Dry, calves & elderly', icon: <HeartPulse size={19} />, tone: 'amber' },
    { title: 'Sick / Quarantined', subtitle: 'बीमार · निगरानी', value: sickCount, detail: 'Vet review scheduled', icon: <Stethoscope size={19} />, tone: 'rose' },
    { title: 'Today’s Fodder Stock', subtitle: 'चारा उपलब्ध', value: `${fodderStock.toLocaleString('en-IN')} kg`, detail: 'Green + dry fodder', icon: <Wheat size={19} />, tone: 'teal' },
    { title: 'Staff Present Today', subtitle: 'आज उपस्थित कर्मचारी', value: `${staffPresent} / 6`, detail: 'One check-in pending', icon: <Users size={19} />, tone: 'violet' },
    { title: 'Donations vs Expenses', subtitle: 'मासिक आय · व्यय', value: money(donations), detail: `${money(expenses)} expenses · demo ledger`, icon: <IndianRupee size={19} />, tone: 'gold' },
  ]
  const chart = [
    { month: 'Jul', income: 66, expense: 49 },
    { month: 'Aug', income: 72, expense: 56 },
    { month: 'Sep', income: 61, expense: 53 },
    { month: 'Oct', income: 84, expense: 62 },
    { month: 'Nov', income: 76, expense: 67 },
    { month: 'Dec', income: Math.min(98, Math.max(12, Math.round(donations / 1000))), expense: Math.min(93, Math.max(12, Math.round(expenses / 2500))) },
  ]

  return (
    <>
      <SectionIntro eyebrow="GOSHALA OPERATIONS · आज की सेवा" title="Overview Dashboard" subtitle="Your Goshala at a glance — cattle wellness, daily seva, people and funds." />
      <div className={styles.kpiGrid}>{stats.map((stat) => <KpiCard key={stat.title} {...stat} />)}</div>
      <div className={styles.overviewGrid}>
        <section className={styles.surfaceCard}>
          <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>FINANCIAL PULSE · INR</p><h2>Income vs Expenses <span>आय और व्यय</span></h2></div><span className={styles.periodTag}>Last 6 months</span></div>
          <div className={styles.chartLegend}><span><i className={styles.legendIncome} />Income · Gau Daan / 80G / Milk / Compost</span><span><i className={styles.legendExpense} />Expenses · Fodder / Medical / Salaries / Shed</span></div>
          <div className={styles.barChart} role="img" aria-label="Monthly income and expense comparison for the last six months">
            {chart.map((point) => <div className={styles.chartMonth} key={point.month}>
              <div className={styles.barPair}><span className={styles.incomeBar} style={{ height: `${point.income}%` }} title={`Income ${point.income} thousand`} /><span className={styles.expenseBar} style={{ height: `${point.expense}%` }} title={`Expenses ${point.expense} thousand`} /></div>
              <small>{point.month}</small>
            </div>)}
          </div>
          <div className={styles.chartFoot}><span><b>{money(donations)}</b><small>Donations received this month</small></span><span><b>{money(expenses)}</b><small>Operating expenses this month</small></span></div>
        </section>
        <section className={styles.surfaceCard}>
          <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>DAILY WORKFLOW · त्वरित कार्य</p><h2>Quick Actions</h2></div><span className={styles.actionOrnament}><PawPrint size={18} /></span></div>
          <div className={styles.quickActions}>
            <button type="button" onClick={() => onAction('cattle', 'add-cow')}><span className={styles.actionIcon}><Plus size={17} /></span><span><b>Add Cow / Scan Tag</b><small>Register a new Gau Mata</small></span><ChevronRight size={16} /></button>
            <button type="button" onClick={() => onAction('inventory', 'stock')}><span className={styles.actionIcon}><Package size={17} /></span><span><b>Log Fodder In / Out</b><small>Update Hara Chara or Bhusa</small></span><ChevronRight size={16} /></button>
            <button type="button" onClick={() => onAction('accounts', 'donate')}><span className={styles.actionIcon}><ReceiptText size={17} /></span><span><b>New Donation Receipt (80G)</b><small>Record Gau Daan safely</small></span><ChevronRight size={16} /></button>
            <button type="button" onClick={() => onAction('staff', 'attendance')}><span className={styles.actionIcon}><CalendarCheck size={17} /></span><span><b>Mark Staff Attendance</b><small>Geofence check-in demo</small></span><ChevronRight size={16} /></button>
          </div>
        </section>
      </div>
    </>
  )
}

function KpiCard({ title, subtitle, value, detail, icon, tone }: { title: string; subtitle: string; value: string | number; detail: string; icon: ReactNode; tone: string }) {
  return <article className={`${styles.kpiCard} ${styles[`kpi_${tone}`]}`}><span className={styles.kpiIcon}>{icon}</span><span className={styles.kpiLabel}>{title}<small>{subtitle}</small></span><strong>{value}</strong><small className={styles.kpiDetail}>{detail}</small></article>
}

function CattleSection({
  cattle, allCattle, search, shedFilter, statusFilter, sheds, onSearch, onShedFilter, onStatusFilter, onSelect, onAdd,
}: {
  cattle: Cattle[]
  allCattle: Cattle[]
  search: string
  shedFilter: string
  statusFilter: string
  sheds: string[]
  onSearch: (value: string) => void
  onShedFilter: (value: string) => void
  onStatusFilter: (value: string) => void
  onSelect: (cow: Cattle) => void
  onAdd: () => void
}) {
  return (
    <>
      <SectionIntro eyebrow="ANIMAL CARE · RFID · QR · INAPH" title="Cattle Registry & Tracking" subtitle="One profile for each Gau Mata and calf — from arrival, lineage and health to vaccination history." actions={
        <><button type="button" className={styles.secondaryButton} onClick={() => onSelect(allCattle[0])}><ScanLine size={16} /> Scan RFID / QR</button><button type="button" className={styles.primaryButton} onClick={onAdd}><Plus size={16} /> Add Cow</button></>
      } />
      <section className={styles.surfaceCard}>
        <div className={styles.filterBar}>
          <label className={styles.searchBox}><ScanLine size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search name, RFID, QR or INAPH ID" /></label>
          <label className={styles.filterSelect}><span>Shed / Barn</span><select value={shedFilter} onChange={(event) => onShedFilter(event.target.value)}>{sheds.map((shed) => <option key={shed}>{shed}</option>)}</select></label>
          <label className={styles.filterSelect}><span>Status</span><select value={statusFilter} onChange={(event) => onStatusFilter(event.target.value)}><option>All statuses</option>{cattleStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <span className={styles.resultCount}>{cattle.length} cattle</span>
        </div>
        <div className={styles.tableWrap}><table className={styles.dataTable}>
          <thead><tr><th>Tag ID · RFID / QR / INAPH</th><th>Name / Nick</th><th>Breed</th><th>Age</th><th>Shed No.</th><th>Health Status</th><th>Arrival Source</th><th>Last Vaccination</th></tr></thead>
          <tbody>{cattle.map((cow) => <tr key={cow.id} onClick={() => onSelect(cow)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect(cow) }} tabIndex={0} aria-label={`Open ${cow.name} cattle profile`}>
            <td><span className={styles.tagId}>{cow.tag_id}</span></td><td><b>{cow.name}</b></td><td>{cow.breed}</td><td>{cow.age}</td><td>{cow.shed}</td><td><StatusPill value={cow.status} /></td><td>{cow.arrival}</td><td>{cow.last_vaccination}</td>
          </tr>)}</tbody>
        </table>{cattle.length === 0 && <p className={styles.emptyState}>No cattle match these filters. Try another shed or status.</p>}</div>
        <div className={styles.tableFoot}><span>Showing demo registry records · Select a row to open the cow profile.</span><span><ShieldCheck size={14} /> Each record carries the current goshala tenant ID</span></div>
      </section>
    </>
  )
}

function StatusPill({ value }: { value: string }) {
  const tone = value === 'Milking' || value === 'Healthy' || value === 'Present' ? 'good' :
    value === 'Sick/Quarantined' || value === 'Low stock' || value === 'Absent' ? 'warning' :
      value === 'Leave' ? 'neutral' : 'info'
  return <span className={`${styles.statusPill} ${styles[`pill_${tone}`]}`}><i />{value}</span>
}

function InventorySection({
  items, movements, mode, selectedItemId, quantity, note, error, onMode, onItem, onQuantity, onNote, onSubmit,
}: {
  items: InventoryItem[]
  movements: GoshalaDemoData['movements']
  mode: InventoryMode
  selectedItemId: string
  quantity: string
  note: string
  error: string
  onMode: (mode: InventoryMode) => void
  onItem: (id: string) => void
  onQuantity: (value: string) => void
  onNote: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <>
      <SectionIntro eyebrow="STORE & SHED · भंडार प्रबंधन" title="Fodder & Grocery Inventory" subtitle="Track inward purchases and donations, daily shed issues, and low-stock items before supplies run out." />
      <div className={styles.inventoryCards}>{items.map((item) => {
        const low = item.stock <= item.threshold
        const icon = item.id === 'medicines' ? <Stethoscope size={17} /> : item.id === 'groceries' ? <Package size={17} /> : <Wheat size={17} />
        return <article key={item.id} className={`${styles.stockCard} ${low ? styles.stockLow : ''}`}><span className={styles.stockIcon}>{icon}</span><span className={styles.stockName}><b>{item.name}</b><small>{item.hindi}</small></span>{low && <span className={styles.lowBadge}><CircleAlert size={12} /> Low stock</span>}<strong>{item.stock.toLocaleString('en-IN')} <small>{item.unit}</small></strong><span className={styles.stockThreshold}>Reorder below {item.threshold} {item.unit}</span></article>
      })}</div>
      <div className={styles.inventoryGrid}>
        <section className={styles.surfaceCard}>
          <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>INWARD / OUTWARD · आवक / जावक</p><h2>Stock movement</h2></div></div>
          <div className={styles.segmented}>
            {(['Inward Stock', 'Outward Issue'] as const).map((value) => <button key={value} type="button" onClick={() => onMode(value)} className={mode === value ? styles.segmentActive : ''}>{value === 'Inward Stock' ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />}{value}{value === 'Inward Stock' ? ' · Purchase / Donated' : ' · Shed Consumption'}</button>)}
          </div>
          <form className={styles.formGrid} onSubmit={onSubmit}>
            <label>Stock item<select required value={selectedItemId} onChange={(event) => onItem(event.target.value)}>{items.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.hindi}</option>)}</select></label>
            <label>Quantity<input required type="number" min="0.1" step="0.1" value={quantity} onChange={(event) => onQuantity(event.target.value)} placeholder="Enter quantity" /></label>
            <label className={styles.fieldWide}>{mode === 'Inward Stock' ? 'Source / Note' : 'Shed / Consumption Note'}<input value={note} onChange={(event) => onNote(event.target.value)} placeholder={mode === 'Inward Stock' ? 'Purchase, Gau Seva donation…' : 'Shed 01 · morning feed…'} /></label>
            {error && <p className={`${styles.formHint} ${styles.fieldWide}`} role="alert">{error}</p>}
            <button type="submit" className={`${styles.primaryButton} ${styles.fieldWide}`}>{mode === 'Inward Stock' ? <ArrowDownToLine size={16} /> : <ArrowUpFromLine size={16} />}{mode === 'Inward Stock' ? 'Record inward stock' : 'Issue stock to shed'}</button>
          </form>
        </section>
        <section className={styles.surfaceCard}>
          <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>MOVEMENT LOG · हाल की गतिविधि</p><h2>Recent stock activity</h2></div></div>
          {movements.length === 0 ? <div className={styles.emptyState}>Your inward purchases and daily issues will appear here.</div> : <div className={styles.activityList}>{movements.slice(0, 7).map((movement) => {
            const item = items.find((entry) => entry.id === movement.item_id)
            return <div key={movement.id}><span className={`${styles.movementIcon} ${movement.direction === 'Inward' ? styles.movementIn : styles.movementOut}`}>{movement.direction === 'Inward' ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />}</span><span><b>{item?.name ?? 'Stock item'} · {movement.direction}</b><small>{movement.note} · {timeLabel(movement.created_at)}</small></span><strong>{movement.direction === 'Inward' ? '+' : '−'}{movement.quantity} {item?.unit}</strong></div>
          })}</div>}
        </section>
      </div>
    </>
  )
}

function StaffSection({
  staff, attendance, attendanceNote, onCheckIn, onMarkPresent,
}: {
  staff: GoshalaStaff[]
  attendance: GoshalaDemoData['attendance']
  attendanceNote: string
  onCheckIn: () => void
  onMarkPresent: (staffId: string) => void
}) {
  const present = staff.filter((member) => member.status === 'Present').length
  return (
    <>
      <SectionIntro eyebrow="PEOPLE & SEVA · कर्मचारी प्रबंधन" title="Staff & Worker Management" subtitle="Daily roster, team attendance and a simulated Goshala geofence check-in." actions={<button type="button" className={styles.primaryButton} onClick={onCheckIn}><CalendarCheck size={16} /> Mark Staff Attendance</button>} />
      <div className={styles.staffSummary}><span><Users size={18} /><b>{present} of {staff.length}</b><small>staff present today</small></span><span><CalendarCheck size={18} /><b>2 shifts</b><small>morning + evening coverage</small></span><span><ShieldCheck size={18} /><b>Geofence demo</b><small>location check is simulated</small></span></div>
      <section className={styles.surfaceCard}>
        <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>TEAM DIRECTORY · हमारी टीम</p><h2>Staff roster</h2></div><span className={styles.periodTag}>{staff.length} team members</span></div>
        <div className={styles.tableWrap}><table className={styles.dataTable}>
          <thead><tr><th>Name</th><th>Role</th><th>Shift</th><th>Status</th><th>Monthly Salary</th><th>Attendance</th></tr></thead>
          <tbody>{staff.map((member) => <tr key={member.id}><td><b>{member.name}</b></td><td>{member.role}</td><td>{member.shift}</td><td><StatusPill value={member.status} /></td><td>{money(member.salary)}</td><td>{member.status !== 'Present' && <button className={styles.inlineButton} type="button" onClick={() => onMarkPresent(member.id)}>Mark present</button>}</td></tr>)}</tbody>
        </table></div>
      </section>
      <div className={styles.geofenceCard}>
        <div className={styles.geofenceVisual}><span className={styles.fenceRing}><span><PawPrint size={26} /></span></span><span className={styles.fenceDistance}>45m</span></div>
        <div className={styles.geofenceCopy}><p className={styles.cardEyebrow}>GEOFENCE ATTENDANCE · DEMO</p><h2>Inside Goshala Boundary</h2><p>Simulated location · Shree Krishna Gauseva Dham, Jaipur</p><span className={styles.locationStatus}><i /> Boundary verified · 45m from Gate</span>{attendanceNote && <p className={styles.attendanceMessage} role="status"><Check size={15} />{attendanceNote}</p>}</div>
        <button type="button" className={styles.primaryButton} onClick={onCheckIn}><CalendarCheck size={16} /> Check In</button>
      </div>
      {attendance.length > 0 && <section className={`${styles.surfaceCard} ${styles.recentAttendance}`}><div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>RECENT CHECK-INS</p><h2>Attendance log</h2></div></div><div className={styles.attendanceRows}>{attendance.slice(0, 5).map((entry) => <p key={entry.id}><span>{staff.find((member) => member.id === entry.staff_id)?.name ?? 'Staff member'}</span><span>{dateLabel(entry.timestamp)} · {timeLabel(entry.timestamp)}</span><StatusPill value="Present" /></p>)}</div></section>}
    </>
  )
}

function AccountsSection({
  mode, donations, expenses, donationDraft, expenseDraft, onMode, onDonationDraft, onExpenseDraft, onDonationSubmit, onExpenseSubmit, onPreview,
}: {
  mode: AccountMode
  donations: Donation[]
  expenses: Expense[]
  donationDraft: { donor: string; pan: string; phone: string; amount: string; mode: Donation['mode']; purpose: string }
  expenseDraft: { category: Expense['category']; description: string; amount: string }
  onMode: (mode: AccountMode) => void
  onDonationDraft: (value: AccountsSectionProps['donationDraft']) => void
  onExpenseDraft: (value: AccountsSectionProps['expenseDraft']) => void
  onDonationSubmit: (event: FormEvent<HTMLFormElement>) => void
  onExpenseSubmit: (event: FormEvent<HTMLFormElement>) => void
  onPreview: (donation: Donation) => void
}) {
  const income = donations.reduce((total, donation) => total + donation.amount, 0)
  const outgo = expenses.reduce((total, expense) => total + expense.amount, 0)
  return (
    <>
      <SectionIntro eyebrow="TRANSPARENT LEDGER · पारदर्शी लेखा" title="Accounting, Donations & 80G Receipts" subtitle="Record Gau Daan, create presentation-ready donation receipts and review categorized operating expenses." />
      <div className={styles.ledgerStats}><span><IndianRupee size={17} /><small>Donations received</small><b>{money(income)}</b></span><span><ArrowUpFromLine size={17} /><small>Expenses recorded</small><b>{money(outgo)}</b></span><span><ShieldCheck size={17} /><small>Receipt sequence</small><b>{donations.length ? donations[0].receipt_no : 'Next receipt'}</b></span></div>
      <div className={styles.segmented}>
        {(['Income & Donations', 'Expenses & Petty Cash'] as const).map((value) => <button key={value} type="button" onClick={() => onMode(value)} className={mode === value ? styles.segmentActive : ''}>{value === 'Income & Donations' ? <BadgeIndianRupee size={15} /> : <ClipboardList size={15} />}{value}{value === 'Income & Donations' ? ' · Gau Daan' : ''}</button>)}
      </div>
      {mode === 'Income & Donations' ? (
        <div className={styles.accountsGrid}>
          <section className={styles.surfaceCard}>
            <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>NEW GAU DAAN · दान दर्ज करें</p><h2>Donation details</h2></div></div>
            <form className={styles.formGrid} onSubmit={onDonationSubmit}>
              <label>Donor name<input required maxLength={120} value={donationDraft.donor} onChange={(event) => onDonationDraft({ ...donationDraft, donor: event.target.value })} placeholder="Full name" /></label>
              <label>PAN (optional)<input maxLength={10} value={donationDraft.pan} onChange={(event) => onDonationDraft({ ...donationDraft, pan: event.target.value.toUpperCase() })} placeholder="ABCDE1234F" /></label>
              <label>Phone<input type="tel" value={donationDraft.phone} onChange={(event) => onDonationDraft({ ...donationDraft, phone: event.target.value })} placeholder="+91 phone number" /></label>
              <label>Amount (₹)<input required type="number" min="1" step="1" value={donationDraft.amount} onChange={(event) => onDonationDraft({ ...donationDraft, amount: event.target.value })} placeholder="Enter amount" /></label>
              <label>Payment mode<select value={donationDraft.mode} onChange={(event) => onDonationDraft({ ...donationDraft, mode: event.target.value as Donation['mode'] })}><option>Cash</option><option>UPI</option><option>Bank</option></select></label>
              <label>Purpose<input value={donationDraft.purpose} onChange={(event) => onDonationDraft({ ...donationDraft, purpose: event.target.value })} placeholder="Gau Seva, fodder, medical care…" /></label>
              <button type="submit" className={`${styles.primaryButton} ${styles.fieldWide}`}><ReceiptText size={16} /> Generate 80G Receipt</button>
              <p className={`${styles.formHint} ${styles.fieldWide}`}>Demo receipt preview only. Actual 80G eligibility and statutory receipt requirements must be verified by the trust.</p>
            </form>
          </section>
          <section className={styles.surfaceCard}>
            <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>DONOR BOOK · दान पंजी</p><h2>Recent donations</h2></div></div>
            <div className={styles.donationList}>{donations.map((donation) => <div key={donation.id}><span className={styles.donorAvatar}>{donation.donor.slice(0, 1).toUpperCase()}</span><span className={styles.donorDetails}><b>{donation.donor}</b><small>{donation.purpose} · {donation.mode} · {donation.receipt_no}</small></span><strong>{money(donation.amount)}</strong><button type="button" className={styles.iconButton} aria-label={`Preview receipt ${donation.receipt_no}`} onClick={() => onPreview(donation)}><ReceiptText size={16} /></button></div>)}</div>
          </section>
        </div>
      ) : (
        <div className={styles.accountsGrid}>
          <section className={styles.surfaceCard}>
            <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>PETTY CASH · खर्च दर्ज करें</p><h2>New expense</h2></div></div>
            <form className={styles.formGrid} onSubmit={onExpenseSubmit}>
              <label>Category<select value={expenseDraft.category} onChange={(event) => onExpenseDraft({ ...expenseDraft, category: event.target.value as Expense['category'] })}>{expenseCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label>Amount (₹)<input required type="number" min="1" step="1" value={expenseDraft.amount} onChange={(event) => onExpenseDraft({ ...expenseDraft, amount: event.target.value })} placeholder="Enter amount" /></label>
              <label className={styles.fieldWide}>Description<input required maxLength={180} value={expenseDraft.description} onChange={(event) => onExpenseDraft({ ...expenseDraft, description: event.target.value })} placeholder="What was purchased or paid?" /></label>
              <button type="submit" className={`${styles.primaryButton} ${styles.fieldWide}`}><Plus size={16} /> Record expense</button>
            </form>
          </section>
          <section className={styles.surfaceCard}>
            <div className={styles.surfaceHeader}><div><p className={styles.cardEyebrow}>OUTGOINGS · व्यय सूची</p><h2>Expenses & petty cash</h2></div></div>
            <div className={styles.expenseList}>{expenses.map((expense) => <div key={expense.id}><span className={styles.expenseCategory}>{expense.category}</span><span><b>{expense.description}</b><small>{dateLabel(expense.created_at)}</small></span><strong>{money(expense.amount)}</strong></div>)}</div>
          </section>
        </div>
      )}
      <p className={styles.ledgerDisclaimer}>Demo ledger only · Donation receipt shown is a preview and is not a tax certificate or proof of tax deductibility.</p>
    </>
  )
}

type AccountsSectionProps = Parameters<typeof AccountsSection>[0]

function CowProfile({ cow, onClose }: { cow: Cattle; onClose: () => void }) {
  return <Modal onClose={onClose} title={`${cow.name} · Cattle profile`} wide>
    <div className={styles.profileLayout}>
      <div className={styles.profilePhoto}><PawPrint size={48} /><span>Photo placeholder</span><span className={styles.profileQr}><QrCode size={25} /> SAMPLE QR</span></div>
      <div className={styles.profileInfo}><div className={styles.profileHeading}><span><p className={styles.cardEyebrow}>GAU MATA PROFILE · गौ परिचय</p><h2>{cow.name}</h2><p>{cow.breed} · {cow.age} · {cow.shed}</p></span><StatusPill value={cow.status} /></div>
        <div className={styles.profileFacts}><span><small>RFID / QR / INAPH</small><b>{cow.tag_id}</b></span><span><small>Arrival source</small><b>{cow.arrival}</b></span><span><small>Health status</small><b>{cow.health}</b></span><span><small>Last vaccination</small><b>{cow.last_vaccination}</b></span></div>
        <section className={styles.profileHistory}><h3>Lineage · वंशावली</h3><p>{cow.lineage}</p></section>
        <section className={styles.profileHistory}><h3>Medical & vaccination history</h3>{cow.medical_history.length ? <ul>{cow.medical_history.map((item) => <li key={item}><Check size={14} />{item}</li>)}</ul> : <p>No medical history recorded yet.</p>}</section>
      </div>
    </div>
  </Modal>
}

function AddCowModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <Modal onClose={onClose} title="Add cow / गौवंश दर्ज करें">
    <form className={styles.formGrid} onSubmit={onSubmit}>
      <label>Name / Nick<input name="name" required maxLength={80} autoFocus placeholder="e.g. Ganga" /></label>
      <label>RFID / QR / INAPH ID<input name="tag" required maxLength={80} placeholder="Tag or 12-digit INAPH ID" /></label>
      <label>Breed<select name="breed"><option>Gir</option><option>Sahiwal</option><option>Tharparkar</option><option>Rathi</option><option>Mixed / Other</option></select></label>
      <label>Age<input name="age" placeholder="e.g. 3 yr" /></label>
      <label>Shed / Barn<select name="shed"><option>Shed 01</option><option>Shed 02</option><option>Shed 03</option><option>Calf Barn</option><option>Quarantine</option></select></label>
      <label>Status<select name="status">{cattleStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      <label className={styles.fieldWide}>Arrival source<select name="arrival"><option>Born</option><option>Rescued</option><option>Surrendered</option></select></label>
      <div className={`${styles.modalActions} ${styles.fieldWide}`}><button type="button" className={styles.secondaryButton} onClick={onClose}>Cancel</button><button type="submit" className={styles.primaryButton}><Plus size={16} /> Add to registry</button></div>
    </form>
  </Modal>
}

function ReceiptModal({ donation, goshalaName, cityState, onClose }: { donation: Donation; goshalaName: string; cityState: string; onClose: () => void }) {
  return <Modal onClose={onClose} title="80G receipt preview" wide>
    <div className={styles.receiptPaper}>
      <div className={styles.receiptHeader}><span className={styles.receiptSeal}><PawPrint size={22} /></span><span><p>GAU SEVA · DONATION ACKNOWLEDGEMENT</p><h2>{goshalaName}</h2><small>{cityState}</small></span><span className={styles.receiptBadge}>80G<br />PREVIEW</span></div>
      <div className={styles.receiptRule} />
      <div className={styles.receiptTitle}><span>DONATION RECEIPT</span><b>{donation.receipt_no}</b></div>
      <p className={styles.receiptLead}>We gratefully acknowledge your contribution towards Gau Seva.</p>
      <div className={styles.receiptDetails}><span>Received with thanks from</span><b>{donation.donor}</b><span>PAN</span><b>{donation.pan}</b><span>Phone</span><b>{donation.phone}</b><span>Date</span><b>{dateLabel(donation.created_at)}</b><span>Payment mode</span><b>{donation.mode}</b><span>Purpose</span><b>{donation.purpose}</b></div>
      <div className={styles.receiptAmount}><span>Donation amount</span><strong>{money(donation.amount)}</strong></div>
      <p className={styles.receiptDisclaimer}>Preview only. This is not a tax certificate or confirmation of 80G eligibility. Add registered trust details, PAN, approval number and prescribed disclosures before issuing any statutory receipt.</p>
      <div className={styles.receiptSignature}><span>For {goshalaName}<small>Authorized signatory</small></span><span>Thank you for your Gau Seva</span></div>
    </div>
    <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={onClose}>Close</button><button type="button" className={styles.primaryButton} onClick={() => window.print()}><Printer size={16} /> Print receipt</button></div>
  </Modal>
}

function Modal({ children, onClose, title, wide = false }: { children: ReactNode; onClose: () => void; title: string; wide?: boolean }) {
  return <div className={styles.overlay} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={`${styles.modal} ${wide ? styles.modalWide : ''}`} role="dialog" aria-modal="true" aria-label={title}>
    <div className={styles.modalTop}><h2>{title}</h2><button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close dialog"><X size={18} /></button></div>
    {children}
  </section></div>
}
