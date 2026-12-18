"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2, Save } from "lucide-react";

export function SettingsClient({
  user,
}: {
  user: {
    name: string;
    email: string;
    profile: { units: string } | null;
    preferences: {
      emailReminders: boolean;
      workoutReminders: boolean;
      nutritionReminders: boolean;
      aiCoachTone: string;
      privacyHidePhotosOverview: boolean;
    } | null;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [units, setUnits] = useState(user.profile?.units || "METRIC");
  const [emailReminders, setEmailReminders] = useState(
    user.preferences?.emailReminders ?? true
  );
  const [workoutReminders, setWorkoutReminders] = useState(
    user.preferences?.workoutReminders ?? true
  );
  const [nutritionReminders, setNutritionReminders] = useState(
    user.preferences?.nutritionReminders ?? true
  );
  const [aiCoachTone, setAiCoachTone] = useState(
    user.preferences?.aiCoachTone || "STRUCTURED"
  );
  const [hidePhotos, setHidePhotos] = useState(
    user.preferences?.privacyHidePhotosOverview ?? true
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/account/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          units,
          emailReminders,
          workoutReminders,
          nutritionReminders,
          aiCoachTone,
          privacyHidePhotosOverview: hidePhotos,
        }),
      });
      if (res.ok) {
        setSavedMsg("Settings saved.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    const res = await fetch("/api/account/delete", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-5"
      >
        <h2 className="text-base font-bold">Profile &amp; Preferences</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Units</label>
            <select
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            >
              <option value="METRIC">Metric (kg / cm)</option>
              <option value="IMPERIAL">Imperial (lbs / ft)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">AI Coach Tone</label>
          <select
            value={aiCoachTone}
            onChange={(e) => setAiCoachTone(e.target.value)}
            className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
          >
            <option value="STRUCTURED">Structured &amp; Technical</option>
            <option value="SUPPORTIVE">Supportive</option>
            <option value="CONCISE">Ultra Concise</option>
          </select>
        </div>

        <div className="space-y-2 border-t border-[#E6E9E5] pt-4 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={workoutReminders}
              onChange={(e) => setWorkoutReminders(e.target.checked)}
              className="accent-[#286B52]"
            />
            <span>Enable workout session reminders</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={nutritionReminders}
              onChange={(e) => setNutritionReminders(e.target.checked)}
              className="accent-[#286B52]"
            />
            <span>Enable nutrition check-in reminders</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => setEmailReminders(e.target.checked)}
              className="accent-[#286B52]"
            />
            <span>Weekly milestone email summaries</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hidePhotos}
              onChange={(e) => setHidePhotos(e.target.checked)}
              className="accent-[#286B52]"
            />
            <span>Hide progress thumbnails from dashboard overview</span>
          </label>
        </div>

        {savedMsg && (
          <p className="text-xs font-semibold text-[#286B52]">{savedMsg}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>

      {/* Privacy & Data Ownership */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold">Privacy, Export &amp; Deletion</h2>
        <p className="text-xs text-[#747B76]">
          Download a complete JSON copy of your fitness assessments, programs,
          workout logs, nutrition logs, and progress history—or permanently erase
          your account and private files.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="/api/account/export"
            className="inline-flex items-center gap-2 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-4 py-2 text-xs font-semibold text-[#171A19] hover:bg-[#E6E9E5]"
          >
            <Download className="h-4 w-4 text-[#286B52]" />
            Export My Data (JSON)
          </a>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="rounded-md bg-red-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-[#E6E9E5] px-3 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
