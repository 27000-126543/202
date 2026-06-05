import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Filter } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import type { ContractStatus } from '@/types'

const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  pending: '待签署',
  signed: '已签署',
  locked: '已锁定',
  completed: '已完成',
}

const STATUS_OPTIONS: { value: ContractStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待签署' },
  { value: 'signed', label: '已签署' },
  { value: 'locked', label: '已锁定' },
  { value: 'completed', label: '已完成' },
]

export default function ContractList() {
  const navigate = useNavigate()
  const { contracts, commissions } = useStore()
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'all'>('all')

  const commissionMap = useMemo(() => {
    const map = new Map<string, string>()
    commissions.forEach(c => map.set(c.id, c.title))
    return map
  }, [commissions])

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return contracts
    return contracts.filter(c => c.status === statusFilter)
  }, [contracts, statusFilter])

  return (
    <div className="">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">合同管理</h1>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Filter className="h-4 w-4 text-slate-500" />
        <div className="flex gap-2">
          {STATUS_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === opt.value
                  ? 'bg-teal-700 text-white'
                  : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">编号</th>
                <th className="px-4 py-3 font-medium">关联委托</th>
                <th className="px-4 py-3 font-medium">客户</th>
                <th className="px-4 py-3 font-medium">金额</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">签署日期</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{c.id}</td>
                  <td className="px-4 py-3 text-slate-600">{commissionMap.get(c.commissionId) ?? '-'}</td>
                  <td className="px-4 py-3 text-slate-600">{c.customerName}</td>
                  <td className="px-4 py-3 text-slate-800">¥{c.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} labels={CONTRACT_STATUS_LABELS} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.signedAt ? new Date(c.signedAt).toLocaleDateString('zh-CN') : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/contracts/${c.id}`)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" /> 查看
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">暂无合同</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
