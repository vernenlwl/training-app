import { describe, expect, it } from 'vitest'
import { tapLabel } from './tapLabel'

describe('tapLabel', () => {
  it('describes zero, one and many taps', () => {
    expect(tapLabel(0)).toBe('Not tapped yet')
    expect(tapLabel(1)).toBe('Tapped once')
    expect(tapLabel(3)).toBe('Tapped 3 times')
  })
})
