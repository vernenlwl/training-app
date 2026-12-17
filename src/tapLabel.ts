// Placeholder logic so the skeleton has one real unit test.
// Removed once Phase 3 brings the first real logic module.
export function tapLabel(count: number): string {
  if (count === 0) return 'Not tapped yet'
  return count === 1 ? 'Tapped once' : `Tapped ${count} times`
}
