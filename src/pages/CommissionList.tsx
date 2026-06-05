import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { COMMISSION_STATUS_LABELS } from '@/types'
import type { CommissionStatus } from '@/types'
import { cn } from '@/lib/utils'

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'submitted', label: '已提交' },
  { value: 'quoting', label: '报价中' },
  { value: 'quoted', label: '已报价' },
  { value: 'confirmed', label: '已确认' },
  { value: 'contracted', label: '已签约' },
  { value: 'testing', label: '检测中' },
  { value: 'completed', label: '已完成' },
]

const PAGE_SIZE = 10

export default function CommissionList() {
  const commissions = useStore(s => s.commissions)
  const [statusFilter, setStatusFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let result = commissions
    if (statusFilter) {
      result = result.filter(c => c.status === statusFilter)
    }
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase()
      result = result.filter(
        c =>
          c.id.toLowerCase().includes(term) ||
          c.title.toLowerCase().includes(term) ||
          c.customerName.toLowerCase().includes(term)
      )
    }
    return result
  }, [commissions, statusFilter, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">委托单管理</h1>
          <p className="mt-1 text-sm text-slate-500">管理和追踪所有委托检测业务</p>
        </div>
        <Link
          to="/commissions/new"
          className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          新建委托
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            {STATUS_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="搜索编号、标题、客户..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setPage(1) }}
            className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-white shadow-sm">
        {paged.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-slate-500">
                    <th className="px-4 py-3 font-medium">编号</th>
                    <th className="px-4 py-3 font-medium">标题</th>
                    <th className="px-4 py-3 font-medium">客户</th>
                    <th className="px-4 py-3 font-medium">检测项目</th>
                    <th className="px-4 py-3 font-medium">状态</th>
                    <th className="px-4 py-3 font-medium">日期</th>
                    <th className="px-4 py-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map(c => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-sm text-slate-600">{c.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{c.title}</td>
                      <td className="px-4 py-3 text-slate-600">{c.customerName}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {c.testItems.slice(0, 2).map(item => (
                            <span key={item} className="inline-block rounded bg-teal-50 px-1.5 py-0.5 text-xs text-teal-700">
                              {item}
                            </span>
                          ))}
                          {c.testItems.length > 2 && (
                            <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                              +{c.testItems.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} labels={COMMISSION_STATUS_LABELS} />
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString('zh-CN')}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/commissions/${c.id}`}
                          className="text-sm font-medium text-teal-700 hover:text-teal-900 transition-colors"
                        >
                          查看
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-slate-500">
                共 <span className="font-medium text-slate-700">{filtered.length}</span> 条记录
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors',
                    currentPage === 1
                      ? 'cursor-not-allowed text-slate-300'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors',
                      p === currentPage
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors',
                    currentPage === totalPages
                      ? 'cursor-not-allowed text-slate-300'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <FileText className="h-16 w-16 text-slate-200" />
            <p className="mt-4 text-base font-medium text-slate-400">暂无委托单数据</p>
            <p className="mt-1 text-sm text-slate-400">请调整筛选条件或创建新委托单</p>
          </div>
        )}
      </div>
    </div>
  )
}
