"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, SwitchCamera } from "lucide-react";

function cameraError(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") return "Izin kamera belum diberikan. Izinkan kamera lewat pengaturan situs di browser, lalu coba lagi.";
    if (error.name === "NotFoundError") return "Kamera tidak ditemukan di perangkat ini. Kamu bisa memilih foto dari galeri.";
    if (error.name === "NotReadableError" || error.name === "AbortError") return "Kamera belum bisa diakses. Tutup aplikasi lain yang memakai kamera, lalu coba lagi.";
  }
  return error instanceof Error ? error.message : "Kamera belum bisa dibuka. Coba lagi atau pilih foto dari galeri.";
}

export function ProfileCamera({ active, facing, busy, onCapture, onNativeCapture, captureName }: {
  active: boolean;
  facing: "user" | "environment";
  busy: boolean;
  onCapture: (file: File) => Promise<void>;
  onNativeCapture: () => void;
  captureName?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const generationRef = useRef(0);
  const capturePendingRef = useRef(false);
  const [state, setState] = useState({
    deviceId: "", attempt: 0, ready: false, capturing: false, error: "",
    devices: [] as MediaDeviceInfo[], currentDeviceId: "",
  });

  useEffect(() => {
    if (!active) return;
    const generation = ++generationRef.current;
    const video = videoRef.current;
    let stream: MediaStream | undefined;
    function stop() {
      stream?.getTracks().forEach(track => track.stop());
      if (video && video.srcObject === stream) video.srcObject = null;
    }
    async function start() {
      try {
        if (!window.isSecureContext) throw new Error("Kamera langsung perlu HTTPS atau localhost. Gunakan kamera perangkat di bawah atau pilih foto dari galeri.");
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Browser ini belum mendukung kamera langsung. Gunakan kamera perangkat di bawah atau pilih foto dari galeri.");
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            ...(state.deviceId ? { deviceId: { exact: state.deviceId } } : { facingMode: { ideal: facing } }),
            width: { ideal: facing === "user" ? 960 : 1280 }, height: { ideal: 960 },
          },
        });
        // A permission prompt can resolve after the user has closed the camera.
        if (generation !== generationRef.current || !video) { stop(); return; }
        video.srcObject = stream;
        await video.play();
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (generation !== generationRef.current) return;
        stream.getVideoTracks().forEach(track => track.addEventListener("ended", () => {
          if (generation === generationRef.current) setState(current => ({ ...current, ready: false, error: "Koneksi kamera terhenti. Coba buka kamera lagi." }));
        }));
        setState(current => ({ ...current, ready: true, error: "", devices: devices.filter(device => device.kind === "videoinput"), currentDeviceId: stream?.getVideoTracks()[0]?.getSettings().deviceId ?? "" }));
      } catch (error) {
        stop();
        if (generation === generationRef.current) setState(current => ({ ...current, ready: false, error: cameraError(error) }));
      }
    }
    void start();
    return () => { generationRef.current = generation + 1; stop(); };
  }, [active, facing, state.deviceId, state.attempt]);

  async function capture() {
    const video = videoRef.current;
    if (!active || !state.ready || busy || capturePendingRef.current || !video?.videoWidth || !video.videoHeight) return;
    capturePendingRef.current = true;
    const generation = generationRef.current;
    setState(current => ({ ...current, capturing: true, error: "" }));
    try {
      const scale = Math.min(1, 1200 / Math.max(video.videoWidth, video.videoHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Foto belum bisa diambil. Coba lagi atau pilih foto dari galeri.");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (generation !== generationRef.current) return;
      if (!blob) throw new Error("Foto belum bisa diambil. Coba lagi, ya.");
      await onCapture(new File([blob], captureName ?? (facing === "user" ? "Foto profil.jpg" : "Cerita dari kamera.jpg"), { type: "image/jpeg" }));
    } catch (error) {
      if (generation === generationRef.current) setState(current => ({ ...current, error: cameraError(error) }));
    } finally {
      capturePendingRef.current = false;
      if (generation === generationRef.current) setState(current => ({ ...current, capturing: false }));
    }
  }

  const locked = busy || state.capturing;
  return (
    <div className="mt-5 space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-[#12312d]">
        <video ref={videoRef} autoPlay playsInline muted aria-label="Pratinjau kamera" className="max-h-[45dvh] min-h-40 w-full object-contain" />
        {!state.ready && !state.error && <p role="status" className="absolute inset-0 flex items-center justify-center px-5 text-center text-sm leading-relaxed text-white">Menunggu kamera…<br />Izinkan akses kamera saat diminta browser.</p>}
      </div>
      {state.error && <div role="alert" className="space-y-3"><p className="text-sm leading-relaxed text-destructive">{state.error}</p><div className="flex flex-wrap gap-x-5 gap-y-1"><button type="button" disabled={locked} onClick={() => setState(current => ({ ...current, attempt: current.attempt + 1, deviceId: "", ready: false, error: "" }))} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary disabled:opacity-40"><RefreshCw size={17} aria-hidden="true" />Coba lagi</button><button type="button" disabled={locked} onClick={onNativeCapture} className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4 disabled:opacity-40">Gunakan kamera perangkat</button></div></div>}
      <div className="flex gap-3">
        {state.devices.length > 1 && <button type="button" aria-label="Ganti kamera" disabled={!state.ready || locked} onClick={() => {
          const index = state.devices.findIndex(device => device.deviceId === state.currentDeviceId);
          const next = state.devices[(index + 1) % state.devices.length];
          setState(current => ({ ...current, deviceId: next.deviceId, ready: false, error: "" }));
        }} className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border text-primary disabled:opacity-40"><SwitchCamera size={23} aria-hidden="true" /></button>}
        <button type="button" onClick={capture} disabled={!state.ready || locked} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground disabled:opacity-40"><Camera size={20} aria-hidden="true" />{locked ? "Menyimpan foto…" : "Ambil foto"}</button>
      </div>
    </div>
  );
}
