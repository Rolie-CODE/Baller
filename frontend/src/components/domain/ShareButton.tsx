import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";

export function ShareButton({ title, text, path, ...props }: { title: string; text?: string; path?: string } & Omit<ButtonProps, "onClick">) {
  async function share() {
    const url = new URL(path ?? window.location.pathname, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied. Send it to a coach or a teammate.");
    } catch {
      toast.error("Couldn't copy the link. You can copy it from the address bar.");
    }
  }
  return (
    <Button variant="outline" onClick={share} {...props}>
      <Share2 className="h-4 w-4" aria-hidden />
      Share
    </Button>
  );
}
