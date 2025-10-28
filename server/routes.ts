import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { paymentService } from "./services/payment.service";
import { creditService } from "./services/credit.service";
import { authenticateToken, generateToken, type AuthRequest } from "./middleware/auth.middleware";
import bcrypt from "bcryptjs";
import { insertUserSchema, insertWorkflowSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ 
      status: "ok", 
      payment: paymentService.isConfigured() ? "configured" : "demo_mode" 
    });
  });

  // ==================== AUTH ROUTES ====================

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        return res.status(400).json({ error: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken(user.id, user.role);

      res.json({
        user: { id: user.id, email: user.email, name: user.name, username: user.username },
        token,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken(user.id, user.role);

      res.json({
        user: { id: user.id, email: user.email, name: user.name, username: user.username, credits: user.credits },
        token,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        credits: user.credits,
        role: user.role,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== BILLING ROUTES ====================

  // Get all subscription plans
  app.get("/api/billing/plans", async (_req, res) => {
    try {
      const plans = await storage.getAllPlans();
      res.json(plans);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create payment order for subscription
  app.post("/api/billing/subscription/checkout", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { planId } = req.body;
      const userId = req.userId!;

      const plan = await storage.getPlan(planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }

      // Create Razorpay order
      const order = await paymentService.createSubscriptionOrder(plan.price, userId, planId);

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: paymentService.getPublishableKey(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Verify and activate subscription
  app.post("/api/billing/subscription/verify", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;
      const userId = req.userId!;

      // Verify payment
      const isValid = await paymentService.verifyPayment({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      });

      if (!isValid) {
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      const plan = await storage.getPlan(planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }

      // Cancel existing subscription
      const existing = await storage.getSubscriptionByUserId(userId);
      if (existing) {
        await storage.updateSubscription(existing.id, { status: "cancelled" });
      }

      // Create new subscription
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      await storage.createSubscription({
        userId,
        planId,
        status: "active",
        razorpaySubscriptionId: razorpay_payment_id,
        endDate,
        autoRenew: true,
      });

      // Add credits to user
      await creditService.addCredits(userId, plan.credits);

      res.json({ success: true, message: "Subscription activated" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create order for credit purchase
  app.post("/api/credits/purchase", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { credits, amount } = req.body;
      const userId = req.userId!;

      // Create Razorpay order
      const order = await paymentService.createCreditOrder(amount, credits, userId);

      // Create purchase record
      const purchase = await storage.createCreditPurchase({
        userId,
        amount,
        credits,
        razorpayOrderId: order.id,
        status: "pending",
      });

      res.json({
        purchaseId: purchase.id,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: paymentService.getPublishableKey(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Verify credit purchase
  app.post("/api/credits/verify", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { purchaseId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const userId = req.userId!;

      const purchase = await storage.getCreditPurchase(purchaseId);
      if (!purchase || purchase.userId !== userId) {
        return res.status(404).json({ error: "Purchase not found" });
      }

      // Verify payment
      const isValid = await paymentService.verifyPayment({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      });

      if (!isValid) {
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      // Update purchase
      await storage.updateCreditPurchase(purchaseId, {
        status: "completed",
        razorpayPaymentId: razorpay_payment_id,
      });

      // Add credits
      await creditService.addCredits(userId, purchase.credits, purchaseId);

      res.json({ success: true, credits: purchase.credits });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get credit balance and history
  app.get("/api/credits", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const balance = await creditService.getBalance(userId);
      const ledger = await storage.getUserLedger(userId);
      const purchases = await storage.getUserCreditPurchases(userId);

      res.json({ balance, history: ledger, purchases });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== WORKFLOW ROUTES ====================

  // Get user workflows
  app.get("/api/workflows", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflows = await storage.getUserWorkflows(req.userId!);
      res.json(workflows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single workflow
  app.get("/api/workflows/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow || workflow.userId !== req.userId) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json(workflow);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create workflow
  app.post("/api/workflows", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const data = insertWorkflowSchema.parse({
        ...req.body,
        userId: req.userId,
      });

      const workflow = await storage.createWorkflow(data);
      res.json(workflow);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update workflow
  app.patch("/api/workflows/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow || workflow.userId !== req.userId) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      const updated = await storage.updateWorkflow(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete workflow
  app.delete("/api/workflows/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow || workflow.userId !== req.userId) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      await storage.deleteWorkflow(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Run workflow
  app.post("/api/workflows/:id/run", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow || workflow.userId !== req.userId) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      const userId = req.userId!;
      const nodes = workflow.nodes as any[];
      
      // Calculate cost
      const cost = creditService.calculateWorkflowCost(nodes);

      // Check credits
      const hasCredits = await creditService.hasCredits(userId, cost);
      if (!hasCredits) {
        return res.status(402).json({ error: "Insufficient credits" });
      }

      // Create workflow run
      const run = await storage.createWorkflowRun({
        workflowId: workflow.id,
        userId,
        status: "running",
        creditsUsed: 0,
      });

      // Reserve credits
      await creditService.reserveCredits(userId, run.id, cost);

      // TODO: Execute workflow asynchronously using BullMQ
      // For now, simulate execution
      setTimeout(async () => {
        await storage.updateWorkflowRun(run.id, {
          status: "success",
          creditsUsed: cost,
          completedAt: new Date(),
          duration: 2000,
        });
        await creditService.commitCredits(userId, run.id, cost);
      }, 2000);

      res.json({ runId: run.id, status: "running", estimatedCost: cost });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get workflow runs
  app.get("/api/workflows/:id/runs", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflow = await storage.getWorkflow(req.params.id);
      if (!workflow || workflow.userId !== req.userId) {
        return res.status(404).json({ error: "Workflow not found" });
      }

      const runs = await storage.getWorkflowRuns(req.params.id);
      res.json(runs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== LOGS ROUTES ====================

  app.get("/api/logs", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const runs = await storage.getUserWorkflowRuns(req.userId!);
      res.json(runs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== CONNECTORS ROUTES ====================

  app.get("/api/connectors", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const connectors = await storage.getUserConnectors(req.userId!);
      res.json(connectors);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/connectors", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const connector = await storage.createConnector({
        ...req.body,
        userId: req.userId,
      });
      res.json(connector);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/connectors/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const connector = await storage.getConnector(req.params.id);
      if (!connector || connector.userId !== req.userId) {
        return res.status(404).json({ error: "Connector not found" });
      }

      await storage.deleteConnector(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
