## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        "React SPA" --> "React Router"
        "React SPA" --> "状态管理 Zustand"
        "React SPA" --> "Recharts 图表"
        "React SPA" --> "TailwindCSS 样式"
    end

    subgraph "模拟数据层"
        "Mock Service" --> "本地存储 localStorage"
        "Mock Service" --> "定时任务模拟"
    end

    subgraph "数据模型"
        "用户 User" --> "委托单 Commission"
        "委托单 Commission" --> "报价单 Quotation"
        "报价单 Quotation" --> "合同 Contract"
        "合同 Contract" --> "结算 Settlement"
        "委托单 Commission" --> "样品 Sample"
        "样品 Sample" --> "检测任务 Task"
        "检测任务 Task" --> "检测结果 Result"
        "检测结果 Result" --> "检测报告 Report"
        "检测报告 Report" --> "复检 Reinspection"
        "用户 User" --> "消息 Message"
    end
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：Vite (react-ts 模板)
- **状态管理**：Zustand
- **路由**：React Router v6
- **图表**：Recharts
- **图标**：Lucide React
- **后端**：无后端，使用 Mock 数据 + localStorage 持久化
- **数据库**：localStorage，初始化预设数据

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /login | 登录页 |
| /dashboard | 仪表盘（根据角色展示不同内容） |
| /commissions | 委托单列表 |
| /commissions/new | 新建委托单 |
| /commissions/:id | 委托单详情 |
| /quotations | 报价单列表 |
| /quotations/:id | 报价单详情 |
| /contracts | 合同列表 |
| /contracts/:id | 合同详情 |
| /samples | 样品管理 |
| /tasks | 检测任务列表 |
| /tasks/:id | 检测任务详情/结果录入 |
| /reports | 报告审核列表 |
| /reports/:id | 报告详情/审核 |
| /reinspections | 复检管理 |
| /reinspections/:id | 复检详情 |
| /settlements | 结算管理 |
| /invoices | 发票管理 |
| /messages | 消息中心 |
| /statistics | 统计报表 |
| /monitoring | 系统监控 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    "User 用户" {
        string id PK
        string name
        string email
        string password
        string role
        string avatar
        string department
    }

    "Commission 委托单" {
        string id PK
        string customerId FK
        string title
        string status
        string description
        string sampleInfo
        string[] testItems
        string attachments
        string createdAt
        string updatedAt
    }

    "Quotation 报价单" {
        string id PK
        string commissionId FK
        string salesId FK
        string status
        number totalAmount
        string validUntil
        string createdAt
    }

    "QuotationItem 报价明细" {
        string id PK
        string quotationId FK
        string testName
        number unitPrice
        number quantity
        number subtotal
    }

    "Contract 合同" {
        string id PK
        string quotationId FK
        string status
        number amount
        string signedAt
        string lockedAt
    }

    "Sample 样品" {
        string id PK
        string commissionId FK
        string barcode
        string status
        string receivedAt
        string receivedBy FK
    }

    "Task 检测任务" {
        string id PK
        string sampleId FK
        string commissionId FK
        string technicianId FK
        string status
        string priority
        string deadline
        string assignedAt
    }

    "Result 检测结果" {
        string id PK
        string taskId FK
        string technicianId FK
        string status
        string data
        string completedAt
        string validationStatus
    }

    "Report 检测报告" {
        string id PK
        string resultId FK
        string commissionId FK
        string status
        string reviewedBy FK
        string reviewedAt
        string sealedAt
        string sealUrl
    }

    "Reinspection 复检" {
        string id PK
        string reportId FK
        string commissionId FK
        string customerId FK
        string reason
        string status
        string technician1Id FK
        string technician2Id FK
        number deviation
        boolean arbitrationNeeded
    }

    "Settlement 结算" {
        string id PK
        string contractId FK
        string status
        number amount
        string paidAt
        string invoiceNo
    }

    "Message 消息" {
        string id PK
        string userId FK
        string type
        string title
        string content
        boolean read
        string relatedId
        string createdAt
    }

    "User" ||--o{ "Commission" : "提交"
    "Commission" ||--o| "Quotation" : "生成"
    "Quotation" ||--o| "Contract" : "签署"
    "Quotation" ||--o{ "QuotationItem" : "包含"
    "Commission" ||--o{ "Sample" : "寄送"
    "Sample" ||--o{ "Task" : "分配"
    "Task" ||--o| "Result" : "录入"
    "Result" ||--o| "Report" : "生成"
    "Report" ||--o{ "Reinspection" : "复检"
    "Contract" ||--o| "Settlement" : "结算"
    "User" ||--o{ "Message" : "接收"
```

## 5. 模拟数据策略

### 5.1 预设用户

| 用户名 | 角色 | 密码 |
|--------|------|------|
| customer1 | 客户 | 123456 |
| sales1 | 销售 | 123456 |
| tech1 | 技术员 | 123456 |
| qc1 | 质控主管 | 123456 |
| finance1 | 财务 | 123456 |

### 5.2 定时任务模拟

- 每月1号生成统计报表：使用 setInterval 模拟
- 任务积压监测：实时计算待分配任务数量
- 消息推送：状态变更时自动创建消息记录
