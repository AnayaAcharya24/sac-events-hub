import { useMyProfile } from "@/lib/my-profile";
import { useEffect, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { avatarFor } from "@/lib/explore-data";
import { cn } from "@/lib/utils";

export function useMq(query: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(query);
    const on = () => setM(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, [query]);
  return m;
}

const hue = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);

/** Round avatar shared by account and community pages. */
export function Avatar({ name, size = 36, self, src, ring = "none", pad = 0 }: { name: string; size?: number; self?: boolean; src?: string | null | undefined; /** Story ring around the picture. */ ring?: "none" | "seen" | "unseen"; /** Gap in px between ring and picture. */ pad?: number }) {
  const me = useMyProfile();
  const isMe = self ?? (name === "you" || name === "You");
  const photo = src ?? (isMe ? me.photo : avatarFor(name));
  const bg = isMe ? me.hue : hue(name);
  const letter = isMe ? me.initial : name[0]?.toUpperCase();
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full", ring === "unseen" && "ring-2 ring-primary", ring === "seen" && "ring-2 ring-ink-muted")}
      style={{ width: size, height: size, padding: ring === "none" ? 0 : pad }}
    >
      <span
        className="grid h-full w-full place-items-center overflow-hidden rounded-full font-bold text-white"
        style={{ background: `oklch(0.5 0.14 ${bg})`, fontSize: Math.max(11, size * 0.34) }}
      >
        {photo ? <img src={photo} alt={name} className="h-full w-full rounded-full object-cover" /> : letter}
      </span>
    </span>
  );
}

/** Centered dialog on tablet/laptop/desktop, draggable bottom sheet on mobile. */
export function ResponsiveOverlay({ open, onOpenChange, title, children, wide }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode; wide?: boolean }) {
  const desktop = useMq("(min-width: 768px)");
  if (desktop)
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className={cn("flex max-h-[92dvh] flex-col gap-0 overflow-hidden rounded-xl border-ink-border bg-ink p-0 text-ink-foreground", wide ? "h-[min(88dvh,760px)] w-[min(94vw,1100px)] max-w-none" : "w-[min(92vw,400px)] max-w-none")}>
          <DialogTitle className="sr-only">{title}</DialogTitle>
          {children}
        </DialogContent>
      </Dialog>
    );
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[88dvh] border-ink-border bg-ink pb-[env(safe-area-inset-bottom)] text-ink-foreground">
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  );
}
