import { Transaction } from '@/types'
import { ExternalLink } from 'lucide-react'

interface TransactionTableProps {
  transactions: Transaction[]
  showAll: boolean
}

export default function TransactionTable({ transactions, showAll }: TransactionTableProps) {
  const displayTransactions = showAll ? transactions : transactions.slice(0, 5)
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Fraud':
        return 'badge-danger'
      case 'Suspicious':
        return 'badge-warning'
      case 'Under Review':
        return 'badge-warning'
      case 'Legitimate':
        return 'badge-success'
      default:
        return 'badge-secondary'
    }
  }
  
  const getRiskScoreColor = (score: number) => {
    if (score > 70) return 'text-red-600 font-semibold'
    if (score > 40) return 'text-yellow-600 font-medium'
    return 'text-green-600'
  }

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {showAll ? 'All Transactions' : 'Recent Transactions'}
        </h2>
        {!showAll && transactions.length > 5 && (
          <button className="flex items-center gap-1 text-primary hover:text-primary-600">
            <span>View All</span>
            <ExternalLink size={16} />
          </button>
        )}
      </div>
      <div className="card-content">
        {displayTransactions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No transactions found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Transaction ID</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Merchant</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Location</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Risk Score</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {displayTransactions.map((transaction) => {
                  const merchant = typeof transaction.metadata.merchant === 'object' 
                    ? transaction.metadata.merchant
                    : null
                  
                  return (
                    <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <span className="font-mono text-sm">
                          {transaction.metadata.transaction_id}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className="font-semibold">
                          {transaction.metadata.currency} {transaction.metadata.amount?.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        {merchant ? (
                          <div>
                            <div className="font-medium">{merchant.title}</div>
                            <div className="text-sm text-gray-500">
                              {merchant.metadata?.category?.value || 'Unknown'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500">Unknown Merchant</span>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        <span className="text-sm">
                          {transaction.metadata.location || 'N/A'}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className={getRiskScoreColor(transaction.metadata.risk_score || 0)}>
                          {transaction.metadata.risk_score || 0}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`badge ${getStatusBadge(transaction.metadata.fraud_status?.value || 'Unknown')}`}>
                          {transaction.metadata.fraud_status?.value || 'Unknown'}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-sm text-gray-500">
                        {new Date(transaction.metadata.transaction_date).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}