import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, FileText, FileCheck, Package, X, FileSpreadsheet } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { COMMISSION_STATUS_LABELS } from '@/types'
import type { CommissionStatus } from '@/types'
import { cn } from '@/lib/utils'

const WORKFLOW_STEPS: { key: CommissionStatus; label: string }[] = [
  { key: 'submitted', label: '已提交' },
  { key: 'quoting', label: '报价中' },
  { key: 'quoted', label: '已报价' },
  { key: 'confirmed', label: '已确认' },
  { key: 'contracted', label: '已签约' },
  { key: 'sampling', label: '待寄样' },
  { key: 'testing', label: '检测中' },
  { key: 'completed', label: '已完成' },
]

const STEP_INDEX: Record<string, number> = {}
WORKFLOW_STEPS.forEach((s, i) => { STEP_INDEX[s.key] = i })

export default function CommissionDetail() {
  const { id } = useParams<{ id: string }>()
  const commissions = useStore(s => s.commissions)
  const quotations = useStore(s => s.quotations)
  const contracts = useStore(s => s.contracts)
  const samples = useStore(s => s.samples)
  const currentUser = useStore(s => s.currentUser)
  const updateCommissionStatus = useStore(s => s.updateCommissionStatus)

  const commission = useMemo(
    () => commissions.find(c => c.id === id),
    [commissions, id]
  )

  const linkedQuotation = useMemo(
    () => quotations.find(q => q.commissionId === id),
    [quotations, id]
  )

  const linkedContract = useMemo(
    () => contracts.find(ct => ct.commissionId === id),
    [contracts, id]
  )

  const linkedSamples = useMemo(
    () => samples.filter(s => s.commissionId === id),
    [samples, id]
  )

  if (!commission) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <FileText className="h-16 w-16 text-slate-200" />
        <p className="mt-4 text-base font-medium text-slate-400">未找到该委托单</p>
        <Link to="/commissions" className="mt-3 text-sm text-teal-700 hover:text-teal-900">
          返回列表
        </Link>
      </div>
    )
  }

  const currentStepIdx = STEP_INDEX[commission.status] ?? -1
  const isCustomer = currentUser?.role === 'customer'
  const isSales = currentUser?.role === 'sales'
  const canCancel = isCustomer && (commission.status === 'draft' || commission.status === 'submitted')
  const canQuote = isSales && commission.status === 'submitted'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/commissions"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800 truncate">{commission.title}</h1>
            <StatusBadge status={commission.status} labels={COMMISSION_STATUS_LABELS} />
          </div>
          <p className="mt-1 text-sm text-slate-500">{commission.id}</p>
        </div>
        <div className="flex items-center gap-2">
          {canCancel && (
            <button
              onClick={() => updateCommissionStatus(commission.id, 'cancelled')}
              className="flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <X className="h-4 w-4" /> 取消委托
            </button>
          )}
          {canQuote && (
            <Link
              to={`/quotations?commissionId=${commission.id}`}
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
            >
              <FileSpreadsheet className="h-4 w-4" /> 生成报价
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">流程进度</h2>
        <div className="flex items-center">
          {WORKFLOW_STEPS.map((s, i) => {
            const reached = i <= currentStepIdx
            const current = i === currentStepIdx
            return (
              <div key={s.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors',
                      current
                        ? 'bg-teal-700 text-white ring-4 ring-teal-700/20'
                        : reached
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-200 text-slate-500'
                    )}
                  >
                    {i + 1}
                  </div>
                  <span
                    className={cn(
                      'mt-1 text-[11px] whitespace-nowrap',
                      current ? 'font-semibold text-teal-700' : reached ? 'text-teal-600' : 'text-slate-400'
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < WORKFLOW_STEPS.length - 1 && (
                  <div className={cn('mx-1 h-0.5 w-4 sm:w-6 md:w-8', reached && i < currentStepIdx ? 'bg-teal-700' : 'bg-slate-200')} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">基本信息</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">委托编号</dt>
              <dd className="font-mono text-slate-800">{commission.id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">客户</dt>
              <dd className="text-slate-800">{commission.customerName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">提交日期</dt>
              <dd className="text-slate-800">{new Date(commission.createdAt).toLocaleDateString('zh-CN')}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">更新日期</dt>
              <dd className="text-slate-800">{new Date(commission.updatedAt).toLocaleDateString('zh-CN')}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">样品信息</h2>
          <p className="text-sm text-slate-800 whitespace-pre-wrap">{commission.sampleInfo}</p>
          {commission.description && (
            <>
              <h3 className="mb-2 mt-4 text-sm font-semibold text-slate-700">委托描述</h3>
              <p className="text-sm text-slate-800 whitespace-pre-wrap">{commission.description}</p>
            </>
          )}
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">检测项目</h2>
          <div className="flex flex-wrap gap-1.5">
            {commission.testItems.map(item => (
              <span key={item} className="inline-block rounded bg-teal-50 px-2 py-1 text-xs font-medium text-teal-700">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-700">关联报价单</h2>
          </div>
          {linkedQuotation ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">报价编号</dt>
                <dd className="font-mono text-slate-800">{linkedQuotation.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">销售</dt>
                <dd className="text-slate-800">{linkedQuotation.salesName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">金额</dt>
                <dd className="font-semibold text-amber-600">¥{linkedQuotation.totalAmount.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">状态</dt>
                <dd>
                  <StatusBadge
                    status={linkedQuotation.status}
                    labels={{
                      pending: '待确认',
                      approved: '已确认',
                      rejected: '已拒绝',
                      expired: '已过期',
                    }}
                  />
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-slate-400">暂无关联报价单</p>
          )}
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FileCheck className="h-4 w-4 text-teal-700" />
            <h2 className="text-sm font-semibold text-slate-700">关联合同</h2>
          </div>
          {linkedContract ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">合同编号</dt>
                <dd className="font-mono text-slate-800">{linkedContract.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">金额</dt>
                <dd className="font-semibold text-teal-700">¥{linkedContract.amount.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">状态</dt>
                <dd>
                  <StatusBadge
                    status={linkedContract.status}
                    labels={{
                      pending: '待签署',
                      signed: '已签署',
                      locked: '已锁定',
                      completed: '已完成',
                    }}
                  />
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-slate-400">暂无关联合同</p>
          )}
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Package className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-700">关联样品</h2>
          </div>
          {linkedSamples.length > 0 ? (
            <ul className="space-y-2">
              {linkedSamples.map(s => (
                <li key={s.id} className="flex items-center justify-between rounded-md border border-slate-100 p-2.5 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{s.barcode}</p>
                    <p className="text-xs text-slate-500">
                      {s.receivedAt ? `接收于 ${new Date(s.receivedAt).toLocaleDateString('zh-CN')}` : '待接收'}
                    </p>
                  </div>
                  <StatusBadge
                    status={s.status}
                    labels={{
                      pending: '待寄样',
                      shipped: '已寄样',
                      received: '已接收',
                      processing: '处理中',
                      completed: '已完成',
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">暂无关联样品</p>
          )}
        </div>
      </div>
    </div>
  )
}
