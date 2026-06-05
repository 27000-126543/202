import { useState, useMemo } from 'react'
import { Download } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { SETTLEMENT_STATUS_LABELS } from '@/types'

type InvoiceStatus = 'invoiced'

const STATUS_FILTERS: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'invoiced', label: '已开票' },
]

export default function InvoiceList() {
  const { settlements } = useStore()
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all')

  const invoices = useMemo(() => {
    let list = settlements.filter(s => s.invoiceNo)
    if (statusFilter !== 'all') list = list.filter(s => s.status === statusFilter)
    return list.map(s => ({
      id: s.id,
      invoiceNo: s.invoiceNo!,
      commissionTitle: s.commissionTitle,
      customerName: s.customerName,
      amount: s.amount,
      invoiceDate: s.paidAt ?? s.createdAt,
      status: s.status,
    }))
  }, [settlements, statusFilter])

  const handleDownload = (invoiceNo: string) => {
    alert(`发票 ${invoiceNo} 下载中...（模拟下载）`)
  }

  return (
    <div className="">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">发票管理</h1>
        <p className="mt-1 text-sm text-slate-500">查看和管理所有已开具的发票</p>
      </div>

      <div className="mb-4 flex gap-2">
        {STATUS_FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === f.value
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">发票号</th>
                <th className="px-4 py-3 font-medium">关联委托</th>
                <th className="px-4 py-3 font-medium">客户</th>
                <th className="px-4 py-3 font-medium">金额</th>
                <th className="px-4 py-3 font-medium">开票日期</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-teal-700">{inv.invoiceNo}</td>
                  <td className="px-4 py-3 text-slate-800">{inv.commissionTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{inv.customerName}</td>
                  <td className="px-4 py-3 text-slate-800">¥{inv.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-600">{new Date(inv.invoiceDate).toLocaleDateString('zh-CN')}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inv.status} labels={SETTLEMENT_STATUS_LABELS} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDownload(inv.invoiceNo)}
                      className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
                    >
                      <Download className="h-3 w-3" />
                      下载发票
                    </button>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">暂无发票记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
