import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileSignature, Lock } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import type { ContractStatus } from '@/types'

const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  pending: '待签署',
  signed: '已签署',
  locked: '已锁定',
  completed: '已完成',
}

const TIMELINE_STEPS = [
  { key: 'createdAt', label: '创建' },
  { key: 'signedAt', label: '签署' },
  { key: 'lockedAt', label: '锁定' },
  { key: 'completedAt', label: '完成' },
] as const

type TimelineField = 'createdAt' | 'signedAt' | 'lockedAt' | 'completedAt'

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { contracts, commissions, currentUser, updateContractStatus } = useStore()

  const contract = useMemo(() => contracts.find(c => c.id === id), [contracts, id])

  const commission = useMemo(
    () => contract ? commissions.find(c => c.id === contract.commissionId) : undefined,
    [contract, commissions]
  )

  if (!contract) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        合同不存在
      </div>
    )
  }

  const isPending = contract.status === 'pending'
  const isSigned = contract.status === 'signed'

  const getStepDate = (field: TimelineField): string | null => {
    if (field === 'completedAt') {
      return contract.status === 'completed' ? contract.lockedAt : null
    }
    return contract[field]
  }

  const isStepActive = (field: TimelineField): boolean => {
    const date = getStepDate(field)
    return date !== null
  }

  const getStepIndex = (field: TimelineField): number => {
    return TIMELINE_STEPS.findIndex(s => s.key === field)
  }

  const currentStepIndex = TIMELINE_STEPS.findIndex(s => !isStepActive(s.key))
  const activeStepIndex = currentStepIndex === -1 ? TIMELINE_STEPS.length : currentStepIndex

  return (
    <div className="">
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">合同详情</h1>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">合同信息</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">合同编号</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{contract.id}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">客户</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{contract.customerName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">关联委托</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{commission?.title ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">合同金额</p>
            <p className="mt-1 text-sm font-medium text-teal-700">¥{contract.amount.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">状态</p>
            <p className="mt-1">
              <StatusBadge status={contract.status} labels={CONTRACT_STATUS_LABELS} />
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">创建日期</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {new Date(contract.createdAt).toLocaleDateString('zh-CN')}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs text-slate-500">合同条款</p>
          <p className="mt-1 text-sm text-slate-700">{contract.terms}</p>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="mb-6 text-base font-semibold text-slate-800">状态流程</h2>
        <div className="flex items-center">
          {TIMELINE_STEPS.map((step, idx) => {
            const active = isStepActive(step.key)
            const reached = getStepIndex(step.key) < activeStepIndex
            const date = getStepDate(step.key)

            return (
              <div key={step.key} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      active
                        ? 'bg-teal-700 text-white'
                        : 'border-2 border-slate-300 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <p className={`mt-1.5 text-xs font-medium ${active ? 'text-teal-700' : 'text-slate-400'}`}>
                    {step.label}
                  </p>
                  {date && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(date).toLocaleDateString('zh-CN')}
                    </p>
                  )}
                </div>
                {idx < TIMELINE_STEPS.length - 1 && (
                  <div
                    className={`mx-2 h-0.5 flex-1 ${
                      reached ? 'bg-teal-700' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {(isPending || isSigned) && (
        <div className="flex gap-3">
          {isPending && (
            <button
              onClick={() => updateContractStatus(contract.id, 'signed')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
            >
              <FileSignature className="h-4 w-4" /> 签署合同
            </button>
          )}
          {isSigned && (
            <button
              onClick={() => updateContractStatus(contract.id, 'locked')}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-700"
            >
              <Lock className="h-4 w-4" /> 锁定合同
            </button>
          )}
        </div>
      )}
    </div>
  )
}
