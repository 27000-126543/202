import { useMemo } from 'react'
import { ClipboardList, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts'
import { useStore } from '@/store'
import StatCard from '@/components/StatCard'

export default function Statistics() {
  const { monthlyStats } = useStore()

  const chartData = useMemo(
    () => monthlyStats.map(s => ({
      month: s.month.slice(5),
      commissionCount: s.commissionCount,
      deliveryRate: s.deliveryRate,
      complaintRate: s.complaintRate,
      revenue: s.revenue,
    })),
    [monthlyStats]
  )

  const summaryCards = useMemo(() => {
    if (monthlyStats.length === 0) return { thisMonth: 0, avgDelivery: 0, avgComplaint: 0, totalRevenue: 0 }
    const latest = monthlyStats[monthlyStats.length - 1]
    const avgDelivery = Math.round(monthlyStats.reduce((s, m) => s + m.deliveryRate, 0) / monthlyStats.length)
    const avgComplaint = Math.round(monthlyStats.reduce((s, m) => s + m.complaintRate, 0) / monthlyStats.length)
    const totalRevenue = monthlyStats.reduce((s, m) => s + m.revenue, 0)
    return { thisMonth: latest.commissionCount, avgDelivery, avgComplaint, totalRevenue }
  }, [monthlyStats])

  return (
    <div className="">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">统计报表</h1>
        <p className="mt-1 text-sm text-slate-500">查看月度统计数据与趋势图表</p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="本月委托量" value={summaryCards.thisMonth} icon={<ClipboardList className="h-6 w-6" />} color="teal" />
        <StatCard title="平均交付率" value={`${summaryCards.avgDelivery}%`} icon={<TrendingUp className="h-6 w-6" />} color="green" />
        <StatCard title="平均投诉率" value={`${summaryCards.avgComplaint}%`} icon={<AlertTriangle className="h-6 w-6" />} color="amber" />
        <StatCard title="累计收入" value={`¥${summaryCards.totalRevenue.toLocaleString()}`} icon={<DollarSign className="h-6 w-6" />} color="blue" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">委托量趋势（折线图）</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="commissionCount" stroke="#0f766e" strokeWidth={2} dot={{ r: 4, fill: '#0f766e' }} name="委托量" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">交付率趋势（面积图）</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={(v: number) => [`${v}%`, '交付率']} />
              <ReferenceLine y={95} stroke="#ef4444" strokeDasharray="6 3" label={{ value: '95%', position: 'right', fill: '#ef4444', fontSize: 12 }} />
              <Area type="monotone" dataKey="deliveryRate" stroke="#0f766e" fill="#0f766e" fillOpacity={0.15} strokeWidth={2} name="交付率" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">投诉率（柱状图）</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={(v: number) => [`${v}%`, '投诉率']} />
              <Bar dataKey="complaintRate" fill="#d97706" radius={[4, 4, 0, 0]} name="投诉率" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">收入趋势（柱状图）</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `¥${(v / 10000).toFixed(0)}万`} />
              <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, '收入']} />
              <Bar dataKey="revenue" fill="#0f766e" radius={[4, 4, 0, 0]} name="收入" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 rounded-lg border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">月份</th>
                <th className="px-4 py-3 font-medium">委托量</th>
                <th className="px-4 py-3 font-medium">交付率</th>
                <th className="px-4 py-3 font-medium">投诉率</th>
                <th className="px-4 py-3 font-medium">收入</th>
              </tr>
            </thead>
            <tbody>
              {monthlyStats.map(s => (
                <tr key={s.month} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{s.month}</td>
                  <td className="px-4 py-3 text-slate-600">{s.commissionCount}</td>
                  <td className="px-4 py-3 text-slate-600">{s.deliveryRate}%</td>
                  <td className="px-4 py-3 text-slate-600">{s.complaintRate}%</td>
                  <td className="px-4 py-3 text-slate-800">¥{s.revenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
