import { BACKEND_ORIGIN } from "../services/api";

export const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800";

/**
 * Resolves any stored or API-returned image reference into a valid browser URL.
 * Supports full HTTP(S) URLs, blob/data previews, relative Laravel storage paths,
 * and public frontend assets.
 */
export const resolveImageUrl = (rawUrl, fallback = FALLBACK_PRODUCT_IMAGE) => {
  if (!rawUrl || typeof rawUrl !== "string") {
    return fallback;
  }

  let trimmed = rawUrl.trim().replace(/^["']+|["']+$/g, "");
  if (!trimmed) {
    return fallback;
  }

  // Local browser previews or inline data URIs
  if (/^(blob:|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }

  // Recover if an already-full URL was accidentally prefixed with /storage/http...
  const embeddedHttpMatch = trimmed.match(/(https?:\/\/.+)$/i);
  if (embeddedHttpMatch && !/^https?:\/\//i.test(trimmed)) {
    trimmed = embeddedHttpMatch[1];
  } else if (/^https?:\/\/[^/]+\/storage\/https?:\/\//i.test(trimmed)) {
    trimmed = trimmed.replace(/^https?:\/\/[^/]+\/storage\//i, "");
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/");

  if (normalized.startsWith("/storage/")) {
    return `${BACKEND_ORIGIN}${normalized}`;
  }

  if (normalized.startsWith("storage/")) {
    return `${BACKEND_ORIGIN}/${normalized}`;
  }

  if (
    normalized.startsWith("products/") ||
    normalized.startsWith("profiles/") ||
    normalized.startsWith("gallery/")
  ) {
    return `${BACKEND_ORIGIN}/storage/${normalized}`;
  }

  if (normalized.startsWith("/")) {
    return normalized;
  }

  return normalized;
};

/**
 * Checks whether a user-typed string looks like a local Windows/file:/// path.
 */
export const isLocalDiskPath = (value) => {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim().replace(/^["']+|["']+$/g, "");
  return /^([A-Za-z]:[\\/]|file:\/\/\/)/i.test(trimmed);
};

/**
 * Splits a manual URL/path input string into discrete entries without breaking
 * commas inside query/transform parameters of a single URL.
 */
export const splitManualImageEntries = (input) => {
  if (!input || typeof input !== "string") return [];
  return input
    .split(
      /\r?\n|,\s+|,(?=(?:https?:\/\/|file:\/\/\/|[A-Za-z]:[\\/]|\/|storage\/|products\/))/i,
    )
    .map((item) => item.trim().replace(/^["']+|["']+$/g, ""))
    .filter(Boolean);
};

/**
 * Safe image onError handler that swaps in a reliable fallback image once.
 */
export const handleImageError = (e, fallback = FALLBACK_PRODUCT_IMAGE) => {
  if (!e?.currentTarget) return;
  e.currentTarget.onerror = null;
  if (fallback && e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback;
  }
};
