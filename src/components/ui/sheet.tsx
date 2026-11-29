"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Drawer({ ...props }: DrawerPrimitive.Root.Props) {
  return <DrawerPrimitive.Root {...props} />
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger {...props} />
}

function DrawerPortal({ ...props }: DrawerPrimitive.Portal.Props) {
  return <DrawerPrimitive.Portal {...props} />
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close {...props} />
}

function DrawerBackdrop({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-backdrop"
      className={cn(
        "fixed inset-0 z-50 bg-black/80 duration-200 data-open:animate-in data-open:fade-in data-closed:animate-out data-closed:fade-out",
        className,
      )}
      {...props}
    />
  )
}

function DrawerContent({
  children,
  side = "right",
  showCloseButton = true,
  className,
  ...rest
}: {
  children: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  className?: string
} & Partial<DrawerPrimitive.Popup.Props>) {
  return (
    <DrawerPortal>
      <DrawerBackdrop />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            "fixed flex flex-col max-h-full duration-300 data-open:animate-in data-closed:animate-out",
            side === "right" &&
              "inset-y-0 right-0 w-full sm:max-w-md border-l border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl",
            side === "left" &&
              "inset-y-0 left-0 w-full sm:max-w-md border-r border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl",
            side === "top" &&
              "inset-x-0 top-0 max-h-[85dvh] border-b border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl",
            side === "bottom" &&
              "inset-x-0 bottom-0 max-h-[85dvh] border-t border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl",
            className,
          )}
          {...rest}
        >
          {showCloseButton && (
            <DrawerPrimitive.Close
              data-slot="drawer-close"
              render={(
                <Button variant="ghost" className="absolute top-4 right-4 z-10" size="sm" />
              )}
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </DrawerPrimitive.Close>
          )}
          <div className={cn("flex-1 overflow-y-auto p-6 space-y-6", side === "right" ? "pl-6 sm:pl-8" : "")}>
            {children}
          </div>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

function DrawerTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn("text-2xl font-fredoka font-bold tracking-tight text-[var(--ink)]", className)}
      {...props}
    />
  )
}

DrawerTitle.displayName = "DrawerTitle"

function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("text-sm text-[var(--ink-muted)]", className)}
      {...props}
    />
  )
}
SheetDescription.displayName = "SheetDescription"

/* shadcn-style aliases — the Sheet primitive is built on Base UI's Drawer. */
const Sheet = Drawer
const SheetTrigger = DrawerTrigger
const SheetPortal = DrawerPortal
const SheetClose = DrawerClose
const SheetOverlay = DrawerBackdrop
const SheetContent = DrawerContent
const SheetTitle = DrawerTitle

export {
  Drawer,
  DrawerPortal,
  DrawerClose,
  DrawerTrigger,
  DrawerContent,
  DrawerTitle,
  DrawerBackdrop,
  Sheet,
  SheetTrigger,
  SheetPortal,
  SheetClose,
  SheetOverlay,
  SheetContent,
  SheetTitle,
  SheetDescription,
}
