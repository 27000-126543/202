import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, ChevronRight, ChevronLeft, Check, Pencil } from 'lucide-react'
import { useStore } from '@/store'
import { TEST_ITEMS_CATALOG } from '@/data/mockData'
import { cn } from '@/lib/utils'

const STEPS = ['基本信息', '检测项目', '确认提交']

export default function CommissionNew() {
  const navigate = useNavigate()
  const currentUser = useStore(s => s.currentUser)
  const addCommission = useStore(s => s.addCommission)

  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [sampleInfo, setSampleInfo] = useState('')
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  const toggleItem = (item: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })
  }

  const canNext = () => {
    if (step === 0) return title.trim().length > 0 && sampleInfo.trim().length > 0
    if (step === 1) return selectedItems.size > 0
    return true
  }

  const handleSubmit = () => {
    if (!currentUser) return
    addCommission({
      customerId: currentUser.id,
      customerName: currentUser.name,
      title: title.trim(),
      description: description.trim(),
      sampleInfo: sampleInfo.trim(),
      testItems: Array.from(selectedItems),
      attachments: [],
    })
    navigate('/commissions')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/commissions"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">新建委托单</h1>
          <p className="mt-1 text-sm text-slate-500">请填写委托检测相关信息</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-0">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors',
                  i < step
                    ? 'bg-teal-700 text-white'
                    : i === step
                    ? 'bg-teal-700 text-white ring-4 ring-teal-700/20'
                    : 'bg-slate-200 text-slate-500'
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  'mt-1.5 text-xs font-medium',
                  i <= step ? 'text-teal-700' : 'text-slate-400'
                )}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-3 h-0.5 w-16 sm:w-24 md:w-32',
                  i < step ? 'bg-teal-700' : 'bg-slate-200'
                )}
              />
            )}
          </div>
        ))}
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        {step === 0 && (
          <div className="mx-auto max-w-lg space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                委托标题 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="请输入委托检测标题"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">委托描述</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="请输入检测需求和背景说明"
                rows={4}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                样品信息 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={sampleInfo}
                onChange={e => setSampleInfo(e.target.value)}
                placeholder="请描述样品类型、数量、规格等"
                rows={3}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">请选择需要检测的项目</p>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-700">
                已选 {selectedItems.size} 项
              </span>
            </div>
            {TEST_ITEMS_CATALOG.map(cat => (
              <div key={cat.category}>
                <h3 className="mb-3 text-sm font-semibold text-slate-700">{cat.category}</h3>
                <div className="flex flex-wrap gap-2">
                  {cat.items.map(item => {
                    const checked = selectedItems.has(item)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(item)}
                        className={cn(
                          'rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                          checked
                            ? 'border-teal-700 bg-teal-50 text-teal-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        )}
                      >
                        {item}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="mx-auto max-w-lg space-y-6">
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">基本信息</h3>
                <button
                  onClick={() => setStep(0)}
                  className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                >
                  <Pencil className="h-3 w-3" /> 编辑
                </button>
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex">
                  <dt className="w-20 shrink-0 text-slate-500">委托标题</dt>
                  <dd className="text-slate-800">{title}</dd>
                </div>
                <div className="flex">
                  <dt className="w-20 shrink-0 text-slate-500">委托描述</dt>
                  <dd className="text-slate-800 whitespace-pre-wrap">{description || '无'}</dd>
                </div>
                <div className="flex">
                  <dt className="w-20 shrink-0 text-slate-500">样品信息</dt>
                  <dd className="text-slate-800 whitespace-pre-wrap">{sampleInfo}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">检测项目</h3>
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                >
                  <Pencil className="h-3 w-3" /> 编辑
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Array.from(selectedItems).map(item => (
                  <span key={item} className="inline-block rounded bg-teal-50 px-2 py-1 text-xs font-medium text-teal-700">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                提交后系统将自动分配销售人员进行报价，请确认信息无误后再提交。
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t pt-4">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              step === 0
                ? 'cursor-not-allowed text-slate-300'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <ChevronLeft className="h-4 w-4" /> 上一步
          </button>

          {step < 2 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canNext()}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-medium transition-colors',
                canNext()
                  ? 'bg-teal-700 text-white hover:bg-teal-800'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400'
              )}
            >
              下一步 <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
            >
              <Check className="h-4 w-4" /> 提交委托
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
