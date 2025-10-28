import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Coins, Zap, CreditCard } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { billing, credits as creditsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

// Declare Razorpay on window (loaded via script tag)
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function Billing() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  // Load Razorpay script
  useState(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setIsScriptLoaded(true);
    document.body.appendChild(script);
  });

  // Fetch subscription plans
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/billing/plans"],
  });

  const plans = plansData?.data || [];

  // Credit purchase packs (in Indian Rupees)
  const creditPacks = [
    { credits: 1000, amount: 100, popular: false },
    { credits: 5000, amount: 450, popular: true, savings: "10% off" },
    { credits: 10000, amount: 850, popular: false, savings: "15% off" },
  ];

  // Purchase credits mutation
  const purchaseCreditsMutation = useMutation({
    mutationFn: async (pack: { credits: number; amount: number }) => {
      const response = await creditsApi.purchaseCredits(pack);
      return response.data;
    },
    onSuccess: (data) => {
      const { purchaseId, order } = data;
      
      if (!isScriptLoaded) {
        toast({
          title: "Payment system loading",
          description: "Please wait a moment and try again",
          variant: "destructive",
        });
        return;
      }

      const options = {
        key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "AutoPostFlow",
        description: `Purchase ${order.credits} credits`,
        order_id: order.id,
        handler: async (response: any) => {
          try {
            await creditsApi.verifyPurchase({
              purchaseId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            await refreshUser();
            
            toast({
              title: "Purchase successful!",
              description: `${order.credits} credits have been added to your account`,
            });
          } catch (error) {
            toast({
              title: "Verification failed",
              description: "Payment could not be verified. Contact support if amount was deducted.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          email: user?.email,
          name: user?.name || user?.username,
        },
        theme: {
          color: "#000000",
        },
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: false,
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    },
    onError: () => {
      toast({
        title: "Purchase failed",
        description: "Could not initiate payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await billing.createSubscriptionCheckout(planId);
      return response.data;
    },
    onSuccess: (data) => {
      const { order, planId } = data;
      
      if (!isScriptLoaded) {
        toast({
          title: "Payment system loading",
          description: "Please wait a moment and try again",
          variant: "destructive",
        });
        return;
      }

      const options = {
        key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "AutoPostFlow",
        description: "Monthly Subscription",
        order_id: order.id,
        handler: async (response: any) => {
          try {
            await billing.verifySubscription({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId,
            });

            await refreshUser();
            
            toast({
              title: "Subscription activated!",
              description: "Your plan has been upgraded successfully",
            });
          } catch (error) {
            toast({
              title: "Verification failed",
              description: "Subscription could not be verified. Contact support if amount was deducted.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          email: user?.email,
          name: user?.name || user?.username,
        },
        theme: {
          color: "#000000",
        },
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: false,
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Could not initiate payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePurchaseCredits = (pack: { credits: number; amount: number }) => {
    purchaseCreditsMutation.mutate(pack);
  };

  const handleSubscribe = (planId: string) => {
    subscribeMutation.mutate(planId);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Billing & Credits</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Purchase credits or subscribe to a plan for your workflow automation
        </p>
      </div>

      {/* Credit Purchase Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Buy Credits</h2>
          <Badge variant="secondary" className="gap-1">
            <Coins className="h-3 w-3" />
            Current: {user?.credits.toLocaleString() || 0}
          </Badge>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3">
          {creditPacks.map((pack) => (
            <Card
              key={pack.credits}
              className={pack.popular ? "border-primary" : ""}
              data-testid={`card-credits-${pack.credits}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    {pack.credits.toLocaleString()} Credits
                  </CardTitle>
                  {pack.popular && <Badge>Popular</Badge>}
                </div>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">₹{pack.amount}</span>
                  {pack.savings && (
                    <Badge variant="secondary" className="ml-2">{pack.savings}</Badge>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Pay via UPI, Cards, or Net Banking
                </p>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => handlePurchaseCredits(pack)}
                  disabled={purchaseCreditsMutation.isPending}
                  data-testid={`button-buy-${pack.credits}`}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Purchase Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Subscription Plans Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Subscription Plans</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plansLoading ? (
            <div className="col-span-3 text-center py-8 text-muted-foreground">
              Loading plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="col-span-3">
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No subscription plans available. Purchase credits instead!
                </CardContent>
              </Card>
            </div>
          ) : (
            plans.map((plan: any) => (
              <Card
                key={plan.id}
                className={plan.popular ? "border-primary" : ""}
                data-testid={`card-plan-${plan.name.toLowerCase()}`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.popular && <Badge>Popular</Badge>}
                  </div>
                  <CardDescription>
                    <span className="text-3xl font-bold text-foreground">₹{plan.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">{plan.credits.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground">credits/month</span>
                  </div>
                  <ul className="space-y-2">
                    {(plan.features?.list || []).map((feature: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={subscribeMutation.isPending}
                    data-testid={`button-subscribe-${plan.name.toLowerCase()}`}
                  >
                    Subscribe Now
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Payment Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Methods</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">UPI Payment</p>
                <p className="text-sm text-muted-foreground">
                  Pay with any UPI app - GPay, PhonePe, Paytm
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Cards</p>
                <p className="text-sm text-muted-foreground">
                  Credit & Debit cards accepted
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Net Banking</p>
                <p className="text-sm text-muted-foreground">
                  All major Indian banks supported
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Note about Razorpay configuration */}
      {!import.meta.env.VITE_RAZORPAY_KEY_ID && (
        <Card className="border-yellow-500">
          <CardHeader>
            <CardTitle className="text-yellow-600">⚠️ Payment System Not Configured</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-2">
              To enable real payments, add your Razorpay API key to the <code className="bg-muted px-1 rounded">.env</code> file:
            </p>
            <pre className="bg-muted p-3 rounded text-xs">
              RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx{"\n"}
              RAZORPAY_KEY_SECRET=your_secret_key_here{"\n"}
              RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
            </pre>
            <p className="text-sm text-muted-foreground mt-2">
              Get your keys from <a href="https://razorpay.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">razorpay.com</a>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
