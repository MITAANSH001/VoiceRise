// Shared helpers for the common "audio input" object used by BOTH
// recording and uploading, so the backend step later sees one shape.
//
// AudioInput object:
// {
//   source:   "recording" | "upload",
//   blob:     Blob | File,   // send this to the backend later
//   url:      string,        // object URL for <audio> playback (revoke when done)
//   name:     string,
//   mimeType: string,
//   format:   string,        // "MP3", "WEBM", ...
//   size:     number,        // bytes
//   duration: number | null, // seconds
// }

export const ACCEPTED_EXTENSIONS = [".mp3", ".wav", ".m4a", ".webm", ".ogg"];
export const ACCEPT_ATTR = [...ACCEPTED_EXTENSIONS, "audio/*"].join(",");
export const DEFAULT_MAX_SIZE_MB = 25;

export function getExtension(name = "") {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i).toLowerCase();
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "Unknown";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return "Unknown";
  const s = Math.round(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function formatLabel(name, mimeType) {
  const ext = getExtension(name).replace(".", "");
  if (ext) return ext.toUpperCase();
  const sub = (mimeType || "").split("/")[1]?.split(";")[0];
  return sub ? sub.toUpperCase() : "AUDIO";
}

/** Resolves with duration in seconds; rejects if the browser can't decode it. */
export function readAudioDuration(url, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("audio");
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      el.onloadedmetadata = el.onerror = el.ontimeupdate = null;
      el.removeAttribute("src");
      el.load();
      fn(value);
    };
    const timer = setTimeout(
      () => finish(reject, new Error("Timed out reading audio")),
      timeoutMs
    );

    el.preload = "metadata";
    el.onerror = () => finish(reject, new Error("Unreadable audio"));
    el.onloadedmetadata = () => {
      if (el.duration === Infinity) {
        // MediaRecorder .webm files report Infinity until the end is reached
        el.ontimeupdate = () => {
          if (Number.isFinite(el.duration)) finish(resolve, el.duration);
        };
        el.currentTime = 1e101;
      } else {
        finish(resolve, el.duration);
      }
    };
    el.src = url;
  });
}

export function buildAudioObject({ source, blob, url, name, mimeType, duration }) {
  const type = mimeType || blob.type || "";
  return {
    source,
    blob,
    url,
    name,
    mimeType: type,
    format: formatLabel(name, type),
    size: blob.size,
    duration: Number.isFinite(duration) ? duration : null,
  };
}

/**
 * Adapt the recorder's output ({ blob, url, duration, mimeType }) into the
 * common audio object. Creates a FRESH object URL, because the recorder
 * revokes its own URL on reset/unmount. The caller owns (and must revoke) it.
 */
export function audioFromRecording(recording) {
  const ext = (recording.mimeType || "").includes("mp4")
    ? "m4a"
    : (recording.mimeType || "").includes("ogg")
    ? "ogg"
    : "webm";
  return buildAudioObject({
    source: "recording",
    blob: recording.blob,
    url: URL.createObjectURL(recording.blob),
    name: `recording-${Date.now()}.${ext}`,
    mimeType: recording.mimeType,
    duration: recording.duration,
  });
}
