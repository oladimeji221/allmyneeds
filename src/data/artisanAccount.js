// Mock data for the signed-in artisan (Oladimeji Emilolorun, carpenter).
const at = (daysFromNow, h = 10, m = 0) => {
  const d = new Date(Date.now() + daysFromNow * 86_400_000)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

export const ARTISAN_ID = 'oladimeji-emilolorun'

export const CLIENTS = {
  'aisha-bello': { name: 'Aisha Bello', city: 'Lekki, Lagos', jobs: 4, verified: true, since: '2023' },
  'kunle-ajayi': { name: 'Kunle Ajayi', city: 'Yaba, Lagos', jobs: 2, verified: true, since: '2024' },
  'oladimeji-gideon': { name: 'Oladimeji Gideon', city: 'Ikeja, Lagos', jobs: 5, verified: true, since: '2024' },
  'ngozi-umeh': { name: 'Ngozi Umeh', city: 'Surulere, Lagos', jobs: 1, verified: false, since: '2025' },
  'tope-adeleye': { name: 'Tope Adeleye', city: 'Ikoyi, Lagos', jobs: 7, verified: true, since: '2023' },
  'femi-ojo': { name: 'Femi Ojo', city: 'Gbagada, Lagos', jobs: 1, verified: true, since: '2025' },
}

// status: request | accepted | in_progress | awaiting_approval | completed | declined
export const JOB_STATUSES = {
  request: { label: 'New request', tone: 'bg-amber-50 text-amber-700' },
  accepted: { label: 'Awaiting payment', tone: 'bg-sky-50 text-sky-700' },
  funded: { label: 'Funded · ready', tone: 'bg-brand-50 text-brand-700' },
  in_progress: { label: 'In progress', tone: 'bg-violet-50 text-violet-700' },
  awaiting_approval: { label: 'Awaiting approval', tone: 'bg-amber-50 text-amber-700' },
  completed: { label: 'Paid', tone: 'bg-mint-50 text-mint-600' },
  declined: { label: 'Declined', tone: 'bg-canvas text-muted' },
}

export const ARTISAN_JOBS = [
  {
    id: 'BK-2052', clientId: 'femi-ojo', gigId: 'custom-furniture-design', service: 'Floating TV console (2.4m, walnut)', status: 'request',
    amount: 140000, scheduled: at(5, 10), created: at(0, 8, 40), address: 'Gbagada Phase 2, Lagos', days: 7, revisions: 1,
    notes: 'Wall-mounted console with two drawers and a cable channel. Wall is concrete. I can share a photo of the space.',
  },
  {
    id: 'BK-2050', clientId: 'ngozi-umeh', gigId: 'custom-furniture-design', service: 'Repair & refinish 6 dining chairs', status: 'request',
    amount: 54000, scheduled: at(3, 13), created: at(-1, 19, 5), address: 'Adeniran Ogunsanya, Surulere', days: 3, revisions: 0,
    notes: 'Two chairs have loose legs. All six need sanding and a darker stain.',
  },
  {
    id: 'BK-2041', clientId: 'oladimeji-gideon', gigId: 'custom-furniture-design', service: 'Custom wardrobe (3-door, oak finish)', status: 'in_progress',
    amount: 185000, scheduled: at(3, 10), created: at(-2, 9), address: '14 Allen Avenue, Ikeja, Lagos', days: 14, revisions: 2,
    notes: 'Three-door wardrobe with sliding mirror, oak veneer, internal drawers on the left side.',
  },
  {
    id: 'BK-2044', clientId: 'tope-adeleye', gigId: 'custom-furniture-design', service: 'Built-in bookshelf (study)', status: 'funded',
    amount: 260000, scheduled: at(9, 9), created: at(-3, 11), address: 'Bourdillon Road, Ikoyi', days: 10, revisions: 2,
    notes: 'Floor-to-ceiling bookshelf, 3.2m wide, with a ladder rail.',
  },
  {
    id: 'BK-2039', clientId: 'kunle-ajayi', gigId: 'custom-furniture-design', service: 'Kitchen cabinet doors replacement', status: 'awaiting_approval',
    amount: 95000, scheduled: at(-1, 10), created: at(-9, 15), address: 'Herbert Macaulay Way, Yaba', days: 5, revisions: 1, notes: '',
  },
  {
    id: 'BK-2031', clientId: 'aisha-bello', gigId: 'custom-furniture-design', service: 'Solid wood dining table (8-seater)', status: 'completed',
    amount: 320000, scheduled: at(-14, 10), created: at(-30, 12), address: 'Admiralty Way, Lekki', days: 14, revisions: 2, notes: '', rating: 5,
  },
  {
    id: 'BK-2026', clientId: 'tope-adeleye', gigId: 'custom-furniture-design', service: 'Office desk with cable tray', status: 'completed',
    amount: 85000, scheduled: at(-25, 10), created: at(-33, 9), address: 'Bourdillon Road, Ikoyi', days: 5, revisions: 1, notes: '', rating: 5,
  },
  {
    id: 'BK-2019', clientId: 'kunle-ajayi', gigId: 'custom-furniture-design', service: 'Shoe rack', status: 'declined',
    amount: 25000, scheduled: at(-40, 10), created: at(-42, 9), address: 'Yaba, Lagos', days: 2, revisions: 0, notes: '',
  },
]

export const MY_GIGS = [
  {
    id: 'custom-furniture-design', title: 'Custom furniture design & build', category: 'carpentry', status: 'active',
    pricing: 'fixed', price: 10000, deliveryDays: 14, revisions: 2, travel: true,
    skills: ['Woodworking', 'Cabinetry', 'Furniture making', 'Wood finishing'],
    description: 'Bespoke tables, wardrobes and cabinets using sustainable, locally sourced wood. Includes design consultation, build and installation.',
    stats: { views: 1840, inquiries: 62, orders: 31 }, created: at(-200),
  },
  {
    id: 'furniture-repair', title: 'Furniture repair & refinishing at your home', category: 'carpentry', status: 'active',
    pricing: 'hourly', price: 3000, deliveryDays: 3, revisions: 0, travel: true,
    skills: ['Repair', 'Upholstery', 'Wood finishing'],
    description: 'Fix wobbly chairs, broken drawers and hinges, or give old furniture a new stain and varnish.',
    stats: { views: 920, inquiries: 28, orders: 17 }, created: at(-150),
  },
  {
    id: 'kitchen-cabinets', title: 'Kitchen cabinets: design, build & install', category: 'carpentry', status: 'paused',
    pricing: 'fixed', price: 350000, deliveryDays: 21, revisions: 2, travel: true,
    skills: ['Cabinetry', 'Installation', 'Design'],
    description: 'Complete kitchen cabinetry with soft-close hinges, laminate or veneer finishes, and countertop fitting.',
    stats: { views: 610, inquiries: 14, orders: 4 }, created: at(-90),
  },
]

export const PAYOUTS = [
  { id: 'PO-3301', amount: 150000, date: at(-6, 14), status: 'paid', bank: 'GTBank •••• 2231' },
  { id: 'PO-3288', amount: 80000, date: at(-20, 9), status: 'paid', bank: 'GTBank •••• 2231' },
  { id: 'PO-3270', amount: 200000, date: at(-35, 16), status: 'paid', bank: 'GTBank •••• 2231' },
]

// Weekly earnings for the last 12 weeks, oldest first
export const WEEKLY_EARNINGS = [42000, 65000, 30000, 88000, 54000, 120000, 76000, 95000, 61000, 140000, 85000, 115000]

export const ARTISAN_CONVERSATIONS = [
  {
    id: 'ac1', clientId: 'oladimeji-gideon', unread: 0, online: true, bookingId: 'BK-2041',
    messages: [
      { from: 'them', text: 'Good morning! Just confirming you got the measurements I sent?', at: at(-1, 8, 10) },
      { from: 'me', text: 'Yes I did, thank you. The oak veneer is available, I picked it up yesterday.', at: at(-1, 8, 32) },
      { from: 'me', text: 'I’ll start cutting today. Expect delivery and installation on Thursday.', at: at(0, 9, 2) },
      { from: 'me', text: 'Can you confirm someone will be home from 10am?', at: at(0, 9, 3) },
    ],
  },
  {
    id: 'ac2', clientId: 'femi-ojo', unread: 2, online: true, bookingId: 'BK-2052',
    messages: [
      { from: 'them', text: 'Hi Oladimeji, I just sent a booking request for a TV console.', at: at(0, 8, 41) },
      { from: 'them', text: 'Here’s the wall: about 2.4m wide. Can you do walnut?', at: at(0, 8, 43) },
    ],
  },
  {
    id: 'ac3', clientId: 'kunle-ajayi', unread: 0, online: false, bookingId: 'BK-2039',
    messages: [
      { from: 'me', text: 'All doors are fitted. Please check and approve when you’re happy.', at: at(-1, 17, 0) },
      { from: 'them', text: 'Looks great! I’ll inspect properly tonight.', at: at(-1, 17, 20) },
    ],
  },
  {
    id: 'ac4', clientId: 'tope-adeleye', unread: 1, online: false, bookingId: 'BK-2044',
    messages: [{ from: 'them', text: 'Payment is in escrow. See you on the 9th!', at: at(-2, 12, 0) }],
  },
]

export const ARTISAN_NOTIFICATIONS = [
  { id: 1, kind: 'booking', title: 'New booking request from Femi Ojo', body: 'Floating TV console · ₦140,000', at: at(0, 8, 40), read: false, to: '/artisan/bookings/BK-2052' },
  { id: 2, kind: 'message', title: 'Femi Ojo sent 2 messages', body: 'Here’s the wall: about 2.4m wide. Can you do walnut?', at: at(0, 8, 43), read: false, to: '/artisan/messages?c=ac2' },
  { id: 3, kind: 'booking', title: 'New booking request from Ngozi Umeh', body: 'Repair & refinish 6 dining chairs · ₦54,000', at: at(-1, 19, 5), read: false, to: '/artisan/bookings/BK-2050' },
  { id: 4, kind: 'payment', title: '₦260,000 funded by Tope Adeleye', body: 'Held in escrow for “Built-in bookshelf”. You can start on the scheduled date.', at: at(-2, 12), read: true, to: '/artisan/bookings/BK-2044' },
  { id: 5, kind: 'job', title: '2 new jobs match your skills', body: 'Kitchen renovation in Ikeja and more.', at: at(-3, 9), read: true, to: '/artisan/jobs' },
  { id: 6, kind: 'payment', title: 'Payout of ₦150,000 sent', body: 'To GTBank •••• 2231', at: at(-6, 14), read: true, to: '/artisan/earnings' },
  { id: 7, kind: 'system', title: 'You earned the Top Rated badge', body: '4.9★ across 128 reviews. Keep it up!', at: at(-12, 10), read: true, to: '/artisan/settings' },
]
