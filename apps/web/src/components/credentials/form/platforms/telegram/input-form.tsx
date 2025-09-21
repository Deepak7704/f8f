import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function TelegramCredentialForm() {
  const { formData, updateFormField } = useCredentialFormStore();

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="botToken">Bot Token</Label>
        <Input
          id="botToken"
          type="password"
          placeholder="Enter your Telegram bot token"
          value={formData.botToken || ""}
          onChange={(e) => updateFormField("botToken", e.target.value)}
          required
        />
        <p className="text-sm text-muted-foreground mt-1">
          Get your bot token from @BotFather on Telegram
        </p>
      </div>
    </div>
  );
}
