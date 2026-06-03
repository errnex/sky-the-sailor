"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "icon";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md border font-medium outline-none disabled:cursor-not-allowed disabled:opacity-55",
          "focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2",
          variant === "primary" && "border-stone-900 bg-stone-900 text-white hover:bg-stone-800",
          variant === "secondary" && "border-stone-300 bg-white text-stone-900 hover:bg-stone-100",
          variant === "ghost" && "border-transparent bg-transparent text-stone-700 hover:bg-stone-200",
          variant === "danger" && "border-red-700 bg-red-700 text-white hover:bg-red-800",
          size === "sm" && "h-8 px-3 text-xs",
          size === "md" && "h-10 px-4 text-sm",
          size === "icon" && "h-9 w-9 p-0",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
