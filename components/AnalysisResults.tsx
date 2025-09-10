'use client'

import { useState } from 'react'
import { FraudAnalysisResult, AnalysisReport, UploadedTransaction } from '@/types'
import { AlertTriangle, TrendingUp, Shield, Eye } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface AnalysisResultsProps {
  results: FraudAnalysisResult[]
  report: AnalysisReport | null
  originalData: UploadedTransaction[]
}

export default function AnalysisResults({ results, report, originalData }: AnalysisResultsProps) {
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null)
  const [filterRisk, setFilterRisk] = useState<'all' | 'high' | 'medium' | 'low'>('all')

  if (!report || results.length === 0) {
    return (
      <div className="card">
        <div className="card-content text-center py-12">
          <AlertTriangle size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Results</h3>
          <p className="text-gray-600">Upload a dataset to see fraud detection results</p>
        </div>
      </div>
    )
  }

  const filteredResults = results.filter(result => {
    if (filterRisk === 'all') return true
    if (filterRisk === 'high') return result.risk_score > 70
    if (filterRisk === 'medium') return result.risk_score > 40 && result.risk_score <= 70
    if (filterRisk === 'low') return result.risk_score <= 40
    return true
  })

  // Prepare chart data
  const riskDistribution = [
    {
      name: 'Low Risk (0-40)',
      value: results.filter(r => r.risk_score <= 40).length,
      color: '#10b981'
    },
    {
      name: 'Medium Risk (41-70)',
      value: results.filter(r => r.risk_score > 40 && r.risk_score <= 70).length,
      color: '#f59e0b'
    },
    {
      name: 'High Risk (71-100)',
      value: results.filter(r => r.risk_score > 70).length,
      color: '#dc2626'
    }
  ]

  const actionDistribution = results.reduce((acc, result) => {
    acc[result.recommended_action] = (acc[result.recommended_action] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const actionChartData = Object.entries(actionDistribution).map(([action, count]) => ({
    name: action,
    value: count
  }))

  const getRiskColor = (score: number) => {
    if (score > 70) return 'text-red-600 bg-red-100'
    if (score > 40) return 'text-yellow-600 bg-yellow-100'
    return 'text-green-600 bg-green-100'
  }

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'Block Transaction':
        return 'badge-danger'
      case 'Manual Review':
        return 'badge-warning'
      case 'Monitor':
        return 'badge-success'
      default:
        return 'badge-secondary'
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Analyzed</p>
                <p className="text-2xl font-bold text-gray-900">{report.total_transactions}</p>
              </div>
              <TrendingUp className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Fraud Detected</p>
                <p className="text-2xl font-bold text-red-600">{report.fraud_detected}</p>
              </div>
              <AlertTriangle className="text-red-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accuracy</p>
                <p className="text-2xl font-bold text-green-600">{(report.accuracy * 100).toFixed(1)}%</p>
              </div>
              <Shield className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Risk</p>
                <p className="text-2xl font-bold text-orange-600">{report.high_risk_transactions.length}</p>
              </div>
              <Eye className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Summary */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Analysis Summary</h2>
        </div>
        <div className="card-content">
          <p className="text-gray-700">{report.summary}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Risk Score Distribution</h3>
          </div>
          <div className="card-content">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Recommended Actions</h3>
          </div>
          <div className="card-content">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={actionChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0070f3" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Results */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-xl font-semibold">Detailed Analysis Results</h2>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Filter by risk:</label>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="all">All Levels</option>
              <option value="high">High Risk (70+)</option>
              <option value="medium">Medium Risk (41-70)</option>
              <option value="low">Low Risk (0-40)</option>
            </select>
          </div>
        </div>
        <div className="card-content">
          <div className="space-y-4">
            {filteredResults.map((result) => {
              const originalTransaction = originalData.find(t => t.transaction_id === result.transaction_id)
              const isSelected = selectedTransaction === result.transaction_id
              
              return (
                <div key={result.transaction_id} className={`border rounded-lg p-4 transition-colors ${
                  isSelected ? 'border-primary bg-primary-50' : 'border-gray-200 hover:bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-medium">{result.transaction_id}</span>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${getRiskColor(result.risk_score)}`}>
                        Risk: {result.risk_score}
                      </span>
                      <span className="text-sm text-gray-600">
                        Fraud Probability: {(result.fraud_probability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <button
                      onClick={() => setSelectedTransaction(isSelected ? null : result.transaction_id)}
                      className="text-primary hover:text-primary-600 text-sm"
                    >
                      {isSelected ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className={`badge ${getActionBadge(result.recommended_action)}`}>
                        {result.recommended_action}
                      </span>
                      {originalTransaction && (
                        <span className="text-sm text-gray-600">
                          ${originalTransaction.amount?.toLocaleString()} - {originalTransaction.merchant_name || 'Unknown Merchant'}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {result.anomaly_flags.map((flag, index) => (
                        <span key={index} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                          {flag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {isSelected && originalTransaction && (
                    <div className="mt-4 pt-4 border-t border-gray-200 bg-white rounded p-3">
                      <h4 className="font-medium mb-3">Transaction Details</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Amount:</span>
                          <p className="font-medium">${originalTransaction.amount?.toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Currency:</span>
                          <p className="font-medium">{originalTransaction.currency || 'USD'}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Location:</span>
                          <p className="font-medium">{originalTransaction.location || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Date:</span>
                          <p className="font-medium">{originalTransaction.transaction_date}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          
          {filteredResults.length === 0 && (
            <p className="text-gray-500 text-center py-8">No transactions match the selected risk filter</p>
          )}
        </div>
      </div>
    </div>
  )
}