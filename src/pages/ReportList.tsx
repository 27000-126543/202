import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Filter, Eye, RefreshCw } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { REPORT_STATUS_LABELS } from '@/types'
import type { ReportStatus } from '@/types'

const STATUS_OPTIONS: { value: ReportStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'draft', label: '草稿' },
  { value: 'pending_review', label: '待审核' },
  { value: 'approved', label: '已批准' },
  { value: 'rejected', label: '已退回' },
  { value: 'sealed', label: '已签章' },
]

export default function ReportList() {
  const navigate = useNavigate()
  const currentUser = useStore(s => s.currentUser)
  const reports = useStore(s => s.reports)
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all')

  const isQc = currentUser?.role === 'qc_manager'
  const isCustomer = currentUser?.role === 'customer'

  const filteredReports = useMemo(() => {
    let list = [...reports]
    if (isCustomer) {
      list = list.filter(r => r.customerName === currentUser?.name)
    }
    if (statusFilter !== 'all') {
      list = list.filter(r => r.status === statusFilter)
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [reports, statusFilter, isCustomer, currentUser])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">
          {isQc ? '报告审核' : '检测报告'}
        </h1>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={16} className="text-slate-400" />
        {STATUS_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              statusFilter === opt.value
                ? 'bg-teal-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filteredReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <FileText size={48} className="mb-3" />
          <p className="text-sm">暂无报告</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map(report => (
            <div
              key={report.id}
              className="rounded-lg border bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-5">
                  {report.commissionTitle}
                </h3>
                <StatusBadge status={report.status} labels={REPORT_STATUS_LABELS} />
              </div>

              <div className="space-y-1.5 mb-4">
                <p className="text-xs text-slate-500">
                  客户：<span className="text-slate-700">{report.customerName}</span>
                </p>
                <p className="text-xs text-slate-500">
                  创建时间：<span className="text-slate-700">{new Date(report.createdAt).toLocaleDateString('zh-CN')}</span>
                </p>
                {report.reviewedByName && (
                  <p className="text-xs text-slate-500">
                    审核人：<span className="text-slate-700">{report.reviewedByName}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                {isQc && report.status === 'pending_review' && (
                  <button
                    onClick={() => navigate(`/reports/${report.id}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                  >
                    审核
                  </button>
                )}
                {isCustomer && report.status === 'sealed' && (
                  <>
                    <button
                      onClick={() => navigate(`/reports/${report.id}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                    >
                      <Eye size={14} />
                      查看
                    </button>
                    <button
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors"
                    >
                      <RefreshCw size={14} />
                      申请复检
                    </button>
                  </>
                )}
                {!isQc && !isCustomer && (
                  <button
                    onClick={() => navigate(`/reports/${report.id}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <Eye size={14} />
                    查看
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
