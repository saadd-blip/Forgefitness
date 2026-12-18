"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Upload, Trash2, Columns2 } from "lucide-react";

interface PhotoMeta {
  id: string;
  recordDate: string;
  angle: string;
  caption: string | null;
  isPrivate: boolean;
}

export function JournalClient({ photos }: { photos: PhotoMeta[] }) {
  const router = useRouter();
  const [angle, setAngle] = useState("FRONT");
  const [recordDate, setRecordDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [caption, setCaption] = useState("");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [beforeId, setBeforeId] = useState(photos[photos.length - 1]?.id || "");
  const [afterId, setAfterId] = useState(photos[0]?.id || "");

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select an image file.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("angle", angle);
      form.append("recordDate", recordDate);
      form.append("caption", caption);
      form.append("consent", consent ? "true" : "false");

      const res = await fetch("/api/photos", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setFile(null);
      setCaption("");
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/photos/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-lg border border-[#286B52]/30 bg-white p-4 text-xs text-[#171A19]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
        <div>
          <strong>Private Encrypted-Session Access Only:</strong> Progress
          photographs are stored outside public web directories and streamed
          exclusively to your authenticated session. Neither other users nor
          public URLs can access them.
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
      >
        <h2 className="text-base font-bold">Add Private Check-In Photo</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Date</label>
            <input
              type="date"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Angle</label>
            <select
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            >
              <option value="FRONT">Front</option>
              <option value="SIDE">Side</option>
              <option value="BACK">Back</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Image (JPG/PNG/WEBP, max 5MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-1 w-full text-xs"
            />
          </div>
        </div>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional note (e.g. Week 4 morning check-in)"
          className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
        />

        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="accent-[#286B52]"
          />
          <span>
            I consent to privately storing this check-in photo on my account.
          </span>
        </label>

        {error && (
          <p className="rounded bg-red-50 p-2.5 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading Privately..." : "Upload Private Photo"}
        </button>
      </form>

      {/* Before / After Comparison */}
      {photos.length >= 2 && (
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4">
          <h3 className="flex items-center gap-2 text-base font-bold">
            <Columns2 className="h-4 w-4 text-[#286B52]" />
            Private Before &amp; After Comparison
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <select
                value={beforeId}
                onChange={(e) => setBeforeId(e.target.value)}
                className="mb-2 w-full rounded-md border border-[#E6E9E5] px-3 py-1.5 text-xs font-semibold"
              >
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    Before: {p.recordDate} ({p.angle})
                  </option>
                ))}
              </select>
              {beforeId && (
                <img
                  src={`/api/photos/${beforeId}`}
                  alt="Before check-in"
                  className="h-72 w-full rounded-lg border border-[#E6E9E5] object-cover"
                />
              )}
            </div>
            <div>
              <select
                value={afterId}
                onChange={(e) => setAfterId(e.target.value)}
                className="mb-2 w-full rounded-md border border-[#E6E9E5] px-3 py-1.5 text-xs font-semibold"
              >
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    After: {p.recordDate} ({p.angle})
                  </option>
                ))}
              </select>
              {afterId && (
                <img
                  src={`/api/photos/${afterId}`}
                  alt="Latest check-in"
                  className="h-72 w-full rounded-lg border border-[#E6E9E5] object-cover"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <h3 className="text-base font-bold">Your Private Photo Timeline</h3>
        {photos.length === 0 ? (
          <p className="mt-3 text-sm text-[#747B76]">
            No private photos uploaded yet. Optional check-in photos help you
            compare visual changes alongside measurements.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-lg border border-[#E6E9E5] bg-[#F4F5F2]"
              >
                <img
                  src={`/api/photos/${p.id}`}
                  alt={`Private check-in ${p.recordDate}`}
                  className="h-56 w-full object-cover"
                />
                <div className="flex items-center justify-between p-3 text-xs">
                  <div>
                    <p className="font-bold">
                      {p.recordDate} · {p.angle}
                    </p>
                    {p.caption && (
                      <p className="text-[#747B76]">{p.caption}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    aria-label="Delete private photo"
                    className="rounded p-1.5 text-[#747B76] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
