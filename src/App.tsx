import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from '@/store'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import CommissionList from '@/pages/CommissionList'
import CommissionNew from '@/pages/CommissionNew'
import CommissionDetail from '@/pages/CommissionDetail'
import QuotationList from '@/pages/QuotationList'
import QuotationDetail from '@/pages/QuotationDetail'
import ContractList from '@/pages/ContractList'
import ContractDetail from '@/pages/ContractDetail'
import SampleList from '@/pages/SampleList'
import TaskList from '@/pages/TaskList'
import TaskDetail from '@/pages/TaskDetail'
import ReportList from '@/pages/ReportList'
import ReportDetail from '@/pages/ReportDetail'
import ReinspectionList from '@/pages/ReinspectionList'
import ReinspectionDetail from '@/pages/ReinspectionDetail'
import SettlementList from '@/pages/SettlementList'
import InvoiceList from '@/pages/InvoiceList'
import MessageCenter from '@/pages/MessageCenter'
import Statistics from '@/pages/Statistics'
import Monitoring from '@/pages/Monitoring'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const currentUser = useStore(s => s.currentUser)
  if (!currentUser) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="commissions" element={<CommissionList />} />
          <Route path="commissions/new" element={<CommissionNew />} />
          <Route path="commissions/:id" element={<CommissionDetail />} />
          <Route path="quotations" element={<QuotationList />} />
          <Route path="quotations/:id" element={<QuotationDetail />} />
          <Route path="contracts" element={<ContractList />} />
          <Route path="contracts/:id" element={<ContractDetail />} />
          <Route path="samples" element={<SampleList />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="tasks/:id" element={<TaskDetail />} />
          <Route path="reports" element={<ReportList />} />
          <Route path="reports/:id" element={<ReportDetail />} />
          <Route path="reinspections" element={<ReinspectionList />} />
          <Route path="reinspections/:id" element={<ReinspectionDetail />} />
          <Route path="settlements" element={<SettlementList />} />
          <Route path="invoices" element={<InvoiceList />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="monitoring" element={<Monitoring />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}
