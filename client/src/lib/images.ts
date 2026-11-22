/**
 * Responsive image helpers. Unsplash and Cloudinary can resize and re-encode images on the fly,
 * so every image is downloaded at the size it's shown, in WebP/AVIF where the browser supports it.
 */

const WIDTHS = [320, 480, 640, 768, 960, 1280, 1600, 2000];

function resize(url: string, width: number): string {
  try {
    const u = new URL(url);
    if (u.hostname === "images.unsplash.com") {
      u.search = new URLSearchParams({ auto: "format", fit: "crop", w: String(width), q: "70" }).toString();
      return u.toString();
    }
    if (u.hostname === "res.cloudinary.com" && u.pathname.includes("/image/upload/")) {
      u.pathname = u.pathname.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
      return u.toString();
    }
  } catch {
    /* not a valid URL: fall through */
  }
  return url;
}

type ResponsiveImage = { src: string; srcSet?: string; sizes: string };

/**
 * `src`/`srcSet`/`sizes` for an <img>. `sizes` describes how wide the image is drawn,
 * e.g. "(min-width: 1024px) 25vw, 100vw", and `maxWidth` caps the largest file served.
 */
export function responsiveImage(url: string, sizes: string, maxWidth = 1600): ResponsiveImage {
  const widths = WIDTHS.filter((w) => w <= maxWidth);
  const resizable = resize(url, widths[0]!) !== url;
  if (!resizable) return { src: url, sizes };
  return {
    src: resize(url, Math.min(960, maxWidth)),
    srcSet: widths.map((w) => `${resize(url, w)} ${w}w`).join(", "),
    sizes,
  };
}

/** Small square thumbnail (e.g. for avatars or the upload preview). */
export const thumbnail = (url: string, width = 320) => resize(url, width);
