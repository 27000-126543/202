import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Send, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import { TASK_STATUS_LABELS } from '@/types'
import { cn } from '@/lib/utils'
import type { TestResultItem } from '@/types'

const DEFAULT_PARAMS = [
  { paramName: '\u68C0\u6D4B\u9879\u76EE', standard: '\u6309\u56FD\u6807\u6267\u884C', value: '', unit: '', qualified: true },
]

export default function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tasks, results, currentUser, addResult, updateResultStatus, updateTaskStatus } = useStore()

  const task = useMemo(() => tasks.find(t => t.id === id), [tasks, id])
  const existingResult = useMemo(() => results.find(r => r.taskId === id), [results, id])

  const [editItems, setEditItems] = useState<TestResultItem[]>(() => {
    if (existingResult) return existingResult.items
    return DEFAULT_PARAMS.map(p => ({ ...p }))
  })
  const [error, setError] = useState('')

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <p>{'\u4EFB\u52A1\u672A\u627E\u5230'}</p>
        <button onClick={() => navigate('/tasks')} className="mt-2 text-teal-700 hover:underline">{'\u8FD4\u56DE\u4EFB\u52A1\u5217\u8868'}</button>
      </div>
    )
  }

  const canEdit = (task.status === 'assigned' || task.status === 'in_progress') && (!existingResult || existingResult.status === 'rejected')

  const handleSaveDraft = () => {
    if (!currentUser) return
    if (existingResult) {
      updateResultStatus(existingResult.id, { items: editItems, status: 'draft' })
    } else {
      addResult({
        taskId: task.id,
        commissionId: task.commissionId,
        technicianId: currentUser.id,
        technicianName: currentUser.name,
        status: 'draft',
        items: editItems,
        rejectReason: null,
        completedAt: null,
        validationStatus: 'pending',
      })
      updateTaskStatus(task.id, 'in_progress')
    }
  }

  const handleSubmit = () => {
    setError('')
    const hasEmpty = editItems.some(item => !item.value)
    if (hasEmpty) {
      setError('\u5B58\u5728\u672A\u586B\u5199\u7684\u68C0\u6D4B\u6570\u636E\uFF0C\u8BF7\u8865\u5168\u540E\u518D\u63D0\u4EA4')
      return
    }
    if (!currentUser) return
    if (existingResult) {
      updateResultStatus(existingResult.id, {
        items: editItems,
        status: 'submitted',
        completedAt: new Date().toISOString(),
        validationStatus: 'passed',
        rejectReason: null,
      })
    } else {
      addResult({
        taskId: task.id,
        commissionId: task.commissionId,
        technicianId: currentUser.id,
        technicianName: currentUser.name,
        status: 'submitted',
        items: editItems,
        rejectReason: null,
        completedAt: new Date().toISOString(),
        validationStatus: 'passed',
      })
      updateTaskStatus(task.id, 'in_progress')
    }
    updateTaskStatus(task.id, 'completed')
    navigate('/tasks')
  }

  const updateItem = (index: number, field: keyof TestResultItem, value: string | boolean) => {
    setEditItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => navigate('/tasks')} className="p-2 hover:bg-slate-100 rounded-md">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{'\u68C0\u6D4B\u4EFB\u52A1\u8BE6\u60C5'}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{task.commissionTitle} - {task.testItem}</p>
        </div>
        <div className="ml-auto">
          <StatusBadge status={task.status} labels={TASK_STATUS_LABELS} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u59D4\u6258\u7F16\u53F7'}</p>
          <p className="text-sm font-medium text-slate-800">{task.commissionId}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u68C0\u6D4B\u9879\u76EE'}</p>
          <p className="text-sm font-medium text-slate-800">{task.testItem}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u6280\u672F\u5458'}</p>
          <p className="text-sm font-medium text-slate-800">{task.technicianName || '\u672A\u5206\u914D'}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u4F18\u5148\u7EA7'}</p>
          <p className="text-sm font-medium text-slate-800">{task.priority === 'urgent' ? '\u7D27\u6025' : task.priority === 'high' ? '\u9AD8' : task.priority === 'medium' ? '\u4E2D' : '\u4F4E'}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u622A\u6B62\u65E5\u671F'}</p>
          <p className="text-sm font-medium text-slate-800">{task.deadline}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">{'\u5206\u914D\u65F6\u95F4'}</p>
          <p className="text-sm font-medium text-slate-800">{task.assignedAt ? new Date(task.assignedAt).toLocaleString('zh-CN') : '-'}</p>
        </div>
      </div>

      {existingResult?.status === 'rejected' && existingResult.rejectReason && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">{'\u9000\u56DE\u539F\u56E0'}</p>
            <p className="text-sm text-red-600 mt-1">{existingResult.rejectReason}</p>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-white shadow-sm">
        <div className="px-5 py-4 border-b flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-800">{'\u68C0\u6D4B\u7ED3\u679C\u5F55\u5165'}</h3>
          {existingResult && existingResult.validationStatus !== 'pending' && (
            <span className={cn(
              'flex items-center gap-1 text-sm font-medium',
              existingResult.validationStatus === 'passed' ? 'text-green-600' : 'text-red-600'
            )}>
              {existingResult.validationStatus === 'passed' ? <CheckCircle size={16} /> : <XCircle size={16} />}
              {existingResult.validationStatus === 'passed' ? '\u6821\u9A8C\u901A\u8FC7' : '\u6821\u9A8C\u672A\u901A\u8FC7'}
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">{'\u68C0\u6D4B\u53C2\u6570'}</th>
                <th className="px-4 py-3 font-medium">{'\u6807\u51C6\u8981\u6C42'}</th>
                <th className="px-4 py-3 font-medium">{'\u68C0\u6D4B\u503C'}</th>
                <th className="px-4 py-3 font-medium">{'\u5355\u4F4D'}</th>
                <th className="px-4 py-3 font-medium">{'\u662F\u5426\u5408\u683C'}</th>
              </tr>
            </thead>
            <tbody>
              {editItems.map((item, idx) => (
                <tr key={idx} className="border-b last:border-0">
                  <td className="px-4 py-3 text-slate-700">{item.paramName}</td>
                  <td className="px-4 py-3 text-slate-600">{item.standard}</td>
                  <td className="px-4 py-3">
                    {canEdit ? (
                      <input
                        type="text"
                        value={item.value}
                        onChange={e => updateItem(idx, 'value', e.target.value)}
                        className={cn(
                          'w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-teal-500',
                          !item.value && error ? 'border-red-400 bg-red-50' : ''
                        )}
                        placeholder={'\u8F93\u5165\u68C0\u6D4B\u503C'}
                      />
                    ) : (
                      <span className={cn(!item.value ? 'text-red-500' : 'text-slate-800')}>
                        {item.value || '\u7F3A\u5931'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.unit}</td>
                  <td className="px-4 py-3">
                    {canEdit ? (
                      <input type="checkbox" checked={item.qualified} onChange={e => updateItem(idx, 'qualified', e.target.checked)} className="rounded" />
                    ) : (
                      item.qualified ? <CheckCircle size={16} className="text-green-500" /> : <XCircle size={16} className="text-red-500" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-600 flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {canEdit && (
          <div className="px-5 py-4 border-t flex justify-end gap-3">
            <button onClick={handleSaveDraft} className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm text-slate-600 hover:bg-slate-50">
              <Save size={16} /> {'\u4FDD\u5B58\u8349\u7A3F'}
            </button>
            <button onClick={handleSubmit} className="flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-md text-sm hover:bg-teal-800 font-medium">
              <Send size={16} /> {'\u63D0\u4EA4\u7ED3\u679C'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
