import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  FileCheck,
  FlaskConical,
  RefreshCw,
  Receipt,
  MessageSquare,
  BarChart3,
  Monitor,
  Package,
  Bell,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react'
import { useStore } from '@/store'
import { ROLE_LABELS } from '@/types'
import type { UserRole } from '@/types'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  path: string
  icon: React.ReactNode
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  customer: [
    { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: '委托单', path: '/commissions', icon: <ClipboardList size={20} /> },
    { label: '报价单', path: '/quotations', icon: <FileText size={20} /> },
    { label: '合同', path: '/contracts', icon: <FileCheck size={20} /> },
    { label: '报告', path: '/reports', icon: <FlaskConical size={20} /> },
    { label: '复检', path: '/reinspections', icon: <RefreshCw size={20} /> },
    { label: '结算', path: '/settlements', icon: <Receipt size={20} /> },
    { label: '消息中心', path: '/messages', icon: <MessageSquare size={20} /> },
  ],
  sales: [
    { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: '委托单', path: '/commissions', icon: <ClipboardList size={20} /> },
    { label: '报价单', path: '/quotations', icon: <FileText size={20} /> },
    { label: '合同', path: '/contracts', icon: <FileCheck size={20} /> },
    { label: '消息中心', path: '/messages', icon: <MessageSquare size={20} /> },
    { label: '统计报表', path: '/statistics', icon: <BarChart3 size={20} /> },
  ],
  technician: [
    { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: '样品管理', path: '/samples', icon: <Package size={20} /> },
    { label: '检测任务', path: '/tasks', icon: <FlaskConical size={20} /> },
    { label: '消息中心', path: '/messages', icon: <MessageSquare size={20} /> },
  ],
  qc_manager: [
    { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: '报告审核', path: '/reports', icon: <ShieldCheck size={20} /> },
    { label: '复检管理', path: '/reinspections', icon: <RefreshCw size={20} /> },
    { label: '消息中心', path: '/messages', icon: <MessageSquare size={20} /> },
    { label: '统计报表', path: '/statistics', icon: <BarChart3 size={20} /> },
    { label: '系统监控', path: '/monitoring', icon: <Monitor size={20} /> },
  ],
  finance: [
    { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: '结算管理', path: '/settlements', icon: <Receipt size={20} /> },
    { label: '发票管理', path: '/invoices', icon: <FileSpreadsheet size={20} /> },
    { label: '消息中心', path: '/messages', icon: <MessageSquare size={20} /> },
    { label: '统计报表', path: '/statistics', icon: <BarChart3 size={20} /> },
  ],
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const currentUser = useStore(s => s.currentUser)
  const messages = useStore(s => s.messages)
  const logout = useStore(s => s.logout)
  const markAllMessagesRead = useStore(s => s.markAllMessagesRead)

  if (!currentUser) return null

  const navItems = NAV_ITEMS[currentUser.role] || []
  const unreadCount = messages.filter(m => m.userId === currentUser.id && !m.read).length

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 w-60 bg-teal-800 text-white flex flex-col transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between h-14 px-4 border-b border-teal-700">
          <Link to="/dashboard" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <FlaskConical size={24} className="text-amber-400" />
            <span className="text-lg font-bold tracking-wide">检测管理平台</span>
          </Link>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {navItems.map(item => {
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-teal-700/50 text-white'
                        : 'text-teal-100 hover:bg-teal-700/30 hover:text-white'
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-teal-700 p-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-sm font-bold">
              {currentUser.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser.name}</p>
              <span className="inline-block mt-0.5 px-2 py-0.5 text-xs rounded-full bg-amber-600/80 text-white">
                {ROLE_LABELS[currentUser.role]}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <header className="fixed top-0 left-0 lg:left-60 right-0 z-10 h-14 bg-white shadow flex items-center justify-between px-4 lg:px-6">
        <button
          className="lg:hidden p-2 -ml-2 rounded-md hover:bg-slate-100"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={20} className="text-slate-600" />
        </button>

        <div className="flex-1" />

        <div className="flex items-center gap-4">
          <Link
            to="/messages"
            onClick={() => markAllMessagesRead()}
            className="relative p-2 rounded-md hover:bg-slate-100 transition-colors"
          >
            <Bell size={20} className="text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-700">
            <div className="w-8 h-8 rounded-full bg-teal-700 flex items-center justify-center text-white text-xs font-bold">
              {currentUser.name[0]}
            </div>
            <span>{currentUser.name}</span>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">退出</span>
          </button>
        </div>
      </header>

      <main className="lg:ml-60 mt-14 p-6 min-h-[calc(100vh-3.5rem)]">
        <Outlet />
      </main>
    </div>
  )
}
