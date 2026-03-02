interface GoalFitBadgeProps {
  label?: string
}

export default function GoalFitBadge({ label = 'Matches your goal' }: GoalFitBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#349b5a]/10 border border-[#349b5a]/30 px-2 py-0.5 text-xs font-medium text-[#349b5a] shrink-0">
      <span aria-hidden>✓</span>
      <span>{label}</span>
    </span>
  )
}
