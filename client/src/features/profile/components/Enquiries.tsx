import { useState } from "react";
import { Link } from "react-router";
import * as Tabs from "@radix-ui/react-tabs";
import { Check, Inbox, Mail, Phone, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { useDeleteEnquiry, useMarkEnquiryRead, useReceivedEnquiries, useSentEnquiries } from "@/features/enquiries/enquiries.api";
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

function DeleteEnquiryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="danger-ghost" size="sm" onClick={onClick}>
      <Trash2 className="size-4" aria-hidden /> Delete enquiry
    </Button>
  );
}

function ReceivedItem({ enquiry, onDelete }: { enquiry: ReceivedEnquiry; onDelete: (id: string) => void }) {
  const markRead = useMarkEnquiryRead();
  const unread = !enquiry.readAt;
  const sender = enquiry.from;
  const details = (
    <>
      {sender && <img src={sender.avatar} alt="" referrerPolicy="no-referrer" className="size-10 shrink-0 rounded-full bg-zinc-100 object-cover" />}
      <div className="min-w-0">
        <p className="font-medium wrap-break-word">
          {sender?.displayName || sender?.username || "Deleted user"}
          {unread && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">New</span>}
        </p>
        <p className="text-xs text-zinc-500">{postedAgo(enquiry.createdAt)}</p>
      </div>
    </>
  );
  return (
    <Card className={cn("flex flex-col gap-4 p-5", unread && "ring-2 ring-brand-500/60")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {sender ? (
          <Link to={`/members/${sender._id}`} className="flex min-w-0 items-center gap-3 rounded-lg hover:text-brand-700 dark:hover:text-brand-300">
            {details}
          </Link>
        ) : <div>{details}</div>}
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
        <div className="sm:ml-auto"><DeleteEnquiryButton onClick={() => onDelete(enquiry._id)} /></div>
      </div>
    </Card>
  );
}

function SentItem({ enquiry, onDelete }: { enquiry: SentEnquiry; onDelete: (id: string) => void }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ListingChip listing={enquiry.listing} />
        <span className="text-xs text-zinc-500">
          To {enquiry.to ? (
            <Link to={`/members/${enquiry.to._id}`} className="font-medium text-brand-700 hover:underline dark:text-brand-300">
              {enquiry.to.displayName || enquiry.to.username}
            </Link>
          ) : "a deleted user"} · {postedAgo(enquiry.createdAt)}
          {enquiry.readAt && <span className="ml-2 text-brand-700 dark:text-brand-400">✓ Seen</span>}
        </span>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{enquiry.message}</p>
      <div className="self-end"><DeleteEnquiryButton onClick={() => onDelete(enquiry._id)} /></div>
    </Card>
  );
}

/** Owner inbox (received) and the visitor's own enquiries (sent). */
export function Enquiries() {
  const [toDelete, setToDelete] = useState<string | null>(null);
  const deleteEnquiry = useDeleteEnquiry();
  const received = useReceivedEnquiries();
  const sent = useSentEnquiries();
  const unread = received.data?.filter((e) => !e.readAt).length ?? 0;
  const boxes = [
    {
      value: "received",
      label: "Received",
      icon: Inbox,
      count: unread,
      query: received,
      items: received.data?.map((enquiry) => <ReceivedItem key={enquiry._id} enquiry={enquiry} onDelete={setToDelete} />),
      emptyTitle: "No enquiries yet",
      emptyDescription: "When someone asks about one of your homes, it shows up here.",
    },
    {
      value: "sent",
      label: "Sent",
      icon: Send,
      count: 0,
      query: sent,
      items: sent.data?.map((enquiry) => <SentItem key={enquiry._id} enquiry={enquiry} onDelete={setToDelete} />),
      emptyTitle: "You haven't contacted any owners",
      emptyDescription: "Use “Send enquiry” on any listing to ask the owner a question.",
    },
  ];

  return (
    <Tabs.Root defaultValue="received">
      <Tabs.List
        aria-label="Enquiry box"
        className="mb-4 inline-flex w-fit max-w-full gap-0.5 rounded-xl bg-surface p-1 ring-1 ring-stroke/65 dark:bg-zinc-900 dark:ring-zinc-800"
      >
        {boxes.map(({ value, label, icon: Icon, count }) => (
          <Tabs.Trigger
            key={value}
            value={value}
            className="flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 data-[state=active]:bg-brand-50 data-[state=active]:text-brand-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:data-[state=active]:bg-brand-950 dark:data-[state=active]:text-brand-300"
          >
            <Icon className="size-3.5 shrink-0" aria-hidden /> {label}
            {count > 0 && (
              <span aria-label={`${count} unread`} className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
                {count}
              </span>
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {boxes.map(({ value, query, items, icon: Icon, emptyTitle, emptyDescription }) => (
        <Tabs.Content key={value} value={value} className="outline-none">
          {query.isPending ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : query.error ? (
            <p className="text-red-600 dark:text-red-400">{query.error.message}</p>
          ) : items?.length ? (
            <div className="flex flex-col gap-3">{items}</div>
          ) : (
            <EmptyState icon={<Icon className="size-6" />} title={emptyTitle} description={emptyDescription} />
          )}
        </Tabs.Content>
      ))}
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete enquiry?"
        description="This removes the enquiry from your inbox or sent messages. The other person keeps their copy."
        confirmLabel="Delete enquiry"
        loading={deleteEnquiry.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return;
          deleteEnquiry.mutate(toDelete, {
            onSuccess: () => {
              setToDelete(null);
              toast.success("Enquiry deleted");
            },
            onError: (error) => toast.error(error.message),
          });
        }}
      />
    </Tabs.Root>
  );
}
