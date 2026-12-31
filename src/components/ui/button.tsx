import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
const styles = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl transition-colors font-medium focus-visible:outline-2 disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "primary px-4 py-2.5",
        outline: "outline-btn px-4 py-2.5",
        ghost: "ghost p-2",
        link: "link",
      },
      size: { default: "", icon: "size-10 rounded-full" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof styles> & { asChild?: boolean };
export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ asChild, variant, size, className, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={twMerge(styles({ variant, size }), className)}
        {...props}
      />
    );
  },
);
