import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
export function Dialog({
  title,
  children,
  close,
  wide = false,
  label,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  label: string;
}) {
  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && close()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="veil" />
        <DialogPrimitive.Content
          className={"dialog " + (wide ? "wide" : "")}
          aria-describedby={undefined}
        >
          <div className="dialoghead">
            <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="ghost p-2 rounded-full"
              aria-label={label}
            >
              <X size={21} />
            </DialogPrimitive.Close>
          </div>
          <div className="dialogbody">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
