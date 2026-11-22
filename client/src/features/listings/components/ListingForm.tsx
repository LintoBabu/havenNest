import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Armchair, Car, Tag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { SegmentedControl, ToggleChip } from "@/components/ui/Toggle";
import { ImageUploader } from "./ImageUploader";
import { listingFormSchema, MAX_IMAGES, type ListingFormValues } from "../listing.schema";

type ListingFormProps = {
  defaultValues: ListingFormValues;
  submitLabel: string;
  /** Keep the submit button disabled until something changes (for editing). */
  requireChanges?: boolean;
  onSubmit: (values: ListingFormValues) => Promise<unknown>;
};

const numberField = { valueAsNumber: true } as const;

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </div>
      <div className="flex flex-col gap-5 md:col-span-2">{children}</div>
    </Card>
  );
}

/** Shared create/edit form with client-side validation (React Hook Form + Zod). */
export function ListingForm({ defaultValues, submitLabel, requireChanges = false, onSubmit }: ListingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ListingFormValues>({ resolver: zodResolver(listingFormSchema), defaultValues });

  const type = watch("type");
  const offer = watch("offer");
  const priceHint = type === "rent" ? "Per month, in USD" : "Total price, in USD";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <Section title="Basics" description="What are you listing, and where is it?">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SegmentedControl
              label="Listing type"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "rent", label: "For rent" },
                { value: "sale", label: "For sale" },
              ]}
            />
          )}
        />
        <Field label="Title" error={errors.title?.message}>
          {(a) => <Input {...a} placeholder="e.g. Bright 2BHK apartment near the beach" {...register("title")} />}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(a) => <Textarea {...a} placeholder="What makes this place special?" {...register("description")} />}
        </Field>
        <Field label="Address" error={errors.address?.message}>
          {(a) => <Input {...a} placeholder="Area, city" autoComplete="street-address" {...register("address")} />}
        </Field>
      </Section>

      <Section title="Details" description="Rooms and amenities.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Bedrooms" error={errors.bedrooms?.message}>
            {(a) => <Input {...a} type="number" min={1} max={20} {...register("bedrooms", numberField)} />}
          </Field>
          <Field label="Bathrooms" error={errors.bathrooms?.message}>
            {(a) => <Input {...a} type="number" min={1} max={20} {...register("bathrooms", numberField)} />}
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Controller
            control={control}
            name="parking"
            render={({ field }) => (
              <ToggleChip checked={field.value} onChange={field.onChange} icon={<Car className="size-4" />}>
                Parking spot
              </ToggleChip>
            )}
          />
          <Controller
            control={control}
            name="furnished"
            render={({ field }) => (
              <ToggleChip checked={field.value} onChange={field.onChange} icon={<Armchair className="size-4" />}>
                Furnished
              </ToggleChip>
            )}
          />
        </div>
      </Section>

      <Section title="Pricing" description="Set a regular price, and optionally a special offer.">
        <Field label="Regular price" hint={priceHint} error={errors.price?.message}>
          {(a) => <Input {...a} type="number" min={1} {...register("price", numberField)} />}
        </Field>
        <Controller
          control={control}
          name="offer"
          render={({ field }) => (
            <ToggleChip checked={field.value} onChange={field.onChange} icon={<Tag className="size-4" />}>
              Special offer
            </ToggleChip>
          )}
        />
        {offer && (
          <Field label="Discounted price" hint={priceHint} error={errors.discountPrice?.message}>
            {(a) => <Input {...a} type="number" min={0} {...register("discountPrice", numberField)} />}
          </Field>
        )}
      </Section>

      <Section title="Photos" description={`Add up to ${MAX_IMAGES} photos. The first one is the cover.`}>
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageUploader value={field.value} onChange={field.onChange} max={MAX_IMAGES} error={errors.images?.message} />
          )}
        />
      </Section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" loading={isSubmitting} disabled={requireChanges && !isDirty} className="shadow-lg">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
