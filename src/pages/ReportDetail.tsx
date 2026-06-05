import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { REPORT_STATUS_LABELS } from '@/types'

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const currentUser = useStore(s => s.currentUser)
  const reports = useStore(s => s.reports)
  const results = useStore(s => s.results)
  const updateReportStatus = useStore(s => s.updateReportStatus)

  const [reviewComment, setReviewComment] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  const report = reports.find(r => r.id === id)
  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <AlertCircle size={48} className="mb-3" />
        <p className="text-sm">未找到该报告</p>
      </div>
    )
  }

  const testResult = results.find(r => r.id === report.resultId)
  const isQc = currentUser?.role === 'qc_manager'
  const canReview = isQc && report.status === 'pending_review'
  const showStamp = report.status === 'sealed'

  const handleApprove = () => {
    const now = new Date().toISOString()
    updateReportStatus(report.id, {
      status: 'approved',
      reviewedBy: currentUser!.id,
      reviewedByName: currentUser!.name,
      reviewedAt: now,
    })
    updateReportStatus(report.id, {
      status: 'sealed',
      sealedAt: new Date().toISOString(),
    })
  }

  const handleReject = () => {
    if (!rejectReason.trim()) return
    const now = new Date().toISOString()
    updateReportStatus(report.id, {
      status: 'rejected',
      reviewedBy: currentUser!.id,
      reviewedByName: currentUser!.name,
      reviewedAt: now,
      rejectReason: rejectReason.trim(),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-md hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">报告详情</h1>
      </div>

      <div className="relative rounded-lg border bg-white p-6 shadow-sm">
        {showStamp && (
          <div className="absolute top-8 right-8 pointer-events-none select-none">
            <div className="relative w-28 h-28">
              <div className="absolute inset-0 rounded-full border-4 border-red-600 opacity-60" />
              <div className="absolute inset-1.5 rounded-full border-2 border-red-600 opacity-40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-red-600 text-sm font-bold tracking-wider opacity-70 text-center leading-5">
                  已签章<br />生效
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500 mb-1">委托标题</p>
            <p className="text-sm font-medium text-slate-800">{report.commissionTitle}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">客户名称</p>
            <p className="text-sm font-medium text-slate-800">{report.customerName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">报告状态</p>
            <StatusBadge status={report.status} labels={REPORT_STATUS_LABELS} />
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">创建时间</p>
            <p className="text-sm text-slate-700">{new Date(report.createdAt).toLocaleString('zh-CN')}</p>
          </div>
          {report.reviewedByName && (
            <>
              <div>
                <p className="text-xs text-slate-500 mb-1">审核人</p>
                <p className="text-sm text-slate-700">{report.reviewedByName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">审核时间</p>
                <p className="text-sm text-slate-700">{new Date(report.reviewedAt!).toLocaleString('zh-CN')}</p>
              </div>
            </>
          )}
          {report.sealedAt && (
            <div>
              <p className="text-xs text-slate-500 mb-1">签章时间</p>
              <p className="text-sm text-slate-700">{new Date(report.sealedAt).toLocaleString('zh-CN')}</p>
            </div>
          )}
        </div>

        {report.rejectReason && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle size={16} className="text-red-600" />
              <p className="text-sm font-medium text-red-700">退回原因</p>
            </div>
            <p className="text-sm text-red-600">{report.rejectReason}</p>
          </div>
        )}
      </div>

      {testResult && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">检测结果</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="pb-2 pr-4 font-medium">检测参数</th>
                  <th className="pb-2 pr-4 font-medium">标准要求</th>
                  <th className="pb-2 pr-4 font-medium">检测值</th>
                  <th className="pb-2 pr-4 font-medium">单位</th>
                  <th className="pb-2 font-medium">是否合格</th>
                </tr>
              </thead>
              <tbody>
                {testResult.items.map((item, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{item.paramName}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{item.standard}</td>
                    <td className="py-2.5 pr-4 text-slate-700">{item.value || '-'}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{item.unit}</td>
                    <td className="py-2.5">
                      {item.qualified ? (
                        <CheckCircle size={18} className="text-green-600" />
                      ) : (
                        <XCircle size={18} className="text-red-500" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canReview && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">审核操作</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">审核意见</label>
              <textarea
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                placeholder="请输入审核意见（可选）"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">退回原因</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-400"
                placeholder="退回时必须填写原因"
              />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleApprove}
                className="px-5 py-2 rounded-md text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
              >
                批准通过
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim()}
                className="px-5 py-2 rounded-md text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                退回修改
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
