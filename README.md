# Fraud Detection Analytics Platform

![App Preview](https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=300&fit=crop&auto=format)

A comprehensive fraud detection platform that combines machine learning analytics with real-time transaction monitoring. Upload datasets, analyze fraud patterns, receive intelligent alerts, and generate detailed reports.

## ✨ Features

- **Dataset Upload & Analysis** - Upload CSV/JSON transaction files for ML-powered fraud detection
- **Real-time Transaction Dashboard** - Monitor transactions with live risk scores and status updates  
- **Intelligent Fraud Alerts** - AI-driven anomaly detection with confidence scoring
- **Investigation Workflow** - Complete case management system for fraud investigations
- **Advanced Reporting** - Generate comprehensive fraud analysis reports with visualizations
- **Risk Assessment Charts** - Interactive dashboards showing fraud patterns and trends
- **Merchant Risk Profiling** - Track and analyze merchant risk levels and categories
- **Remedial Action Tracking** - Document and track fraud remediation efforts

## Clone this Project

Want to create your own version of this project with all the content and structure? Clone this Cosmic bucket and code repository to get started instantly:

[![Clone this Project](https://img.shields.io/badge/Clone%20this%20Project-29abe2?style=for-the-badge&logo=cosmic&logoColor=white)](https://app.cosmicjs.com/projects/new?clone_bucket=68c13f172bc0a45649cdb4af&clone_repository=68c144b32bc0a45649cdb4cd)

## Prompts

This application was built using the following prompts to generate the content structure and code:

### Content Model Prompt

> "I want to create a frontend for fraud detection and identify anomalies in transaction data using ML."

### Code Generation Prompt

> "I want a fraud detection app with data input , fraud detection Results, Remedial Actions, Report ... in this i should be able to upload my dataset based on that it will analyse things and give the output"

The app has been tailored to work with your existing Cosmic content structure and includes all the features requested above.

## 🛠️ Technologies Used

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Content Management**: Cosmic CMS
- **Charts**: Recharts for data visualization
- **File Upload**: Native HTML5 with drag-and-drop
- **Icons**: Lucide React
- **Runtime**: Bun

## 🚀 Getting Started

### Prerequisites

- Bun installed on your machine
- A Cosmic account with the fraud detection content model

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fraud-detection-platform
```

2. Install dependencies:
```bash
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Add your Cosmic credentials:
```env
COSMIC_BUCKET_SLUG=your-bucket-slug
COSMIC_READ_KEY=your-read-key
COSMIC_WRITE_KEY=your-write-key
```

4. Run the development server:
```bash
bun run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📊 Cosmic SDK Examples

### Fetching Transaction Data
```typescript
import { cosmic } from '@/lib/cosmic'

// Get all transactions with merchant details
const transactions = await cosmic.objects
  .find({ type: 'transactions' })
  .depth(1) // Include merchant object details
```

### Creating Fraud Alerts
```typescript
// Create a new fraud alert
await cosmic.objects.insertOne({
  type: 'fraud-alerts',
  title: 'High Risk Transaction Alert',
  metadata: {
    alert_type: { key: 'unusual_amount', value: 'Unusual Amount' },
    severity: { key: 'high', value: 'High' },
    investigation_status: { key: 'open', value: 'Open' },
    ml_confidence: 0.92
  }
})
```

### Updating Investigation Status
```typescript
// Update fraud alert investigation status
await cosmic.objects.updateOne(alertId, {
  metadata: {
    investigation_status: { key: 'resolved', value: 'Resolved' }
  }
})
```

## 🎯 Cosmic CMS Integration

This app leverages three main content types from your Cosmic bucket:

### Transactions
- Transaction ID, Amount, Currency
- Merchant relationship (object metafield)
- Risk score and fraud status
- Location and card details

### Merchants
- Merchant name and ID
- Category (Retail, Restaurant, Gas Station, etc.)
- Risk level assessment

### Fraud Alerts
- Alert type and severity level
- Related transaction (object metafield)
- Investigation status tracking
- ML confidence scoring

The app automatically syncs with your Cosmic data and provides real-time updates when new transactions or alerts are added through the CMS.

## 🚀 Deployment Options

### Deploy to Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Deploy to Netlify
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

Remember to add your environment variables in your deployment platform's settings.

<!-- README_END -->