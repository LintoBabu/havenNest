import { useState } from "react";
import { Link } from "react-router";
import { Check, Inbox, Mail, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { Card, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { SegmentedControl } from "@/components/ui/Toggle";
import { useMarkEnquiryRead, useReceivedEnquiries, useSentEnquiries } from "@/features/enquiries/enquiries.api";
import { thumbnail } from "@/lib/images";
import { cn, postedAgo } from "@/lib/utils";
import type { Enquiry, ReceivedEnquiry, SentEnquiry } from "@/types/api";

function ListingChip({ listing }: { listing: Enquiry["listing"] }) {
  if (!listing) return <span className="text-sm text-zinc-500 italic">Listing was removed</span>;
  return (
    <Link to={`/listings/${listing._id}`} className="flex min-w-0 items-center gap-3 hover:underline">
      <img src={thumbnail(listing.images[0]!, 160)} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
      <span className="truncate text-sm font-medium">{listing.title}</span>
    </Link>
  );
}

function ReceivedItem({ enquiry }: { enquiry: ReceivedEnquiry }) {
  const markRead = useMarkEnquiryRead();
  const unread = !enquiry.readAt;
  return (
    <Card className={cn("flex flex-col gap-4 p-5", unread && "ring-2 ring-brand-500/60")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {enquiry.from && <img src={enquiry.from.avatar} alt="" className="size-10 rounded-full bg-zinc-100 object-cover" />}
          <div>
            <p className="font-medium">
              {enquiry.from?.username ?? "Deleted user"}
              {unread && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">New</span>}
            </p>
            <p className="text-xs text-zinc-500">{postedAgo(enquiry.createdAt)}</p>
          </div>
        </div>
        <ListingChip listing={enquiry.listing} />
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{enquiry.message}</p>
      <div className="flex flex-wrap gap-2">
        {enquiry.from && (
          <a
            href={`mailto:${enquiry.from.email}?subject=${encodeURIComponent(`Re: ${enquiry.listing?.title ?? "your enquiry"}`)}`}
            className={buttonClasses({ size: "sm" })}
          >
            <Mail className="size-4" /> Reply by email
          </a>
        )}
        {enquiry.phone && (
          <a href={`tel:${enquiry.phone.replace(/\s/g, "")}`} className={buttonClasses({ size: "sm", variant: "secondary" })}>
            <Phone className="size-4" /> {enquiry.phone}
          </a>
        )}
        {unread && (
          <Button size="sm" variant="ghost" loading={markRead.isPending} onClick={() => markRead.mutate(enquiry._id)}>
            <Check className="size-4" /> Mark as read
          </Button>
        )}
      </div>
    </Card>
  );
}

function SentItem({ enquiry }: { enquiry: SentEnquiry }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ListingChip listing={enquiry.listing} />
        <span className="text-xs text-zinc-500">
          To {enquiry.to?.username ?? "a deleted user"} · {postedAgo(enquiry.createdAt)}
          {enquiry.readAt && <span className="ml-2 text-brand-700 dark:text-brand-400">✓ Seen</span>}
        </span>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{enquiry.message}</p>
    </Card>
  );
}

/** Owner inbox (received) and the visitor's own enquiries (sent). */
export function Enquiries() {
  const [box, setBox] = useState<"received" | "sent">("received");
  const received = useReceivedEnquiries();
  const sent = useSentEnquiries();
  const current = box === "received" ? received : sent;
  const unread = received.data?.filter((e) => !e.readAt).length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <SegmentedControl
        label="Enquiry box"
        value={box}
        onChange={setBox}
        options={[
          { value: "received", label: unread ? `Received (${unread} new)` : "Received" },
          { value: "sent", label: "Sent" },
        ]}
      />
      {current.isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : current.error ? (
        <p className="text-red-600">{current.error.message}</p>
      ) : current.data.length === 0 ? (
        <EmptyState
          icon={box === "received" ? <Inbox className="size-6" /> : <Send className="size-6" />}
          title={box === "received" ? "No enquiries yet" : "You haven't contacted any owners"}
          description={
            box === "received"
              ? "When someone asks about one of your homes, it shows up here."
              : "Use “Send enquiry” on any listing to ask the owner a question."
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {box === "received"
            ? received.data!.map((e) => <ReceivedItem key={e._id} enquiry={e} />)
            : sent.data!.map((e) => <SentItem key={e._id} enquiry={e} />)}
        </div>
      )}
    </div>
  );
}
