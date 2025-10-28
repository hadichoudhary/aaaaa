import { Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { Link } from "wouter";

export function CreditBadge() {
  const { user } = useAuth();
  const credits = user?.credits || 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2" data-testid="button-credits">
          <Coins className="h-4 w-4" />
          <Badge variant="secondary" className="font-mono">
            {credits.toLocaleString()}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Credit Balance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="p-2 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Available:</span>
            <span className="font-mono font-medium">{credits.toLocaleString()}</span>
          </div>
        </div>
        <DropdownMenuSeparator />
        <Link href="/billing">
          <DropdownMenuItem data-testid="button-buy-credits">
            Purchase More Credits
          </DropdownMenuItem>
        </Link>
        <Link href="/logs">
          <DropdownMenuItem data-testid="link-view-usage">
            View Usage History
          </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
