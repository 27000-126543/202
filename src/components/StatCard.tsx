import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon: ReactNode
  color: 'teal' | 'amber' | 'blue' | 'red' | 'green'
  trend?: { value: number; direction: 'up' | 'down' }
}

const colorMap = {
  teal: {
    border: 'border-l-teal-600',
    bg: 'bg-teal-50',
    text: 'text-teal-600',
  },
  amber: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-50',
    text: 'text-amber-600',
  },
  blue: {
    border: 'border-l-blue-500',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
  },
  red: {
    border: 'border-l-red-500',
    bg: 'bg-red-50',
    text: 'text-red-600',
  },
  green: {
    border: 'border-l-green-500',
    bg: 'bg-green-50',
    text: 'text-green-600',
  },
}

export default function StatCard({ title, value, icon, color, trend }: StatCardProps) {
  const c = colorMap[color]

  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-lg border border-l-4 bg-white p-5 shadow-sm transition-shadow hover:shadow-md',
        c.border
      )}
    >
      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-full', c.bg)}>
        <span className={c.text}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-slate-800">{value}</p>
        {trend && (
          <div className={cn('mt-1 flex items-center gap-1 text-xs font-medium', trend.direction === 'up' ? 'text-green-600' : 'text-red-500')}>
            {trend.direction === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{trend.value}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
