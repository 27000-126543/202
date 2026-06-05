import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList, Play, CheckCircle, CreditCard,
  FileSearch, BadgeDollarSign, FileSignature, BarChart3,
  FlaskConical, Upload, ListChecks, Gauge,
  ShieldCheck, AlertTriangle, ThumbsUp, MessageSquareWarning,
  Receipt, Wallet, FileText, TrendingUp,
  Plus, Eye,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts'
import { useStore } from '@/store'
import StatCard from '@/components/StatCard'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'
import {
  COMMISSION_STATUS_LABELS,
  TASK_STATUS_LABELS,
  REPORT_STATUS_LABELS,
  SETTLEMENT_STATUS_LABELS,
} from '@/types'

function CustomerDashboard() {
  const { commissions, reports, currentUser } = useStore()

  const myCommissions = useMemo(
    () => commissions.filter(c => c.customerId === currentUser?.id),
    [commissions, currentUser]
  )

  const stats = useMemo(() => {
    const total = myCommissions.length
    const inProgress = myCommissions.filter(c => ['submitted', 'quoting', 'quoted', 'confirmed', 'contracted', 'sampling', 'testing'].includes(c.status)).length
    const completed = myCommissions.filter(c => c.status === 'completed').length
    const pendingPayment = myCommissions.filter(c => ['contracted', 'confirmed'].includes(c.status)).length
    return { total, inProgress, completed, pendingPayment }
  }, [myCommissions])

  const recentCommissions = useMemo(
    () => [...myCommissions].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5),
    [myCommissions]
  )

  const recentReports = useMemo(
    () => reports.filter(r => r.customerName === currentUser?.name).slice(0, 5),
    [reports, currentUser]
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="委托单总数" value={stats.total} icon={<ClipboardList className="h-6 w-6" />} color="teal" />
        <StatCard title="进行中" value={stats.inProgress} icon={<Play className="h-6 w-6" />} color="blue" />
        <StatCard title="已完成" value={stats.completed} icon={<CheckCircle className="h-6 w-6" />} color="green" />
        <StatCard title="待付款" value={stats.pendingPayment} icon={<CreditCard className="h-6 w-6" />} color="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">近期委托单</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="pb-2 pr-4 font-medium">编号</th>
                  <th className="pb-2 pr-4 font-medium">标题</th>
                  <th className="pb-2 pr-4 font-medium">状态</th>
                  <th className="pb-2 font-medium">更新时间</th>
                </tr>
              </thead>
              <tbody>
                {recentCommissions.map(c => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-4 text-slate-600">{c.id}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{c.title}</td>
                    <td className="py-2.5 pr-4">
                      <span className={cn('inline-block rounded-full px-2 py-0.5 text-xs font-medium',
                        c.status === 'completed' ? 'bg-green-50 text-green-700' :
                        c.status === 'cancelled' ? 'bg-red-50 text-red-700' :
                        'bg-blue-50 text-blue-700'
                      )}>
                        {COMMISSION_STATUS_LABELS[c.status]}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">{new Date(c.updatedAt).toLocaleDateString('zh-CN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-base font-semibold text-slate-800">近期报告</h3>
            <ul className="space-y-3">
              {recentReports.map(r => (
                <li key={r.id} className="flex items-center justify-between">
                  <span className="truncate text-sm text-slate-700">{r.commissionTitle}</span>
                  <span className={cn('ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                    r.status === 'sealed' ? 'bg-green-50 text-green-700' :
                    r.status === 'rejected' ? 'bg-red-50 text-red-700' :
                    'bg-amber-50 text-amber-700'
                  )}>
                    {REPORT_STATUS_LABELS[r.status]}
                  </span>
                </li>
              ))}
              {recentReports.length === 0 && <li className="text-sm text-slate-400">暂无报告</li>}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/commissions/new"
              className="flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" /> 新建委托
            </Link>
            <button className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
              <Eye className="h-4 w-4" /> 查看报告
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SalesDashboard() {
  const { commissions, quotations, contracts } = useStore()

  const stats = useMemo(() => {
    const pendingReview = commissions.filter(c => c.status === 'submitted').length
    const pendingQuotation = quotations.filter(q => q.status === 'pending').length
    const signedContracts = contracts.filter(c => c.status === 'signed' || c.status === 'locked').length
    const thisMonth = commissions.filter(c => {
      const d = new Date(c.createdAt)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length
    return { pendingReview, pendingQuotation, signedContracts, thisMonth }
  }, [commissions, quotations, contracts])

  const attentionCommissions = useMemo(
    () => commissions.filter(c => ['submitted', 'quoting', 'quoted'].includes(c.status)).slice(0, 5),
    [commissions]
  )

  const quotationSummary = useMemo(() => {
    const pending = quotations.filter(q => q.status === 'pending').length
    const approved = quotations.filter(q => q.status === 'approved').length
    const rejected = quotations.filter(q => q.status === 'rejected').length
    return [
      { label: '待审核', count: pending, color: 'bg-amber-500' },
      { label: '已通过', count: approved, color: 'bg-green-500' },
      { label: '已拒绝', count: rejected, color: 'bg-red-500' },
    ]
  }, [quotations])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="待审核委托" value={stats.pendingReview} icon={<FileSearch className="h-6 w-6" />} color="amber" />
        <StatCard title="待确认报价" value={stats.pendingQuotation} icon={<BadgeDollarSign className="h-6 w-6" />} color="blue" />
        <StatCard title="已签约合同" value={stats.signedContracts} icon={<FileSignature className="h-6 w-6" />} color="green" />
        <StatCard title="本月委托量" value={stats.thisMonth} icon={<BarChart3 className="h-6 w-6" />} color="teal" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">需关注的委托</h3>
          <ul className="space-y-3">
            {attentionCommissions.map(c => (
              <li key={c.id} className="flex items-center justify-between rounded-md border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.customerName} · {c.id}</p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                  c.status === 'submitted' ? 'bg-amber-50 text-amber-700' :
                  c.status === 'quoting' ? 'bg-blue-50 text-blue-700' :
                  'bg-teal-50 text-teal-700'
                )}>
                  {COMMISSION_STATUS_LABELS[c.status]}
                </span>
              </li>
            ))}
            {attentionCommissions.length === 0 && <li className="text-sm text-slate-400">暂无待处理委托</li>}
          </ul>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">报价状态汇总</h3>
          <div className="space-y-4">
            {quotationSummary.map(q => (
              <div key={q.label} className="flex items-center gap-3">
                <div className={cn('h-3 w-3 rounded-full', q.color)} />
                <span className="w-16 text-sm text-slate-600">{q.label}</span>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className={cn('h-2 rounded-full', q.color)}
                      style={{ width: `${quotationSummary.reduce((s, i) => s + i.count, 0) ? (q.count / quotationSummary.reduce((s, i) => s + i.count, 0)) * 100 : 0}%` }}
                    />
                  </div>
                </div>
                <span className="w-8 text-right text-sm font-semibold text-slate-800">{q.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function TechnicianDashboard() {
  const { tasks, samples, currentUser } = useStore()

  const myTasks = useMemo(
    () => tasks.filter(t => t.technicianId === currentUser?.id),
    [tasks, currentUser]
  )

  const stats = useMemo(() => {
    const pendingSamples = samples.filter(s => s.status === 'pending' && s.receivedBy === null).length
    const inProgress = myTasks.filter(t => t.status === 'in_progress').length
    const pendingUpload = myTasks.filter(t => t.status === 'in_progress' || t.status === 'assigned').length
    const completed = myTasks.filter(t => t.status === 'completed').length
    return { pendingSamples, inProgress, pendingUpload, completed }
  }, [myTasks, samples])

  const maxCapacity = 5

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="待接收样品" value={stats.pendingSamples} icon={<FlaskConical className="h-6 w-6" />} color="amber" />
        <StatCard title="进行中任务" value={stats.inProgress} icon={<Play className="h-6 w-6" />} color="blue" />
        <StatCard title="待上传结果" value={stats.pendingUpload} icon={<Upload className="h-6 w-6" />} color="teal" />
        <StatCard title="已完成任务" value={stats.completed} icon={<CheckCircle className="h-6 w-6" />} color="green" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">我的任务</h3>
          <ul className="space-y-3">
            {myTasks.map(t => (
              <li key={t.id} className="flex items-center justify-between rounded-md border border-slate-100 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{t.commissionTitle} - {t.testItem}</p>
                  <p className="text-xs text-slate-500">截止 {t.deadline}</p>
                </div>
                <div className="ml-3 flex items-center gap-2">
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium',
                    t.priority === 'urgent' ? 'bg-red-50 text-red-700' :
                    t.priority === 'high' ? 'bg-amber-50 text-amber-700' :
                    t.priority === 'medium' ? 'bg-blue-50 text-blue-700' :
                    'bg-slate-50 text-slate-600'
                  )}>
                    {t.priority === 'urgent' ? '紧急' : t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'}
                  </span>
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium',
                    t.status === 'completed' ? 'bg-green-50 text-green-700' :
                    t.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                    t.status === 'assigned' ? 'bg-amber-50 text-amber-700' :
                    'bg-slate-50 text-slate-600'
                  )}>
                    {TASK_STATUS_LABELS[t.status]}
                  </span>
                </div>
              </li>
            ))}
            {myTasks.length === 0 && <li className="text-sm text-slate-400">暂无任务</li>}
          </ul>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">工作负荷</h3>
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-36 w-36">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9155" fill="none"
                  stroke={stats.inProgress >= maxCapacity ? '#ef4444' : '#0f766e'}
                  strokeWidth="3"
                  strokeDasharray={`${(stats.inProgress / maxCapacity) * 100} ${100 - (stats.inProgress / maxCapacity) * 100}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">{stats.inProgress}</span>
                <span className="text-xs text-slate-500">/ {maxCapacity}</span>
              </div>
            </div>
            <div className="text-center">
              <p className={cn('text-sm font-medium', stats.inProgress >= maxCapacity ? 'text-red-600' : 'text-teal-700')}>
                {stats.inProgress >= maxCapacity ? '负荷已满' : '负荷正常'}
              </p>
              <p className="mt-1 text-xs text-slate-500">当前任务 / 最大容量</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function QcManagerDashboard() {
  const { reports, reinspections, monthlyStats } = useStore()

  const stats = useMemo(() => {
    const pendingReview = reports.filter(r => r.status === 'pending_review').length
    const reinspectionApplied = reinspections.filter(r => r.status === 'applied' || r.status === 'in_progress').length
    const sealedReports = reports.filter(r => r.status === 'sealed' || r.status === 'approved').length
    const totalReports = reports.length
    const passRate = totalReports > 0 ? Math.round((sealedReports / totalReports) * 100) : 0
    const complaints = monthlyStats.length > 0 ? monthlyStats[monthlyStats.length - 1].complaintRate : 0
    return { pendingReview, reinspectionApplied, passRate, complaints }
  }, [reports, reinspections, monthlyStats])

  const pendingReports = useMemo(
    () => reports.filter(r => r.status === 'pending_review').slice(0, 5),
    [reports]
  )

  const chartData = useMemo(
    () => monthlyStats.slice(-6).map(s => ({
      month: s.month.slice(5),
      合格率: s.deliveryRate,
      投诉率: s.complaintRate,
    })),
    [monthlyStats]
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="待审核报告" value={stats.pendingReview} icon={<ShieldCheck className="h-6 w-6" />} color="amber" />
        <StatCard title="复检申请" value={stats.reinspectionApplied} icon={<AlertTriangle className="h-6 w-6" />} color="red" />
        <StatCard title="质量合格率" value={`${stats.passRate}%`} icon={<ThumbsUp className="h-6 w-6" />} color="green" />
        <StatCard title="本月投诉率" value={`${stats.complaints}%`} icon={<MessageSquareWarning className="h-6 w-6" />} color="blue" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">待审核报告</h3>
          <ul className="space-y-3">
            {pendingReports.map(r => (
              <li key={r.id} className="flex items-center justify-between rounded-md border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{r.commissionTitle}</p>
                  <p className="text-xs text-slate-500">{r.customerName} · {new Date(r.createdAt).toLocaleDateString('zh-CN')}</p>
                </div>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  {REPORT_STATUS_LABELS[r.status]}
                </span>
              </li>
            ))}
            {pendingReports.length === 0 && <li className="text-sm text-slate-400">暂无待审核报告</li>}
          </ul>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">质量指标</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="合格率" fill="#0f766e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="投诉率" fill="#d97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function FinanceDashboard() {
  const { settlements, contracts, monthlyStats } = useStore()

  const stats = useMemo(() => {
    const pendingSettlement = settlements.filter(s => s.status === 'pending' || s.status === 'partial').length
    const paid = settlements.filter(s => s.status === 'paid' || s.status === 'invoiced').reduce((sum, s) => sum + s.paidAmount, 0)
    const pendingInvoice = settlements.filter(s => s.status === 'paid').length
    const thisMonthRevenue = monthlyStats.length > 0 ? monthlyStats[monthlyStats.length - 1].revenue : 0
    return { pendingSettlement, paid, pendingInvoice, thisMonthRevenue }
  }, [settlements, monthlyStats])

  const chartData = useMemo(
    () => monthlyStats.slice(-6).map(s => ({
      month: s.month.slice(5),
      收入: s.revenue,
    })),
    [monthlyStats]
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="待结算合同" value={stats.pendingSettlement} icon={<Receipt className="h-6 w-6" />} color="amber" />
        <StatCard title="已收款" value={`¥${stats.paid.toLocaleString()}`} icon={<Wallet className="h-6 w-6" />} color="green" />
        <StatCard title="待开票" value={stats.pendingInvoice} icon={<FileText className="h-6 w-6" />} color="blue" />
        <StatCard title="本月收入" value={`¥${stats.thisMonthRevenue.toLocaleString()}`} icon={<TrendingUp className="h-6 w-6" />} color="teal" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">结算列表</h3>
          <ul className="space-y-3">
            {settlements.map(s => (
              <li key={s.id} className="flex items-center justify-between rounded-md border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{s.commissionTitle}</p>
                  <p className="text-xs text-slate-500">{s.customerName} · ¥{s.amount.toLocaleString()}</p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                  s.status === 'invoiced' ? 'bg-green-50 text-green-700' :
                  s.status === 'paid' ? 'bg-blue-50 text-blue-700' :
                  s.status === 'partial' ? 'bg-amber-50 text-amber-700' :
                  'bg-red-50 text-red-700'
                )}>
                  {SETTLEMENT_STATUS_LABELS[s.status]}
                </span>
              </li>
            ))}
            {settlements.length === 0 && <li className="text-sm text-slate-400">暂无结算记录</li>}
          </ul>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">收入趋势</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `¥${(v / 10000).toFixed(0)}万`} />
              <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, '收入']} />
              <Area type="monotone" dataKey="收入" stroke="#0f766e" fill="#0f766e" fillOpacity={0.15} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

const dashboardMap: Record<UserRole, () => JSX.Element> = {
  customer: CustomerDashboard,
  sales: SalesDashboard,
  technician: TechnicianDashboard,
  qc_manager: QcManagerDashboard,
  finance: FinanceDashboard,
}

export default function Dashboard() {
  const currentUser = useStore(s => s.currentUser)

  if (!currentUser) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        请先登录以查看仪表盘
      </div>
    )
  }

  const RoleDashboard = dashboardMap[currentUser.role]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">工作台</h1>
        <p className="mt-1 text-sm text-slate-500">欢迎回来，{currentUser.name}</p>
      </div>
      <RoleDashboard />
    </div>
  )
}
