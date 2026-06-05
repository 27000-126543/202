import { cn } from '@/lib/utils'

type StatusColor = 'green' | 'blue' | 'amber' | 'red' | 'gray'

const STATUS_COLOR_MAP: Record<StatusColor, string> = {
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-slate-100 text-slate-600',
}

interface StatusBadgeProps {
  status: string
  labels: Record<string, string>
  colorMap?: Record<string, StatusColor>
}

const DEFAULT_COLOR_MAP: Record<string, StatusColor> = {
  completed: 'green',
  paid: 'green',
  invoiced: 'green',
  sealed: 'green',
  approved: 'green',
  validated: 'green',
  passed: 'green',
  contracted: 'green',
  confirmed: 'green',
  in_progress: 'blue',
  testing: 'blue',
  sampling: 'blue',
  assigned: 'blue',
  quoting: 'blue',
  processing: 'blue',
  signed: 'blue',
  locked: 'blue',
  pending_review: 'blue',
  submitted: 'amber',
  quoted: 'amber',
  pending: 'amber',
  applied: 'amber',
  partial: 'amber',
  draft: 'gray',
  cancelled: 'gray',
  expired: 'gray',
  reassigned: 'gray',
  rejected: 'red',
  arbitration: 'red',
  failed: 'red',
}

export default function StatusBadge({ status, labels, colorMap }: StatusBadgeProps) {
  const resolvedColorMap = colorMap ?? DEFAULT_COLOR_MAP
  const color = resolvedColorMap[status] ?? 'gray'
  const label = labels[status] ?? status

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md whitespace-nowrap',
        STATUS_COLOR_MAP[color]
      )}
    >
      {label}
    </span>
  )
}
