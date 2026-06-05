import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlaskConical, Mail, Lock, ArrowRight } from 'lucide-react'
import { useStore } from '@/store'
import { ROLE_LABELS } from '@/types'
import type { UserRole } from '@/types'

const QUICK_LOGINS: { role: UserRole; email: string; label: string }[] = [
  { role: 'customer', email: 'customer@test.com', label: ROLE_LABELS['customer'] },
  { role: 'sales', email: 'sales@test.com', label: ROLE_LABELS['sales'] },
  { role: 'technician', email: 'tech@test.com', label: ROLE_LABELS['technician'] },
  { role: 'qc_manager', email: 'qc@test.com', label: ROLE_LABELS['qc_manager'] },
  { role: 'finance', email: 'finance@test.com', label: ROLE_LABELS['finance'] },
]

export default function Login() {
  const navigate = useNavigate()
  const login = useStore(s => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e?: FormEvent, quickEmail?: string, quickPassword?: string) => {
    e?.preventDefault()
    setError('')

    const submitEmail = quickEmail ?? email
    const submitPassword = quickPassword ?? password

    if (!submitEmail) {
      setError('请输入邮箱')
      return
    }
    if (!submitPassword && !quickEmail) {
      setError('请输入密码')
      return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 300))

    const success = login(submitEmail, submitPassword || '123456')
    setLoading(false)

    if (success) {
      navigate('/dashboard')
    } else {
      setError('邮箱或密码错误')
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-700 to-teal-900 relative overflow-hidden flex-col items-center justify-center p-12 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-amber-400/20 blur-3xl" />
        </div>

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <FlaskConical size={48} className="text-amber-400" />
          </div>
          <h1 className="text-4xl font-bold mb-4">第三方检测管理平台</h1>
          <p className="text-teal-200 text-lg max-w-md leading-relaxed">
            专业、高效、可追溯的检测业务全流程管理，覆盖委托、检测、报告、结算全链路
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold font-mono text-amber-400">98.5%</div>
              <div className="text-teal-300 text-sm mt-1">按时交付率</div>
            </div>
            <div>
              <div className="text-3xl font-bold font-mono text-amber-400">2000+</div>
              <div className="text-teal-300 text-sm mt-1">累计检测项目</div>
            </div>
            <div>
              <div className="text-3xl font-bold font-mono text-amber-400">ISO</div>
              <div className="text-teal-300 text-sm mt-1">质量认证体系</div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <FlaskConical size={28} className="text-teal-700" />
            <span className="text-xl font-bold text-slate-800">检测管理平台</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-2">登录</h2>
          <p className="text-slate-500 mb-8">请输入您的账号信息以访问系统</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">邮箱</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  placeholder="请输入邮箱地址"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-md text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">密码</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError('') }}
                  placeholder="请输入密码"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-md text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? '登录中...' : '登录'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-slate-50 text-slate-400">快速登录（演示）</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {QUICK_LOGINS.map(item => (
                <button
                  key={item.role}
                  onClick={() => handleLogin(undefined, item.email, '123456')}
                  disabled={loading}
                  className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-md border border-slate-200 bg-white hover:border-teal-600 hover:bg-teal-50 transition-colors disabled:opacity-50"
                >
                  <span className="text-sm font-medium text-slate-700">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
