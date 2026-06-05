import type { User, Commission, Quotation, Contract, Sample, Task, TestResult, Report, Reinspection, Settlement, Message, AlertRecord, MonthlyStats } from '@/types'

export const mockUsers: User[] = [
  { id: 'u1', name: '张明', email: 'customer@test.com', password: '123456', role: 'customer', avatar: '', department: '外部客户' },
  { id: 'u2', name: '李芳', email: 'sales@test.com', password: '123456', role: 'sales', avatar: '', department: '销售部' },
  { id: 'u3', name: '王强', email: 'tech@test.com', password: '123456', role: 'technician', avatar: '', department: '化学分析组' },
  { id: 'u4', name: '赵刚', email: 'tech2@test.com', password: '123456', role: 'technician', avatar: '', department: '物理检测组' },
  { id: 'u5', name: '陈静', email: 'qc@test.com', password: '123456', role: 'qc_manager', avatar: '', department: '质量管理部' },
  { id: 'u6', name: '刘洋', email: 'finance@test.com', password: '123456', role: 'finance', avatar: '', department: '财务部' },
]

export const mockCommissions: Commission[] = [
  { id: 'C20260501', customerId: 'u1', customerName: '张明', title: '水质重金属检测', status: 'completed', description: '对工业废水进行重金属含量检测', sampleInfo: '水样 500ml×3', testItems: ['铅含量测定', '镉含量测定', '汞含量测定'], attachments: [], createdAt: '2026-05-01T09:00:00Z', updatedAt: '2026-05-10T14:30:00Z' },
  { id: 'C20260515', customerId: 'u1', customerName: '张明', title: '食品添加剂检测', status: 'testing', description: '对食品样品进行添加剂含量检测', sampleInfo: '固体样品 200g×2', testItems: ['防腐剂含量', '色素含量', '甜味剂含量'], attachments: [], createdAt: '2026-05-15T10:30:00Z', updatedAt: '2026-05-28T09:00:00Z' },
  { id: 'C20260520', customerId: 'u1', customerName: '张明', title: '建筑材料力学检测', status: 'contracted', description: '混凝土抗压强度及钢筋拉伸试验', sampleInfo: '混凝土试块 150mm×6 钢筋样品 500mm×3', testItems: ['抗压强度测试', '拉伸试验', '弯曲试验'], attachments: [], createdAt: '2026-05-20T14:00:00Z', updatedAt: '2026-05-25T16:00:00Z' },
  { id: 'C20260601', customerId: 'u1', customerName: '张明', title: '电子产品EMC检测', status: 'submitted', description: '对电子产品进行电磁兼容性检测', sampleInfo: '电子设备整机×2', testItems: ['传导发射测试', '辐射发射测试', '静电放电抗扰度'], attachments: [], createdAt: '2026-06-01T08:00:00Z', updatedAt: '2026-06-01T08:00:00Z' },
  { id: 'C20260603', customerId: 'u1', customerName: '张明', title: '环境空气VOCs检测', status: 'quoting', description: '厂区环境空气中挥发性有机物检测', sampleInfo: '空气采样', testItems: ['VOCs总量测定', '苯系物测定', '醛酮类测定'], attachments: [], createdAt: '2026-06-03T11:00:00Z', updatedAt: '2026-06-03T11:00:00Z' },
]

export const mockQuotations: Quotation[] = [
  { id: 'Q20260501', commissionId: 'C20260501', salesId: 'u2', salesName: '李芳', status: 'approved', items: [
    { id: 'qi1', quotationId: 'Q20260501', testName: '铅含量测定', unitPrice: 500, quantity: 3, subtotal: 1500 },
    { id: 'qi2', quotationId: 'Q20260501', testName: '镉含量测定', unitPrice: 500, quantity: 3, subtotal: 1500 },
    { id: 'qi3', quotationId: 'Q20260501', testName: '汞含量测定', unitPrice: 800, quantity: 3, subtotal: 2400 },
  ], urgentFee: 0, discount: 200, totalAmount: 5200, validUntil: '2026-05-15', createdAt: '2026-05-01T10:00:00Z' },
  { id: 'Q20260515', commissionId: 'C20260515', salesId: 'u2', salesName: '李芳', status: 'approved', items: [
    { id: 'qi4', quotationId: 'Q20260515', testName: '防腐剂含量', unitPrice: 600, quantity: 2, subtotal: 1200 },
    { id: 'qi5', quotationId: 'Q20260515', testName: '色素含量', unitPrice: 450, quantity: 2, subtotal: 900 },
    { id: 'qi6', quotationId: 'Q20260515', testName: '甜味剂含量', unitPrice: 500, quantity: 2, subtotal: 1000 },
  ], urgentFee: 500, discount: 0, totalAmount: 3600, validUntil: '2026-05-29', createdAt: '2026-05-15T12:00:00Z' },
  { id: 'Q20260520', commissionId: 'C20260520', salesId: 'u2', salesName: '李芳', status: 'approved', items: [
    { id: 'qi7', quotationId: 'Q20260520', testName: '抗压强度测试', unitPrice: 300, quantity: 6, subtotal: 1800 },
    { id: 'qi8', quotationId: 'Q20260520', testName: '拉伸试验', unitPrice: 400, quantity: 3, subtotal: 1200 },
    { id: 'qi9', quotationId: 'Q20260520', testName: '弯曲试验', unitPrice: 350, quantity: 3, subtotal: 1050 },
  ], urgentFee: 0, discount: 50, totalAmount: 4000, validUntil: '2026-06-03', createdAt: '2026-05-20T16:00:00Z' },
  { id: 'Q20260603', commissionId: 'C20260603', salesId: 'u2', salesName: '李芳', status: 'pending', items: [
    { id: 'qi10', quotationId: 'Q20260603', testName: 'VOCs总量测定', unitPrice: 1200, quantity: 1, subtotal: 1200 },
    { id: 'qi11', quotationId: 'Q20260603', testName: '苯系物测定', unitPrice: 800, quantity: 1, subtotal: 800 },
    { id: 'qi12', quotationId: 'Q20260603', testName: '醛酮类测定', unitPrice: 900, quantity: 1, subtotal: 900 },
  ], urgentFee: 0, discount: 0, totalAmount: 2900, validUntil: '2026-06-17', createdAt: '2026-06-03T12:00:00Z' },
]

export const mockContracts: Contract[] = [
  { id: 'CT20260501', quotationId: 'Q20260501', commissionId: 'C20260501', customerName: '张明', status: 'completed', amount: 5200, terms: '按标准检测周期执行，报告交付时间7个工作日', signedAt: '2026-05-02T10:00:00Z', lockedAt: '2026-05-02T10:00:00Z', createdAt: '2026-05-01T14:00:00Z' },
  { id: 'CT20260515', quotationId: 'Q20260515', commissionId: 'C20260515', customerName: '张明', status: 'locked', amount: 3600, terms: '加急检测，报告交付时间3个工作日', signedAt: '2026-05-16T09:00:00Z', lockedAt: '2026-05-16T09:00:00Z', createdAt: '2026-05-15T15:00:00Z' },
  { id: 'CT20260520', quotationId: 'Q20260520', commissionId: 'C20260520', customerName: '张明', status: 'signed', amount: 4000, terms: '标准检测周期，报告交付时间10个工作日', signedAt: '2026-05-22T11:00:00Z', lockedAt: null, createdAt: '2026-05-21T10:00:00Z' },
]

export const mockSamples: Sample[] = [
  { id: 'S20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', barcode: 'BAR-2026-001', status: 'completed', receivedAt: '2026-05-03T09:00:00Z', receivedBy: 'u3', receivedByName: '王强', createdAt: '2026-05-02T10:00:00Z' },
  { id: 'S20260515', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', barcode: 'BAR-2026-002', status: 'processing', receivedAt: '2026-05-17T10:00:00Z', receivedBy: 'u3', receivedByName: '王强', createdAt: '2026-05-16T11:00:00Z' },
  { id: 'S20260520', commissionId: 'C20260520', commissionTitle: '建筑材料力学检测', barcode: 'BAR-2026-003', status: 'pending', receivedAt: null, receivedBy: null, receivedByName: null, createdAt: '2026-05-22T14:00:00Z' },
]

export const mockTasks: Task[] = [
  { id: 'T20260501', sampleId: 'S20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', technicianId: 'u3', technicianName: '王强', status: 'completed', priority: 'medium', testItem: '铅含量测定', deadline: '2026-05-08', assignedAt: '2026-05-03T09:00:00Z', createdAt: '2026-05-03T09:00:00Z' },
  { id: 'T20260502', sampleId: 'S20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', technicianId: 'u3', technicianName: '王强', status: 'completed', priority: 'medium', testItem: '镉含量测定', deadline: '2026-05-08', assignedAt: '2026-05-03T09:00:00Z', createdAt: '2026-05-03T09:00:00Z' },
  { id: 'T20260503', sampleId: 'S20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', technicianId: 'u4', technicianName: '赵刚', status: 'completed', priority: 'high', testItem: '汞含量测定', deadline: '2026-05-08', assignedAt: '2026-05-03T09:00:00Z', createdAt: '2026-05-03T09:00:00Z' },
  { id: 'T20260504', sampleId: 'S20260515', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', technicianId: 'u3', technicianName: '王强', status: 'in_progress', priority: 'high', testItem: '防腐剂含量', deadline: '2026-05-20', assignedAt: '2026-05-17T10:00:00Z', createdAt: '2026-05-17T10:00:00Z' },
  { id: 'T20260505', sampleId: 'S20260515', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', technicianId: 'u4', technicianName: '赵刚', status: 'assigned', priority: 'medium', testItem: '色素含量', deadline: '2026-05-25', assignedAt: '2026-05-17T10:00:00Z', createdAt: '2026-05-17T10:00:00Z' },
  { id: 'T20260506', sampleId: 'S20260515', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', technicianId: null, technicianName: null, status: 'pending', priority: 'low', testItem: '甜味剂含量', deadline: '2026-05-30', assignedAt: null, createdAt: '2026-05-17T10:00:00Z' },
]

export const mockResults: TestResult[] = [
  { id: 'R20260501', taskId: 'T20260501', commissionId: 'C20260501', technicianId: 'u3', technicianName: '王强', status: 'validated', items: [
    { paramName: '铅(Pb)', standard: '≤0.01mg/L', value: '0.005', unit: 'mg/L', qualified: true },
  ], rejectReason: null, completedAt: '2026-05-06T15:00:00Z', validationStatus: 'passed', createdAt: '2026-05-06T15:00:00Z' },
  { id: 'R20260502', taskId: 'T20260502', commissionId: 'C20260501', technicianId: 'u3', technicianName: '王强', status: 'validated', items: [
    { paramName: '镉(Cd)', standard: '≤0.005mg/L', value: '0.003', unit: 'mg/L', qualified: true },
  ], rejectReason: null, completedAt: '2026-05-07T10:00:00Z', validationStatus: 'passed', createdAt: '2026-05-07T10:00:00Z' },
  { id: 'R20260503', taskId: 'T20260503', commissionId: 'C20260501', technicianId: 'u4', technicianName: '赵刚', status: 'validated', items: [
    { paramName: '汞(Hg)', standard: '≤0.001mg/L', value: '0.0008', unit: 'mg/L', qualified: true },
  ], rejectReason: null, completedAt: '2026-05-07T14:00:00Z', validationStatus: 'passed', createdAt: '2026-05-07T14:00:00Z' },
  { id: 'R20260504', taskId: 'T20260504', commissionId: 'C20260515', technicianId: 'u3', technicianName: '王强', status: 'submitted', items: [
    { paramName: '苯甲酸', standard: '≤1.0g/kg', value: '0.6', unit: 'g/kg', qualified: true },
    { paramName: '山梨酸', standard: '≤1.0g/kg', value: '', unit: 'g/kg', qualified: false },
  ], rejectReason: null, completedAt: null, validationStatus: 'pending', createdAt: '2026-05-28T10:00:00Z' },
]

export const mockReports: Report[] = [
  { id: 'RP20260501', resultId: 'R20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', customerName: '张明', status: 'sealed', reviewedBy: 'u5', reviewedByName: '陈静', reviewedAt: '2026-05-08T10:00:00Z', sealedAt: '2026-05-08T14:00:00Z', sealUrl: '/seal.png', rejectReason: null, createdAt: '2026-05-08T09:00:00Z' },
  { id: 'RP20260510', resultId: 'R20260504', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', customerName: '张明', status: 'pending_review', reviewedBy: null, reviewedByName: null, reviewedAt: null, sealedAt: null, sealUrl: null, rejectReason: null, createdAt: '2026-05-29T09:00:00Z' },
]

export const mockReinspections: Reinspection[] = [
  { id: 'RI20260501', reportId: 'RP20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', customerId: 'u1', customerName: '张明', reason: '对汞含量检测结果存疑，要求复检', status: 'completed', technician1Id: 'u3', technician1Name: '王强', technician2Id: 'u4', technician2Name: '赵刚', deviation: 2.5, threshold: 5.0, arbitrationNeeded: false, result1: '0.0008mg/L', result2: '0.00082mg/L', createdAt: '2026-05-12T10:00:00Z' },
]

export const mockSettlements: Settlement[] = [
  { id: 'ST20260501', contractId: 'CT20260501', commissionId: 'C20260501', commissionTitle: '水质重金属检测', customerName: '张明', status: 'invoiced', amount: 5200, paidAmount: 5200, paidAt: '2026-05-12T10:00:00Z', invoiceNo: 'INV-2026-001', invoiceUrl: '/invoice-001.pdf', createdAt: '2026-05-09T09:00:00Z' },
  { id: 'ST20260515', contractId: 'CT20260515', commissionId: 'C20260515', commissionTitle: '食品添加剂检测', customerName: '张明', status: 'pending', amount: 3600, paidAmount: 0, paidAt: null, invoiceNo: null, invoiceUrl: null, createdAt: '2026-05-16T14:00:00Z' },
]

export const mockMessages: Message[] = [
  { id: 'M001', userId: 'u1', type: 'commission', title: '委托单已提交', content: '您的委托单 C20260601（电子产品EMC检测）已成功提交，系统正在生成报价单。', read: false, relatedId: 'C20260601', createdAt: '2026-06-01T08:05:00Z' },
  { id: 'M002', userId: 'u1', type: 'report', title: '检测报告已签章', content: '委托单 C20260501（水质重金属检测）的检测报告已审核通过并加盖电子签章，请查收。', read: true, relatedId: 'RP20260501', createdAt: '2026-05-08T14:05:00Z' },
  { id: 'M003', userId: 'u1', type: 'reinspection', title: '复检完成', content: '委托单 C20260501 的复检已完成，偏差2.5%在阈值范围内，原报告维持有效。', read: true, relatedId: 'RI20260501', createdAt: '2026-05-14T10:00:00Z' },
  { id: 'M004', userId: 'u1', type: 'settlement', title: '电子发票已开具', content: '委托单 C20260501 的电子发票已开具，发票号：INV-2026-001，请查收。', read: false, relatedId: 'ST20260501', createdAt: '2026-05-13T09:00:00Z' },
  { id: 'M005', userId: 'u2', type: 'quotation', title: '新报价单待审核', content: '委托单 C20260603 已生成报价单 Q20260603，请及时审核。', read: false, relatedId: 'Q20260603', createdAt: '2026-06-03T12:05:00Z' },
  { id: 'M006', userId: 'u3', type: 'task', title: '新检测任务分配', content: '您有新的检测任务：食品添加剂检测-防腐剂含量，截止日期2026-05-20。', read: false, relatedId: 'T20260504', createdAt: '2026-05-17T10:05:00Z' },
  { id: 'M007', userId: 'u5', type: 'report', title: '新报告待审核', content: '食品添加剂检测的报告已提交，请及时审核。', read: false, relatedId: 'RP20260510', createdAt: '2026-05-29T09:05:00Z' },
  { id: 'M008', userId: 'u6', type: 'settlement', title: '新合同待结算', content: '合同 CT20260515 已锁定，待结算金额 ¥3,600。', read: false, relatedId: 'ST20260515', createdAt: '2026-05-16T14:05:00Z' },
]

export const mockAlerts: AlertRecord[] = [
  { id: 'A001', type: 'backlog', level: 'warning', message: '当前待分配检测任务3件，接近预警阈值5件', relatedId: null, resolved: false, createdAt: '2026-06-03T08:00:00Z' },
  { id: 'A002', type: 'deadline', level: 'critical', message: '任务 T20260504（防腐剂含量）即将到期，截止日期2026-05-20', relatedId: 'T20260504', resolved: false, createdAt: '2026-05-19T08:00:00Z' },
  { id: 'A003', type: 'backlog', level: 'critical', message: '技术员王强当前负荷已达上限，建议转派新任务', relatedId: 'u3', resolved: true, createdAt: '2026-05-17T10:00:00Z' },
]

export const mockMonthlyStats: MonthlyStats[] = [
  { month: '2026-01', commissionCount: 28, deliveryRate: 95.2, complaintRate: 1.5, revenue: 156000 },
  { month: '2026-02', commissionCount: 22, deliveryRate: 93.8, complaintRate: 2.0, revenue: 128000 },
  { month: '2026-03', commissionCount: 35, deliveryRate: 96.5, complaintRate: 1.2, revenue: 198000 },
  { month: '2026-04', commissionCount: 31, deliveryRate: 94.8, complaintRate: 1.8, revenue: 175000 },
  { month: '2026-05', commissionCount: 42, deliveryRate: 97.1, complaintRate: 0.8, revenue: 235000 },
  { month: '2026-06', commissionCount: 15, deliveryRate: 98.0, complaintRate: 0.5, revenue: 89000 },
]

export const TEST_ITEMS_CATALOG = [
  { category: '水质检测', items: ['铅含量测定', '镉含量测定', '汞含量测定', 'pH值测定', 'COD测定', 'BOD5测定', '悬浮物测定', '氨氮测定'] },
  { category: '食品检测', items: ['防腐剂含量', '色素含量', '甜味剂含量', '重金属含量', '微生物指标', '农药残留', '营养成分分析'] },
  { category: '建筑材料检测', items: ['抗压强度测试', '拉伸试验', '弯曲试验', '密度测定', '吸水率测试', '抗渗性测试'] },
  { category: '电子产品检测', items: ['传导发射测试', '辐射发射测试', '静电放电抗扰度', '浪涌抗扰度', '电快速瞬变脉冲群抗扰度'] },
  { category: '环境检测', items: ['VOCs总量测定', '苯系物测定', '醛酮类测定', 'PM2.5测定', '噪声检测', '土壤重金属检测'] },
]
