import { useCallback, useEffect, useRef, useState } from "react";
import { Upload, Trash2, RefreshCw } from "lucide-react";
import {
  ACCEPT_ATTR,
  ACCEPTED_EXTENSIONS,
  DEFAULT_MAX_SIZE_MB,
  buildAudioObject,
  formatBytes,
  formatDuration,
  getExtension,
  readAudioDuration,
} from "../utils/audio";

/**
 * Reusable audio file picker. Does NOT record, upload to a server, or compress.
 *
 * Props:
 *  - onAudioSelected(audio | null)  common audio object (see utils/audio.js);
 *                                   null when the file is removed
 *  - maxSizeMB          default 25
 *  - maxDurationSeconds optional
 *  - label              default "Upload Existing"
 *
 * The uploader owns the object URL it creates and revokes it on
 * replace / remove / unmount.
 *
 * NOTE: Tailwind classes are neutral; swap in your Button/Card classes.
 */
export default function AudioUploader({
  onAudioSelected,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
  maxDurationSeconds,
  label = "Upload Existing",
}) {
  const [audio, setAudio] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef(null);
  const urlRef = useRef(null);
  const tokenRef = useRef(0); // ignores stale async results
  const mountedRef = useRef(false);

  const revokeUrl = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      tokenRef.current += 1;
      revokeUrl();
    };
  }, []);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      const token = ++tokenRef.current;
      setError(null);

      const ext = getExtension(file.name);
      if (!ACCEPTED_EXTENSIONS.includes(ext)) {
        setError(`Unsupported file type. Please choose ${ACCEPTED_EXTENSIONS.join(", ")}.`);
        return;
      }
      // Some systems leave type empty; .webm is sometimes reported as video/webm
      const okType =
        !file.type ||
        file.type.startsWith("audio/") ||
        file.type === "video/webm" ||
        file.type === "video/ogg" ||
        file.type === "application/ogg";
      if (!okType) {
        setError("That file doesn't look like audio. Please choose an audio file.");
        return;
      }
      if (file.size === 0) {
        setError("That file is empty.");
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`File is too large (${formatBytes(file.size)}). Maximum size is ${maxSizeMB} MB.`);
        return;
      }

      setLoading(true);
      const url = URL.createObjectURL(file);
      let duration = null;
      try {
        duration = await readAudioDuration(url);
      } catch {
        URL.revokeObjectURL(url);
        if (mountedRef.current && token === tokenRef.current) {
          setLoading(false);
          setError("This file couldn't be read as audio. It may be corrupted or in an unsupported encoding.");
        }
        return;
      }

      if (!mountedRef.current || token !== tokenRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      if (maxDurationSeconds && duration > maxDurationSeconds) {
        URL.revokeObjectURL(url);
        setLoading(false);
        setError(
          `Audio is too long (${formatDuration(duration)}). Maximum is ${formatDuration(maxDurationSeconds)}.`
        );
        return;
      }

      revokeUrl(); // release the previously selected file
      urlRef.current = url;
      const result = buildAudioObject({
        source: "upload",
        blob: file,
        url,
        name: file.name,
        mimeType: file.type,
        duration,
      });
      setAudio(result);
      setLoading(false);
      onAudioSelected?.(result);
    },
    [maxSizeMB, maxDurationSeconds, onAudioSelected]
  );

  const onInputChange = (e) => {
    handleFile(e.target.files?.[0]);
    e.target.value = ""; // allow re-selecting the same file
  };

  const remove = () => {
    tokenRef.current += 1;
    revokeUrl();
    setAudio(null);
    setError(null);
    onAudioSelected?.(null);
  };

  const primaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60";
  const secondaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={onInputChange}
      />

      {!audio && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full max-w-md flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${
            dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300"
          }`}
        >
          <button
            className={primaryBtn}
            onClick={() => inputRef.current?.click()}
            disabled={loading}
          >
            <Upload size={18} />
            {loading ? "Reading file…" : label}
          </button>
          <p className="text-sm text-slate-500">
            or drop a file here — {ACCEPTED_EXTENSIONS.join(", ")} · up to {maxSizeMB} MB
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="max-w-md text-center text-sm text-red-600">
          {error}
        </p>
      )}

      {audio && (
        <div className="flex w-full max-w-md flex-col gap-3 rounded-xl border border-slate-200 p-4">
          <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-slate-500">File</dt>
            <dd className="truncate font-medium" title={audio.name}>{audio.name}</dd>
            <dt className="text-slate-500">Format</dt>
            <dd>{audio.format}</dd>
            <dt className="text-slate-500">Size</dt>
            <dd>{formatBytes(audio.size)}</dd>
            <dt className="text-slate-500">Duration</dt>
            <dd>{formatDuration(audio.duration)}</dd>
          </dl>
          <audio controls src={audio.url} className="w-full" />
          <div className="flex gap-3">
            <button className={secondaryBtn} onClick={() => inputRef.current?.click()}>
              <RefreshCw size={16} /> Replace
            </button>
            <button className={secondaryBtn} onClick={remove}>
              <Trash2 size={16} /> Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
