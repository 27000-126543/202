export type UserRole = 'customer' | 'sales' | 'technician' | 'qc_manager' | 'finance'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  avatar: string
  department: string
}

export type CommissionStatus = 'draft' | 'submitted' | 'quoting' | 'quoted' | 'confirmed' | 'contracted' | 'sampling' | 'testing' | 'completed' | 'cancelled'

export interface Commission {
  id: string
  customerId: string
  customerName: string
  title: string
  status: CommissionStatus
  description: string
  sampleInfo: string
  testItems: string[]
  attachments: string[]
  createdAt: string
  updatedAt: string
}

export type QuotationStatus = 'pending' | 'approved' | 'rejected' | 'expired'

export interface QuotationItem {
  id: string
  quotationId: string
  testName: string
  unitPrice: number
  quantity: number
  subtotal: number
}

export interface Quotation {
  id: string
  commissionId: string
  salesId: string
  salesName: string
  status: QuotationStatus
  items: QuotationItem[]
  urgentFee: number
  discount: number
  totalAmount: number
  validUntil: string
  createdAt: string
}

export type ContractStatus = 'pending' | 'signed' | 'locked' | 'completed'

export interface Contract {
  id: string
  quotationId: string
  commissionId: string
  customerName: string
  status: ContractStatus
  amount: number
  terms: string
  signedAt: string | null
  lockedAt: string | null
  createdAt: string
}

export type SampleStatus = 'pending' | 'shipped' | 'received' | 'processing' | 'completed'

export interface Sample {
  id: string
  commissionId: string
  commissionTitle: string
  barcode: string
  status: SampleStatus
  receivedAt: string | null
  receivedBy: string | null
  receivedByName: string | null
  createdAt: string
}

export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'reassigned'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  sampleId: string
  commissionId: string
  commissionTitle: string
  technicianId: string | null
  technicianName: string | null
  status: TaskStatus
  priority: TaskPriority
  testItem: string
  deadline: string
  assignedAt: string | null
  createdAt: string
}

export type ResultStatus = 'draft' | 'submitted' | 'validated' | 'rejected'

export interface TestResultItem {
  paramName: string
  standard: string
  value: string
  unit: string
  qualified: boolean
}

export interface TestResult {
  id: string
  taskId: string
  commissionId: string
  technicianId: string
  technicianName: string
  status: ResultStatus
  items: TestResultItem[]
  rejectReason: string | null
  completedAt: string | null
  validationStatus: 'pending' | 'passed' | 'failed'
  createdAt: string
}

export type ReportStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'sealed'

export interface Report {
  id: string
  resultId: string
  commissionId: string
  commissionTitle: string
  customerName: string
  status: ReportStatus
  reviewedBy: string | null
  reviewedByName: string | null
  reviewedAt: string | null
  sealedAt: string | null
  sealUrl: string | null
  rejectReason: string | null
  createdAt: string
}

export type ReinspectionStatus = 'applied' | 'assigned' | 'in_progress' | 'completed' | 'arbitration'

export interface Reinspection {
  id: string
  reportId: string
  commissionId: string
  commissionTitle: string
  customerId: string
  customerName: string
  reason: string
  status: ReinspectionStatus
  technician1Id: string | null
  technician1Name: string | null
  technician2Id: string | null
  technician2Name: string | null
  deviation: number | null
  threshold: number
  arbitrationNeeded: boolean
  result1: string | null
  result2: string | null
  createdAt: string
}

export type SettlementStatus = 'pending' | 'partial' | 'paid' | 'invoiced'

export interface Settlement {
  id: string
  contractId: string
  commissionId: string
  commissionTitle: string
  customerName: string
  status: SettlementStatus
  amount: number
  paidAmount: number
  paidAt: string | null
  invoiceNo: string | null
  invoiceUrl: string | null
  createdAt: string
}

export type MessageType = 'commission' | 'quotation' | 'contract' | 'sample' | 'task' | 'result' | 'report' | 'reinspection' | 'settlement' | 'warning'

export interface Message {
  id: string
  userId: string
  type: MessageType
  title: string
  content: string
  read: boolean
  relatedId: string | null
  createdAt: string
}

export interface AlertRecord {
  id: string
  type: 'backlog' | 'deadline' | 'deviation'
  level: 'warning' | 'critical'
  message: string
  relatedId: string | null
  resolved: boolean
  createdAt: string
}

export interface MonthlyStats {
  month: string
  commissionCount: number
  deliveryRate: number
  complaintRate: number
  revenue: number
}

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: '客户',
  sales: '销售',
  technician: '技术员',
  qc_manager: '质控主管',
  finance: '财务',
}

export const COMMISSION_STATUS_LABELS: Record<CommissionStatus, string> = {
  draft: '草稿',
  submitted: '已提交',
  quoting: '报价中',
  quoted: '已报价',
  confirmed: '已确认',
  contracted: '已签约',
  sampling: '待寄样',
  testing: '检测中',
  completed: '已完成',
  cancelled: '已取消',
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending: '待分配',
  assigned: '已分配',
  in_progress: '进行中',
  completed: '已完成',
  reassigned: '已转派',
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  draft: '草稿',
  pending_review: '待审核',
  approved: '已批准',
  rejected: '已退回',
  sealed: '已签章',
}

export const SETTLEMENT_STATUS_LABELS: Record<SettlementStatus, string> = {
  pending: '待结算',
  partial: '部分支付',
  paid: '已支付',
  invoiced: '已开票',
}

export const REINSPECTION_STATUS_LABELS: Record<ReinspectionStatus, string> = {
  applied: '已申请',
  assigned: '已安排',
  in_progress: '复检中',
  completed: '已完成',
  arbitration: '仲裁中',
}
