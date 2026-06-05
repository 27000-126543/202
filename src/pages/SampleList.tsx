import { useState } from 'react'
import { Package, Search, ScanLine, X, LayoutGrid, List } from 'lucide-react'
import { useStore } from '@/store'
import StatusBadge from '@/components/StatusBadge'
import type { SampleStatus } from '@/types'
import { cn } from '@/lib/utils'

const SAMPLE_STATUS_MAP: Record<SampleStatus, string> = {
  pending: '\u5F85\u63A5\u6536',
  shipped: '\u5DF2\u5BC4\u51FA',
  received: '\u5DF2\u63A5\u6536',
  processing: '\u5904\u7406\u4E2D',
  completed: '\u5DF2\u5B8C\u6210',
}

const STATUS_OPTIONS = [
  { value: 'all', label: '\u5168\u90E8' },
  { value: 'pending', label: '\u5F85\u63A5\u6536' },
  { value: 'shipped', label: '\u5DF2\u5BC4\u51FA' },
  { value: 'received', label: '\u5DF2\u63A5\u6536' },
  { value: 'processing', label: '\u5904\u7406\u4E2D' },
  { value: 'completed', label: '\u5DF2\u5B8C\u6210' },
]

export default function SampleList() {
  const { samples, currentUser, updateSampleStatus } = useStore()
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'card'>('card')
  const [scanModalOpen, setScanModalOpen] = useState(false)
  const [scanningSample, setScanningSample] = useState<string | null>(null)
  const [barcodeInput, setBarcodeInput] = useState('')
  const [scanning, setScanning] = useState(false)

  const filteredSamples = samples.filter(s => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false
    if (searchTerm && !s.commissionTitle.includes(searchTerm) && !s.barcode.includes(searchTerm)) return false
    return true
  })

  const handleScan = (sampleId: string) => {
    setScanningSample(sampleId)
    setScanModalOpen(true)
    setBarcodeInput('')
    setScanning(true)
    setTimeout(() => setScanning(false), 1500)
  }

  const confirmReceive = () => {
    if (!scanningSample || !currentUser) return
    updateSampleStatus(scanningSample, {
      status: 'received',
      receivedAt: new Date().toISOString(),
      receivedBy: currentUser.id,
      receivedByName: currentUser.name,
    })
    setScanModalOpen(false)
    setScanningSample(null)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{'\u6837\u54C1\u7BA1\u7406'}</h1>
          <p className="mt-1 text-sm text-slate-500">{'\u7BA1\u7406\u6837\u54C1\u63A5\u6536\u4E0E\u6D41\u8F6C'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setViewMode('card')} className={cn('p-2 rounded-md', viewMode === 'card' ? 'bg-teal-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100')}>
            <LayoutGrid size={18} />
          </button>
          <button onClick={() => setViewMode('list')} className={cn('p-2 rounded-md', viewMode === 'list' ? 'bg-teal-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100')}>
            <List size={18} />
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map(s => (
            <button key={s.value} onClick={() => setStatusFilter(s.value)} className={cn('px-3 py-1.5 text-sm rounded-md font-medium transition-colors', statusFilter === s.value ? 'bg-teal-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border')}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder={'\u641C\u7D22\u6761\u7801\u6216\u59D4\u6258...'} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
      </div>

      {viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSamples.map(sample => (
            <div key={sample.id} className="rounded-lg border bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="font-mono text-xl font-bold text-teal-700">{sample.barcode}</div>
                <StatusBadge status={sample.status} labels={SAMPLE_STATUS_MAP} />
              </div>
              <p className="text-sm text-slate-600 mb-1">{'\u59D4\u6258'}: {sample.commissionTitle}</p>
              {sample.receivedByName && (
                <p className="text-xs text-slate-500">{'\u63A5\u6536\u4EBA'}: {sample.receivedByName} | {sample.receivedAt ? new Date(sample.receivedAt).toLocaleDateString('zh-CN') : ''}</p>
              )}
              {sample.status === 'pending' && currentUser?.role === 'technician' && (
                <button onClick={() => handleScan(sample.id)} className="mt-3 flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm rounded-md hover:bg-teal-800 transition-colors">
                  <ScanLine size={16} /> {'\u626B\u7801\u63A5\u6536'}
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-4 py-3 font-medium">{'\u6761\u7801'}</th>
                <th className="px-4 py-3 font-medium">{'\u5173\u8054\u59D4\u6258'}</th>
                <th className="px-4 py-3 font-medium">{'\u72B6\u6001'}</th>
                <th className="px-4 py-3 font-medium">{'\u63A5\u6536\u4EBA'}</th>
                <th className="px-4 py-3 font-medium">{'\u63A5\u6536\u65F6\u95F4'}</th>
                <th className="px-4 py-3 font-medium">{'\u64CD\u4F5C'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSamples.map(sample => (
                <tr key={sample.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-teal-700">{sample.barcode}</td>
                  <td className="px-4 py-3 text-slate-700">{sample.commissionTitle}</td>
                  <td className="px-4 py-3"><StatusBadge status={sample.status} labels={SAMPLE_STATUS_MAP} /></td>
                  <td className="px-4 py-3 text-slate-600">{sample.receivedByName || '-'}</td>
                  <td className="px-4 py-3 text-slate-500">{sample.receivedAt ? new Date(sample.receivedAt).toLocaleDateString('zh-CN') : '-'}</td>
                  <td className="px-4 py-3">
                    {sample.status === 'pending' && currentUser?.role === 'technician' && (
                      <button onClick={() => handleScan(sample.id)} className="flex items-center gap-1 px-3 py-1 bg-teal-700 text-white text-xs rounded-md hover:bg-teal-800">
                        <ScanLine size={14} /> {'\u626B\u7801\u63A5\u6536'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredSamples.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <Package size={48} strokeWidth={1} />
          <p className="mt-3 text-base">{'\u6682\u65E0\u6837\u54C1\u8BB0\u5F55'}</p>
        </div>
      )}

      {scanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">{'\u626B\u7801\u63A5\u6536\u6837\u54C1'}</h3>
              <button onClick={() => setScanModalOpen(false)} className="p-1 hover:bg-slate-100 rounded">
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            <div className={cn('mb-4 p-6 border-2 border-dashed rounded-lg text-center transition-colors', scanning ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-slate-50')}>
              <ScanLine size={40} className={cn('mx-auto mb-2', scanning ? 'text-teal-600 animate-pulse' : 'text-slate-400')} />
              <p className="text-sm text-slate-600">{scanning ? '\u6B63\u5728\u626B\u63CF...' : '\u8BF7\u8F93\u5165\u6216\u626B\u63CF\u6837\u54C1\u6761\u7801'}</p>
            </div>
            <input type="text" value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)} placeholder={'\u8F93\u5165\u6761\u7801'} className="w-full px-3 py-2 border rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-teal-500 text-center font-mono text-lg" />
            <div className="flex gap-3">
              <button onClick={() => setScanModalOpen(false)} className="flex-1 px-4 py-2 border rounded-md text-sm text-slate-600 hover:bg-slate-50">{'\u53D6\u6D88'}</button>
              <button onClick={confirmReceive} className="flex-1 px-4 py-2 bg-teal-700 text-white rounded-md text-sm hover:bg-teal-800 font-medium">{'\u786E\u8BA4\u63A5\u6536'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
