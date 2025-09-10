'use client'

import { useState } from 'react'
import { FraudAlert } from '@/types'
import { updateFraudAlert } from '@/lib/cosmic'
import { ExternalLink, Clock, CheckCircle, XCircle } from 'lucide-react'

interface FraudAlertsListProps {
  alerts: FraudAlert[]
  showAll: boolean
}

export default function FraudAlertsList({ alerts, showAll }: FraudAlertsListProps) {
  const [updatingAlerts, setUpdatingAlerts] = useState<Set<string>>(new Set())
  const displayAlerts = showAll ? alerts : alerts.slice(0, 5)
  
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'badge-danger'
      case 'High':
        return 'badge-danger'
      case 'Medium':
        return 'badge-warning'
      case 'Low':
        return 'badge-success'
      default:
        return 'badge-secondary'
    }
  }
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle size={16} className="text-green-500" />
      case 'False Positive':
        return <XCircle size={16} className="text-gray-500" />
      case 'Investigating':
        return <Clock size={16} className="text-blue-500" />
      default:
        return <Clock size={16} className="text-orange-500" />
    }
  }
  
  const handleStatusUpdate = async (alertId: string, newStatus: string) => {
    if (updatingAlerts.has(alertId)) return
    
    setUpdatingAlerts(prev => new Set(prev).add(alertId))
    
    try {
      await updateFraudAlert(alertId, newStatus)
      // In a real app, you'd refresh the data or update state
      window.location.reload()
    } catch (error) {
      console.error('Failed to update alert status:', error)
      alert('Failed to update alert status')
    } finally {
      setUpdatingAlerts(prev => {
        const next = new Set(prev)
        next.delete(alertId)
        return next
      })
    }
  }

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {showAll ? 'All Fraud Alerts' : 'Recent Fraud Alerts'}
        </h2>
        {!showAll && alerts.length > 5 && (
          <button className="flex items-center gap-1 text-primary hover:text-primary-600">
            <span>View All</span>
            <ExternalLink size={16} />
          </button>
        )}
      </div>
      <div className="card-content">
        {displayAlerts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No fraud alerts found</p>
        ) : (
          <div className="space-y-4">
            {displayAlerts.map((alert) => {
              const relatedTransaction = alert.metadata.related_transaction
              const isUpdating = updatingAlerts.has(alert.id)
              
              return (
                <div key={alert.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(alert.metadata.investigation_status?.value || 'Open')}
                      <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                      <span className={`badge ${getSeverityBadge(alert.metadata.severity?.value || 'Medium')}`}>
                        {alert.metadata.severity?.value || 'Medium'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600 mb-1"><strong>Alert Type:</strong></p>
                      <p className="text-sm">{alert.metadata.alert_type?.value || 'Unknown'}</p>
                    </div>
                    
                    {alert.metadata.ml_confidence && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1"><strong>ML Confidence:</strong></p>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {(alert.metadata.ml_confidence * 100).toFixed(1)}%
                          </span>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${alert.metadata.ml_confidence * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {alert.metadata.description && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 mb-1"><strong>Description:</strong></p>
                      <p className="text-sm text-gray-800">{alert.metadata.description}</p>
                    </div>
                  )}
                  
                  {relatedTransaction && (
                    <div className="mb-3 bg-blue-50 border border-blue-200 rounded p-3">
                      <p className="text-sm text-blue-800 font-medium mb-1">Related Transaction:</p>
                      <p className="text-sm text-blue-700">
                        {relatedTransaction.metadata?.transaction_id} - ${relatedTransaction.metadata?.amount?.toLocaleString()} 
                        {relatedTransaction.metadata?.location && ` (${relatedTransaction.metadata.location})`}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Status:</span>
                      <span className="text-sm font-medium">
                        {alert.metadata.investigation_status?.value || 'Open'}
                      </span>
                    </div>
                    
                    {alert.metadata.investigation_status?.value === 'Open' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(alert.id, 'Investigating')}
                          disabled={isUpdating}
                          className="btn-secondary text-xs"
                        >
                          {isUpdating ? 'Updating...' : 'Start Investigation'}
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(alert.id, 'False Positive')}
                          disabled={isUpdating}
                          className="btn-secondary text-xs"
                        >
                          Mark as False Positive
                        </button>
                      </div>
                    )}
                    
                    {alert.metadata.investigation_status?.value === 'Investigating' && (
                      <button
                        onClick={() => handleStatusUpdate(alert.id, 'Resolved')}
                        disabled={isUpdating}
                        className="btn-primary text-xs"
                      >
                        {isUpdating ? 'Updating...' : 'Mark Resolved'}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}