'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <div className="mb-6">
          <AlertTriangle size={64} className="mx-auto text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Something went wrong
          </h1>
          <p className="text-gray-600">
            An error occurred while loading the fraud detection platform.
          </p>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={reset}
            className="btn-primary flex items-center gap-2 mx-auto"
          >
            <RefreshCw size={16} />
            Try again
          </button>
          
          <div className="text-sm text-gray-500">
            <p>Error details:</p>
            <code className="block mt-1 p-2 bg-gray-100 rounded text-xs">
              {error.message}
            </code>
          </div>
        </div>
      </div>
    </div>
  )
}