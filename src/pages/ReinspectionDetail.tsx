import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, AlertCircle, AlertTriangle } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { REINSPECTION_STATUS_LABELS } from '@/types'

function DeviationMeter({ deviation, threshold }: { deviation: number | null; threshold: number }) {
  const maxVal = threshold * 2
  const safeDeviation = deviation ?? 0
  const clampedDeviation = Math.min(safeDeviation, maxVal)
  const needleAngle = (clampedDeviation / maxVal) * 180 - 90

  const greenEnd = (threshold / maxVal) * 100

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-64 h-36">
        <svg viewBox="0 0 200 110" className="w-full h-full">
          <path
            d="M 10 100 A 90 90 0 0 1 190 100"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 10 100 A 90 90 0 0 1 190 100"
            fill="none"
            stroke="#22c55e"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${greenEnd * 2.827} ${565.4 - greenEnd * 2.827}`}
          />
          <path
            d="M 10 100 A 90 90 0 0 1 190 100"
            fill="none"
            stroke="#ef4444"
            strokeWidth="16"
            strokeLinecap="butt"
            strokeDasharray={`${(100 - greenEnd) * 2.827} ${565.4 - (100 - greenEnd) * 2.827}`}
            strokeDashoffset={`-${greenEnd * 2.827}`}
          />
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="20"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinecap="round"
            transform={`rotate(${needleAngle}, 100, 100)`}
          />
          <circle cx="100" cy="100" r="6" fill="#1e293b" />
        </svg>
      </div>
      <div className="flex items-center justify-between w-56 -mt-1">
        <span className="text-xs text-green-600 font-medium">0</span>
        <span className="text-xs text-red-600 font-medium">{threshold}%</span>
        <span className="text-xs text-slate-400">{maxVal}%</span>
      </div>
      <div className="mt-3 text-center">
        <p className="text-2xl font-bold text-slate-800">
          {deviation !== null ? `${deviation}%` : '-'}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          阈值：{threshold}%
          {deviation !== null && (
            <span className={deviation >= threshold ? 'text-red-600 ml-2' : 'text-green-600 ml-2'}>
              {deviation >= threshold ? '超出阈值' : '在阈值范围内'}
            </span>
          )}
        </p>
      </div>
    </div>
  )
}

export default function ReinspectionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const currentUser = useStore(s => s.currentUser)
  const reinspections = useStore(s => s.reinspections)
  const updateReinspection = useStore(s => s.updateReinspection)

  const reinspection = reinspections.find(r => r.id === id)

  const canNotifyArbitration = useMemo(() => {
    if (!reinspection || !currentUser) return false
    return (
      reinspection.deviation !== null &&
      reinspection.deviation >= reinspection.threshold &&
      !reinspection.arbitrationNeeded &&
      currentUser.role === 'qc_manager'
    )
  }, [reinspection, currentUser])

  if (!reinspection) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <AlertCircle size={48} className="mb-3" />
        <p className="text-sm">未找到该复检记录</p>
      </div>
    )
  }

  const handleNotifyArbitration = () => {
    updateReinspection(reinspection.id, {
      arbitrationNeeded: true,
      status: 'arbitration',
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
        <h1 className="text-2xl font-bold text-slate-800">复检详情</h1>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">基本信息</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500 mb-1">关联委托</p>
            <p className="text-sm font-medium text-slate-800">{reinspection.commissionTitle}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">客户名称</p>
            <p className="text-sm font-medium text-slate-800">{reinspection.customerName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">复检状态</p>
            <StatusBadge status={reinspection.status} labels={REINSPECTION_STATUS_LABELS} />
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">申请原因</p>
            <p className="text-sm text-slate-700">{reinspection.reason}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">偏差阈值</p>
            <p className="text-sm text-slate-700">{reinspection.threshold}%</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">创建时间</p>
            <p className="text-sm text-slate-700">{new Date(reinspection.createdAt).toLocaleString('zh-CN')}</p>
          </div>
        </div>
      </div>

      {reinspection.technician1Name && reinspection.technician2Name && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">双人对比结果</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500 mb-1">技术员 1</p>
              <p className="text-sm font-semibold text-slate-800 mb-2">{reinspection.technician1Name}</p>
              <div className="rounded-md bg-white border border-slate-200 p-3">
                <p className="text-xs text-slate-500 mb-1">检测结果</p>
                <p className="text-base font-bold text-teal-700">
                  {reinspection.result1 ?? '待检测'}
                </p>
              </div>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-500 mb-1">技术员 2</p>
              <p className="text-sm font-semibold text-slate-800 mb-2">{reinspection.technician2Name}</p>
              <div className="rounded-md bg-white border border-slate-200 p-3">
                <p className="text-xs text-slate-500 mb-1">检测结果</p>
                <p className="text-base font-bold text-teal-700">
                  {reinspection.result2 ?? '待检测'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">偏差分析</h2>
        <DeviationMeter deviation={reinspection.deviation} threshold={reinspection.threshold} />
      </div>

      {reinspection.arbitrationNeeded && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={20} className="text-amber-600" />
            <h2 className="text-lg font-semibold text-amber-800">仲裁状态</h2>
          </div>
          <p className="text-sm text-amber-700">
            该复检偏差已超出阈值（{reinspection.threshold}%），已进入仲裁流程。
            质控主管将对检测结果进行最终裁定。
          </p>
        </div>
      )}

      {canNotifyArbitration && (
        <div className="flex items-center gap-4">
          <button
            onClick={handleNotifyArbitration}
            className="flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
          >
            <AlertTriangle size={16} />
            通知质控仲裁
          </button>
          <p className="text-sm text-slate-500">
            当前偏差 {reinspection.deviation}% 超出阈值 {reinspection.threshold}%，可发起仲裁
          </p>
        </div>
      )}
    </div>
  )
}
