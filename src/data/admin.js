// Mock data for the admin panel. Shaped like the admin API payloads.
// Generated from a fixed seed so figures are identical on every load, and dated
// relative to "now" so charts always end today.
// TODO(phase: API): replace with /api/admin/* endpoints (paginated server-side).
import { ARTISANS, CATEGORIES } from './catalog'
import { CLIENTS } from './artisanAccount'

// ---------- deterministic helpers ----------
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261214)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const int = (a, b) => Math.floor(a + rand() * (b - a + 1))
const chance = (p) => rand() < p
const round = (n, to) => Math.round(n / to) * to
/** ISO time `days` ago at h:m local time. */
export const ago = (days, h = int(7, 21), m = int(0, 59)) => {
  const d = new Date(Date.now() - days * 86_400_000)
  d.setHours(h, m, 0, 0)
  // Never in the future: "today" entries land in the hours before now.
  if (d > Date.now()) d.setTime(Date.now() - (h * 7 + m + 3) * 60_000)
  return d.toISOString()
}
const digits = (n) => Array.from({ length: n }, () => int(0, 9)).join('')
const phone = () => `${pick(['0803', '0806', '0813', '0705', '0807', '0809', '0816', '0902', '0812', '0703'])} ${digits(3)} ${digits(4)}`
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// ---------- reference lists ----------
const FIRST = ['Adaeze', 'Bola', 'Chiamaka', 'Damilola', 'Efe', 'Folake', 'Gbenga', 'Hauwa', 'Ifeanyi', 'Jide', 'Kemi', 'Lanre', 'Maryam', 'Nnamdi', 'Obinna', 'Peace', 'Rukayat', 'Segun', 'Temitope', 'Uche', 'Victor', 'Wale', 'Yetunde', 'Zainab', 'Chukwuemeka', 'Ronke', 'Sadiq', 'Osas', 'Ebuka', 'Titilayo', 'Kelechi', 'Nkechi', 'Babatunde', 'Amina', 'Ikenna', 'Simisola']
const LAST = ['Adebayo', 'Okonkwo', 'Bello', 'Eze', 'Ogunleye', 'Ibrahim', 'Nwankwo', 'Lawal', 'Okeke', 'Afolabi', 'Danjuma', 'Obi', 'Salami', 'Uzor', 'Aliyu', 'Oyelaran', 'Chukwu', 'Abubakar', 'Okoro', 'Fashola', 'Ekpo', 'Ojukwu', 'Akande', 'Mohammed']
const PLACES = [['Ikeja', 'Lagos'], ['Lekki', 'Lagos'], ['Yaba', 'Lagos'], ['Surulere', 'Lagos'], ['Wuse', 'FCT - Abuja'], ['Garki', 'FCT - Abuja'], ['GRA', 'Rivers'], ['Bodija', 'Oyo'], ['Nassarawa', 'Kano'], ['Independence Layout', 'Enugu'], ['Ring Road', 'Edo'], ['Asaba', 'Delta']]
const BANKS = ['GTBank', 'Access Bank', 'Zenith Bank', 'First Bank', 'UBA', 'Kuda MFB', 'Opay', 'Moniepoint MFB', 'Wema Bank', 'Fidelity Bank']
export const NETWORK_NAMES = ['MTN', 'Airtel', 'Glo', '9mobile']
const DISCO_NAMES = ['Ikeja Electric', 'Eko Electric', 'Abuja Electric', 'Ibadan Electric', 'Port Harcourt Electric', 'Kano Electric']
const TV_PLANS = [['DStv', 'Compact', 19000], ['DStv', 'Confam', 11000], ['GOtv', 'Max', 8500], ['GOtv', 'Jolli', 5800], ['Startimes', 'Classic', 6200], ['DStv', 'Premium', 44500]]
const DATA_PLANS = [['1GB · 1 day', 350], ['2GB · 7 days', 1000], ['5GB · 30 days', 2500], ['10GB · 30 days', 3000], ['20GB · 30 days', 5500], ['40GB · 30 days', 10000]]
const SERVICES = {
  carpentry: ['Wardrobe build', 'Kitchen cabinets', 'Door repair', 'TV console'],
  plumbing: ['Leak repair', 'Bathroom fitting', 'Borehole pump service'],
  electrical: ['House rewiring', 'Inverter installation', 'Fault finding'],
  fashion: ['Aso-ebi sewing', 'Suit tailoring', 'Wedding dress'],
  cleaning: ['Deep cleaning', 'Post-construction clean', 'Fumigation'],
  auto: ['Brake service', 'AC regas', 'Engine diagnosis'],
  painting: ['Interior painting', 'Screeding', 'Exterior painting'],
  beauty: ['Bridal makeup', 'Braids', 'Home spa'],
  tech: ['Website build', 'Laptop repair', 'CCTV setup'],
  culinary: ['Event catering', 'Small chops', 'Private chef'],
  construction: ['Tiling', 'Fence building', 'POP ceiling'],
}

// Commission AllMyNeeds earns per product (percent of value). Bookings pay the platform fee.
export const DEFAULT_SETTINGS = {
  serviceFee: 5,
  commissions: { airtime: 3, data: 4, electricity: 1.2, tv: 1.5 },
  minWithdrawal: 1000,
  autoApproveUnder: 50000,
  escrowAutoReleaseHours: 72,
  services: { bookings: true, airtime: true, data: true, electricity: true, tv: true, marketplace: true },
  registrations: { clients: true, artisans: true },
  maintenance: { on: false, message: 'We’re doing scheduled maintenance. Bill payments may be slow for the next 30 minutes.' },
}

// ---------- users ----------
const user = (o) => ({
  status: 'active', kyc: o.role === 'artisan' ? 'verified' : 'none', reports: 0, lastActive: ago(int(0, 6)), ...o,
})
const emailFor = (name, n = '') => `${slug(name).replace('-', '.')}${n}@${pick(['gmail.com', 'yahoo.com', 'outlook.com'])}`

const users = []
// Clients the other dashboards already know about (same ids, so links line up).
for (const [id, c] of Object.entries(CLIENTS)) {
  const [city, state] = c.city.split(', ')
  users.push(user({ id, name: c.name, email: emailFor(c.name), phone: phone(), role: 'client', city, state, joined: ago(int(200, 900)), balance: round(int(2000, 320000), 50), kyc: c.verified ? 'verified' : 'none' }))
}
users.find((u) => u.id === 'oladimeji-gideon').balance = 48250
// Artisans from the public catalogue.
for (const a of ARTISANS) {
  users.push(user({ id: a.id, name: a.name, email: emailFor(a.name), phone: phone(), role: 'artisan', city: a.city, state: a.state, joined: a.joined, balance: round(int(15000, 420000), 50), category: a.category, kyc: a.verified ? 'verified' : 'pending', artisanId: a.id, rating: a.rating, jobsDone: a.jobsDone }))
}
users.find((u) => u.id === 'oladimeji-emilolorun').balance = 212500
// Everyone else.
const seen = new Set(users.map((u) => u.name))
let k = 0
while (users.length < 64) {
  const name = `${pick(FIRST)} ${pick(LAST)}`
  if (seen.has(name)) continue
  seen.add(name)
  const isArtisan = k++ % 4 === 0
  const [city, state] = pick(PLACES)
  const joinedDays = int(1, 720)
  users.push(user({
    id: slug(name), name, email: emailFor(name, chance(0.4) ? int(1, 99) : ''), phone: phone(),
    role: isArtisan ? 'artisan' : 'client', city, state, joined: ago(joinedDays), balance: round(int(0, isArtisan ? 260000 : 90000), 50),
    lastActive: ago(int(0, Math.min(joinedDays, 40))),
    ...(isArtisan && { category: pick(Object.keys(SERVICES)), kyc: joinedDays < 6 ? 'pending' : chance(0.85) ? 'verified' : 'none', rating: +(3.9 + rand()).toFixed(1), jobsDone: int(0, 80) }),
    ...(!isArtisan && { kyc: chance(0.55) ? 'verified' : 'none' }),
  }))
}
// A few accounts in non-default states, for the filters to find.
const genClients = users.filter((u) => u.role === 'client' && !CLIENTS[u.id])
const genArtisans = users.filter((u) => u.role === 'artisan' && !u.artisanId)
Object.assign(genClients[3], { status: 'suspended', suspendedReason: 'Chargeback on 2 card deposits', reports: 3 })
Object.assign(genArtisans[1], { status: 'suspended', suspendedReason: 'Asked clients to pay outside escrow', reports: 4 })
Object.assign(genClients[20], { status: 'pending', kyc: 'none', joined: ago(0, 9, 14), lastActive: ago(0, 9, 20), balance: 0 })
Object.assign(genClients[26], { status: 'pending', kyc: 'none', joined: ago(1, 18, 2), lastActive: ago(1, 18, 5), balance: 0 })
Object.assign(genArtisans[6], { kyc: 'rejected', kycNote: 'Photo on ID does not match selfie' })
// New artisans who have just sent in their ID documents.
for (const [i, d] of [[2, 0], [4, 1], [9, 1], [11, 3]]) Object.assign(genArtisans[i], { kyc: 'pending', joined: ago(d + 1), balance: 0, jobsDone: 0 })
const suspendedArtisan = genArtisans[1]
export const ADMIN_USERS = users
const byName = (name) => users.find((u) => u.name === name)
const artisansOnly = users.filter((u) => u.role === 'artisan' && u.status === 'active' && u.kyc === 'verified')
const A = (i) => artisansOnly[i % artisansOnly.length]
const clientsOnly = users.filter((u) => u.role === 'client' && u.status === 'active')

// ---------- transactions ----------
let seq = 0
const ref = (prefix, at) => `${prefix}-${at.slice(2, 10).replace(/-/g, '')}-${String(++seq).padStart(4, '0')}`
const txs = []
function pushTx(type, at, o) {
  txs.push({ id: ref({ deposit: 'DEP', withdrawal: 'WDR', payment: 'PMT', airtime: 'AIR', data: 'DAT', electricity: 'ELE', tv: 'TVS' }[type], at), type, at, status: 'success', ...o })
}
const WEIGHTS = [['airtime', 30], ['data', 22], ['deposit', 18], ['payment', 13], ['electricity', 8], ['tv', 6], ['withdrawal', 3]]
const weighted = () => { let x = rand() * 100; for (const [t, w] of WEIGHTS) { if ((x -= w) < 0) return t } return 'airtime' }

for (let day = 59; day >= 0; day--) {
  // Busier toward month-end and on weekends; gentle growth over the period.
  const date = new Date(Date.now() - day * 86_400_000)
  const n = int(7, 12) + ([0, 6].includes(date.getDay()) ? 3 : 0) + Math.round((59 - day) / 12)
  for (let i = 0; i < n; i++) {
    const type = weighted()
    const at = ago(day)
    const fresh = day <= 1
    if (type === 'airtime') {
      const u = pick(clientsOnly)
      pushTx(type, at, { userId: u.id, amount: pick([100, 200, 500, 500, 1000, 1000, 1500, 2000, 5000]), network: pick(NETWORK_NAMES), phone: phone(), status: chance(0.04) ? 'failed' : 'success' })
    } else if (type === 'data') {
      const u = pick(clientsOnly); const [plan, amount] = pick(DATA_PLANS)
      pushTx(type, at, { userId: u.id, amount, network: pick(NETWORK_NAMES), plan, phone: phone(), status: chance(0.03) ? 'failed' : 'success' })
    } else if (type === 'electricity') {
      const u = pick(clientsOnly)
      const failed = chance(0.05)
      pushTx(type, at, { userId: u.id, amount: pick([5000, 10000, 10000, 15000, 20000, 30000]), disco: pick(DISCO_NAMES), meter: `${digits(4)} ${digits(4)} ${digits(3)}`, token: failed ? null : Array.from({ length: 5 }, () => digits(4)).join('-'), status: failed ? 'failed' : fresh && chance(0.2) ? 'pending' : 'success' })
    } else if (type === 'tv') {
      const u = pick(clientsOnly); const [provider, plan, amount] = pick(TV_PLANS)
      pushTx(type, at, { userId: u.id, amount, provider, plan, smartcard: digits(10), status: chance(0.03) ? 'failed' : 'success' })
    } else if (type === 'deposit') {
      const u = pick([...clientsOnly, ...clientsOnly, ...artisansOnly])
      pushTx(type, at, { userId: u.id, amount: pick([5000, 10000, 20000, 20000, 50000, 100000, 250000]), method: chance(0.55) ? `Card ·••• ${digits(4)}` : `Bank transfer · ${pick(BANKS)}`, status: chance(0.03) ? 'failed' : 'success' })
    } else if (type === 'payment') {
      const client = pick(clientsOnly); const artisan = pick(artisansOnly)
      const amount = round(int(8000, 360000), 1000)
      const status = day > 12 ? (chance(0.9) ? 'released' : 'refunded') : day > 3 ? (chance(0.6) ? 'released' : 'held') : 'held'
      pushTx(type, at, { userId: client.id, counterpartyId: artisan.id, amount, service: pick(SERVICES[artisan.category] ?? SERVICES.carpentry), bookingId: `BK-${int(1100, 1990)}`, method: 'Wallet', status })
    } else {
      const u = pick(artisansOnly)
      pushTx(type, at, { userId: u.id, amount: round(int(20000, 380000), 500), bank: `${pick(BANKS)} ·••• ${digits(4)}`, status: chance(0.02) ? 'failed' : 'success' })
    }
  }
}

// Withdrawals waiting for approval (anything at or above the auto-approve limit).
const pendingW = [
  ['Oladimeji Emilolorun', 150000, 0, 'GTBank ·••• 2231'],
  [A(12).name, 640000, 0, 'Kuda MFB ·••• 8810', 'Large amount · new payout account added 2 days ago'],
  [A(5).name, 85000, 0, 'Access Bank ·••• 4410'],
  [A(8).name, 230000, 1, 'Zenith Bank ·••• 0927'],
  [A(15).name, 72500, 1, 'Opay ·••• 6631', 'Account name differs from profile name'],
  [A(3).name, 118000, 2, 'First Bank ·••• 1146'],
]
for (const [name, amount, day, bank, risk] of pendingW) {
  pushTx('withdrawal', ago(day), { userId: byName(name).id, amount, bank, status: 'pending', ...(risk && { risk }) })
}

// ---------- disputes (escrow payments under review) ----------
const DISPUTE_SEED = [
  { client: 'Aisha Bello', artisan: 'Ibrahim Musa', amount: 145000, service: 'Bathroom fitting', days: 2, reason: 'Work not completed', status: 'open',
    clientSays: 'Only half the tiles were laid and he stopped picking my calls. I want a refund of the remaining amount.',
    artisanSays: 'Client changed the tile type halfway. The new tiles have not been delivered, so I paused until they arrive.' },
  { client: 'Kunle Ajayi', artisan: 'Grace Okon', amount: 60000, service: 'Aso-ebi sewing', days: 3, reason: 'Not as described', status: 'open',
    clientSays: 'The fitting is wrong on 3 of the 5 outfits. I sent measurements in the chat.',
    artisanSays: 'I followed the measurements sent. I offered free adjustments but the client wants a refund.' },
  { client: 'Tope Adeleye', artisan: 'Chinedu Eze', amount: 38000, service: 'Leak repair', days: 5, reason: 'Artisan did not show up', status: 'open',
    clientSays: 'He did not come on the agreed day or the day after.',
    artisanSays: 'I came on the 2nd day but the gate was locked and no one answered. I have photos.' },
  { client: 'Ngozi Umeh', artisan: 'Emeka Nwosu', amount: 92000, service: 'Inverter installation', days: 6, reason: 'Damage to property', status: 'open',
    clientSays: 'After installation two sockets burnt and the fridge stabiliser is damaged.',
    artisanSays: 'The house wiring was faulty before I started. I told the client and recommended rewiring.' },
  { client: 'Femi Ojo', artisan: 'Funke Adeyemi', amount: 45000, service: 'Bridal makeup', days: 15, reason: 'Late arrival', status: 'resolved', resolution: { outcome: 'split', artisanShare: 70, note: 'Artisan arrived 2 hrs late; partial refund agreed by both.', by: 'Tobi Ilesanmi', at: ago(12) } },
  { client: 'Oladimeji Gideon', artisan: 'Tunde Bakare', amount: 55000, service: 'Website build', days: 20, reason: 'Not as described', status: 'resolved', resolution: { outcome: 'release', artisanShare: 100, note: 'Deliverables match the agreed brief.', by: 'Tobi Ilesanmi', at: ago(17) } },
]
export const ADMIN_DISPUTES = DISPUTE_SEED.map((d, i) => {
  const client = byName(d.client); const artisan = byName(d.artisan)
  const at = ago(d.days + 4)
  const id = `DSP-${310 + i}`
  const bookingId = `BK-${1960 + i}`
  pushTx('payment', at, { userId: client.id, counterpartyId: artisan.id, amount: d.amount, service: d.service, bookingId, method: 'Wallet', status: d.status === 'open' ? 'disputed' : 'released', disputeId: id })
  return {
    id, bookingId, paymentId: txs.at(-1).id, clientId: client.id, artisanId: artisan.id, amount: d.amount, service: d.service, reason: d.reason,
    openedAt: ago(d.days), status: d.status, resolution: d.resolution ?? null,
    statements: d.clientSays ? [
      { from: 'client', text: d.clientSays, at: ago(d.days, 10, 5) },
      { from: 'artisan', text: d.artisanSays, at: ago(d.days, 15, 40) },
    ] : [],
    evidence: d.clientSays ? [`${d.service.toLowerCase().replace(/ /g, '-')}-1.jpg`, 'chat-export.pdf'] : [],
  }
})

// The most recent Ikeja Electric purchases are stuck waiting on the disco (see ADMIN_NOTIFICATIONS).
txs.filter((t) => t.type === 'electricity' && t.status !== 'failed').sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3)
  .forEach((t) => Object.assign(t, { status: 'pending', token: null, disco: 'Ikeja Electric' }))

// ---------- make every wallet add up ----------
// Replay history in time order: top up before any spend the wallet can't cover, credit artisans
// when escrow is released, and shrink withdrawals that would overdraw. Final balance = the replay.
{
  const bal = Object.fromEntries(users.map((u) => [u.id, 0]))
  const SERVICE_FEE = DEFAULT_SETTINGS.serviceFee / 100
  const DAY = 86_400_000
  const userById = (id) => users.find((u) => u.id === id)
  const topUps = []
  const cover = (id, amount, at) => {
    if (bal[id] >= amount) return
    const dep = Math.ceil((amount - bal[id] + int(0, 4) * 5000) / 5000) * 5000
    const when = new Date(new Date(at).getTime() - int(15, 600) * 60_000).toISOString()
    topUps.push({ type: 'deposit', at: when, userId: id, amount: dep, method: chance(0.55) ? `Card ·••• ${digits(4)}` : `Bank transfer · ${pick(BANKS)}`, status: 'success' })
    bal[id] += dep
  }
  for (const t of [...txs].sort((a, b) => new Date(a.at) - new Date(b.at))) {
    if (t.status === 'failed') continue
    if (t.type === 'deposit') bal[t.userId] += t.amount
    else if (t.type === 'withdrawal') {
      if (bal[t.userId] < t.amount && t.status === 'pending') {
        // Seeded approval queue: the artisan earned it on an earlier job.
        const gross = Math.ceil((t.amount - bal[t.userId]) / (1 - SERVICE_FEE) / 1000) * 1000 + 10000
        const client = pick(clientsOnly)
        const at = new Date(new Date(t.at).getTime() - int(3, 9) * DAY).toISOString()
        cover(client.id, gross, at)
        bal[client.id] -= gross
        pushTx('payment', at, { userId: client.id, counterpartyId: t.userId, amount: gross, service: pick(SERVICES[userById(t.userId).category] ?? SERVICES.carpentry), bookingId: `BK-${int(1100, 1990)}`, method: 'Wallet', status: 'released' })
        bal[t.userId] += Math.round(gross * (1 - SERVICE_FEE))
      } else if (bal[t.userId] < t.amount) {
        const can = Math.floor((bal[t.userId] * 0.9) / 500) * 500
        if (can < 2000) { t.drop = true; continue }
        t.amount = can
      }
      bal[t.userId] -= t.amount
    } else {
      cover(t.userId, t.amount, t.at)
      bal[t.userId] -= t.amount
      if (t.type === 'payment' && t.status === 'released') bal[t.counterpartyId] += Math.round(t.amount * (1 - SERVICE_FEE))
      if (t.status === 'refunded') bal[t.userId] += t.amount
    }
  }
  for (let i = txs.length - 1; i >= 0; i--) if (txs[i].drop) txs.splice(i, 1)
  for (const t of topUps) pushTx('deposit', t.at, t)
  for (const u of users) u.balance = bal[u.id]
  // The two demo accounts match what their own dashboards show.
  users.find((u) => u.id === 'oladimeji-gideon').balance = 48250
  users.find((u) => u.id === 'oladimeji-emilolorun').balance = 212500
}

txs.sort((a, b) => new Date(b.at) - new Date(a.at))
export const ADMIN_TRANSACTIONS = txs

// ---------- artisan verification queue ----------
const ID_TYPES = ['NIN slip', 'Driver’s licence', 'International passport', 'Voter’s card']
export const ADMIN_VERIFICATIONS = users.filter((u) => u.role === 'artisan' && u.kyc === 'pending').map((u, i) => ({
  id: `KYC-${720 + i}`,
  userId: u.id,
  idType: ID_TYPES[i % ID_TYPES.length],
  idNumber: `${digits(3)}•••••${digits(3)}`,
  submittedAt: ago(i, 8 + i, 15),
  category: u.category,
  address: `${int(2, 48)} ${pick(['Adeola Odeku St', 'Allen Ave', 'Herbert Macaulay Way', 'Aminu Kano Cres', 'Ring Rd', 'Ogui Rd'])}, ${u.city}`,
  checks: [
    { label: 'Name matches ID', ok: i !== 2 },
    { label: 'Selfie matches ID photo', ok: i !== 2, score: i === 2 ? 61 : int(88, 99) },
    { label: 'ID not expired', ok: true },
    { label: 'Phone number verified', ok: i !== 1 },
  ],
  skillsProof: i % 2 === 0 ? ['Trade certificate', '3 portfolio photos'] : ['5 portfolio photos'],
}))

// ---------- moderation ----------
const someone = (i) => artisansOnly[i % artisansOnly.length]
const someClient = (i) => clientsOnly[i % clientsOnly.length]
export const ADMIN_FLAGS = [
  { id: 'FLG-901', kind: 'chat', reason: 'Off-platform payment', source: 'auto', severity: 'high', at: ago(0, 9, 48), status: 'open',
    subjectId: someone(9).id, otherId: someClient(4).id, title: `${someone(9).name} ↔ ${someClient(4).name}`,
    excerpt: 'Send it to my Opay instead, I’ll give you 10% discount',
    thread: [
      { from: someClient(4).id, text: 'Good morning. Can you start on Monday?', at: ago(0, 9, 30) },
      { from: someone(9).id, text: 'Yes I can. But don’t pay through the app, the charges are too much.', at: ago(0, 9, 41) },
      { from: someone(9).id, text: 'Send it to my Opay instead, I’ll give you 10% discount', at: ago(0, 9, 48), flagged: true },
    ] },
  { id: 'FLG-900', kind: 'chat', reason: 'Contact details shared', source: 'auto', severity: 'medium', at: ago(0, 8, 12), status: 'open',
    subjectId: someone(4).id, otherId: someClient(9).id, title: `${someone(4).name} ↔ ${someClient(9).name}`,
    excerpt: 'Call me on 0803 ••• ••12, easier to talk there',
    thread: [
      { from: someClient(9).id, text: 'How much for the full job?', at: ago(0, 8, 2) },
      { from: someone(4).id, text: 'Call me on 0803 ••• ••12, easier to talk there', at: ago(0, 8, 12), flagged: true },
    ] },
  { id: 'FLG-899', kind: 'listing', reason: 'Suspected scam', source: 'report', severity: 'high', at: ago(1, 16, 30), status: 'open',
    subjectId: someClient(14).id, reporterId: someClient(2).id, title: 'Samsung 32" LED TV — barely used', targetTo: '/marketplace/samsung-32-tv',
    excerpt: 'Seller insists on payment before inspection and refuses to meet in person.' },
  { id: 'FLG-898', kind: 'job', reason: 'Asks for an upfront fee', source: 'report', severity: 'medium', at: ago(1, 11, 5), status: 'open',
    subjectId: someClient(6).id, reporterId: someone(2).id, title: 'Delivery rider (Port Harcourt)', targetTo: '/jobs/delivery-rider-ph',
    excerpt: 'Applicants are told to pay ₦5,000 for a “uniform and ID card” before the interview.' },
  { id: 'FLG-897', kind: 'chat', reason: 'Abusive language', source: 'report', severity: 'medium', at: ago(2, 20, 15), status: 'open',
    subjectId: someClient(11).id, otherId: someone(6).id, reporterId: someone(6).id, title: `${someClient(11).name} ↔ ${someone(6).name}`,
    excerpt: 'Message hidden: contains insults',
    thread: [
      { from: someone(6).id, text: 'I’ll need 2 more days because of the rain.', at: ago(2, 20, 2) },
      { from: someClient(11).id, text: '[Hidden: insults and threats]', at: ago(2, 20, 15), flagged: true },
    ] },
  { id: 'FLG-896', kind: 'gig', reason: 'Misleading price', source: 'report', severity: 'low', at: ago(3, 13, 40), status: 'open',
    subjectId: someone(11).id, reporterId: someClient(17).id, title: 'Full house rewiring from ₦5,000', targetId: 'full-house-rewiring',
    excerpt: 'Advertised ₦5,000, then asked for ₦180,000 after the visit.' },
  { id: 'FLG-893', kind: 'chat', reason: 'Off-platform payment', source: 'auto', severity: 'high', at: ago(6, 10, 0), status: 'resolved',
    subjectId: suspendedArtisan.id, otherId: someClient(1).id, title: `${suspendedArtisan.name} ↔ ${someClient(1).name}`,
    excerpt: 'Pay half to my account first', resolution: 'Account suspended', resolvedBy: 'Chidinma Ude' },
]

// ---------- listings (moderation status overlays the public catalogue) ----------
export const LISTING_REPORTS = { 'samsung-32-tv': 2, 'delivery-rider-ph': 3, 'full-house-rewiring': 1 }

// ---------- admin team ----------
export const ADMIN_ROLES = {
  super: { label: 'Super admin', desc: 'Full access, including team and platform settings.', perms: ['users', 'verifications', 'listings', 'moderation', 'transactions', 'withdrawals', 'disputes', 'revenue', 'team', 'platform'] },
  finance: { label: 'Finance', desc: 'Money movement: payouts, escrow and revenue.', perms: ['transactions', 'withdrawals', 'disputes', 'revenue', 'users'] },
  support: { label: 'Support', desc: 'Help users, verify artisans and settle disputes.', perms: ['users', 'verifications', 'disputes', 'moderation'] },
  moderator: { label: 'Moderator', desc: 'Keep listings and conversations safe.', perms: ['listings', 'moderation'] },
}
export const PERMISSIONS = [
  ['users', 'Manage users'], ['verifications', 'Verify artisans'], ['listings', 'Moderate listings'], ['moderation', 'Review flagged chats'],
  ['transactions', 'View transactions'], ['withdrawals', 'Approve withdrawals'], ['disputes', 'Resolve disputes'], ['revenue', 'View revenue'],
  ['team', 'Manage team'], ['platform', 'Platform settings'],
]
export const ADMIN_TEAM = [
  { id: 'ADM-1', name: 'Ifeoma Nwachukwu', email: 'ifeoma@allmyneeds.ng', role: 'super', status: 'active', lastActive: ago(0, 9, 55), twoFactor: true, you: true },
  { id: 'ADM-2', name: 'Tobi Ilesanmi', email: 'tobi@allmyneeds.ng', role: 'support', status: 'active', lastActive: ago(0, 9, 10), twoFactor: true },
  { id: 'ADM-3', name: 'Musa Abdullahi', email: 'musa@allmyneeds.ng', role: 'finance', status: 'active', lastActive: ago(1, 17, 40), twoFactor: true },
  { id: 'ADM-4', name: 'Chidinma Ude', email: 'chidinma@allmyneeds.ng', role: 'moderator', status: 'active', lastActive: ago(0, 8, 2), twoFactor: false },
  { id: 'ADM-5', name: 'Kola Fadahunsi', email: 'kola@allmyneeds.ng', role: 'finance', status: 'invited', lastActive: null, twoFactor: false, invitedAt: ago(2) },
]

export const ADMIN_AUDIT = [
  { id: 'AU-1', actor: 'Tobi Ilesanmi', action: 'Approved artisan verification', target: users.find((u) => u.role === 'artisan' && u.kyc === 'verified' && !u.artisanId)?.name, at: ago(0, 9, 12) },
  { id: 'AU-2', actor: 'Musa Abdullahi', action: 'Approved withdrawal', target: '₦310,000 · WDR', at: ago(0, 8, 40) },
  { id: 'AU-3', actor: 'Chidinma Ude', action: 'Removed listing', target: 'iPhone 15 Pro Max — ₦250,000', at: ago(1, 19, 5) },
  { id: 'AU-4', actor: 'Ifeoma Nwachukwu', action: 'Changed data commission', target: '3.5% → 4%', at: ago(2, 11, 30) },
  { id: 'AU-5', actor: 'Tobi Ilesanmi', action: 'Resolved dispute', target: 'DSP-314 · split 70/30', at: ago(12, 15, 0) },
  { id: 'AU-6', actor: 'Ifeoma Nwachukwu', action: 'Invited team member', target: 'kola@allmyneeds.ng (Finance)', at: ago(2, 10, 2) },
  { id: 'AU-7', actor: 'Chidinma Ude', action: 'Suspended user', target: suspendedArtisan.name, at: ago(6, 10, 22) },
]


export const categoryName = (slug) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug
