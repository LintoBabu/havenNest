import { useMutation } from "@tanstack/react-query";
import { ApiError, apiRequest } from "@/lib/api-client";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Uploads one image to the API (which stores it on Cloudinary) and returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new ApiError(`${file.name} is not an image`, 400);
  if (file.size > MAX_IMAGE_BYTES) throw new ApiError(`${file.name} is larger than 2 MB`, 400);
  const formData = new FormData();
  formData.append("image", file);
  const { url } = await apiRequest<{ url: string }>("/uploads", { method: "POST", formData });
  return url;
}

export const useImageUpload = () => useMutation({ mutationFn: uploadImage });
