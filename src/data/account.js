// Mock data for the signed-in client's dashboard.
const daysAgo = (n, h = 10, m = 0) => {
  const d = new Date(Date.now() - n * 86_400_000)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

export const NETWORKS = [
  { key: 'mtn', name: 'MTN', color: 'bg-yellow-400 text-yellow-950' },
  { key: 'airtel', name: 'Airtel', color: 'bg-red-600 text-white' },
  { key: 'glo', name: 'Glo', color: 'bg-green-600 text-white' },
  { key: '9mobile', name: '9mobile', color: 'bg-emerald-900 text-lime-300' },
]

export const DATA_PLANS = {
  mtn: [
    { id: 'mtn-1g-1d', label: '1GB', validity: '1 day', price: 350 },
    { id: 'mtn-2g-7d', label: '2GB', validity: '7 days', price: 1000 },
    { id: 'mtn-6g-30d', label: '6GB', validity: '30 days', price: 2500 },
    { id: 'mtn-15g-30d', label: '15GB', validity: '30 days', price: 5000 },
    { id: 'mtn-40g-30d', label: '40GB', validity: '30 days', price: 10000 },
    { id: 'mtn-100g-60d', label: '100GB', validity: '60 days', price: 20000 },
  ],
  airtel: [
    { id: 'air-1g-1d', label: '1GB', validity: '1 day', price: 350 },
    { id: 'air-3g-7d', label: '3GB', validity: '7 days', price: 1500 },
    { id: 'air-10g-30d', label: '10GB', validity: '30 days', price: 3000 },
    { id: 'air-25g-30d', label: '25GB', validity: '30 days', price: 8000 },
  ],
  glo: [
    { id: 'glo-1g-1d', label: '1GB', validity: '1 day', price: 300 },
    { id: 'glo-7g-30d', label: '7GB', validity: '30 days', price: 2500 },
    { id: 'glo-14g-30d', label: '14GB', validity: '30 days', price: 4000 },
  ],
  '9mobile': [
    { id: '9m-1g-1d', label: '1GB', validity: '1 day', price: 300 },
    { id: '9m-4g-30d', label: '4.5GB', validity: '30 days', price: 2000 },
    { id: '9m-11g-30d', label: '11GB', validity: '30 days', price: 4000 },
  ],
}

export const DISCOS = [
  'Ikeja Electric (IKEDC)', 'Eko Electric (EKEDC)', 'Abuja Electric (AEDC)', 'Ibadan Electric (IBEDC)',
  'Benin Electric (BEDC)', 'Port Harcourt Electric (PHED)', 'Enugu Electric (EEDC)', 'Kano Electric (KEDCO)',
  'Kaduna Electric (KAEDCO)', 'Jos Electric (JED)',
]

export const TV_PROVIDERS = [
  { key: 'dstv', name: 'DStv', plans: [['DStv Padi', 4400], ['DStv Yanga', 6000], ['DStv Confam', 11000], ['DStv Compact', 19000], ['DStv Premium', 44500]] },
  { key: 'gotv', name: 'GOtv', plans: [['GOtv Smallie', 1900], ['GOtv Jinja', 3900], ['GOtv Jolli', 5800], ['GOtv Max', 8500], ['GOtv Supa', 11400]] },
  { key: 'startimes', name: 'StarTimes', plans: [['Nova', 1900], ['Basic', 3700], ['Smart', 4700], ['Classic', 5500], ['Super', 9000]] },
]

// Wallet ledger. Positive = money in, negative = money out.
export const TRANSACTIONS = [
  { id: 'TX250504001', type: 'airtime', title: 'MTN Airtime', meta: '0803 412 4521', amount: -2000, date: daysAgo(0, 9, 12), status: 'success' },
  { id: 'TX250503002', type: 'booking', title: 'Escrow · Custom wardrobe', meta: 'Oladimeji Emilolorun', amount: -185000, date: daysAgo(1, 14, 5), status: 'held' },
  { id: 'TX250502003', type: 'fund', title: 'Wallet top-up', meta: 'Bank transfer · Moniepoint', amount: 250000, date: daysAgo(1, 13, 40), status: 'success' },
  { id: 'TX250430004', type: 'tv', title: 'DStv Compact', meta: 'IUC 7529477124', amount: -19000, date: daysAgo(3, 19, 22), status: 'success' },
  { id: 'TX250428005', type: 'electricity', title: 'Ikeja Electric · Prepaid', meta: 'Meter 4512 8890 213', amount: -10000, date: daysAgo(5, 8, 2), status: 'success' },
  { id: 'TX250427006', type: 'data', title: 'Airtel 10GB · 30 days', meta: '0802 118 3345', amount: -3000, date: daysAgo(6, 21, 14), status: 'success' },
  { id: 'TX250425007', type: 'booking', title: 'Released · Plumbing repair', meta: 'Chinedu Eze', amount: -18000, date: daysAgo(8, 16, 30), status: 'success' },
  { id: 'TX250420008', type: 'airtime', title: 'Glo Airtime', meta: '0705 871 0433', amount: -500, date: daysAgo(13, 11, 0), status: 'failed' },
  { id: 'TX250418009', type: 'refund', title: 'Refund · Glo Airtime', meta: 'Auto-reversal', amount: 500, date: daysAgo(13, 11, 2), status: 'success' },
  { id: 'TX250415010', type: 'cashback', title: 'Cashback', meta: 'April bills', amount: 640, date: daysAgo(16, 0, 1), status: 'success' },
]

export const BOOKING_STATUSES = {
  pending: { label: 'Awaiting artisan', tone: 'bg-amber-50 text-amber-700' },
  confirmed: { label: 'Confirmed', tone: 'bg-brand-50 text-brand-700' },
  in_progress: { label: 'In progress', tone: 'bg-violet-50 text-violet-700' },
  completed: { label: 'Completed', tone: 'bg-mint-50 text-mint-600' },
  cancelled: { label: 'Cancelled', tone: 'bg-rose-50 text-rose-600' },
}

export const BOOKINGS = [
  {
    id: 'BK-2041', artisanId: 'oladimeji-emilolorun', service: 'Custom wardrobe (3-door, oak finish)', status: 'in_progress',
    amount: 185000, scheduled: daysAgo(-3, 10), created: daysAgo(1, 14), address: '14 Allen Avenue, Ikeja, Lagos',
    milestones: [
      { label: 'Booking requested', at: daysAgo(2, 9), done: true },
      { label: 'Artisan accepted', at: daysAgo(2, 11), done: true },
      { label: 'Payment held in escrow', at: daysAgo(1, 14), done: true },
      { label: 'Work in progress', at: daysAgo(0, 8), done: true },
      { label: 'Job completed & approved', done: false },
    ],
    notes: 'Three-door wardrobe with sliding mirror, oak veneer, internal drawers on the left side. Measurements shared in chat.',
  },
  {
    id: 'BK-2038', artisanId: 'ibrahim-musa', service: 'Inverter & changeover installation', status: 'confirmed',
    amount: 45000, scheduled: daysAgo(-6, 9), created: daysAgo(3, 12), address: '14 Allen Avenue, Ikeja, Lagos',
    milestones: [
      { label: 'Booking requested', at: daysAgo(3, 12), done: true },
      { label: 'Artisan accepted', at: daysAgo(3, 15), done: true },
      { label: 'Payment held in escrow', done: false },
      { label: 'Work in progress', done: false },
      { label: 'Job completed & approved', done: false },
    ],
    notes: '3.5kVA inverter with automatic changeover. Batteries already purchased.',
  },
  {
    id: 'BK-2035', artisanId: 'halima-yusuf', service: 'Bridal makeup & gele (2 people)', status: 'pending',
    amount: 60000, scheduled: daysAgo(-14, 7), created: daysAgo(0, 18), address: 'Event Centre, Lekki Phase 1',
    milestones: [{ label: 'Booking requested', at: daysAgo(0, 18), done: true }, { label: 'Artisan accepted', done: false }, { label: 'Payment held in escrow', done: false }, { label: 'Work in progress', done: false }, { label: 'Job completed & approved', done: false }],
    notes: '',
  },
  {
    id: 'BK-2029', artisanId: 'chinedu-eze', service: 'Kitchen sink leak repair', status: 'completed',
    amount: 18000, scheduled: daysAgo(9, 11), created: daysAgo(10, 8), address: '14 Allen Avenue, Ikeja, Lagos',
    milestones: [{ label: 'Booking requested', done: true }, { label: 'Artisan accepted', done: true }, { label: 'Payment held in escrow', done: true }, { label: 'Work in progress', done: true }, { label: 'Job completed & approved', at: daysAgo(8, 16), done: true }],
    notes: '', reviewed: false,
  },
  {
    id: 'BK-2017', artisanId: 'grace-okon', service: 'Post-renovation deep clean', status: 'cancelled',
    amount: 35000, scheduled: daysAgo(20, 9), created: daysAgo(25, 9), address: '14 Allen Avenue, Ikeja, Lagos',
    milestones: [{ label: 'Booking requested', done: true }, { label: 'Cancelled by client', done: true }], notes: '',
  },
]

export const CONVERSATIONS = [
  {
    id: 'c1', artisanId: 'oladimeji-emilolorun', unread: 2, online: true, bookingId: 'BK-2041',
    messages: [
      { from: 'me', text: 'Good morning! Just confirming you got the measurements I sent?', at: daysAgo(1, 8, 10) },
      { from: 'them', text: 'Yes I did, thank you. The oak veneer is available, I picked it up yesterday.', at: daysAgo(1, 8, 32) },
      { from: 'them', text: 'I’ll start cutting today. Expect delivery and installation on Thursday.', at: daysAgo(0, 9, 2) },
      { from: 'them', text: 'Can you confirm someone will be home from 10am?', at: daysAgo(0, 9, 3) },
    ],
  },
  {
    id: 'c2', artisanId: 'ibrahim-musa', unread: 0, online: false, bookingId: 'BK-2038',
    messages: [
      { from: 'them', text: 'I’ll bring the changeover switch and cables. The batteries are 200Ah, yes?', at: daysAgo(2, 16, 0) },
      { from: 'me', text: 'Yes, two 200Ah tubular batteries.', at: daysAgo(2, 16, 20) },
      { from: 'them', text: 'Perfect. I’ll send the invoice by evening.', at: daysAgo(2, 16, 25) },
    ],
  },
  {
    id: 'c3', artisanId: 'halima-yusuf', unread: 1, online: true, bookingId: 'BK-2035',
    messages: [{ from: 'them', text: 'Hi! Thanks for booking. Could you share the colour of the outfits so I can plan the look?', at: daysAgo(0, 19, 4) }],
  },
  {
    id: 'c4', artisanId: 'chinedu-eze', unread: 0, online: false, bookingId: 'BK-2029',
    messages: [{ from: 'me', text: 'Thanks again, no more leaks!', at: daysAgo(8, 17, 0) }, { from: 'them', text: 'You’re welcome. Please remember to leave a review 🙏', at: daysAgo(8, 17, 6) }],
  },
]

export const NOTIFICATIONS = [
  { id: 1, kind: 'message', title: 'New message from Oladimeji', body: 'Can you confirm someone will be home from 10am?', at: daysAgo(0, 9, 3), read: false, to: '/dashboard/messages?c=c1' },
  { id: 2, kind: 'booking', title: 'Halima received your booking request', body: 'She usually responds within 15 minutes.', at: daysAgo(0, 18, 1), read: false, to: '/dashboard/bookings/BK-2035' },
  { id: 3, kind: 'payment', title: 'MTN airtime delivered', body: '₦2,000 sent to 0803 412 4521.', at: daysAgo(0, 9, 12), read: false, to: '/dashboard/wallet' },
  { id: 4, kind: 'job', title: '3 new applicants for “Kitchen renovation”', body: 'Review profiles and shortlist your favourites.', at: daysAgo(1, 12), read: true, to: '/dashboard/jobs/kitchen-renovation' },
  { id: 5, kind: 'payment', title: '₦185,000 held in escrow', body: 'Released to Oladimeji only when you approve the job.', at: daysAgo(1, 14, 5), read: true, to: '/dashboard/bookings/BK-2041' },
  { id: 6, kind: 'system', title: 'Your account is verified', body: 'You now have access to all AllMyNeeds features.', at: daysAgo(30, 10), read: true, to: '/dashboard/settings' },
]

export const MY_JOBS = [
  {
    id: 'kitchen-renovation', title: 'Kitchen renovation', category: 'carpentry', status: 'open',
    budgetMin: 300000, budgetMax: 600000, state: 'Lagos', city: 'Ikeja', posted: daysAgo(4), views: 214,
    description: 'Replace all upper and lower kitchen cabinets, install a new countertop and fit soft-close hinges. Kitchen is about 3.5m × 2.8m. Old cabinets need removal.',
    applicants: [
      { artisanId: 'oladimeji-emilolorun', quote: 520000, days: 14, note: 'I have done similar kitchens in Ikeja GRA. Can share photos. Price includes materials.', status: 'shortlisted', at: daysAgo(3) },
      { artisanId: 'samuel-okafor', quote: 380000, days: 10, note: 'Labour only, you supply materials. Available from next week.', status: 'new', at: daysAgo(1) },
      { artisanId: 'ibrahim-musa', quote: 450000, days: 12, note: 'My team handles kitchen fit-outs end to end, including cabinets, countertop and rewiring the sockets.', status: 'new', at: daysAgo(1) },
    ],
  },
  {
    id: 'bathroom-plumbing', title: 'Bathroom plumbing overhaul', category: 'plumbing', status: 'in_progress',
    budgetMin: 80000, budgetMax: 150000, state: 'Lagos', city: 'Ikeja', posted: daysAgo(18), views: 98,
    description: 'Replace shower mixer, WC cistern and re-pipe hot and cold lines in the master bathroom.',
    applicants: [{ artisanId: 'chinedu-eze', quote: 120000, days: 3, note: 'Can start Monday.', status: 'hired', at: daysAgo(16) }],
  },
  {
    id: 'generator-house-wiring', title: 'Generator house wiring', category: 'electrical', status: 'closed',
    budgetMin: 40000, budgetMax: 70000, state: 'Lagos', city: 'Ikeja', posted: daysAgo(60), views: 143,
    description: 'Run armoured cable from generator house to the main DB with a changeover.',
    applicants: [],
  },
]
