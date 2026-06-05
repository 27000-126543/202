import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, User, AlertTriangle, ArrowRightLeft, Zap } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { TASK_STATUS_LABELS } from '@/types'
import { cn } from '@/lib/utils'

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  urgent: { label: '\u7D27\u6025', color: 'bg-red-100 text-red-700' },
  high: { label: '\u9AD8', color: 'bg-orange-100 text-orange-700' },
  medium: { label: '\u4E2D', color: 'bg-blue-100 text-blue-700' },
  low: { label: '\u4F4E', color: 'bg-slate-100 text-slate-600' },
}

const MAX_TASKS_PER_TECH = 5

export default function TaskList() {
  const { tasks, users, assignTask, updateTaskStatus } = useStore()
  const [reassignModal, setReassignModal] = useState<string | null>(null)
  const [selectedTech, setSelectedTech] = useState<string>('')

  const technicians = useMemo(() => users.filter(u => u.role === 'technician'), [users])

  const techLoad = useMemo(() => {
    const load: Record<string, number> = {}
    technicians.forEach(t => { load[t.id] = 0 })
    tasks.filter(t => t.technicianId && (t.status === 'assigned' || t.status === 'in_progress')).forEach(t => {
      if (t.technicianId) load[t.technicianId] = (load[t.technicianId] || 0) + 1
    })
    return load
  }, [tasks, technicians])

  const pendingTasks = useMemo(() => tasks.filter(t => t.status === 'pending'), [tasks])
  const activeTasks = useMemo(() => tasks.filter(t => t.status === 'assigned' || t.status === 'in_progress'), [tasks])
  const completedTasks = useMemo(() => tasks.filter(t => t.status === 'completed'), [tasks])

  const autoAssign = () => {
    pendingTasks.forEach(task => {
      const leastLoaded = technicians.reduce((min, t) =>
        (techLoad[t.id] || 0) < (techLoad[min.id] || 0) ? t : min, technicians[0])
      if (leastLoaded) {
        assignTask(task.id, leastLoaded.id, leastLoaded.name)
        techLoad[leastLoaded.id] = (techLoad[leastLoaded.id] || 0) + 1
      }
    })
  }

  const handleReassign = () => {
    if (reassignModal && selectedTech) {
      const tech = technicians.find(t => t.id === selectedTech)
      if (tech) {
        assignTask(reassignModal, tech.id, tech.name)
        updateTaskStatus(reassignModal, 'reassigned')
      }
    }
    setReassignModal(null)
    setSelectedTech('')
  }

  const TaskCard = ({ task }: { task: typeof tasks[0] }) => {
    const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium
    const isOverloaded = task.technicianId ? (techLoad[task.technicianId] || 0) / MAX_TASKS_PER_TECH > 0.8 : false

    return (
      <div className="rounded-lg border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-2">
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', priority.color)}>{priority.label}</span>
          <StatusBadge status={task.status} labels={TASK_STATUS_LABELS} />
        </div>
        <Link to={`/tasks/${task.id}`} className="text-sm font-medium text-teal-700 hover:underline">{task.commissionTitle}</Link>
        <p className="text-xs text-slate-500 mt-1">{'\u68C0\u6D4B\u9879'}: {task.testItem}</p>
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <User size={12} />
            {task.technicianName || '\u672A\u5206\u914D'}
          </span>
          <span>{'\u622A\u6B62'}: {task.deadline}</span>
        </div>
        {isOverloaded && task.technicianId && (
          <div className="mt-2 flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-amber-600">
              <AlertTriangle size={12} /> {'\u8D1F\u8377\u8D85\u9650'}
            </span>
            <button onClick={() => { setReassignModal(task.id); setSelectedTech('') }} className="text-xs text-teal-700 hover:underline flex items-center gap-1">
              <ArrowRightLeft size={12} /> {'\u8F6C\u6D3E'}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{'\u68C0\u6D4B\u4EFB\u52A1\u7BA1\u7406'}</h1>
          <p className="mt-1 text-sm text-slate-500">{'\u4EFB\u52A1\u5206\u914D\u4E0E\u8D1F\u8377\u76D1\u63A7'}</p>
        </div>
        <button onClick={autoAssign} className="flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-md hover:bg-teal-800 text-sm font-medium">
          <Zap size={16} /> {'\u81EA\u52A8\u5206\u914D'}
        </button>
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> {'\u5F85\u5206\u914D'} ({pendingTasks.length})
              </h3>
              <div className="space-y-3">
                {pendingTasks.map(t => <TaskCard key={t.id} task={t} />)}
                {pendingTasks.length === 0 && <p className="text-xs text-slate-400 py-4 text-center">{'\u6682\u65E0\u5F85\u5206\u914D\u4EFB\u52A1'}</p>}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" /> {'\u8FDB\u884C\u4E2D'} ({activeTasks.length})
              </h3>
              <div className="space-y-3">
                {activeTasks.map(t => <TaskCard key={t.id} task={t} />)}
                {activeTasks.length === 0 && <p className="text-xs text-slate-400 py-4 text-center">{'\u6682\u65E0\u8FDB\u884C\u4E2D\u4EFB\u52A1'}</p>}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" /> {'\u5DF2\u5B8C\u6210'} ({completedTasks.length})
              </h3>
              <div className="space-y-3">
                {completedTasks.map(t => <TaskCard key={t.id} task={t} />)}
                {completedTasks.length === 0 && <p className="text-xs text-slate-400 py-4 text-center">{'\u6682\u65E0\u5DF2\u5B8C\u6210\u4EFB\u52A1'}</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="w-64 shrink-0">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">{'\u6280\u672F\u4EBA\u5458\u8D1F\u8377'}</h3>
            <div className="space-y-4">
              {technicians.map(tech => {
                const load = techLoad[tech.id] || 0
                const pct = Math.min((load / MAX_TASKS_PER_TECH) * 100, 100)
                const isOver = pct > 80
                return (
                  <div key={tech.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-700">{tech.name}</span>
                      <span className={cn('text-xs font-medium', isOver ? 'text-red-600' : 'text-slate-500')}>
                        {load}/{MAX_TASKS_PER_TECH}
                        {isOver && <AlertTriangle size={12} className="inline ml-1" />}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all', pct > 80 ? 'bg-red-500' : pct > 60 ? 'bg-amber-500' : 'bg-green-500')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {reassignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">{'\u8F6C\u6D3E\u4EFB\u52A1'}</h3>
            <select value={selectedTech} onChange={e => setSelectedTech(e.target.value)} className="w-full px-3 py-2 border rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">{'\u9009\u62E9\u76EE\u6807\u6280\u672F\u5458'}</option>
              {technicians.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({'\u5F53\u524D'}{techLoad[t.id] || 0}{'\u9879\u4EFB\u52A1'})</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button onClick={() => setReassignModal(null)} className="flex-1 px-4 py-2 border rounded-md text-sm text-slate-600 hover:bg-slate-50">{'\u53D6\u6D88'}</button>
              <button onClick={handleReassign} className="flex-1 px-4 py-2 bg-teal-700 text-white rounded-md text-sm hover:bg-teal-800 font-medium">{'\u786E\u8BA4\u8F6C\u6D3E'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
