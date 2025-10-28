import { 
  type User, type InsertUser,
  type Plan, type InsertPlan,
  type Subscription, type InsertSubscription,
  type CreditPurchase, type InsertCreditPurchase,
  type CreditLedger, type InsertCreditLedger,
  type Workflow, type InsertWorkflow,
  type WorkflowRun, type InsertWorkflowRun,
  type Connector, type InsertConnector,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(userId: string, credits: number): Promise<User | undefined>;
  
  // Plans
  getAllPlans(): Promise<Plan[]>;
  getPlan(id: string): Promise<Plan | undefined>;
  createPlan(plan: InsertPlan): Promise<Plan>;
  
  // Subscriptions
  getSubscriptionByUserId(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, data: Partial<Subscription>): Promise<Subscription | undefined>;
  
  // Credit Purchases
  createCreditPurchase(purchase: InsertCreditPurchase): Promise<CreditPurchase>;
  getCreditPurchase(id: string): Promise<CreditPurchase | undefined>;
  updateCreditPurchase(id: string, data: Partial<CreditPurchase>): Promise<CreditPurchase | undefined>;
  getUserCreditPurchases(userId: string): Promise<CreditPurchase[]>;
  
  // Credit Ledger
  createLedgerEntry(entry: InsertCreditLedger): Promise<CreditLedger>;
  getUserLedger(userId: string): Promise<CreditLedger[]>;
  updateLedgerEntry(id: string, data: Partial<CreditLedger>): Promise<CreditLedger | undefined>;
  
  // Workflows
  getWorkflow(id: string): Promise<Workflow | undefined>;
  getUserWorkflows(userId: string): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: string, data: Partial<Workflow>): Promise<Workflow | undefined>;
  deleteWorkflow(id: string): Promise<boolean>;
  
  // Workflow Runs
  getWorkflowRun(id: string): Promise<WorkflowRun | undefined>;
  getWorkflowRuns(workflowId: string): Promise<WorkflowRun[]>;
  getUserWorkflowRuns(userId: string): Promise<WorkflowRun[]>;
  createWorkflowRun(run: InsertWorkflowRun): Promise<WorkflowRun>;
  updateWorkflowRun(id: string, data: Partial<WorkflowRun>): Promise<WorkflowRun | undefined>;
  
  // Connectors
  getConnector(id: string): Promise<Connector | undefined>;
  getUserConnectors(userId: string): Promise<Connector[]>;
  getUserConnectorByPlatform(userId: string, platform: string): Promise<Connector | undefined>;
  createConnector(connector: InsertConnector): Promise<Connector>;
  updateConnector(id: string, data: Partial<Connector>): Promise<Connector | undefined>;
  deleteConnector(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private plans: Map<string, Plan>;
  private subscriptions: Map<string, Subscription>;
  private creditPurchases: Map<string, CreditPurchase>;
  private creditLedger: Map<string, CreditLedger>;
  private workflows: Map<string, Workflow>;
  private workflowRuns: Map<string, WorkflowRun>;
  private connectors: Map<string, Connector>;

  constructor() {
    this.users = new Map();
    this.plans = new Map();
    this.subscriptions = new Map();
    this.creditPurchases = new Map();
    this.creditLedger = new Map();
    this.workflows = new Map();
    this.workflowRuns = new Map();
    this.connectors = new Map();
    
    this.seedDefaultPlans();
  }

  private seedDefaultPlans() {
    const plans: Plan[] = [
      {
        id: "plan-1",
        name: "Starter",
        price: 1900,
        credits: 1000,
        maxWorkflows: 5,
        features: ["5 Workflows", "Basic AI", "Email Support"],
        active: true,
      },
      {
        id: "plan-2",
        name: "Professional",
        price: 4900,
        credits: 5000,
        maxWorkflows: 20,
        features: ["20 Workflows", "Advanced AI", "Priority Support", "Custom Integrations"],
        active: true,
      },
      {
        id: "plan-3",
        name: "Enterprise",
        price: 9900,
        credits: 15000,
        maxWorkflows: -1,
        features: ["Unlimited Workflows", "Premium AI", "24/7 Support", "Custom Development"],
        active: true,
      },
    ];
    
    plans.forEach(plan => this.plans.set(plan.id, plan));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      name: insertUser.name || null,
      id,
      role: "user",
      credits: 1000,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserCredits(userId: string, credits: number): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updated = { ...user, credits };
    this.users.set(userId, updated);
    return updated;
  }

  // Plans
  async getAllPlans(): Promise<Plan[]> {
    return Array.from(this.plans.values()).filter(p => p.active);
  }

  async getPlan(id: string): Promise<Plan | undefined> {
    return this.plans.get(id);
  }

  async createPlan(insertPlan: InsertPlan): Promise<Plan> {
    const id = randomUUID();
    const plan: Plan = { ...insertPlan, id, active: insertPlan.active ?? true };
    this.plans.set(id, plan);
    return plan;
  }

  // Subscriptions
  async getSubscriptionByUserId(userId: string): Promise<Subscription | undefined> {
    return Array.from(this.subscriptions.values())
      .find(sub => sub.userId === userId && sub.status === "active");
  }

  async createSubscription(insertSubscription: InsertSubscription): Promise<Subscription> {
    const id = randomUUID();
    const subscription: Subscription = { 
      ...insertSubscription,
      status: insertSubscription.status || "active",
      razorpaySubscriptionId: insertSubscription.razorpaySubscriptionId || null,
      endDate: insertSubscription.endDate || null,
      autoRenew: insertSubscription.autoRenew ?? true,
      id,
      startDate: new Date(),
    };
    this.subscriptions.set(id, subscription);
    return subscription;
  }

  async updateSubscription(id: string, data: Partial<Subscription>): Promise<Subscription | undefined> {
    const subscription = this.subscriptions.get(id);
    if (!subscription) return undefined;
    
    const updated = { ...subscription, ...data };
    this.subscriptions.set(id, updated);
    return updated;
  }

  // Credit Purchases
  async createCreditPurchase(insertPurchase: InsertCreditPurchase): Promise<CreditPurchase> {
    const id = randomUUID();
    const purchase: CreditPurchase = { 
      ...insertPurchase,
      status: insertPurchase.status || "pending",
      razorpayOrderId: insertPurchase.razorpayOrderId || null,
      razorpayPaymentId: insertPurchase.razorpayPaymentId || null,
      upiTransactionId: insertPurchase.upiTransactionId || null,
      id,
      createdAt: new Date(),
    };
    this.creditPurchases.set(id, purchase);
    return purchase;
  }

  async getCreditPurchase(id: string): Promise<CreditPurchase | undefined> {
    return this.creditPurchases.get(id);
  }

  async updateCreditPurchase(id: string, data: Partial<CreditPurchase>): Promise<CreditPurchase | undefined> {
    const purchase = this.creditPurchases.get(id);
    if (!purchase) return undefined;
    
    const updated = { ...purchase, ...data };
    this.creditPurchases.set(id, updated);
    return updated;
  }

  async getUserCreditPurchases(userId: string): Promise<CreditPurchase[]> {
    return Array.from(this.creditPurchases.values())
      .filter(p => p.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Credit Ledger
  async createLedgerEntry(insertEntry: InsertCreditLedger): Promise<CreditLedger> {
    const id = randomUUID();
    const entry: CreditLedger = { 
      ...insertEntry,
      status: insertEntry.status || "pending",
      workflowRunId: insertEntry.workflowRunId || null,
      description: insertEntry.description || null,
      id,
      createdAt: new Date(),
    };
    this.creditLedger.set(id, entry);
    return entry;
  }

  async getUserLedger(userId: string): Promise<CreditLedger[]> {
    return Array.from(this.creditLedger.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateLedgerEntry(id: string, data: Partial<CreditLedger>): Promise<CreditLedger | undefined> {
    const entry = this.creditLedger.get(id);
    if (!entry) return undefined;
    
    const updated = { ...entry, ...data };
    this.creditLedger.set(id, updated);
    return updated;
  }

  // Workflows
  async getWorkflow(id: string): Promise<Workflow | undefined> {
    return this.workflows.get(id);
  }

  async getUserWorkflows(userId: string): Promise<Workflow[]> {
    return Array.from(this.workflows.values())
      .filter(w => w.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async createWorkflow(insertWorkflow: InsertWorkflow): Promise<Workflow> {
    const id = randomUUID();
    const now = new Date();
    const workflow: Workflow = { 
      ...insertWorkflow,
      status: insertWorkflow.status || "draft",
      description: insertWorkflow.description || null,
      schedule: insertWorkflow.schedule || null,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.workflows.set(id, workflow);
    return workflow;
  }

  async updateWorkflow(id: string, data: Partial<Workflow>): Promise<Workflow | undefined> {
    const workflow = this.workflows.get(id);
    if (!workflow) return undefined;
    
    const updated = { ...workflow, ...data, updatedAt: new Date() };
    this.workflows.set(id, updated);
    return updated;
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    return this.workflows.delete(id);
  }

  // Workflow Runs
  async getWorkflowRun(id: string): Promise<WorkflowRun | undefined> {
    return this.workflowRuns.get(id);
  }

  async getWorkflowRuns(workflowId: string): Promise<WorkflowRun[]> {
    return Array.from(this.workflowRuns.values())
      .filter(run => run.workflowId === workflowId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }

  async getUserWorkflowRuns(userId: string): Promise<WorkflowRun[]> {
    return Array.from(this.workflowRuns.values())
      .filter(run => run.userId === userId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }

  async createWorkflowRun(insertRun: InsertWorkflowRun): Promise<WorkflowRun> {
    const id = randomUUID();
    const run: WorkflowRun = { 
      ...insertRun,
      status: insertRun.status || "running",
      creditsUsed: insertRun.creditsUsed ?? 0,
      completedAt: insertRun.completedAt || null,
      duration: insertRun.duration || null,
      error: insertRun.error || null,
      logs: insertRun.logs || null,
      id,
      startedAt: new Date(),
    };
    this.workflowRuns.set(id, run);
    return run;
  }

  async updateWorkflowRun(id: string, data: Partial<WorkflowRun>): Promise<WorkflowRun | undefined> {
    const run = this.workflowRuns.get(id);
    if (!run) return undefined;
    
    const updated = { ...run, ...data };
    this.workflowRuns.set(id, updated);
    return updated;
  }

  // Connectors
  async getConnector(id: string): Promise<Connector | undefined> {
    return this.connectors.get(id);
  }

  async getUserConnectors(userId: string): Promise<Connector[]> {
    return Array.from(this.connectors.values())
      .filter(c => c.userId === userId);
  }

  async getUserConnectorByPlatform(userId: string, platform: string): Promise<Connector | undefined> {
    return Array.from(this.connectors.values())
      .find(c => c.userId === userId && c.platform === platform && c.status === "connected");
  }

  async createConnector(insertConnector: InsertConnector): Promise<Connector> {
    const id = randomUUID();
    const connector: Connector = { 
      ...insertConnector,
      status: insertConnector.status || "connected",
      accountName: insertConnector.accountName || null,
      accessToken: insertConnector.accessToken || null,
      refreshToken: insertConnector.refreshToken || null,
      tokenExpiry: insertConnector.tokenExpiry || null,
      metadata: insertConnector.metadata || null,
      id,
      createdAt: new Date(),
    };
    this.connectors.set(id, connector);
    return connector;
  }

  async updateConnector(id: string, data: Partial<Connector>): Promise<Connector | undefined> {
    const connector = this.connectors.get(id);
    if (!connector) return undefined;
    
    const updated = { ...connector, ...data };
    this.connectors.set(id, updated);
    return updated;
  }

  async deleteConnector(id: string): Promise<boolean> {
    return this.connectors.delete(id);
  }
}

export const storage = new MemStorage();
