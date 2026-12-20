/**
 * Media adapters & URL validators for YouTube Unlisted, Google Drive PDFs, and Cloudflare R2 audio.
 * Zero arbitrary HTML, SSRF-safe allowlisted hosts only.
 */

export interface ParsedYouTube {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl: string;
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export function parseYouTubeUrl(input: string): { ok: true; data: ParsedYouTube } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "YouTube URL is empty." };
  }

  let candidateId: string | null = null;
  if (YOUTUBE_ID_RE.test(trimmed)) {
    candidateId = trimmed;
  } else {
    let url: URL;
    try {
      url = new URL(trimmed);
    } catch {
      return { ok: false, error: "Invalid YouTube URL format." };
    }
    if (!["https:", "http:"].includes(url.protocol)) {
      return { ok: false, error: "Only HTTPS/HTTP YouTube URLs are permitted." };
    }
    const host = url.hostname.toLowerCase();
    if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
      return { ok: false, error: `Host "${host}" is not an allowlisted YouTube domain.` };
    }
    if (host.endsWith("youtu.be")) {
      candidateId = url.pathname.slice(1).split("/")[0] ?? null;
    } else if (url.pathname.startsWith("/watch")) {
      candidateId = url.searchParams.get("v");
    } else if (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/live/")) {
      candidateId = url.pathname.split("/")[2] ?? null;
    }
  }

  if (!candidateId || !YOUTUBE_ID_RE.test(candidateId)) {
    return { ok: false, error: "Could not extract a valid 11-character YouTube video ID." };
  }

  return {
    ok: true,
    data: {
      videoId: candidateId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${candidateId}?rel=0&modestbranding=1&enablejsapi=1`,
      watchUrl: `https://www.youtube.com/watch?v=${candidateId}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${candidateId}/hqdefault.jpg`,
    },
  };
}

/**
 * Safely extracts an 11-character YouTube video ID from any supported URL or bare ID.
 * Returns null for empty, malformed, or non-YouTube inputs.
 */
export function extractYouTubeVideoId(input: string | null | undefined): string | null {
  if (!input) return null;
  const parsed = parseYouTubeUrl(input);
  return parsed.ok ? parsed.data.videoId : null;
}

/**
 * Builds the privacy-enhanced YouTube embed URL for a validated video ID or URL.
 */
export function buildYouTubeEmbedUrl(input: string | null | undefined): string | null {
  const videoId = extractYouTubeVideoId(input);
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1`;
}

export interface ParsedDrivePdf {
  fileId: string;
  resourceKey: string | null;
  previewUrl: string;
  openUrl: string;
  kind: "notes" | "slides";
}

const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const ALLOWED_DRIVE_HOSTS = new Set(["drive.google.com", "docs.google.com"]);
const PPT_EXT_RE = /\.(ppt|pptx|odp|key)(\?|#|$)/i;

/**
 * Validates and normalizes Google Drive PDF links independently for notes or slides.
 * Rejects raw PowerPoint/presentation links with an explicit export instruction.
 */
export function parseDrivePdfUrl(
  input: string,
  kind: "notes" | "slides"
): { ok: true; data: ParsedDrivePdf } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: `Google Drive ${kind} PDF URL is empty.` };
  }
  if (PPT_EXT_RE.test(trimmed)) {
    return {
      ok: false,
      error:
        "Raw PowerPoint/presentation files (.ppt/.pptx/.key/.odp) are not accepted. Export the slides to PDF first, upload the PDF to Google Drive with viewer sharing enabled, then paste the PDF link.",
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid Google Drive URL format." };
  }
  if (url.protocol !== "https:") {
    return { ok: false, error: "Google Drive PDF links must use HTTPS." };
  }
  const host = url.hostname.toLowerCase();
  if (!ALLOWED_DRIVE_HOSTS.has(host)) {
    return { ok: false, error: `Host "${host}" is not an allowlisted Google Drive host.` };
  }
  if (host === "docs.google.com" && url.pathname.includes("/presentation/")) {
    return {
      ok: false,
      error:
        "Google Slides links are not directly embedded. Please export your presentation as a PDF, upload to Google Drive, and supply the viewer-shared PDF link.",
    };
  }

  let fileId: string | null = null;
  const fileMatch = url.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
  if (fileMatch?.[1]) {
    fileId = fileMatch[1];
  } else {
    fileId = url.searchParams.get("id");
  }

  if (!fileId || !DRIVE_ID_RE.test(fileId)) {
    return { ok: false, error: "Could not extract a valid Google Drive file ID." };
  }

  const rk = url.searchParams.get("resourcekey");
  const safeRk = rk && /^[A-Za-z0-9_-]{4,64}$/.test(rk) ? rk : null;
  const rkQuery = safeRk ? `&resourcekey=${encodeURIComponent(safeRk)}` : "";
  const previewQuery = safeRk ? `?resourcekey=${encodeURIComponent(safeRk)}` : "";

  return {
    ok: true,
    data: {
      fileId,
      resourceKey: safeRk,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview${previewQuery}`,
      openUrl: `https://drive.google.com/open?id=${fileId}${rkQuery}`,
      kind,
    },
  };
}

export interface ResolvedLessonPdf {
  previewUrl: string;
  openUrl: string;
  source: "drive" | "https";
}

/**
 * Resolves a lesson PDF reference from either:
 * - a full Google Drive PDF URL
 * - a bare Google Drive file ID
 * - a direct HTTPS PDF URL (e.g. Supabase Storage or private CDN)
 * Rejects non-HTTPS schemes, javascript:, and raw PowerPoint/Google Slides links.
 */
export function resolveLessonPdf(
  input: string | null | undefined,
  kind: "notes" | "slides" = "notes"
): ResolvedLessonPdf | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (PPT_EXT_RE.test(trimmed)) return null;

  if (DRIVE_ID_RE.test(trimmed)) {
    return {
      previewUrl: `https://drive.google.com/file/d/${trimmed}/preview`,
      openUrl: `https://drive.google.com/open?id=${trimmed}`,
      source: "drive",
    };
  }

  const drive = parseDrivePdfUrl(trimmed, kind);
  if (drive.ok) {
    return {
      previewUrl: drive.data.previewUrl,
      openUrl: drive.data.openUrl,
      source: "drive",
    };
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return null;
    if (url.hostname.toLowerCase() === "docs.google.com" && url.pathname.includes("/presentation/")) {
      return null;
    }
    return {
      previewUrl: url.toString(),
      openUrl: url.toString(),
      source: "https",
    };
  } catch {
    return null;
  }
}

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/aac",
  "audio/mp4",
  "audio/x-m4a",
]);

export const MAX_AUDIO_BYTES = 150 * 1024 * 1024; // 150 MB

export function buildR2AudioKey(courseSlug: string, versionNumber: number, lessonId: string, ext: "mp3" | "m4a" | "aac"): string {
  const safeSlug = courseSlug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const safeLesson = lessonId.toLowerCase().replace(/[^a-z0-9-]/g, "");
  return `courses/${safeSlug}/v${versionNumber}/audio/${safeLesson}.${ext}`;
}

export function validateAudioUploadIntent(input: {
  contentType: string;
  byteSize: number;
  filename: string;
}): { ok: true; ext: "mp3" | "m4a" | "aac" } | { ok: false; error: string } {
  if (!ALLOWED_AUDIO_MIME_TYPES.has(input.contentType.toLowerCase())) {
    return { ok: false, error: "Only MP3, AAC, or M4A licensed audio files are permitted." };
  }
  if (!Number.isFinite(input.byteSize) || input.byteSize <= 0 || input.byteSize > MAX_AUDIO_BYTES) {
    return { ok: false, error: "Audio file must be between 1 byte and 150 MB." };
  }
  const lower = input.filename.toLowerCase();
  if (lower.endsWith(".mp3")) return { ok: true, ext: "mp3" };
  if (lower.endsWith(".m4a") || lower.endsWith(".mp4")) return { ok: true, ext: "m4a" };
  if (lower.endsWith(".aac")) return { ok: true, ext: "aac" };
  return { ok: false, error: "File extension must be .mp3, .m4a, or .aac." };
}
