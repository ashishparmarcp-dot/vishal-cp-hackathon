"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareLinkButton() {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast.success("Link copied");
        } catch {
          toast.error("Could not copy");
        }
      }}
    >
      Share link
    </Button>
  );
}
