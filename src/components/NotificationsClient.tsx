"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, Check } from "lucide-react";

export function NotificationsClient({
  notifications,
}: {
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    body: string;
    link: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
}) {
  const router = useRouter();

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#747B76]">
          {notifications.filter((n) => !n.isRead).length} unread notification(s)
        </p>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E9E5] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#F4F5F2]"
        >
          <Check className="h-3.5 w-3.5 text-[#286B52]" />
          Mark all read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-8 text-center text-sm text-[#747B76]">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border p-4 ${
                n.isRead
                  ? "border-[#E6E9E5] bg-white"
                  : "border-[#286B52]/40 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Bell
                    className={`mt-0.5 h-4 w-4 ${
                      n.isRead ? "text-[#747B76]" : "text-[#286B52]"
                    }`}
                  />
                  <div>
                    <span className="text-[10px] font-bold tracking-wider text-[#286B52] uppercase">
                      {n.type}
                    </span>
                    <h3 className="text-sm font-bold text-[#171A19]">
                      {n.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#747B76]">{n.body}</p>
                    {n.link && (
                      <Link
                        href={n.link}
                        className="mt-2 inline-block text-xs font-semibold text-[#286B52] underline"
                      >
                        Open →
                      </Link>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-[#747B76]">
                  {n.createdAt.slice(0, 10)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
