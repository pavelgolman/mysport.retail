/** Badge re-mounts on value change so the bump animation replays. */
export function CountBadge({ value }: { value: number }) {
  if (!value) return null
  return <span key={value} className="count-badge">{value > 99 ? '99+' : value}</span>
}
