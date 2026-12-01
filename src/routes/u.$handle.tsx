import { createFileRoute } from "@tanstack/react-router";

// Intentionally blank: the header's profile icon lands here. The root layout hides the
// header and footer for /u/* paths, so nothing is shown.
export const Route = createFileRoute("/u/$handle")({
  head: () => ({
    meta: [
      { title: "Profile — SAC COMMUNITY" },
      { name: "description", content: "Your SAC Community profile." },
      { property: "og:title", content: "Profile — SAC COMMUNITY" },
      { property: "og:description", content: "Your SAC Community profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BlankProfile,
});

function BlankProfile() {
  return <div className="min-h-[100svh] bg-background" />;
}
