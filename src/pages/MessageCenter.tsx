import { useState, useMemo } from 'react'
import {
  FileText, Calculator, FileCheck, Package, ClipboardList,
  TestTube, FileBadge, RefreshCw, CreditCard, AlertTriangle,
  CheckCheck,
} from 'lucide-react'
import { useStore } from '@/store'
import type { MessageType } from '@/types'
import { cn } from '@/lib/utils'

const MESSAGE_TYPE_ICONS: Record<MessageType, React.ElementType> = {
  commission: FileText,
  quotation: Calculator,
  contract: FileCheck,
  sample: Package,
  task: ClipboardList,
  result: TestTube,
  report: FileBadge,
  reinspection: RefreshCw,
  settlement: CreditCard,
  warning: AlertTriangle,
}

const TAB_FILTERS: { value: MessageType | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'commission', label: '委托' },
  { value: 'quotation', label: '报价' },
  { value: 'contract', label: '合同' },
  { value: 'sample', label: '样品' },
  { value: 'task', label: '任务' },
  { value: 'result', label: '报告' },
  { value: 'reinspection', label: '复检' },
  { value: 'settlement', label: '结算' },
  { value: 'warning', label: '预警' },
]

export default function MessageCenter() {
  const { messages, currentUser, markMessageRead, markAllMessagesRead } = useStore()
  const [tabFilter, setTabFilter] = useState<MessageType | 'all'>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const myMessages = useMemo(
    () => messages.filter(m => m.userId === currentUser?.id),
    [messages, currentUser]
  )

  const filtered = useMemo(() => {
    let list = [...myMessages].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    if (tabFilter !== 'all') list = list.filter(m => m.type === tabFilter)
    return list
  }, [myMessages, tabFilter])

  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 }
    for (const m of myMessages) {
      if (!m.read) {
        counts.all = (counts.all || 0) + 1
        counts[m.type] = (counts[m.type] || 0) + 1
      }
    }
    return counts
  }, [myMessages])

  const handleClick = (id: string, read: boolean) => {
    setExpandedId(prev => prev === id ? null : id)
    if (!read) markMessageRead(id)
  }

  const handleMarkAllRead = () => {
    markAllMessagesRead()
  }

  return (
    <div className="">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">消息中心</h1>
          <p className="mt-1 text-sm text-slate-500">查看您的所有通知消息</p>
        </div>
        <button
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          <CheckCheck className="h-4 w-4" />
          全部已读
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {TAB_FILTERS.map(f => {
          const count = unreadCounts[f.value] || 0
          return (
            <button
              key={f.value}
              onClick={() => setTabFilter(f.value)}
              className={cn(
                'relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                tabFilter === f.value
                  ? 'bg-teal-700 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              )}
            >
              {f.label}
              {count > 0 && (
                <span className={cn(
                  'ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-xs font-bold',
                  tabFilter === f.value ? 'bg-white text-teal-700' : 'bg-red-500 text-white'
                )}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="space-y-3">
        {filtered.map(m => {
          const Icon = MESSAGE_TYPE_ICONS[m.type]
          const isExpanded = expandedId === m.id
          return (
            <div
              key={m.id}
              onClick={() => handleClick(m.id, m.read)}
              className={cn(
                'cursor-pointer rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md',
                !m.read && 'border-l-4 border-l-amber-500'
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                  m.type === 'warning' ? 'bg-red-50 text-red-600' :
                  m.type === 'settlement' ? 'bg-amber-50 text-amber-600' :
                  'bg-teal-50 text-teal-700'
                )}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className={cn('text-sm font-medium', m.read ? 'text-slate-600' : 'text-slate-800')}>{m.title}</h3>
                    {!m.read && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />}
                  </div>
                  <p className={cn(
                    'mt-1 text-sm',
                    isExpanded ? 'text-slate-700 whitespace-pre-wrap' : 'text-slate-500 truncate'
                  )}>
                    {m.content}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">{new Date(m.createdAt).toLocaleString('zh-CN')}</p>
                </div>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="py-12 text-center text-slate-400">暂无消息</div>
        )}
      </div>
    </div>
  )
}
