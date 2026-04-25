"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";

const availableDays = [90, 60, 30, 14, 7, 1];

export default function AlertPreferences() {
  const [alertDays, setAlertDays] = useState<number[]>([]);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/alerts/preferences")
      .then((res) => res.json())
      .then((data) => {
        setAlertDays(data.alertDays || [30, 14, 7, 1]);
        setEmailEnabled(data.emailEnabled ?? true);
      })
      .catch(() => {
        setAlertDays([30, 14, 7, 1]);
        setEmailEnabled(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleDay = (day: number) => {
    setAlertDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => b - a)
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/alerts/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertDays, emailEnabled }),
      });
      if (res.ok) {
        toast.success("Preferences saved");
      } else {
        toast.error("Failed to save preferences");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading preferences...</div>;
  }

  return (
    <div className="border border-gray-200 rounded-lg bg-white shadow-sm">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Email Alert Preferences</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Enable email alerts</span>
            <button
              type="button"
              role="switch"
              aria-checked={emailEnabled}
              onClick={() => setEmailEnabled(!emailEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                emailEnabled ? "bg-brand-600" : "bg-gray-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  emailEnabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Choose when to receive email alerts before compliance deadlines.
        </p>
        <div className="space-y-3">
          {availableDays.map((day) => (
            <div key={day} className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`day-${day}`}
                checked={alertDays.includes(day)}
                onChange={() => toggleDay(day)}
                disabled={!emailEnabled}
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 disabled:opacity-50"
              />
              <label
                htmlFor={`day-${day}`}
                className="text-sm font-medium text-gray-700 disabled:opacity-50"
              >
                {day} days before
              </label>
            </div>
          ))}
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-6 px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </div>
    </div>
  );
}