import { ConnectorCard } from "@/components/connector-card";
import { SiLinkedin, SiX, SiFacebook, SiInstagram } from "react-icons/si";
import { Globe } from "lucide-react";

export default function Connectors() {
  //todo: remove mock functionality
  const connectors = [
    {
      name: "LinkedIn",
      icon: SiLinkedin,
      connected: true,
      accountName: "@johndoe",
    },
    {
      name: "Twitter",
      icon: SiX,
      connected: true,
      accountName: "@john_doe",
    },
    {
      name: "Facebook",
      icon: SiFacebook,
      connected: false,
    },
    {
      name: "Instagram",
      icon: SiInstagram,
      connected: false,
    },
    {
      name: "HTTP/Webhook",
      icon: Globe,
      connected: true,
      accountName: "Custom API",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Connectors</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect your social media accounts and external services
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {connectors.map((connector) => (
          <ConnectorCard
            key={connector.name}
            {...connector}
            onConnect={() => console.log("Connecting to", connector.name)}
            onDisconnect={() => console.log("Disconnecting from", connector.name)}
          />
        ))}
      </div>
    </div>
  );
}
