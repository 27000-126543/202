import { useMemo } from 'react'
import { Clock, Play, Gauge, AlertTriangle, CheckCircle, Inbox } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { useStore } from '@/store'
import StatCard from '@/components/StatCard'
import { cn } from '@/lib/utils'

const ALERT_TYPE_ICONS: Record<string, React.ElementType> = {
  backlog: Inbox,
  deadline: Clock,
  deviation: AlertTriangle,
}

function generateBacklogData() {
  const now = new Date()
  return Array.from({ length: 24 }, (_, i) => {
    const time = new Date(now.getTime() - (23 - i) * 3600000)
    const hour = time.getHours()
    const base = 3
    const noise = Math.sin(hour / 3) * 2 + Math.random() * 2
    return {
      time: `${String(hour).padStart(2, '0')}:00`,
      backlog: Math.max(0, Math.round((base + noise) * 10) / 10),
    }
  })
}

export default function Monitoring() {
  const { tasks, alerts, resolveAlert } = useStore()
  const backlogData = useMemo(() => generateBacklogData(), [])

  const metrics = useMemo(() => {
    const pending = tasks.filter(t => t.status === 'pending').length
    const inProgress = tasks.filter(t => t.status === 'in_progress').length
    const techIds = [...new Set(tasks.filter(t => t.technicianId).map(t => t.technicianId!))]
    const avgLoad = techIds.length > 0
      ? Math.round((techIds.reduce((sum, id) => sum + tasks.filter(t => t.technicianId === id && t.status === 'in_progress').length, 0) / techIds.length) * 10) / 10
      : 0
    const warningCount = alerts.filter(a => !a.resolved).length
    return { pending, inProgress, avgLoad, warningCount }
  }, [tasks, alerts])

  const unresolvedAlerts = useMemo(
    () => [...alerts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [alerts]
  )

  return (
    <div className="">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">系统监控</h1>
        <p className="mt-1 text-sm text-slate-500">实时监控系统运行状态与预警信息</p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="待分配任务数" value={metrics.pending} icon={<Inbox className="h-6 w-6" />} color="amber" />
        <StatCard title="进行中任务数" value={metrics.inProgress} icon={<Play className="h-6 w-6" />} color="blue" />
        <StatCard title="技术员平均负荷" value={metrics.avgLoad} icon={<Gauge className="h-6 w-6" />} color="teal" />
        <StatCard title="预警数量" value={metrics.warningCount} icon={<AlertTriangle className="h-6 w-6" />} color="red" />
      </div>

      <div className="mb-6 rounded-lg border bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-base font-semibold text-slate-800">实时任务积压监控（近24小时）</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={backlogData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 11 }} interval={2} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <ReferenceLine y={5} stroke="#ef4444" strokeDasharray="6 3" label={{ value: '阈值', position: 'right', fill: '#ef4444', fontSize: 12 }} />
            <Area
              type="monotone"
              dataKey="backlog"
              stroke="#0f766e"
              fill="#0f766e"
              fillOpacity={0.15}
              strokeWidth={2}
              name="积压任务数"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg border bg-white shadow-sm">
        <div className="px-5 py-4 border-b">
          <h3 className="text-base font-semibold text-slate-800">预警记录</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">类型</th>
                <th className="px-4 py-3 font-medium">级别</th>
                <th className="px-4 py-3 font-medium">消息</th>
                <th className="px-4 py-3 font-medium">时间</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {unresolvedAlerts.map(a => {
                const Icon = ALERT_TYPE_ICONS[a.type] || AlertTriangle
                return (
                  <tr key={a.id} className="border-b last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-full',
                        a.type === 'backlog' ? 'bg-amber-50 text-amber-600' :
                        a.type === 'deadline' ? 'bg-red-50 text-red-600' :
                        'bg-orange-50 text-orange-600'
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                        a.level === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {a.level === 'critical' ? '严重' : '警告'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{a.message}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(a.createdAt).toLocaleString('zh-CN')}</td>
                    <td className="px-4 py-3">
                      {a.resolved ? (
                        <span className="inline-flex items-center gap-1 text-green-600">
                          <CheckCircle className="h-4 w-4" /> 已处理
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Clock className="h-4 w-4" /> 待处理
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {!a.resolved && (
                        <button
                          onClick={() => resolveAlert(a.id)}
                          className="rounded-md bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800"
                        >
                          处理
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {unresolvedAlerts.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">暂无预警记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
