'use client'

import { useState } from 'react'
import { Transaction, FraudAlert, FraudAnalysisResult } from '@/types'
import { FileDown, Calendar, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'

interface ReportGeneratorProps {
  transactions: Transaction[]
  fraudAlerts: FraudAlert[]
  analysisResults: FraudAnalysisResult[]
}

export default function ReportGenerator({ transactions, fraudAlerts, analysisResults }: ReportGeneratorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('7')
  const [reportType, setReportType] = useState<'summary' | 'detailed' | 'analysis'>('summary')
  const [isGenerating, setIsGenerating] = useState(false)

  // Calculate report data
  const totalTransactions = transactions.length
  const fraudulentTransactions = transactions.filter(t => 
    t.metadata.fraud_status?.value === 'Fraud' || t.metadata.fraud_status?.value === 'Suspicious'
  ).length
  const fraudRate = totalTransactions > 0 ? (fraudulentTransactions / totalTransactions * 100) : 0

  const openAlerts = fraudAlerts.filter(a => a.metadata.investigation_status?.value === 'Open').length
  const resolvedAlerts = fraudAlerts.filter(a => a.metadata.investigation_status?.value === 'Resolved').length

  const totalAmount = transactions.reduce((sum, t) => sum + (t.metadata.amount || 0), 0)
  const fraudAmount = transactions
    .filter(t => t.metadata.fraud_status?.value === 'Fraud')
    .reduce((sum, t) => sum + (t.metadata.amount || 0), 0)

  const generateReport = async () => {
    setIsGenerating(true)
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const reportData = {
        period: `Last ${selectedPeriod} days`,
        generated: new Date().toISOString(),
        type: reportType,
        summary: {
          totalTransactions,
          fraudulentTransactions,
          fraudRate: fraudRate.toFixed(2),
          totalAmount,
          fraudAmount,
          openAlerts,
          resolvedAlerts,
          analysisResults: analysisResults.length
        },
        transactions: transactions.slice(0, 50), // Limit for demo
        alerts: fraudAlerts.slice(0, 20),
        analysisResults: analysisResults.slice(0, 30)
      }
      
      // Create and download report
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
        type: 'application/json' 
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fraud-report-${reportType}-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Error generating report:', error)
      alert('Failed to generate report')
    } finally {
      setIsGenerating(false)
    }
  }

  const generateCSVReport = () => {
    const csvHeaders = [
      'Transaction ID',
      'Amount',
      'Currency',
      'Merchant',
      'Location',
      'Risk Score',
      'Fraud Status',
      'Date'
    ]
    
    const csvData = transactions.map(t => [
      t.metadata.transaction_id,
      t.metadata.amount,
      t.metadata.currency,
      typeof t.metadata.merchant === 'object' ? t.metadata.merchant?.title : 'Unknown',
      t.metadata.location || '',
      t.metadata.risk_score || 0,
      t.metadata.fraud_status?.value || '',
      t.metadata.transaction_date
    ])
    
    const csvContent = [csvHeaders, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transactions-export-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Report Configuration */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FileDown size={20} />
            Generate Reports
          </h2>
          <p className="text-gray-600 mt-1">
            Generate comprehensive fraud analysis reports in various formats
          </p>
        </div>
        <div className="card-content space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="summary">Executive Summary</option>
                <option value="detailed">Detailed Analysis</option>
                <option value="analysis">ML Analysis Results</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={generateReport}
              disabled={isGenerating}
              className="btn-primary flex items-center gap-2"
            >
              <FileDown size={16} />
              {isGenerating ? 'Generating...' : 'Generate JSON Report'}
            </button>
            
            <button
              onClick={generateCSVReport}
              className="btn-secondary flex items-center gap-2"
            >
              <FileDown size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Report Preview */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp size={18} />
            Report Preview - {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report
          </h3>
        </div>
        <div className="card-content">
          {reportType === 'summary' && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Executive Summary</h4>
                <p className="text-gray-700 mb-4">
                  This report provides a high-level overview of fraud detection activities for the selected period.
                  Analysis includes transaction patterns, fraud rates, and investigation outcomes.
                </p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp size={16} className="text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Total Transactions</span>
                  </div>
                  <p className="text-xl font-bold text-blue-900">{totalTransactions.toLocaleString()}</p>
                </div>
                
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle size={16} className="text-red-600" />
                    <span className="text-sm font-medium text-red-900">Fraud Rate</span>
                  </div>
                  <p className="text-xl font-bold text-red-900">{fraudRate.toFixed(1)}%</p>
                </div>
                
                <div className="bg-orange-50 border border-orange-200 rounded p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={16} className="text-orange-600" />
                    <span className="text-sm font-medium text-orange-900">Open Alerts</span>
                  </div>
                  <p className="text-xl font-bold text-orange-900">{openAlerts}</p>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle size={16} className="text-green-600" />
                    <span className="text-sm font-medium text-green-900">Resolved</span>
                  </div>
                  <p className="text-xl font-bold text-green-900">{resolvedAlerts}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Financial Impact</h4>
                <div className="bg-gray-50 border rounded p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Total Transaction Volume</span>
                      <p className="text-lg font-semibold">${totalAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Fraud Amount Detected</span>
                      <p className="text-lg font-semibold text-red-600">${fraudAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {reportType === 'detailed' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Detailed Analysis Report</h4>
                <p className="text-gray-700">
                  This comprehensive report includes detailed transaction data, fraud patterns, 
                  merchant risk analysis, and investigation timelines.
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <span>Transaction Details ({totalTransactions} records)</span>
                  <CheckCircle size={16} className="text-green-500" />
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span>Fraud Alert Details ({fraudAlerts.length} records)</span>
                  <CheckCircle size={16} className="text-green-500" />
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span>Risk Score Analysis</span>
                  <CheckCircle size={16} className="text-green-500" />
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span>Merchant Risk Profiles</span>
                  <CheckCircle size={16} className="text-green-500" />
                </div>
              </div>
            </div>
          )}
          
          {reportType === 'analysis' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">ML Analysis Results Report</h4>
                <p className="text-gray-700">
                  This technical report focuses on machine learning analysis results, 
                  including fraud detection algorithms, confidence scores, and model performance metrics.
                </p>
              </div>
              
              {analysisResults.length > 0 ? (
                <div className="space-y-3">
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <span className="text-green-800 font-medium">
                      ML Analysis Results: {analysisResults.length} transactions analyzed
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">High Risk Detected:</span>
                      <p className="font-semibold">
                        {analysisResults.filter(r => r.risk_score > 70).length}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Average Confidence:</span>
                      <p className="font-semibold">
                        {(analysisResults.reduce((sum, r) => sum + r.fraud_probability, 0) / analysisResults.length * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Anomalies Found:</span>
                      <p className="font-semibold">
                        {analysisResults.reduce((sum, r) => sum + r.anomaly_flags.length, 0)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <span className="text-yellow-800">
                    No ML analysis results available. Upload a dataset first to see analysis data in reports.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity Summary */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">Recent Activity Summary</h3>
        </div>
        <div className="card-content">
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-700">Latest transaction processed:</span>
              <span className="font-medium">
                {transactions.length > 0 ? new Date(transactions[0].created_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-700">Most recent fraud alert:</span>
              <span className="font-medium">
                {fraudAlerts.length > 0 ? new Date(fraudAlerts[0].created_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-700">System status:</span>
              <span className="badge-success">Operational</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}