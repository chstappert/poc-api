import { describe, it, expect } from 'vitest'
import { paginate, getOffset } from '../../utils/pagination'

describe('paginate', () => {
  it('wraps data with correct meta', () => {
    const result = paginate(['a', 'b'], 10, 1, 5)
    expect(result).toEqual({
      data: ['a', 'b'],
      meta: { total: 10, page: 1, perPage: 5, totalPages: 2 },
    })
  })

  it('calculates totalPages correctly with exact division', () => {
    const result = paginate([], 20, 1, 10)
    expect(result.meta.totalPages).toBe(2)
  })

  it('rounds up totalPages for partial pages', () => {
    const result = paginate([], 21, 1, 10)
    expect(result.meta.totalPages).toBe(3)
  })

  it('returns 0 totalPages when total is 0', () => {
    const result = paginate([], 0, 1, 20)
    expect(result.meta.totalPages).toBe(0)
  })

  it('returns 1 totalPage when total equals perPage', () => {
    const result = paginate(['x'], 5, 1, 5)
    expect(result.meta.totalPages).toBe(1)
  })
})

describe('getOffset', () => {
  it('returns 0 for page 1', () => {
    expect(getOffset(1, 20)).toBe(0)
  })

  it('calculates correct offset for page 2', () => {
    expect(getOffset(2, 20)).toBe(20)
  })

  it('calculates offset with custom perPage', () => {
    expect(getOffset(3, 10)).toBe(20)
  })
})
