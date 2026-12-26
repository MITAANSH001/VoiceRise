import { useCallback, useEffect, useRef, useState } from "react";

const OUTPUT_SAMPLE_RATE = 16000;

function describeError(err) {
  switch (err?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Microphone access was blocked. Allow microphone permission in your browser's site settings, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No microphone was found. Connect a microphone and try again.";
    case "NotReadableError":
    case "AbortError":
      return "Your microphone is being used by another app or tab. Close it and try again.";
    default:
      return err?.message || "Something went wrong while recording. Please try again.";
  }
}

function createWavBlob(chunks, inputSampleRate) {
  const sampleCount = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const input = new Float32Array(sampleCount);
  let offset = 0;
  for (const chunk of chunks) {
    input.set(chunk, offset);
    offset += chunk.length;
  }

  const outputLength = Math.floor((sampleCount * OUTPUT_SAMPLE_RATE) / inputSampleRate);
  const output = new Int16Array(outputLength);
  for (let i = 0; i < outputLength; i += 1) {
    const position = (i * inputSampleRate) / OUTPUT_SAMPLE_RATE;
    const left = Math.floor(position);
    const right = Math.min(left + 1, sampleCount - 1);
    const fraction = position - left;
    const sample = input[left] * (1 - fraction) + input[right] * fraction;
    const clipped = Math.max(-1, Math.min(1, sample));
    output[i] = clipped < 0 ? clipped * 0x8000 : clipped * 0x7fff;
  }

  const dataSize = output.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeText = (position, text) => {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(position + i, text.charCodeAt(i));
    }
  };

  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, OUTPUT_SAMPLE_RATE, true);
  view.setUint32(28, OUTPUT_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, dataSize, true);
  new Int16Array(buffer, 44).set(output);

  return new Blob([buffer], { type: "audio/wav" });
}

/**
 * Captures microphone audio as PCM WAV for consistent browser playback.
 * Pass maxSeconds: null to record without a time limit.
 */
export default function useAudioRecorder({ maxSeconds = 30 } = {}) {
  const hasTimeLimit = Number.isFinite(maxSeconds) && maxSeconds >= 0;
  const [status, setStatus] = useState("idle");
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(null);
  const [error, setError] = useState(null);

  const streamRef = useRef(null);
  const contextRef = useRef(null);
  const sourceRef = useRef(null);
  const processorRef = useRef(null);
  const silentGainRef = useRef(null);
  const chunksRef = useRef([]);
  const sampleRateRef = useRef(OUTPUT_SAMPLE_RATE);
  const isRecordingRef = useRef(false);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const startedAtRef = useRef(0);
  const urlRef = useRef(null);
  const mountedRef = useRef(false);

  const clearTimers = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const disconnectAudioNodes = () => {
    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    silentGainRef.current?.disconnect();
    silentGainRef.current = null;

    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") {
      context.close().catch((err) => console.error("Could not close audio context", err));
    }
  };

  const revokeUrl = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  };

  const fail = (message) => {
    clearTimers();
    isRecordingRef.current = false;
    disconnectAudioNodes();
    stopTracks();
    if (!mountedRef.current) return;
    setError(message);
    setStatus("error");
  };

  const stop = useCallback(() => {
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    clearTimers();
    disconnectAudioNodes();
    stopTracks();

    const duration = (Date.now() - startedAtRef.current) / 1000;
    const seconds = hasTimeLimit ? Math.min(maxSeconds, duration) : duration;
    const blob = createWavBlob(chunksRef.current, sampleRateRef.current);
    chunksRef.current = [];

    if (!mountedRef.current) return;
    if (blob.size <= 44) {
      setError("No audio was captured. Please check your microphone and try again.");
      setStatus("error");
      return;
    }

    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    setElapsed(Math.round(seconds));
    setRecording({ blob, url, duration: seconds, mimeType: blob.type });
    setStatus("recorded");
  }, [hasTimeLimit, maxSeconds]);

  const start = useCallback(async () => {
    if (status === "requesting" || status === "recording") return;

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Audio recording isn't supported in this browser. Use a recent browser over HTTPS or localhost.");
      setStatus("error");
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setError("Audio recording isn't supported in this browser. Try a recent version of Chrome, Edge, Firefox or Safari.");
      setStatus("error");
      return;
    }

    revokeUrl();
    setRecording(null);
    setError(null);
    setElapsed(0);
    chunksRef.current = [];
    setStatus("requesting");

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      fail(describeError(err));
      return;
    }

    if (!mountedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    try {
      const context = new AudioContextClass();
      contextRef.current = context;
      await context.resume();

      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      const silentGain = context.createGain();
      silentGain.gain.value = 0;

      processor.onaudioprocess = (event) => {
        if (isRecordingRef.current) {
          chunksRef.current.push(new Float32Array(event.inputBuffer.getChannelData(0)));
        }
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(context.destination);
      streamRef.current = stream;
      sourceRef.current = source;
      processorRef.current = processor;
      silentGainRef.current = silentGain;
      sampleRateRef.current = context.sampleRate;
      startedAtRef.current = Date.now();
      isRecordingRef.current = true;
      setStatus("recording");

      intervalRef.current = setInterval(() => {
        const seconds = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsed(hasTimeLimit ? Math.min(maxSeconds, seconds) : seconds);
      }, 200);
      if (hasTimeLimit) {
        timeoutRef.current = setTimeout(stop, maxSeconds * 1000);
      }
    } catch (err) {
      stream.getTracks().forEach((track) => track.stop());
      fail(describeError(err));
    }
  }, [status, hasTimeLimit, maxSeconds, stop]);

  const reset = useCallback(() => {
    isRecordingRef.current = false;
    clearTimers();
    disconnectAudioNodes();
    stopTracks();
    revokeUrl();
    chunksRef.current = [];
    setRecording(null);
    setError(null);
    setElapsed(0);
    setStatus("idle");
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      isRecordingRef.current = false;
      clearTimers();
      disconnectAudioNodes();
      stopTracks();
      revokeUrl();
    };
  }, []);

  return { status, elapsed, maxSeconds, recording, error, start, stop, reset };
}
