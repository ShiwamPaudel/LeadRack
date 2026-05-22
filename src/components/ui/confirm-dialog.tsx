"use client";

import { Button } from "./button";

export function ConfirmButton({
  children,
  message,
  action,
  variant = "destructive",
}: {
  children: React.ReactNode;
  message: string;
  action: () => void | Promise<void>;
  variant?: "destructive" | "outline" | "secondary";
}) {
  return (
    <Button
      type="button"
      variant={variant}
      onClick={() => {
        if (window.confirm(message)) void action();
      }}
    >
      {children}
    </Button>
  );
}
