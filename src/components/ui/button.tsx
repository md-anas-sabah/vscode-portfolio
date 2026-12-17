import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-accent text-accent-foreground shadow-sm hover:bg-accent-strong hover:shadow",
        outline:
          "border border-border-strong bg-surface text-foreground hover:border-accent hover:text-accent",
        secondary:
          "bg-surface-muted text-foreground hover:bg-accent-soft hover:text-accent",
        ghost: "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
        link: "h-auto px-0 text-accent underline-offset-4 hover:underline",
        danger:
          "bg-danger/10 text-danger border border-danger/25 hover:bg-danger/15",
      },
      size: {
        default: "h-9 px-3.5 [&_svg]:size-4",
        sm: "h-7.5 px-3 text-xs [&_svg]:size-3.5",
        xs: "h-6.5 px-2.5 text-[11px] [&_svg]:size-3",
        lg: "h-10 px-5 [&_svg]:size-4",
        icon: "size-8 [&_svg]:size-4",
        "icon-sm": "size-7 [&_svg]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
