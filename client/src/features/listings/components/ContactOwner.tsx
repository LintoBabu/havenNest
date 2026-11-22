import { useState } from "react";
import { Mail } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import { Skeleton } from "@/components/ui/Feedback";
import { Textarea } from "@/components/ui/Field";
import type { Listing } from "@/types/api";
import { useListingOwner } from "../listings.api";

/** Lets a signed-in visitor write to the owner using their own email app. */
export function ContactOwner({ listing }: { listing: Listing }) {
  const { data: owner, isPending, error } = useListingOwner(listing.owner, true);
  const [message, setMessage] = useState(`Hi! I'm interested in "${listing.title}". Is it still available?`);

  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (isPending) return <Skeleton className="h-40" />;

  const mailto = `mailto:${owner.email}?subject=${encodeURIComponent(`HavenNest: ${listing.title}`)}&body=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <img src={owner.avatar} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover" />
        <div>
          <p className="text-sm text-zinc-500">Listed by</p>
          <p className="font-medium">{owner.username}</p>
        </div>
      </div>
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        aria-label="Your message"
        className="min-h-28"
      />
      <a href={mailto} className={buttonClasses({ size: "lg" })}>
        <Mail className="size-4" /> Send message
      </a>
    </div>
  );
}
