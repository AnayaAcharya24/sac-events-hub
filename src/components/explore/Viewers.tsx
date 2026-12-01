import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Avatar } from "@/components/explore/shared";
import { markStorySeen, type StoryEntry } from "@/lib/explore-service";

/** Full-screen story viewer: steps through every picture of every entry, then closes. */
export function StoryViewer({ entries, start, onClose }: { entries: StoryEntry[]; start: number; onClose: () => void }) {
  const [pos, setPos] = useState({ entry: Math.min(Math.max(start, 0), Math.max(entries.length - 1, 0)), frame: 0 });
  const current = entries[pos.entry];
  const media = current?.story.media ?? [];
  const src = media[pos.frame];
  const profileId = current?.profile.id;

  useEffect(() => {
    if (profileId) markStorySeen(profileId);
  }, [profileId]);

  const next = () => {
    if (pos.frame < media.length - 1) setPos({ entry: pos.entry, frame: pos.frame + 1 });
    else if (pos.entry < entries.length - 1) setPos({ entry: pos.entry + 1, frame: 0 });
    else onClose();
  };
  const prev = () => {
    if (pos.frame > 0) setPos({ entry: pos.entry, frame: pos.frame - 1 });
    else if (pos.entry > 0) setPos({ entry: pos.entry - 1, frame: 0 });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!current) return null;
  const btn = "grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

  return (
    <div role="dialog" aria-modal="true" aria-label={`${current.profile.username}'s story`} className="fixed inset-0 z-[100] flex flex-col bg-black text-white">
      <div className="flex gap-1 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
        {media.map((m, i) => (
          <span key={`${i}-${m.slice(-12)}`} className={`h-0.5 flex-1 rounded-full ${i <= pos.frame ? "bg-white" : "bg-white/30"}`} />
        ))}
      </div>
      <div className="flex items-center gap-3 px-3 py-3">
        <Avatar name={current.profile.fullName} self={current.profile.id === "you"} size={36} />
        <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">{current.profile.username}</p>
        <button aria-label="Close story" onClick={onClose} className={btn}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        {src && <img src={src} alt={`Story from ${current.profile.username}`} className="h-full w-full object-contain" />}
        <button aria-label="Previous" onClick={prev} className={`${btn} absolute left-3 top-1/2 -translate-y-1/2`}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button aria-label="Next" onClick={next} className={`${btn} absolute right-3 top-1/2 -translate-y-1/2`}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
