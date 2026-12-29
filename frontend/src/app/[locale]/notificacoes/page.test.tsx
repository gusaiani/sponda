// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import NotificationsPage from "./page";
import type { AlertNotificationEntry } from "../../../hooks/useAlertNotifications";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const mockAlertNotifications = vi.hoisted(() => ({
  current: [] as AlertNotificationEntry[],
}));

vi.mock("next/link", () => ({
  default: ({ children, ...props }: { children: React.ReactNode }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ locale: "pt" }),
}));

vi.mock("../../../hooks/useAuth", () => ({
  useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));

vi.mock("../../../hooks/useAlertNotifications", () => ({
  useAlertNotifications: () => ({
    count: mockAlertNotifications.current.length,
    notifications: mockAlertNotifications.current,
    dismissNotification: { mutate: vi.fn(), isPending: false },
    dismissAllNotifications: { mutate: vi.fn(), isPending: false },
  }),
}));

vi.mock("../../../hooks/useVisits", () => ({
  useRemindersList: () => ({ data: { count: 0, schedules: [] }, isLoading: false }),
  usePendingReminders: () => ({
    dismissReminder: { mutate: vi.fn(), isPending: false },
    dismissAllReminders: { mutate: vi.fn(), isPending: false },
  }),
}));

vi.mock("../../../i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
    locale: "pt",
  }),
}));

function makeAlertNotification(): AlertNotificationEntry {
  return {
    id: 1,
    ticker: "VULC3",
    indicator: "market_cap",
    comparison: "lte",
    threshold: "3000000000.000000",
    indicator_value: "2896121723.000000",
    dismissed_at: null,
    created_at: "2026-12-11T10:00:00Z",
  };
}

describe("NotificationsPage triggered alerts", () => {
  it("formats a market cap threshold in millions of the ticker's currency", () => {
    mockAlertNotifications.current = [makeAlertNotification()];
    render(<NotificationsPage />);

    const row = document.querySelector(".notifications-item-status") as HTMLElement;
    expect(row.textContent).toContain("R$ 3.000M");
    expect(row.textContent).not.toContain("3000000000");
  });
});
