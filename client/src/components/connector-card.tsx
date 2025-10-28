import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import type { IconType } from "react-icons";

interface ConnectorCardProps {
  name: string;
  icon: IconType | React.ComponentType<any>;
  connected: boolean;
  accountName?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export function ConnectorCard({
  name,
  icon: Icon,
  connected,
  accountName,
  onConnect,
  onDisconnect,
}: ConnectorCardProps) {
  return (
    <Card data-testid={`card-connector-${name.toLowerCase()}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold">{name}</h3>
            {connected && accountName && (
              <p className="text-xs text-muted-foreground truncate">
                {accountName}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        {connected ? (
          <Badge variant="default" className="gap-1">
            <Check className="h-3 w-3" />
            Connected
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-1">
            <X className="h-3 w-3" />
            Not Connected
          </Badge>
        )}
      </CardContent>
      <CardFooter>
        {connected ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={onDisconnect}
            data-testid="button-disconnect"
          >
            Disconnect
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={onConnect}
            data-testid="button-connect"
          >
            Connect
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
