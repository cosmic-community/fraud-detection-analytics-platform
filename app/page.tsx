import { getTransactions, getFraudAlerts, getMerchants } from '@/lib/cosmic'
import Dashboard from '@/components/Dashboard'
import { Transaction, FraudAlert, Merchant } from '@/types'

export default async function HomePage() {
  const [transactions, fraudAlerts, merchants] = await Promise.all([
    getTransactions(),
    getFraudAlerts(),
    getMerchants()
  ])

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Fraud Detection Analytics
          </h1>
          <p className="text-lg text-gray-600">
            Monitor transactions, analyze patterns, and detect fraudulent activities in real-time
          </p>
        </div>
        
        <Dashboard 
          transactions={transactions as Transaction[]}
          fraudAlerts={fraudAlerts as FraudAlert[]}
          merchants={merchants as Merchant[]}
        />
      </main>
    </div>
  )
}