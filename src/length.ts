export const units = { km: 'Kilometers', m: 'Meters', cm: 'Centimeters' }
type Unit = keyof typeof units
const powers = { km: 3, m: 0, cm: -2 }

export function convertLength(input: string, from: Unit, to: Unit) {
  const value = input.trim()
  if (value.length > 64 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return
  // Shift the decimal point as text so even long fractions round-trip exactly.
  const [whole = '', fraction = ''] = value.split('.')
  const digits = whole + fraction
  const point = whole.length + powers[from] - powers[to]
  const left = digits.slice(0, Math.max(0, point)).padEnd(point, '0').replace(/^0+/, '') || '0'
  const right = ('0'.repeat(Math.max(0, -point)) + digits.slice(Math.max(0, point))).replace(/0+$/, '')
  return `${left}${right ? '.' + right : ''} ${to}`
}
