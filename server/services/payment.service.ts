/**
 * Payment Service - Razorpay UPI Integration
 * 
 * TO ADD YOUR RAZORPAY CREDENTIALS:
 * 1. Sign up at https://razorpay.com/
 * 2. Get your API keys from Dashboard > Settings > API Keys
 * 3. Add these to your .env file:
 *    RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
 *    RAZORPAY_KEY_SECRET=your_secret_key_here
 *    RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
 * 
 * For UPI payments, Razorpay automatically handles:
 * - UPI QR code generation
 * - UPI collect requests
 * - Payment verification
 * - Webhook notifications
 */

import crypto from "crypto";

interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

interface PaymentVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export class PaymentService {
  private keyId: string;
  private keySecret: string;
  private webhookSecret: string;
  private razorpayClient: any;

  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID || "";
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

    // Initialize Razorpay client if credentials are provided
    if (this.isConfigured()) {
      try {
        // Dynamically import Razorpay only if configured
        const Razorpay = require("razorpay");
        this.razorpayClient = new Razorpay({
          key_id: this.keyId,
          key_secret: this.keySecret,
        });
      } catch (error) {
        console.warn("Razorpay package not installed. Install with: npm install razorpay");
        this.razorpayClient = null;
      }
    }
  }

  // Check if payment service is configured
  isConfigured(): boolean {
    return !!(this.keyId && this.keySecret);
  }

  // Get publishable key for frontend (safe to expose)
  getPublishableKey(): string {
    return this.keyId;
  }

  // Create order for subscription payment
  async createSubscriptionOrder(amount: number, userId: string, planId: string): Promise<RazorpayOrder> {
    if (!this.isConfigured() || !this.razorpayClient) {
      console.warn("⚠️ Razorpay not configured - using DEMO mode. Add credentials to .env for real payments");
      // Return mock order for demo/development
      return {
        id: `order_demo_${Date.now()}`,
        amount: amount * 100,
        currency: "INR",
        receipt: `sub_${userId}_${planId}_${Date.now()}`,
      };
    }

    // Real Razorpay order creation
    const options = {
      amount: amount * 100, // amount in paise (₹100 = 10000 paise)
      currency: "INR",
      receipt: `sub_${userId}_${planId}_${Date.now()}`,
      notes: {
        userId,
        planId,
        type: "subscription",
      },
    };

    try {
      const order = await this.razorpayClient.orders.create(options);
      return order;
    } catch (error: any) {
      console.error("Razorpay order creation failed:", error);
      throw new Error(`Payment order creation failed: ${error.message}`);
    }
  }

  // Create order for credit purchase
  async createCreditOrder(amount: number, credits: number, userId: string): Promise<RazorpayOrder> {
    if (!this.isConfigured() || !this.razorpayClient) {
      console.warn("⚠️ Razorpay not configured - using DEMO mode");
      return {
        id: `order_demo_${Date.now()}`,
        amount: amount * 100,
        currency: "INR",
        receipt: `credits_${userId}_${Date.now()}`,
      };
    }

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `credits_${userId}_${Date.now()}`,
      notes: {
        userId,
        credits,
        type: "credit_purchase",
      },
    };

    try {
      const order = await this.razorpayClient.orders.create(options);
      return order;
    } catch (error: any) {
      console.error("Razorpay order creation failed:", error);
      throw new Error(`Payment order creation failed: ${error.message}`);
    }
  }

  // Verify payment signature (CRITICAL FOR SECURITY!)
  async verifyPayment(verification: PaymentVerification): Promise<boolean> {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = verification;

    if (!this.isConfigured()) {
      console.warn("⚠️ SECURITY WARNING: Payment verification skipped - Razorpay not configured");
      console.warn("⚠️ In DEMO mode, all payments are accepted. DO NOT use in production!");
      return true; // Demo mode - accept all
    }

    if (!this.keySecret) {
      throw new Error("Cannot verify payment: RAZORPAY_KEY_SECRET not configured");
    }

    try {
      // Generate expected signature
      const text = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", this.keySecret)
        .update(text)
        .digest("hex");

      // Constant-time comparison to prevent timing attacks
      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(razorpay_signature)
      );
    } catch (error: any) {
      console.error("Payment verification error:", error);
      return false;
    }
  }

  // Verify webhook signature (CRITICAL FOR SECURITY!)
  async verifyWebhook(payload: string, signature: string): Promise<boolean> {
    if (!this.webhookSecret) {
      console.warn("⚠️ SECURITY WARNING: Webhook verification skipped - secret not configured");
      return true; // Demo mode
    }

    try {
      const expectedSignature = crypto
        .createHmac("sha256", this.webhookSecret)
        .update(payload)
        .digest("hex");

      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(signature)
      );
    } catch (error: any) {
      console.error("Webhook verification error:", error);
      return false;
    }
  }

  // Fetch payment details from Razorpay (for manual verification)
  async fetchPayment(paymentId: string): Promise<any> {
    if (!this.razorpayClient) {
      throw new Error("Razorpay not configured");
    }

    try {
      return await this.razorpayClient.payments.fetch(paymentId);
    } catch (error: any) {
      console.error("Failed to fetch payment:", error);
      throw error;
    }
  }

  // Manual UPI payment verification (for QR code/VPA payments)
  async manualUpiVerification(upiTransactionId: string, amount: number): Promise<boolean> {
    // This requires manual verification or integration with your bank's API
    // For now, log for manual review
    console.log(`⚠️ Manual UPI verification requested:`);
    console.log(`   Transaction ID: ${upiTransactionId}`);
    console.log(`   Amount: ₹${amount}`);
    console.log(`   Action: Admin must verify this payment in Razorpay dashboard`);
    
    // Return false by default - admin must manually approve
    return false;
  }
}

export const paymentService = new PaymentService();
