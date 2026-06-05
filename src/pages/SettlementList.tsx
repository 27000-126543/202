import { useState, useMemo } from 'react'
import { CreditCard, FileText, Wallet, CheckCircle, Receipt } from 'lucide-react'
import { useStore } from '@/store'
import StatCard from '@/components/StatCard'
import StatusBadge from '@/components/StatusBadge'
import { SETTLEMENT_STATUS_LABELS } from '@/types'
import type { SettlementStatus } from '@/types'

const STATUS_FILTERS: { value: SettlementStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待结算' },
  { value: 'partial', label: '部分支付' },
  { value: 'paid', label: '已支付' },
  { value: 'invoiced', label: '已开票' },
]

export default function SettlementList() {
  const { settlements, currentUser, updateSettlement, addMessage } = useStore()
  const [statusFilter, setStatusFilter] = useState<SettlementStatus | 'all'>('all')
  const [confirmModal, setConfirmModal] = useState<{ id: string; max: number } | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [payModal, setPayModal] = useState<string | null>(null)
  const [mockPayAmount, setMockPayAmount] = useState('')

  const isFinance = currentUser?.role === 'finance'
  const isCustomer = currentUser?.role === 'customer'

  const filtered = useMemo(() => {
    let list = settlements
    if (statusFilter !== 'all') list = list.filter(s => s.status === statusFilter)
    if (isCustomer) list = list.filter(s => s.customerName === currentUser?.name)
    return list
  }, [settlements, statusFilter, isCustomer, currentUser])

  const stats = useMemo(() => {
    const pendingTotal = settlements.filter(s => s.status === 'pending' || s.status === 'partial').reduce((sum, s) => sum + s.amount - s.paidAmount, 0)
    const thisMonth = new Date()
    const monthPaid = settlements.filter(s => {
      if (!s.paidAt) return false
      const d = new Date(s.paidAt)
      return d.getMonth() === thisMonth.getMonth() && d.getFullYear() === thisMonth.getFullYear() && (s.status === 'paid' || s.status === 'invoiced')
    }).reduce((sum, s) => sum + s.paidAmount, 0)
    const invoicedCount = settlements.filter(s => s.status === 'invoiced').length
    return { pendingTotal, monthPaid, invoicedCount }
  }, [settlements])

  const handleConfirmPayment = () => {
    if (!confirmModal || !payAmount) return
    const amount = parseFloat(payAmount)
    if (isNaN(amount) || amount <= 0) return
    updateSettlement(confirmModal.id, {
      paidAmount: amount,
      paidAt: new Date().toISOString(),
      status: amount >= confirmModal.max ? 'paid' : 'partial',
    })
    const s = settlements.find(st => st.id === confirmModal.id)
    if (s) {
      const customer = useStore.getState().users.find(u => u.name === s.customerName)
      if (customer) {
        addMessage({ userId: customer.id, type: 'settlement', title: '收款已确认', content: `委托单 ${s.commissionTitle} 的收款 ¥${amount.toLocaleString()} 已确认。`, read: false, relatedId: s.id })
      }
    }
    setConfirmModal(null)
    setPayAmount('')
  }

  const handleInvoice = (id: string) => {
    const invoiceNo = `INV${Date.now().toString().slice(-8)}`
    updateSettlement(id, { invoiceNo, status: 'invoiced' })
  }

  const handleMockPay = () => {
    if (!payModal || !mockPayAmount) return
    const amount = parseFloat(mockPayAmount)
    if (isNaN(amount) || amount <= 0) return
    const s = settlements.find(st => st.id === payModal)
    if (!s) return
    updateSettlement(payModal, {
      paidAmount: amount,
      paidAt: new Date().toISOString(),
      status: amount >= s.amount ? 'paid' : 'partial',
    })
    setPayModal(null)
    setMockPayAmount('')
  }

  return (
    <div className="">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">结算管理</h1>
        <p className="mt-1 text-sm text-slate-500">管理委托结算、收款与开票</p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="总待结算金额" value={`¥${stats.pendingTotal.toLocaleString()}`} icon={<Wallet className="h-6 w-6" />} color="amber" />
        <StatCard title="本月已收款" value={`¥${stats.monthPaid.toLocaleString()}`} icon={<CreditCard className="h-6 w-6" />} color="green" />
        <StatCard title="已开票数" value={stats.invoicedCount} icon={<Receipt className="h-6 w-6" />} color="teal" />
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
                <th className="px-4 py-3 font-medium">结算编号</th>
                <th className="px-4 py-3 font-medium">关联委托</th>
                <th className="px-4 py-3 font-medium">客户</th>
                <th className="px-4 py-3 font-medium">合同金额</th>
                <th className="px-4 py-3 font-medium">已付金额</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">发票号</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{s.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.commissionTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{s.customerName}</td>
                  <td className="px-4 py-3 text-slate-800">¥{s.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-800">¥{s.paidAmount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} labels={SETTLEMENT_STATUS_LABELS} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.invoiceNo ?? '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {isFinance && (s.status === 'pending' || s.status === 'partial') && (
                        <button
                          onClick={() => { setConfirmModal({ id: s.id, max: s.amount }); setPayAmount(String(s.amount - s.paidAmount)) }}
                          className="rounded-md bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800"
                        >
                          确认收款
                        </button>
                      )}
                      {isFinance && s.status === 'paid' && (
                        <button
                          onClick={() => handleInvoice(s.id)}
                          className="rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
                        >
                          开具发票
                        </button>
                      )}
                      {isCustomer && (s.status === 'pending' || s.status === 'partial') && (
                        <button
                          onClick={() => { setPayModal(s.id); setMockPayAmount(String(s.amount - s.paidAmount)) }}
                          className="rounded-md bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800"
                        >
                          在线支付
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">暂无结算记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-800">确认收款</h3>
            <p className="mt-2 text-sm text-slate-500">请输入实际收款金额</p>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700">收款金额 (¥)</label>
              <input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                min="0"
                step="0.01"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => { setConfirmModal(null); setPayAmount('') }} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={handleConfirmPayment} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">确认</button>
            </div>
          </div>
        </div>
      )}

      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-800">在线支付</h3>
            <p className="mt-2 text-sm text-slate-500">请输入支付金额</p>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700">支付金额 (¥)</label>
              <input
                type="number"
                value={mockPayAmount}
                onChange={e => setMockPayAmount(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                min="0"
                step="0.01"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => { setPayModal(null); setMockPayAmount('') }} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={handleMockPay} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">确认支付</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
