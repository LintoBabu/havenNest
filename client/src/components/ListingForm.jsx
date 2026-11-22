import { useState } from "react";
import { uploadImage } from "../lib/api";
import { EMPTY_LISTING, MAX_IMAGES } from "../lib/listing";

const Checkbox = ({ id, label, checked, onChange }) => (
  <label htmlFor={id} className="flex gap-2 items-center cursor-pointer">
    <input type="checkbox" id={id} className="w-5 h-5" onChange={onChange} checked={checked} />
    <span>{label}</span>
  </label>
);

const NumberField = ({ id, label, hint, min, max, value, onChange }) => (
  <div className="flex items-center gap-2">
    <input
      type="number"
      id={id}
      min={min}
      max={max}
      required
      className="p-3 border border-gray-300 rounded-lg w-28"
      onChange={onChange}
      value={value}
    />
    <label htmlFor={id} className="flex flex-col">
      <span>{label}</span>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  </div>
);

/**
 * Shared form for creating and editing a listing.
 * `onSubmit` receives the cleaned-up listing data and should throw an Error on failure.
 */
export default function ListingForm({ initialData = EMPTY_LISTING, title, submitLabel, busyLabel, onSubmit }) {
  const [formData, setFormData] = useState(initialData);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const priceHint = formData.type === "rent" ? "($ / month)" : "($)";

  const handleImageUpload = async () => {
    setImageError(null);
    if (files.length === 0) return setImageError("Choose one or more images first");
    if (files.length + formData.imageUrls.length > MAX_IMAGES) {
      return setImageError(`You can upload up to ${MAX_IMAGES} images per listing`);
    }
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadImage));
      setFormData((prev) => ({ ...prev, imageUrls: prev.imageUrls.concat(urls) }));
      setFiles([]);
    } catch (err) {
      setImageError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) =>
    setFormData((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, i) => i !== index) }));

  const handleChange = (e) => {
    const { id, type, value, checked } = e.target;
    if (id === "sale" || id === "rent") return setFormData({ ...formData, type: id });
    if (type === "checkbox") return setFormData({ ...formData, [id]: checked });
    if (type === "number") return setFormData({ ...formData, [id]: value === "" ? "" : Number(value) });
    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (formData.imageUrls.length < 1) return setError("Please upload at least one image");
    if (formData.offer && Number(formData.discountPrice) >= Number(formData.regularPrice)) {
      return setError("Discount price must be lower than the regular price");
    }
    setSaving(true);
    try {
      await onSubmit({ ...formData, discountPrice: formData.offer ? formData.discountPrice : 0 });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <main className="p-3 max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">{title}</h1>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-6">
        <div className="flex flex-col gap-4 flex-1">
          <input
            type="text"
            placeholder="Name (10–62 characters)"
            aria-label="Name"
            className="border p-3 rounded-lg"
            id="name"
            maxLength={62}
            minLength={10}
            required
            onChange={handleChange}
            value={formData.name}
          />
          <textarea
            placeholder="Description"
            aria-label="Description"
            className="border p-3 rounded-lg min-h-28"
            id="description"
            required
            onChange={handleChange}
            value={formData.description}
          />
          <input
            type="text"
            placeholder="Address"
            aria-label="Address"
            className="border p-3 rounded-lg"
            id="address"
            required
            onChange={handleChange}
            value={formData.address}
          />
          <div className="flex gap-6 flex-wrap">
            <Checkbox id="sale" label="Sell" checked={formData.type === "sale"} onChange={handleChange} />
            <Checkbox id="rent" label="Rent" checked={formData.type === "rent"} onChange={handleChange} />
            <Checkbox id="parking" label="Parking spot" checked={formData.parking} onChange={handleChange} />
            <Checkbox id="furnished" label="Furnished" checked={formData.furnished} onChange={handleChange} />
            <Checkbox id="offer" label="Offer" checked={formData.offer} onChange={handleChange} />
          </div>
          <div className="flex flex-wrap gap-6">
            <NumberField id="bedrooms" label="Beds" min={1} max={10} value={formData.bedrooms} onChange={handleChange} />
            <NumberField id="bathrooms" label="Baths" min={1} max={10} value={formData.bathrooms} onChange={handleChange} />
            <NumberField
              id="regularPrice"
              label="Regular price"
              hint={priceHint}
              min={1}
              max={10000000}
              value={formData.regularPrice}
              onChange={handleChange}
            />
            {formData.offer && (
              <NumberField
                id="discountPrice"
                label="Discounted price"
                hint={priceHint}
                min={0}
                max={10000000}
                value={formData.discountPrice}
                onChange={handleChange}
              />
            )}
          </div>
        </div>

        <div className="flex flex-col flex-1 gap-4">
          <p className="font-semibold">
            Images:
            <span className="font-normal text-gray-600 ml-2">
              The first image is the cover (max {MAX_IMAGES}, 2 MB each)
            </span>
          </p>
          <div className="flex gap-4">
            <input
              onChange={(e) => setFiles(e.target.files)}
              className="p-3 border border-gray-300 rounded w-full"
              type="file"
              id="images"
              aria-label="Choose images"
              accept="image/*"
              multiple
            />
            <button
              type="button"
              disabled={uploading}
              onClick={handleImageUpload}
              className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-80"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
          {imageError && <p className="text-red-600 text-sm">{imageError}</p>}
          {formData.imageUrls.map((url, index) => (
            <div key={url} className="flex justify-between p-3 border items-center bg-white rounded-lg">
              <img src={url} alt={`Listing image ${index + 1}`} className="w-20 h-20 object-cover rounded-lg" />
              {index === 0 && <span className="text-xs text-slate-500">Cover</span>}
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="p-3 text-red-700 rounded-lg uppercase hover:opacity-75"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            disabled={saving || uploading}
            className="p-3 bg-slate-700 text-white rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
          >
            {saving ? busyLabel : submitLabel}
          </button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
      </form>
    </main>
  );
}
