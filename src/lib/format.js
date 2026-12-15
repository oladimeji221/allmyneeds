const nf = new Intl.NumberFormat('en-NG')

export const naira = (n) => `₦${nf.format(n)}`

export const nairaRange = (min, max) => (max ? `${naira(min)} – ${naira(max)}` : `From ${naira(min)}`)

export const compact = (n) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export function timeAgo(iso) {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const initials = (name) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

/** Ask Cloudinary for a resized, auto-format version of an image. */
export function cdn(url, width = 800) {
  if (!url?.includes('res.cloudinary.com')) return url
  // Chain after any transformations already in the URL (e.g. a crop), so the width applies to the result.
  return url.replace(/\/image\/upload\/((?:(?!v\d+\/)[^/]+\/)*)/, (_, t) => `/image/upload/${t}f_auto,q_auto,w_${width}/`)
}

/** ₦1.2M style, for chart axes and tight spaces. */
export const nairaShort = (n) => `₦${compact(n)}`

/** 14 Dec 2026, 09:42 */
export const dateTime = (iso) =>
  new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** +12% / −4%, relative change against a previous value. */
export const pctChange = (cur, prev) => {
  if (!prev) return null
  const p = Math.round(((cur - prev) / prev) * 100)
  return `${p >= 0 ? '+' : '−'}${Math.abs(p)}%`
}
