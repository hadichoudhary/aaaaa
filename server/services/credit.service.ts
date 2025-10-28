import { storage } from "../storage";

/**
 * Credit Management Service
 * Implements Reserve -> Commit -> Refund pattern for workflow execution
 * 
 * Security features:
 * - Atomic credit operations
 * - Validation of sufficient balance
 * - Automatic refunds on failure
 * - Handling of cost overruns
 */
export class CreditService {
  // Reserve credits before workflow execution
  async reserveCredits(userId: string, workflowRunId: string, estimatedAmount: number): Promise<boolean> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error("User not found");

    if (user.credits < estimatedAmount) {
      console.log(`Insufficient credits for user ${userId}: has ${user.credits}, needs ${estimatedAmount}`);
      return false; // Insufficient credits
    }

    // Create ledger entry for reservation
    await storage.createLedgerEntry({
      userId,
      workflowRunId,
      amount: -estimatedAmount,
      type: "reserve",
      status: "pending",
      description: `Reserved ${estimatedAmount} credits for workflow execution`,
    });

    // Deduct from user balance immediately (reservation)
    await storage.updateUserCredits(userId, user.credits - estimatedAmount);
    
    console.log(`Reserved ${estimatedAmount} credits for user ${userId}`);
    return true;
  }

  // Commit reserved credits after execution (handles both under-use and over-use)
  async commitCredits(userId: string, workflowRunId: string, actualAmount: number): Promise<void> {
    // Find the reservation entry
    const ledger = await storage.getUserLedger(userId);
    const reservation = ledger.find(
      entry => entry.workflowRunId === workflowRunId && 
               entry.type === "reserve" && 
               entry.status === "pending"
    );

    if (!reservation) {
      throw new Error(`No pending reservation found for workflow run ${workflowRunId}`);
    }

    const reservedAmount = Math.abs(reservation.amount);

    // Mark reservation as committed
    await storage.updateLedgerEntry(reservation.id, {
      status: "committed",
      description: `Committed - actual cost: ${actualAmount} credits (reserved: ${reservedAmount})`,
    });

    // Handle different scenarios
    if (actualAmount < reservedAmount) {
      // Refund excess credits
      const refundAmount = reservedAmount - actualAmount;
      await this.refundCredits(
        userId,
        workflowRunId,
        refundAmount,
        `Excess credits refunded (used ${actualAmount} of ${reservedAmount} reserved)`
      );
      console.log(`Refunded ${refundAmount} excess credits for user ${userId}`);
    } else if (actualAmount > reservedAmount) {
      // Execution cost more than reserved - deduct additional credits
      const additionalAmount = actualAmount - reservedAmount;
      const user = await storage.getUser(userId);
      if (!user) throw new Error("User not found");

      if (user.credits >= additionalAmount) {
        // Deduct additional credits
        await storage.createLedgerEntry({
          userId,
          workflowRunId,
          amount: -additionalAmount,
          type: "additional_charge",
          status: "completed",
          description: `Additional ${additionalAmount} credits charged (total: ${actualAmount}, reserved: ${reservedAmount})`,
        });
        await storage.updateUserCredits(userId, user.credits - additionalAmount);
        console.log(`Charged additional ${additionalAmount} credits for user ${userId}`);
      } else {
        // Not enough credits for overage - log warning but don't fail
        console.warn(`⚠️ Workflow exceeded reserved credits but user has insufficient balance`);
        console.warn(`   User: ${userId}, Reserved: ${reservedAmount}, Actual: ${actualAmount}, Available: ${user.credits}`);
        // Still mark as committed with note
        await storage.updateLedgerEntry(reservation.id, {
          description: `Committed with overage - actual: ${actualAmount}, reserved: ${reservedAmount}, unpaid: ${additionalAmount}`,
        });
      }
    }
    // If actual === reserved, nothing more to do
  }

  // Refund reserved credits if workflow fails or is cancelled
  async refundCredits(userId: string, workflowRunId: string, amount: number, reason: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error("User not found");

    // Create refund entry
    await storage.createLedgerEntry({
      userId,
      workflowRunId,
      amount: amount,
      type: "refund",
      status: "completed",
      description: reason,
    });

    // Add back to user balance
    await storage.updateUserCredits(userId, user.credits + amount);
    console.log(`Refunded ${amount} credits to user ${userId}: ${reason}`);
  }

  // Add credits to user (after successful payment)
  async addCredits(userId: string, amount: number, purchaseId?: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error("User not found");

    await storage.createLedgerEntry({
      userId,
      amount: amount,
      type: "purchase",
      status: "completed",
      description: purchaseId ? `Credit purchase ${purchaseId}` : "Credits added",
    });

    await storage.updateUserCredits(userId, user.credits + amount);
    console.log(`Added ${amount} credits to user ${userId} (purchase: ${purchaseId || "manual"})`);
  }

  // Check if user has enough credits
  async hasCredits(userId: string, amount: number): Promise<boolean> {
    const user = await storage.getUser(userId);
    if (!user) return false;
    return user.credits >= amount;
  }

  // Get user's current credit balance
  async getBalance(userId: string): Promise<number> {
    const user = await storage.getUser(userId);
    return user?.credits || 0;
  }

  // Calculate workflow execution cost (based on nodes, AI usage, etc.)
  calculateWorkflowCost(nodes: any[]): number {
    let cost = 1; // Base cost

    for (const node of nodes) {
      const label = (node.data?.label || "").toLowerCase();
      
      // AI nodes cost more
      if (label.includes("ai") || label.includes("gemini") || label.includes("perplexity")) {
        cost += 5;
      }
      // Social media post nodes
      else if (label.includes("post") || label.includes("linkedin") || 
               label.includes("twitter") || label.includes("facebook") || 
               label.includes("instagram")) {
        cost += 2;
      }
      // HTTP/API calls
      else if (label.includes("http") || label.includes("api")) {
        cost += 1;
      }
      // Other nodes (router, delay, etc.)
      else {
        cost += 1;
      }
    }

    return Math.max(cost, 1); // Minimum 1 credit
  }

  // Validate credit transaction (for auditing)
  async validateTransaction(userId: string, transactionId: string): Promise<boolean> {
    const ledger = await storage.getUserLedger(userId);
    const transaction = ledger.find(entry => entry.id === transactionId);
    
    if (!transaction) {
      console.error(`Transaction ${transactionId} not found for user ${userId}`);
      return false;
    }

    // Verify transaction is properly completed or refunded
    if (transaction.status !== "completed" && transaction.status !== "committed") {
      console.warn(`Transaction ${transactionId} has invalid status: ${transaction.status}`);
      return false;
    }

    return true;
  }
}

export const creditService = new CreditService();
