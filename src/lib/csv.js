// Client-side CSV export for admin tables.
// TODO(phase: API): large exports should be generated server-side and emailed.

/** Strings that start with = + - @ are treated as formulas by spreadsheet apps; neutralise them. */
const safe = (v) => {
  if (v == null) return ''
  if (typeof v === 'number') return String(v)
  const s = String(v)
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
}
const esc = (v) => {
  const s = safe(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/**
 * @param {string} filename
 * @param {Array<[string, (row) => any]>} columns  header + value getter
 * @param {Array<object>} rows
 */
export function downloadCsv(filename, columns, rows) {
  const lines = [columns.map(([h]) => esc(h)).join(','), ...rows.map((r) => columns.map(([, get]) => esc(get(r))).join(','))]
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }) // BOM so Excel reads ₦ correctly
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
