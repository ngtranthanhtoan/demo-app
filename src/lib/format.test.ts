import { describe, it, expect } from 'vitest'
import { formatMoney, dollarsToCents, centsToDollars } from './format'

describe('formatMoney', () => {
  it('formats whole-dollar cents as USD with no decimals', () => {
    expect(formatMoney(5000000)).toBe('$50,000')
    expect(formatMoney(800000)).toBe('$8,000')
    expect(formatMoney(0)).toBe('$0')
  })

  it('rounds sub-dollar cents to the nearest dollar', () => {
    expect(formatMoney(150)).toBe('$2') // $1.50 -> $2 (round half to even/up)
  })
})

describe('dollarsToCents', () => {
  it('converts dollars to integer cents', () => {
    expect(dollarsToCents(50000)).toBe(5000000)
    expect(dollarsToCents(12.34)).toBe(1234)
  })

  it('guards against non-finite input', () => {
    expect(dollarsToCents(NaN)).toBe(0)
    expect(dollarsToCents(Infinity)).toBe(0)
  })

  it('round-trips with centsToDollars', () => {
    expect(centsToDollars(dollarsToCents(99.99))).toBeCloseTo(99.99, 2)
  })
})
