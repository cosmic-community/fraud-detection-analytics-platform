import { createBucketClient } from '@cosmicjs/sdk'

export const cosmic = createBucketClient({
  bucketSlug: process.env.COSMIC_BUCKET_SLUG as string,
  readKey: process.env.COSMIC_READ_KEY as string,
  writeKey: process.env.COSMIC_WRITE_KEY as string,
})

// Simple error helper for Cosmic SDK
function hasStatus(error: unknown): error is { status: number } {
  return typeof error === 'object' && error !== null && 'status' in error;
}

// Get all transactions with merchant details
export async function getTransactions() {
  try {
    const response = await cosmic.objects
      .find({ type: 'transactions' })
      .props(['id', 'title', 'slug', 'metadata'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch transactions');
  }
}

// Get all merchants
export async function getMerchants() {
  try {
    const response = await cosmic.objects
      .find({ type: 'merchants' })
      .props(['id', 'title', 'slug', 'metadata']);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch merchants');
  }
}

// Get all fraud alerts with related transactions
export async function getFraudAlerts() {
  try {
    const response = await cosmic.objects
      .find({ type: 'fraud-alerts' })
      .props(['id', 'title', 'slug', 'metadata'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch fraud alerts');
  }
}

// Create a new fraud alert
export async function createFraudAlert(data: {
  title: string;
  alert_type: string;
  severity: string;
  related_transaction?: string;
  description?: string;
  ml_confidence?: number;
}) {
  try {
    const response = await cosmic.objects.insertOne({
      type: 'fraud-alerts',
      title: data.title,
      metadata: {
        alert_type: { key: data.alert_type.toLowerCase().replace(' ', '_'), value: data.alert_type },
        severity: { key: data.severity.toLowerCase(), value: data.severity },
        related_transaction: data.related_transaction,
        description: data.description || '',
        investigation_status: { key: 'open', value: 'Open' },
        ml_confidence: data.ml_confidence || 0
      }
    });
    
    return response.object;
  } catch (error) {
    console.error('Error creating fraud alert:', error);
    throw new Error('Failed to create fraud alert');
  }
}

// Update fraud alert investigation status
export async function updateFraudAlert(id: string, status: string) {
  try {
    const response = await cosmic.objects.updateOne(id, {
      metadata: {
        investigation_status: { key: status.toLowerCase().replace(' ', '_'), value: status }
      }
    });
    
    return response.object;
  } catch (error) {
    console.error('Error updating fraud alert:', error);
    throw new Error('Failed to update fraud alert');
  }
}