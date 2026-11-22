import { Controller, useForm, useWatch, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Armchair, Car, Tag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { inputClasses } from "@/components/ui/input-styles";
import { PriceInput, Stepper } from "@/components/ui/NumberInputs";
import { SegmentedControl, ToggleChip } from "@/components/ui/Toggle";
import { ImageUploader } from "./ImageUploader";
import { POSSESSION_LABELS, PROPERTY_AGE_LABELS, PROPERTY_TYPE_OPTIONS, TENANT_LABELS } from "../listing-details";
import { listingFormSchema, MAX_IMAGES, type ListingFormValues } from "../listing.schema";

type ListingFormProps = {
  defaultValues: DefaultValues<ListingFormValues>;
  submitLabel: string;
  /** Keep the submit button disabled until something changes (for editing). */
  requireChanges?: boolean;
  onSubmit: (values: ListingFormValues) => Promise<unknown>;
};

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
    getFieldState,
    formState,
  } = useForm<ListingFormValues>({ resolver: zodResolver(listingFormSchema), defaultValues });
  const { errors, isSubmitting, isDirty } = formState;

  // useWatch (unlike watch()) is a proper hook, so React Compiler can optimise this component
  const [type, offer] = useWatch({ control, name: ["type", "offer"] });
  const priceHint = type === "rent" ? "Rent per month" : "Total asking price";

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
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Property type" error={errors.propertyType?.message}>
            {(a) => (
              <select {...a} className={inputClasses} defaultValue="" required {...register("propertyType")}>
                <option value="" disabled>Choose a property type</option>
                {PROPERTY_TYPE_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            )}
          </Field>
          <Field label="Built-up area (sq ft)" error={errors.area?.message}>
            {(a) => (
              <Input {...a} type="number" inputMode="numeric" min={100} max={100_000} placeholder="e.g. 1,200" required {...register("area", { valueAsNumber: true })} />
            )}
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Bedrooms" error={errors.bedrooms?.message}>
            {(a) => (
              <Controller
                control={control}
                name="bedrooms"
                render={({ field }) => (
                  <Stepper id={a.id} label="Bedrooms" min={1} max={20} value={field.value} onChange={field.onChange} />
                )}
              />
            )}
          </Field>
          <Field label="Bathrooms" error={errors.bathrooms?.message}>
            {(a) => (
              <Controller
                control={control}
                name="bathrooms"
                render={({ field }) => (
                  <Stepper id={a.id} label="Bathrooms" min={1} max={20} value={field.value} onChange={field.onChange} />
                )}
              />
            )}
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
          {(a) => (
              <Controller
                control={control}
                name="price"
                render={({ field }) => (
                  <PriceInput {...a} value={field.value} onChange={field.onChange} onBlur={field.onBlur} placeholder="0" />
                )}
              />
            )}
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
            {(a) => (
              <Controller
                control={control}
                name="discountPrice"
                render={({ field }) => (
                  <PriceInput {...a} value={field.value} onChange={field.onChange} onBlur={field.onBlur} placeholder="0" />
                )}
              />
            )}
          </Field>
        )}
      </Section>

      {type === "rent" ? (
        <Section title="Rental details" description="Set the upfront costs and let tenants know when they can move in.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Security deposit" error={getFieldState("deposit", formState).error?.message}>
              {(a) => (
                <Controller
                  control={control}
                  name="deposit"
                  render={({ field }) => (
                    <PriceInput {...a} ref={field.ref} value={field.value ?? 0} onChange={(value) => field.onChange(Number.isNaN(value) ? 0 : value)} onBlur={field.onBlur} placeholder="0" />
                  )}
                />
              )}
            </Field>
            <Field label="Monthly maintenance" hint="Enter 0 if included in the rent." error={getFieldState("maintenance", formState).error?.message}>
              {(a) => (
                <Controller
                  control={control}
                  name="maintenance"
                  render={({ field }) => (
                    <PriceInput {...a} ref={field.ref} value={field.value ?? 0} onChange={(value) => field.onChange(Number.isNaN(value) ? 0 : value)} onBlur={field.onBlur} placeholder="0" />
                  )}
                />
              )}
            </Field>
            <Field label="Available from" hint="Leave blank for today." error={getFieldState("availableFrom", formState).error?.message}>
              {(a) => <Input {...a} type="date" {...register("availableFrom", { setValueAs: (value: string) => value || undefined })} />}
            </Field>
            <Field label="Preferred tenants">
              {(a) => (
                <select {...a} className={inputClasses} {...register("preferredTenants")}>
                  {Object.entries(TENANT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              )}
            </Field>
          </div>
        </Section>
      ) : (
        <Section title="Sale details" description="Tell buyers when they can take possession and how old the property is.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Possession status">
              {(a) => (
                <select {...a} className={inputClasses} {...register("possession")}>
                  {Object.entries(POSSESSION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              )}
            </Field>
            <Field label="Property age">
              {(a) => (
                <select {...a} className={inputClasses} {...register("propertyAge")}>
                  {Object.entries(PROPERTY_AGE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              )}
            </Field>
          </div>
          <Controller
            control={control}
            name="negotiable"
            render={({ field }) => (
              <div>
                <ToggleChip checked={field.value ?? false} onChange={field.onChange}>Price negotiable</ToggleChip>
              </div>
            )}
          />
        </Section>
      )}

      <Section title="Photos" description={`Add up to ${MAX_IMAGES} photos. The first one is the cover.`}>
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageUploader value={field.value} onChange={field.onChange} max={MAX_IMAGES} error={errors.images?.message} />
          )}
        />
      </Section>

      {/* Action bar pinned to the bottom edge: always reachable, never covers a field */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-2 border-t border-zinc-200 bg-white/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="flex items-center justify-between gap-4">
          <p className="hidden text-sm text-zinc-500 sm:block">
            {requireChanges
              ? isDirty
                ? "You have unsaved changes."
                : "No changes yet."
              : "You can edit your listing any time after publishing."}
          </p>
          <Button type="submit" size="lg" loading={isSubmitting} disabled={requireChanges && !isDirty} className="w-full sm:w-auto">
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
