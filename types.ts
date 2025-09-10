// Base Cosmic object interface
interface CosmicObject {
  id: string;
  slug: string;
  title: string;
  content?: string;
  metadata: Record<string, any>;
  type: string;
  created_at: string;
  modified_at: string;
}

// Transaction object type
export interface Transaction extends CosmicObject {
  type: 'transactions';
  metadata: {
    transaction_id: string;
    amount: number;
    currency: string;
    merchant?: Merchant | string;
    card_last_four?: string;
    location?: string;
    risk_score?: number;
    fraud_status: {
      key: string;
      value: FraudStatus;
    };
    transaction_date: string;
  };
}

// Merchant object type
export interface Merchant extends CosmicObject {
  type: 'merchants';
  metadata: {
    merchant_name: string;
    merchant_id: string;
    category?: {
      key: string;
      value: MerchantCategory;
    };
    risk_level?: {
      key: string;
      value: RiskLevel;
    };
  };
}

// Fraud Alert object type
export interface FraudAlert extends CosmicObject {
  type: 'fraud-alerts';
  metadata: {
    alert_type: {
      key: string;
      value: AlertType;
    };
    severity: {
      key: string;
      value: AlertSeverity;
    };
    related_transaction?: Transaction;
    description?: string;
    investigation_status: {
      key: string;
      value: InvestigationStatus;
    };
    ml_confidence?: number;
  };
}

// Type literals for select-dropdown values (exact values from content model)
export type FraudStatus = 'Legitimate' | 'Suspicious' | 'Fraud' | 'Under Review';
export type MerchantCategory = 'Retail' | 'Restaurant' | 'Gas Station' | 'Online' | 'Grocery';
export type RiskLevel = 'Low' | 'Medium' | 'High';
export type AlertType = 'Unusual Amount' | 'Suspicious Location' | 'Velocity Check' | 'Pattern Anomaly';
export type AlertSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type InvestigationStatus = 'Open' | 'Investigating' | 'Resolved' | 'False Positive';

// API response types
export interface CosmicResponse<T> {
  objects: T[];
  total: number;
}

// Dataset upload types
export interface UploadedTransaction {
  transaction_id: string;
  amount: number;
  currency: string;
  merchant_name?: string;
  location?: string;
  transaction_date: string;
  card_number?: string;
}

export interface FraudAnalysisResult {
  transaction_id: string;
  risk_score: number;
  fraud_probability: number;
  anomaly_flags: string[];
  recommended_action: string;
}

export interface AnalysisReport {
  total_transactions: number;
  fraud_detected: number;
  false_positives: number;
  accuracy: number;
  high_risk_transactions: FraudAnalysisResult[];
  summary: string;
}

// Chart data types
export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesDataPoint {
  date: string;
  transactions: number;
  fraudulent: number;
  risk_score: number;
}