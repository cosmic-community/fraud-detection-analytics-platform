'use client'

import { useState } from 'react'
import { Transaction, FraudAlert, Merchant } from '@/types'
import StatsOverview from './StatsOverview'
import TransactionTable from './TransactionTable'
import FraudAlertsList from './FraudAlertsList'
import DataUpload from './DataUpload'
import AnalysisResults from './AnalysisResults'
import ReportGenerator from './ReportGenerator'
import { UploadedTransaction, FraudAnalysisResult, AnalysisReport } from '@/types'

interface DashboardProps {
  transactions: Transaction[]
  fraudAlerts: FraudAlert[]
  merchants: Merchant[]
}

export default function Dashboard({ transactions, fraudAlerts, merchants }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [analysisResults, setAnalysisResults] = useState<FraudAnalysisResult[]>([])
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null)
  const [uploadedData, setUploadedData] = useState<UploadedTransaction[]>([])

  const handleAnalysisComplete = (results: FraudAnalysisResult[], report: AnalysisReport, data: UploadedTransaction[]) => {
    setAnalysisResults(results)
    setAnalysisReport(report)
    setUploadedData(data)
    setActiveTab('results')
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'transactions', label: 'Transactions', icon: '💳' },
    { id: 'alerts', label: 'Fraud Alerts', icon: '⚠️' },
    { id: 'upload', label: 'Data Upload', icon: '📤' },
    { id: 'results', label: 'Analysis Results', icon: '🔍' },
    { id: 'reports', label: 'Reports', icon: '📋' }
  ]

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="card">
        <div className="card-content">
          <nav className="flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <StatsOverview 
            transactions={transactions}
            fraudAlerts={fraudAlerts}
            merchants={merchants}
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TransactionTable transactions={transactions.slice(0, 5)} showAll={false} />
            <FraudAlertsList alerts={fraudAlerts.slice(0, 5)} showAll={false} />
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <TransactionTable transactions={transactions} showAll={true} />
      )}

      {activeTab === 'alerts' && (
        <FraudAlertsList alerts={fraudAlerts} showAll={true} />
      )}

      {activeTab === 'upload' && (
        <DataUpload onAnalysisComplete={handleAnalysisComplete} />
      )}

      {activeTab === 'results' && (
        <AnalysisResults 
          results={analysisResults}
          report={analysisReport}
          originalData={uploadedData}
        />
      )}

      {activeTab === 'reports' && (
        <ReportGenerator 
          transactions={transactions}
          fraudAlerts={fraudAlerts}
          analysisResults={analysisResults}
        />
      )}
    </div>
  )
}