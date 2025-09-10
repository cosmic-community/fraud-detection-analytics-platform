import { Transaction, FraudAlert, Merchant } from '@/types'
import { TrendingUp, TrendingDown, AlertTriangle, Users } from 'lucide-react'

interface StatsOverviewProps {
  transactions: Transaction[]
  fraudAlerts: FraudAlert[]
  merchants: Merchant[]
}

export default function StatsOverview({ transactions, fraudAlerts, merchants }: StatsOverviewProps) {
  // Calculate stats
  const totalTransactions = transactions.length
  const fraudulentTransactions = transactions.filter(t => 
    t.metadata.fraud_status?.value === 'Fraud' || t.metadata.fraud_status?.value === 'Suspicious'
  ).length
  const fraudRate = totalTransactions > 0 ? (fraudulentTransactions / totalTransactions * 100) : 0
  
  const openAlerts = fraudAlerts.filter(a => 
    a.metadata.investigation_status?.value === 'Open'
  ).length
  
  const highRiskMerchants = merchants.filter(m => 
    m.metadata.risk_level?.value === 'High'
  ).length

  const totalAmount = transactions.reduce((sum, t) => sum + (t.metadata.amount || 0), 0)
  const avgRiskScore = transactions.length > 0 
    ? transactions.reduce((sum, t) => sum + (t.metadata.risk_score || 0), 0) / transactions.length 
    : 0

  const stats = [
    {
      title: 'Total Transactions',
      value: totalTransactions.toLocaleString(),
      change: '+12%',
      changeType: 'increase' as const,
      icon: TrendingUp,
      color: 'text-blue-600'
    },
    {
      title: 'Fraud Rate',
      value: `${fraudRate.toFixed(1)}%`,
      change: '-2.1%',
      changeType: 'decrease' as const,
      icon: TrendingDown,
      color: 'text-green-600'
    },
    {
      title: 'Open Alerts',
      value: openAlerts.toString(),
      change: `${openAlerts} pending`,
      changeType: 'neutral' as const,
      icon: AlertTriangle,
      color: 'text-orange-600'
    },
    {
      title: 'High Risk Merchants',
      value: highRiskMerchants.toString(),
      change: `${merchants.length} total`,
      changeType: 'neutral' as const,
      icon: Users,
      color: 'text-purple-600'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <div key={index} className="card">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-sm ${
                    stat.changeType === 'increase' ? 'text-green-600' : 
                    stat.changeType === 'decrease' ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {stat.change}
                  </p>
                </div>
                <div className={`${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          </div>
        )
      })}
      
      {/* Additional Summary Cards */}
      <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Transaction Volume</h3>
          </div>
          <div className="card-content">
            <div className="text-3xl font-bold text-gray-900">
              ${totalAmount.toLocaleString()}
            </div>
            <p className="text-gray-600">Total transaction amount</p>
            <div className="mt-2">
              <span className="text-sm text-gray-500">
                Average: ${totalTransactions > 0 ? (totalAmount / totalTransactions).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Risk Assessment</h3>
          </div>
          <div className="card-content">
            <div className="text-3xl font-bold text-gray-900">
              {avgRiskScore.toFixed(0)}
            </div>
            <p className="text-gray-600">Average risk score</p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    avgRiskScore > 70 ? 'bg-red-500' : 
                    avgRiskScore > 40 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${avgRiskScore}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}