import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, Filter, Plus, X, AlertTriangle } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { REINSPECTION_STATUS_LABELS } from '@/types'
import type { ReinspectionStatus } from '@/types'

const STATUS_OPTIONS: { value: ReinspectionStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'applied', label: '已申请' },
  { value: 'assigned', label: '已安排' },
  { value: 'in_progress', label: '复检中' },
  { value: 'completed', label: '已完成' },
  { value: 'arbitration', label: '仲裁中' },
]

export default function ReinspectionList() {
  const navigate = useNavigate()
  const currentUser = useStore(s => s.currentUser)
  const reinspections = useStore(s => s.reinspections)
  const reports = useStore(s => s.reports)
  const users = useStore(s => s.users)
  const addReinspection = useStore(s => s.addReinspection)
  const updateReinspection = useStore(s => s.updateReinspection)

  const [statusFilter, setStatusFilter] = useState<ReinspectionStatus | 'all'>('all')
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedReinspectionId, setSelectedReinspectionId] = useState<string | null>(null)
  const [applyForm, setApplyForm] = useState({ reportId: '', reason: '' })
  const [assignForm, setAssignForm] = useState({ tech1Id: '', tech2Id: '' })

  const isCustomer = currentUser?.role === 'customer'
  const isQc = currentUser?.role === 'qc_manager'

  const filteredReinspections = useMemo(() => {
    let list = [...reinspections]
    if (isCustomer) {
      list = list.filter(r => r.customerId === currentUser?.id)
    }
    if (statusFilter !== 'all') {
      list = list.filter(r => r.status === statusFilter)
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [reinspections, statusFilter, isCustomer, currentUser])

  const sealedReports = useMemo(
    () => reports.filter(r => r.status === 'sealed'),
    [reports]
  )

  const technicians = useMemo(
    () => users.filter(u => u.role === 'technician'),
    [users]
  )

  const handleApplySubmit = () => {
    if (!applyForm.reportId || !applyForm.reason.trim()) return
    const report = reports.find(r => r.id === applyForm.reportId)
    if (!report) return
    addReinspection({
      reportId: report.id,
      commissionId: report.commissionId,
      commissionTitle: report.commissionTitle,
      customerId: currentUser!.id,
      customerName: currentUser!.name,
      reason: applyForm.reason.trim(),
      status: 'applied',
      technician1Id: null,
      technician1Name: null,
      technician2Id: null,
      technician2Name: null,
      deviation: null,
      threshold: 5.0,
      arbitrationNeeded: false,
      result1: null,
      result2: null,
    })
    setShowApplyModal(false)
    setApplyForm({ reportId: '', reason: '' })
  }

  const handleAssignSubmit = () => {
    if (!selectedReinspectionId || !assignForm.tech1Id || !assignForm.tech2Id) return
    if (assignForm.tech1Id === assignForm.tech2Id) return
    const tech1 = technicians.find(t => t.id === assignForm.tech1Id)
    const tech2 = technicians.find(t => t.id === assignForm.tech2Id)
    if (!tech1 || !tech2) return
    updateReinspection(selectedReinspectionId, {
      technician1Id: tech1.id,
      technician1Name: tech1.name,
      technician2Id: tech2.id,
      technician2Name: tech2.name,
      status: 'assigned',
    })
    setShowAssignModal(false)
    setSelectedReinspectionId(null)
    setAssignForm({ tech1Id: '', tech2Id: '' })
  }

  const openAssignModal = (reinspectionId: string) => {
    setSelectedReinspectionId(reinspectionId)
    setAssignForm({ tech1Id: '', tech2Id: '' })
    setShowAssignModal(true)
  }

  const renderDeviation = (deviation: number | null, threshold: number) => {
    if (deviation === null) return <span className="text-slate-400">-</span>
    const isOver = deviation >= threshold
    return (
      <span className={`font-medium ${isOver ? 'text-red-600' : 'text-green-600'}`}>
        {deviation}%
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">复检管理</h1>
        {isCustomer && (
          <button
            onClick={() => setShowApplyModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
          >
            <Plus size={16} />
            申请复检
          </button>
        )}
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

      <div className="rounded-lg border bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-left text-slate-500">
                <th className="px-4 py-3 font-medium">编号</th>
                <th className="px-4 py-3 font-medium">关联委托</th>
                <th className="px-4 py-3 font-medium">客户</th>
                <th className="px-4 py-3 font-medium">原因</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">偏差</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredReinspections.map(ri => (
                <tr key={ri.id} className="border-b last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3 text-slate-700 font-medium">{ri.id}</td>
                  <td className="px-4 py-3 text-slate-700">{ri.commissionTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{ri.customerName}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate">{ri.reason}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={ri.status} labels={REINSPECTION_STATUS_LABELS} />
                      {ri.arbitrationNeeded && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs font-medium rounded-md bg-red-100 text-red-700">
                          <AlertTriangle size={12} />
                          仲裁
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{renderDeviation(ri.deviation, ri.threshold)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/reinspections/${ri.id}`)}
                        className="px-2.5 py-1 rounded text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        详情
                      </button>
                      {isQc && ri.status === 'applied' && (
                        <button
                          onClick={() => openAssignModal(ri.id)}
                          className="px-2.5 py-1 rounded text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                        >
                          安排复检
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredReinspections.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    <RefreshCw size={32} className="mx-auto mb-2 opacity-50" />
                    暂无复检记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowApplyModal(false)}>
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-800">申请复检</h3>
              <button onClick={() => setShowApplyModal(false)} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">选择报告</label>
                <select
                  value={applyForm.reportId}
                  onChange={e => setApplyForm(f => ({ ...f, reportId: e.target.value }))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">请选择已签章的报告</option>
                  {sealedReports.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.commissionTitle} - {r.customerName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">申请原因</label>
                <textarea
                  value={applyForm.reason}
                  onChange={e => setApplyForm(f => ({ ...f, reason: e.target.value }))}
                  rows={4}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="请详细说明复检原因"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-md text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleApplySubmit}
                  disabled={!applyForm.reportId || !applyForm.reason.trim()}
                  className="px-4 py-2 rounded-md text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  提交申请
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowAssignModal(false)}>
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-800">安排复检</h3>
              <button onClick={() => setShowAssignModal(false)} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">技术员 1</label>
                <select
                  value={assignForm.tech1Id}
                  onChange={e => setAssignForm(f => ({ ...f, tech1Id: e.target.value }))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">请选择技术员</option>
                  {technicians.map(t => (
                    <option key={t.id} value={t.id}>{t.name} - {t.department}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">技术员 2</label>
                <select
                  value={assignForm.tech2Id}
                  onChange={e => setAssignForm(f => ({ ...f, tech2Id: e.target.value }))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">请选择技术员</option>
                  {technicians
                    .filter(t => t.id !== assignForm.tech1Id)
                    .map(t => (
                      <option key={t.id} value={t.id}>{t.name} - {t.department}</option>
                    ))}
                </select>
              </div>
              {assignForm.tech1Id && assignForm.tech2Id && assignForm.tech1Id === assignForm.tech2Id && (
                <p className="text-xs text-red-600">两位技术员不能相同</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-md text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleAssignSubmit}
                  disabled={!assignForm.tech1Id || !assignForm.tech2Id || assignForm.tech1Id === assignForm.tech2Id}
                  className="px-4 py-2 rounded-md text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  确认安排
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
