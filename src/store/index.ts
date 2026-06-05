import { create } from 'zustand'
import type { User, Commission, Quotation, Contract, Sample, Task, TestResult, Report, Reinspection, Settlement, Message, AlertRecord, MonthlyStats } from '@/types'
import { mockUsers, mockCommissions, mockQuotations, mockContracts, mockSamples, mockTasks, mockResults, mockReports, mockReinspections, mockSettlements, mockMessages, mockAlerts, mockMonthlyStats } from '@/data/mockData'

interface AppState {
  currentUser: User | null
  users: User[]
  commissions: Commission[]
  quotations: Quotation[]
  contracts: Contract[]
  samples: Sample[]
  tasks: Task[]
  results: TestResult[]
  reports: Report[]
  reinspections: Reinspection[]
  settlements: Settlement[]
  messages: Message[]
  alerts: AlertRecord[]
  monthlyStats: MonthlyStats[]

  login: (email: string, password: string) => boolean
  logout: () => void

  addCommission: (data: Omit<Commission, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Commission
  updateCommissionStatus: (id: string, status: Commission['status']) => void

  addQuotation: (data: Omit<Quotation, 'id' | 'createdAt'>) => Quotation
  updateQuotationStatus: (id: string, status: Quotation['status']) => void

  addContract: (data: Omit<Contract, 'id' | 'createdAt'>) => Contract
  updateContractStatus: (id: string, status: Contract['status']) => void

  updateSampleStatus: (id: string, data: Partial<Sample>) => void

  addTask: (data: Omit<Task, 'id' | 'createdAt'>) => Task
  updateTaskStatus: (id: string, status: Task['status']) => void
  assignTask: (id: string, technicianId: string, technicianName: string) => void

  addResult: (data: Omit<TestResult, 'id' | 'createdAt'>) => TestResult
  updateResultStatus: (id: string, data: Partial<TestResult>) => void

  updateReportStatus: (id: string, data: Partial<Report>) => void

  addReinspection: (data: Omit<Reinspection, 'id' | 'createdAt'>) => Reinspection
  updateReinspection: (id: string, data: Partial<Reinspection>) => void

  updateSettlement: (id: string, data: Partial<Settlement>) => void

  addMessage: (data: Omit<Message, 'id' | 'createdAt'>) => void
  markMessageRead: (id: string) => void
  markAllMessagesRead: () => void

  addAlert: (data: Omit<AlertRecord, 'id' | 'createdAt'>) => void
  resolveAlert: (id: string) => void
}

const genId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  users: mockUsers,
  commissions: mockCommissions,
  quotations: mockQuotations,
  contracts: mockContracts,
  samples: mockSamples,
  tasks: mockTasks,
  results: mockResults,
  reports: mockReports,
  reinspections: mockReinspections,
  settlements: mockSettlements,
  messages: mockMessages,
  alerts: mockAlerts,
  monthlyStats: mockMonthlyStats,

  login: (email, password) => {
    const user = mockUsers.find(u => u.email === email && u.password === password)
    if (user) {
      set({ currentUser: user })
      return true
    }
    return false
  },

  logout: () => set({ currentUser: null }),

  addCommission: (data) => {
    const now = new Date().toISOString()
    const commission: Commission = { ...data, id: genId('C'), status: 'submitted', createdAt: now, updatedAt: now }
    set(s => ({ commissions: [...s.commissions, commission] }))
    const state = get()
    const sales = state.users.find(u => u.role === 'sales')
    if (sales) {
      get().addMessage({ userId: sales.id, type: 'commission', title: '新委托单待报价', content: `客户 ${data.customerName} 提交了新委托单：${data.title}`, read: false, relatedId: commission.id })
    }
    get().addMessage({ userId: data.customerId, type: 'commission', title: '委托单已提交', content: `您的委托单已成功提交，系统正在生成报价单。`, read: false, relatedId: commission.id })
    return commission
  },

  updateCommissionStatus: (id, status) => set(s => ({
    commissions: s.commissions.map(c => c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c)
  })),

  addQuotation: (data) => {
    const quotation: Quotation = { ...data, id: genId('Q'), createdAt: new Date().toISOString() }
    set(s => ({ quotations: [...s.quotations, quotation] }))
    const commission = get().commissions.find(c => c.id === data.commissionId)
    if (commission) {
      get().addMessage({ userId: commission.customerId, type: 'quotation', title: '报价单已生成', content: `委托单 ${commission.title} 的报价单已生成，金额 ¥${data.totalAmount.toLocaleString()}，请查看。`, read: false, relatedId: quotation.id })
      get().updateCommissionStatus(data.commissionId, 'quoted')
    }
    return quotation
  },

  updateQuotationStatus: (id, status) => {
    set(s => ({ quotations: s.quotations.map(q => q.id === id ? { ...q, status } : q) }))
    if (status === 'approved') {
      const quotation = get().quotations.find(q => q.id === id)
      if (quotation) {
        get().addContract({ quotationId: id, commissionId: quotation.commissionId, customerName: '', status: 'pending', amount: quotation.totalAmount, terms: '按标准检测周期执行', signedAt: null, lockedAt: null })
        get().updateCommissionStatus(quotation.commissionId, 'confirmed')
        const commission = get().commissions.find(c => c.id === quotation.commissionId)
        if (commission) {
          get().addMessage({ userId: commission.customerId, type: 'quotation', title: '报价已确认', content: `委托单 ${commission.title} 的报价已确认，合同正在生成中。`, read: false, relatedId: id })
        }
      }
    }
  },

  addContract: (data) => {
    const commission = get().commissions.find(c => c.id === data.commissionId)
    const contract: Contract = { ...data, id: genId('CT'), customerName: commission?.customerName || '', createdAt: new Date().toISOString() }
    set(s => ({ contracts: [...s.contracts, contract] }))
    return contract
  },

  updateContractStatus: (id, status) => {
    const now = new Date().toISOString()
    set(s => ({
      contracts: s.contracts.map(c => c.id === id ? {
        ...c, status,
        signedAt: status === 'signed' && !c.signedAt ? now : c.signedAt,
        lockedAt: status === 'locked' && !c.lockedAt ? now : c.lockedAt,
      } : c)
    }))
    if (status === 'locked') {
      const contract = get().contracts.find(c => c.id === id)
      if (contract) {
        get().updateCommissionStatus(contract.commissionId, 'contracted')
        const commission = get().commissions.find(c => c.id === contract.commissionId)
        if (commission) {
          get().addMessage({ userId: commission.customerId, type: 'contract', title: '合同已锁定', content: `委托单 ${commission.title} 的合同已锁定生效。`, read: false, relatedId: id })
        }
      }
    }
  },

  updateSampleStatus: (id, data) => set(s => ({
    samples: s.samples.map(sp => sp.id === id ? { ...sp, ...data } : sp)
  })),

  addTask: (data) => {
    const task: Task = { ...data, id: genId('T'), createdAt: new Date().toISOString() }
    set(s => ({ tasks: [...s.tasks, task] }))
    if (data.technicianId) {
      get().addMessage({ userId: data.technicianId, type: 'task', title: '新检测任务', content: `您有新的检测任务：${data.commissionTitle}-${data.testItem}`, read: false, relatedId: task.id })
    }
    return task
  },

  updateTaskStatus: (id, status) => set(s => ({
    tasks: s.tasks.map(t => t.id === id ? { ...t, status } : t)
  })),

  assignTask: (id, technicianId, technicianName) => {
    set(s => ({
      tasks: s.tasks.map(t => t.id === id ? { ...t, technicianId, technicianName, status: 'assigned' as const, assignedAt: new Date().toISOString() } : t)
    }))
    get().addMessage({ userId: technicianId, type: 'task', title: '检测任务已分配', content: `检测任务已分配给您，请及时处理。`, read: false, relatedId: id })
  },

  addResult: (data) => {
    const result: TestResult = { ...data, id: genId('R'), createdAt: new Date().toISOString() }
    set(s => ({ results: [...s.results, result] }))
    const allItemsFilled = data.items.every(item => item.value !== '')
    if (allItemsFilled) {
      set(s => ({ results: s.results.map(r => r.id === result.id ? { ...r, validationStatus: 'passed' as const } : r) }))
    } else {
      set(s => ({ results: s.results.map(r => r.id === result.id ? { ...r, validationStatus: 'failed' as const, status: 'rejected' as const, rejectReason: '检测数据不完整，存在缺失项' } : r) }))
    }
    return result
  },

  updateResultStatus: (id, data) => set(s => ({
    results: s.results.map(r => r.id === id ? { ...r, ...data } : r)
  })),

  updateReportStatus: (id, data) => {
    set(s => ({ reports: s.reports.map(r => r.id === id ? { ...r, ...data } : r) }))
    if (data.status === 'sealed') {
      const report = get().reports.find(r => r.id === id)
      if (report) {
        const commission = get().commissions.find(c => c.id === report.commissionId)
        if (commission) {
          get().addMessage({ userId: commission.customerId, type: 'report', title: '检测报告已签章', content: `委托单 ${commission.title} 的检测报告已审核通过并加盖电子签章。`, read: false, relatedId: id })
        }
      }
    }
  },

  addReinspection: (data) => {
    const reinspection: Reinspection = { ...data, id: genId('RI'), createdAt: new Date().toISOString() }
    set(s => ({ reinspections: [...s.reinspections, reinspection] }))
    return reinspection
  },

  updateReinspection: (id, data) => {
    set(s => ({ reinspections: s.reinspections.map(r => r.id === id ? { ...r, ...data } : r) }))
    if (data.arbitrationNeeded) {
      const qcUsers = get().users.filter(u => u.role === 'qc_manager')
      qcUsers.forEach(qc => {
        get().addMessage({ userId: qc.id, type: 'reinspection', title: '复检偏差超阈值，需仲裁', content: `复检偏差超过阈值，请及时处理仲裁。`, read: false, relatedId: id })
      })
    }
  },

  updateSettlement: (id, data) => set(s => ({
    settlements: s.settlements.map(st => st.id === id ? { ...st, ...data } : st)
  })),

  addMessage: (data) => {
    const message: Message = { ...data, id: genId('M'), createdAt: new Date().toISOString() }
    set(s => ({ messages: [...s.messages, message] }))
  },

  markMessageRead: (id) => set(s => ({
    messages: s.messages.map(m => m.id === id ? { ...m, read: true } : m)
  })),

  markAllMessagesRead: () => {
    const userId = get().currentUser?.id
    if (!userId) return
    set(s => ({
      messages: s.messages.map(m => m.userId === userId ? { ...m, read: true } : m)
    }))
  },

  addAlert: (data) => {
    const alert: AlertRecord = { ...data, id: genId('A'), createdAt: new Date().toISOString() }
    set(s => ({ alerts: [...s.alerts, alert] }))
  },

  resolveAlert: (id) => set(s => ({
    alerts: s.alerts.map(a => a.id === id ? { ...a, resolved: true } : a)
  })),
}))
