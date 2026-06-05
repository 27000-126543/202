import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import type { QuotationStatus } from '@/types'

const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  pending: '待确认',
  approved: '已确认',
  rejected: '已退回',
  expired: '已过期',
}

export default function QuotationDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { quotations, commissions, currentUser, updateQuotationStatus } = useStore()

  const quotation = useMemo(() => quotations.find(q => q.id === id), [quotations, id])

  const commission = useMemo(
    () => quotation ? commissions.find(c => c.id === quotation.commissionId) : undefined,
    [quotation, commissions]
  )

  if (!quotation) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        报价单不存在
      </div>
    )
  }

  const itemsSubtotal = quotation.items.reduce((sum, item) => sum + item.subtotal, 0)

  const isSales = currentUser?.role === 'sales'
  const isCustomer = currentUser?.role === 'customer'
  const canApproveOrReject = isSales && quotation.status === 'pending'
  const canAccept = isCustomer && quotation.status === 'approved'

  return (
    <div className="">
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">报价单详情</h1>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">基本信息</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <p className="text-xs text-slate-500">报价单编号</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{quotation.id}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">关联委托</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{commission?.title ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">销售</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{quotation.salesName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">状态</p>
            <p className="mt-1">
              <StatusBadge status={quotation.status} labels={QUOTATION_STATUS_LABELS} />
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">有效期至</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{quotation.validUntil}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">费用明细</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2 pr-4 font-medium">测试项目</th>
                <th className="pb-2 pr-4 font-medium text-right">单价</th>
                <th className="pb-2 pr-4 font-medium text-right">数量</th>
                <th className="pb-2 font-medium text-right">小计</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map(item => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-4 text-slate-800">{item.testName}</td>
                  <td className="py-2.5 pr-4 text-right text-slate-600">¥{item.unitPrice.toLocaleString()}</td>
                  <td className="py-2.5 pr-4 text-right text-slate-600">{item.quantity}</td>
                  <td className="py-2.5 text-right text-slate-800">¥{item.subtotal.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">费用汇总</h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">小计</span>
            <span className="text-slate-800">¥{itemsSubtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">加急费</span>
            <span className="text-slate-800">¥{quotation.urgentFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">折扣</span>
            <span className="text-amber-600">-¥{quotation.discount.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2 flex justify-between">
            <span className="font-semibold text-slate-800">总金额</span>
            <span className="text-lg font-bold text-teal-700">¥{quotation.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {canApproveOrReject && (
        <div className="flex gap-3">
          <button
            onClick={() => updateQuotationStatus(quotation.id, 'approved')}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            <CheckCircle className="h-4 w-4" /> 确认报价
          </button>
          <button
            onClick={() => updateQuotationStatus(quotation.id, 'rejected')}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <XCircle className="h-4 w-4" /> 退回
          </button>
        </div>
      )}

      {canAccept && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">报价已确认，合同正在生成中</p>
          <p className="mt-1 text-xs text-green-600">系统已自动为您创建合同，请在合同管理中查看</p>
        </div>
      )}
    </div>
  )
}
