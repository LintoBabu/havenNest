import { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useSendEnquiry } from "@/features/enquiries/enquiries.api";
import type { Listing } from "@/types/api";
import { useListingOwner } from "../listings.api";

const schema = z.object({
  message: z.string().trim().min(10, "At least 10 characters").max(1000, "At most 1000 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9\s-]{8,16})?$/, "Enter a valid phone number, e.g. +91 98470 12345"),
});

/** In-app enquiry to the owner; they see it in their profile's Enquiries tab. */
export function ContactOwner({ listing }: { listing: Listing }) {
  const { data: owner, isPending: ownerLoading } = useListingOwner(listing.owner, true);
  const ownerName = owner?.displayName || owner?.username;
  const sendEnquiry = useSendEnquiry(listing._id);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      message: `Hi! I'm interested in "${listing.title}". Is it still available, and when could I visit?`,
      phone: "",
    },
  });

  if (ownerLoading) return <Skeleton className="h-64" />;

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-brand-50 p-6 text-center dark:bg-brand-950/40">
        <CheckCircle2 className="size-10 text-brand-600 dark:text-brand-400" />
        <p className="font-semibold">Enquiry sent to {ownerName || "the owner"}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">You can follow it in your profile under Enquiries.</p>
        <Link to="/profile#enquiries" className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-400">
          View my enquiries
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={handleSubmit(async (values) => {
        try {
          await sendEnquiry.mutateAsync({ message: values.message, phone: values.phone || undefined });
          setSent(true);
          toast.success("Enquiry sent");
        } catch (err) {
          toast.error((err as Error).message);
        }
      })}
    >
      {owner && (
        <Link to={`/members/${owner._id}`} className="flex items-center gap-3 rounded-lg hover:text-brand-700 dark:hover:text-brand-300">
          <img src={owner.avatar} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full bg-zinc-100 object-cover" />
          <div className="min-w-0">
            <p className="text-xs text-zinc-500">Listed by</p>
            <p className="truncate font-medium">{ownerName}</p>
          </div>
        </Link>
      )}
      <Field label="Message" error={formState.errors.message?.message}>
        {(a) => <Textarea {...a} className="min-h-28" {...register("message")} />}
      </Field>
      <Field label="Phone (optional)" hint="Share it if you'd like a call back" error={formState.errors.phone?.message}>
        {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98470 12345" {...register("phone")} />}
      </Field>
      <Button type="submit" size="lg" loading={sendEnquiry.isPending}>
        <Send className="size-4" /> Send enquiry
      </Button>
      {owner && (
        <a
          href={`mailto:${owner.email}?subject=${encodeURIComponent(`HavenNest: ${listing.title}`)}`}
          className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          <Mail className="size-3.5" /> or email {ownerName} directly
        </a>
      )}
    </form>
  );
}
