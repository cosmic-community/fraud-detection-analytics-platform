'use client'

import { useState, useCallback } from 'react'
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { parseCSV, analyzeFraudRisk, generateAnalysisReport } from '@/lib/fraud-analysis'
import { UploadedTransaction, FraudAnalysisResult, AnalysisReport } from '@/types'

interface DataUploadProps {
  onAnalysisComplete: (results: FraudAnalysisResult[], report: AnalysisReport, data: UploadedTransaction[]) => void
}

export default function DataUpload({ onAnalysisComplete }: DataUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [fileName, setFileName] = useState('')

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.json')) {
      setErrorMessage('Please upload a CSV or JSON file')
      setUploadStatus('error')
      return
    }

    setIsProcessing(true)
    setFileName(file.name)
    setUploadStatus('idle')
    setErrorMessage('')

    try {
      const text = await file.text()
      let transactions: UploadedTransaction[] = []

      if (file.name.endsWith('.csv')) {
        transactions = parseCSV(text)
      } else {
        const jsonData = JSON.parse(text)
        transactions = Array.isArray(jsonData) ? jsonData : [jsonData]
      }

      if (transactions.length === 0) {
        throw new Error('No valid transactions found in file')
      }

      // Perform fraud analysis
      const results = analyzeFraudRisk(transactions)
      const report = generateAnalysisReport(transactions, results)

      setUploadStatus('success')
      onAnalysisComplete(results, report, transactions)
      
    } catch (error) {
      console.error('Error processing file:', error)
      setErrorMessage(error instanceof Error ? error.message : 'Failed to process file')
      setUploadStatus('error')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      processFile(files[0])
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      processFile(files[0])
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Dataset Upload & Analysis</h2>
          <p className="text-gray-600 mt-1">
            Upload transaction data in CSV or JSON format for ML-powered fraud detection analysis
          </p>
        </div>
        <div className="card-content">
          {/* Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging 
                ? 'border-primary bg-primary-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-full ${isDragging ? 'bg-primary-100' : 'bg-gray-100'}`}>
                <Upload size={24} className={isDragging ? 'text-primary' : 'text-gray-600'} />
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Drop your transaction data here
                </h3>
                <p className="text-gray-600 mt-1">
                  or click to select files (CSV, JSON formats supported)
                </p>
              </div>
              
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label 
                htmlFor="file-upload"
                className="btn-primary cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>

          {/* Processing Status */}
          {isProcessing && (
            <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <div>
                <p className="font-medium text-blue-900">Processing {fileName}...</p>
                <p className="text-sm text-blue-700">Analyzing transactions for fraud patterns</p>
              </div>
            </div>
          )}

          {/* Success Status */}
          {uploadStatus === 'success' && (
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle size={20} className="text-green-600" />
              <div>
                <p className="font-medium text-green-900">Analysis completed successfully!</p>
                <p className="text-sm text-green-700">Check the Analysis Results tab to view detailed findings</p>
              </div>
            </div>
          )}

          {/* Error Status */}
          {uploadStatus === 'error' && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={20} className="text-red-600" />
              <div>
                <p className="font-medium text-red-900">Upload failed</p>
                <p className="text-sm text-red-700">{errorMessage}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Data Format Guidelines */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileText size={20} />
            Data Format Guidelines
          </h3>
        </div>
        <div className="card-content space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">CSV Format Example:</h4>
            <div className="bg-gray-100 p-3 rounded text-sm font-mono">
              transaction_id,amount,currency,merchant_name,location,transaction_date,card_number<br/>
              TXN001,89.99,USD,Amazon.com,Seattle WA,2024-01-15,****4532<br/>
              TXN002,2500.00,USD,Shell Gas Station,Miami FL,2024-01-16,****4532
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Supported Fields:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span>• <code>transaction_id</code> (required)</span>
              <span>• <code>amount</code> (required)</span>
              <span>• <code>currency</code></span>
              <span>• <code>merchant_name</code></span>
              <span>• <code>location</code></span>
              <span>• <code>transaction_date</code></span>
              <span>• <code>card_number</code></span>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-medium text-blue-900 mb-1">Analysis Features:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Unusual amount detection</li>
              <li>• Pattern anomaly identification</li>
              <li>• Velocity check analysis</li>
              <li>• Location-based risk assessment</li>
              <li>• ML confidence scoring</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}