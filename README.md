# AutoPostFlow - Social Media Automation Platform

A full-stack Make.com-style workflow automation SaaS for social media management with UPI payments, AI-powered content generation, and visual workflow builder.

## 🚀 Features

- **Visual Workflow Builder** - Drag-and-drop interface using React Flow
- **UPI Payments** - Integrated Razorpay for Indian payment methods
- **Credit System** - Reserve → Commit → Refund pattern for workflow execution
- **AI Integration** - Gemini & Perplexity for caption generation
- **Multi-Platform** - Support for LinkedIn, Twitter, Facebook, Instagram
- **Real-time Execution** - BullMQ queue system for async workflow processing
- **Comprehensive Logs** - Detailed execution tracking and monitoring

## 📋 Tech Stack

### Frontend
- React + Vite + TypeScript
- Wouter (routing)
- React Flow (workflow builder)
- Tailwind CSS + Shadcn UI
- React Query (data fetching)
- Axios (HTTP client)

### Backend
- Express.js + TypeScript
- In-memory storage (easily replaceable with PostgreSQL)
- JWT authentication
- Bcrypt (password hashing)
- BullMQ + Redis (job queue - optional)
- Razorpay (UPI payments)

## 🛠️ Installation

### Prerequisites
- Node.js 20+ 
- npm or yarn

### Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd autopostflow

# Install dependencies
npm install
```

### Step 2: Environment Configuration

**Copy the example environment file:**
```bash
cp .env.example .env
```

**Now open `.env` and add your credentials** (see sections below for where to get each one):

```env
# ==================== REQUIRED: Razorpay UPI Payment Setup ====================
# This is THE MOST IMPORTANT configuration for payments to work

# 1. Sign up at https://razorpay.com/
# 2. Go to Dashboard > Settings > API Keys
# 3. Generate Test/Live keys
# 4. Copy them here:

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx          # ← YOUR KEY HERE
RAZORPAY_KEY_SECRET=your_secret_key_here         # ← YOUR SECRET HERE  
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret      # ← YOUR WEBHOOK SECRET

# ==================== JWT Secret (REQUIRED) ====================
# Generate a random string for JWT tokens
# Run: openssl rand -hex 64

JWT_SECRET=your-super-secret-jwt-key-change-this  # ← YOUR SECRET HERE

# ==================== OPTIONAL: AI Services ====================
# For AI-powered caption generation

# Google Gemini - Get key at: https://ai.google.dev/
GEMINI_API_KEY=your_gemini_key_here              # ← OPTIONAL

# Perplexity - Get key at: https://www.perplexity.ai/settings/api  
PERPLEXITY_API_KEY=your_perplexity_key_here      # ← OPTIONAL

# ==================== OPTIONAL: Social Media OAuth ====================
# Only needed if you want to actually post to social media
# Create OAuth apps at each platform's developer portal

LINKEDIN_CLIENT_ID=your_linkedin_id
LINKEDIN_CLIENT_SECRET=your_linkedin_secret

TWITTER_CLIENT_ID=your_twitter_id
TWITTER_CLIENT_SECRET=your_twitter_secret

FACEBOOK_APP_ID=your_facebook_id
FACEBOOK_APP_SECRET=your_facebook_secret
```

### Step 3: Run the Application

```bash
# Start the development server
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 💳 Razorpay UPI Payment Setup (DETAILED)

### Why Razorpay?
Razorpay is the leading payment gateway in India with excellent UPI support. It automatically handles:
- UPI QR code generation
- UPI collect requests  
- Payment verification
- Webhook notifications
- Refunds

### Getting Your Razorpay Credentials

1. **Sign up** at https://razorpay.com/

2. **Get API Keys:**
   - Go to Dashboard → Settings → API Keys
   - Click "Generate Test Key" (for development)
   - You'll get:
     - `Key ID` (starts with `rzp_test_`)
     - `Key Secret` (keep this secret!)

3. **Get Webhook Secret:**
   - Go to Dashboard → Settings → Webhooks
   - Click "Add New Webhook"
   - Add your webhook URL: `http://your-domain.com/api/webhooks/razorpay`
   - Select events: `payment.captured`, `payment.failed`
   - Copy the `Webhook Secret`

4. **Add to `.env` file:**
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your_actual_secret_key
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

5. **Switch to Live Mode (Production):**
   - Complete KYC verification on Razorpay
   - Generate "Live Keys" instead of Test Keys
   - Replace `rzp_test_` keys with `rzp_live_` keys

### UPI Payment Flow

1. User selects a subscription plan or credit pack
2. Frontend calls backend to create Razorpay order
3. Razorpay checkout modal opens with UPI options:
   - Scan QR code with any UPI app
   - Enter UPI ID manually
   - Select saved UPI payment methods
4. User completes payment in their UPI app
5. Razorpay verifies payment and sends webhook
6. Backend grants credits/activates subscription

### Testing UPI Payments

Razorpay provides test UPI IDs for development:
- Success: `success@razorpay`
- Failure: `failure@razorpay`

## 🔑 AI Integration Setup (Optional)

### Google Gemini

1. Go to https://ai.google.dev/
2. Click "Get API Key"
3. Create/select a project
4. Generate API key
5. Add to `.env`:
   ```env
   GEMINI_API_KEY=your_key_here
   ```

### Perplexity

1. Go to https://www.perplexity.ai/settings/api
2. Generate API key
3. Add to `.env`:
   ```env
   PERPLEXITY_API_KEY=your_key_here
   ```

## 🔗 Social Media OAuth Setup (Optional)

### LinkedIn

1. Go to https://www.linkedin.com/developers/apps
2. Create new app
3. Add redirect URI: `http://localhost:5173/oauth/callback/linkedin`
4. Get Client ID and Client Secret
5. Add to `.env`

### Twitter/X

1. Go to https://developer.twitter.com/
2. Create project and app
3. Enable OAuth 2.0
4. Add redirect URI: `http://localhost:5173/oauth/callback/twitter`
5. Get Client ID and Client Secret
6. Add to `.env`

### Facebook & Instagram

1. Go to https://developers.facebook.com/
2. Create app
3. Add Facebook Login product
4. Configure redirect URI
5. Add to `.env`

## 📊 Credit System Explanation

### How Credits Work

- **Starting Balance**: 1,000 free credits on signup
- **Workflow Cost**: Calculated based on nodes:
  - Base cost: 1 credit
  - AI nodes: +5 credits
  - Social post nodes: +2 credits
  - Other nodes: +1 credit each

### Reserve → Commit → Refund Pattern

1. **Reserve**: Credits are held before workflow execution
2. **Commit**: Credits are deducted after successful execution
3. **Refund**: Unused credits returned if workflow fails

Example:
```
Workflow has 3 AI nodes + 2 post nodes = 21 credits

1. Reserve 21 credits (balance: 979)
2. Run workflow successfully
3. Commit 21 credits (final balance: 979)

If workflow fails:
3. Refund 21 credits (balance: 1000)
```

### Purchasing Credits

UPI payment packs available:
- 1,000 credits = ₹100
- 5,000 credits = ₹450
- 10,000 credits = ₹850

## 🎯 API Endpoints

### Authentication
```
POST /api/auth/signup       - Create new account
POST /api/auth/login        - Login with email/password
GET  /api/auth/me          - Get current user info
```

### Billing & Credits
```
GET  /api/billing/plans                      - Get subscription plans
POST /api/billing/subscription/checkout      - Create subscription order
POST /api/billing/subscription/verify        - Verify and activate subscription

GET  /api/credits                           - Get credit balance & history
POST /api/credits/purchase                  - Create credit purchase order
POST /api/credits/verify                    - Verify credit purchase
```

### Workflows
```
GET    /api/workflows           - Get user workflows
POST   /api/workflows           - Create new workflow
GET    /api/workflows/:id       - Get workflow by ID
PATCH  /api/workflows/:id       - Update workflow
DELETE /api/workflows/:id       - Delete workflow
POST   /api/workflows/:id/run   - Execute workflow
GET    /api/workflows/:id/runs  - Get execution history
```

### Logs
```
GET /api/logs                   - Get all execution logs
```

### Connectors
```
GET    /api/connectors          - Get user's connected platforms
POST   /api/connectors          - Add new connector
DELETE /api/connectors/:id      - Remove connector
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - It's in .gitignore
2. **Use environment variables** for all secrets
3. **Enable Razorpay webhook signature verification** in production
4. **Use HTTPS in production** for all API calls
5. **Rotate JWT secrets regularly**
6. **Enable rate limiting** on authentication endpoints

## 📁 Project Structure

```
autopostflow/
├── client/                    # Frontend React app
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── lib/             # API client & utilities
│   │   └── App.tsx          # Main app component
│   └── index.html
│
├── server/                   # Backend Express app
│   ├── middleware/          # Auth, validation, etc.
│   ├── services/            # Business logic
│   │   ├── payment.service.ts    # Razorpay integration
│   │   └── credit.service.ts     # Credit management
│   ├── routes.ts            # API route definitions
│   └── storage.ts           # Data storage layer
│
├── shared/                  # Shared types & schemas
│   └── schema.ts           # Database models & Zod schemas
│
├── .env.example            # Environment template
└── README.md              # This file
```

## 🎨 Frontend Pages

- `/login` - User login
- `/signup` - User registration
- `/` - Dashboard with stats & activity
- `/workflows` - Workflow list
- `/workflows/editor` - Visual workflow builder
- `/scheduler` - Schedule workflows
- `/connectors` - Connect social media accounts
- `/billing` - Subscription plans & credit purchase
- `/logs` - Execution logs
- `/settings` - Account settings

## 🚦 Workflow Execution Flow

1. User creates workflow in visual editor
2. Saves nodes + edges configuration
3. Clicks "Run Workflow"
4. Backend calculates credit cost
5. Reserves credits from user balance
6. Queues workflow for execution (BullMQ - optional)
7. Executes nodes sequentially:
   - Trigger node
   - AI generation (if any)
   - HTTP calls
   - Social media posts
8. Commits credits on success / refunds on failure
9. Stores execution logs

## 🐛 Troubleshooting

### Payments not working?
- Check if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set correctly
- Verify you're using Test keys for development
- Check browser console for Razorpay script errors

### Can't login?
- Ensure JWT_SECRET is set in `.env`
- Check if backend is running on port 5000

### Workflow execution stuck?
- Check server logs for errors
- Verify credit balance is sufficient
- Check if AI API keys are configured (if using AI nodes)

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

This is a template project. Feel free to customize it for your needs!

---

**Need Help?**
- Razorpay Docs: https://razorpay.com/docs/
- React Flow Docs: https://reactflow.dev/
- Express Docs: https://expressjs.com/

**Built with ❤️ for the AutoPostFlow community**
