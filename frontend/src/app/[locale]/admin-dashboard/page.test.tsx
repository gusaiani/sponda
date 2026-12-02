// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render as renderBare, screen, cleanup, waitFor, within, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * The page fetches through react-query, so it needs a client. Retries are off
 * and gcTime is zero so a failing request fails once, immediately, and nothing
 * leaks between tests.
 */
function render(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return renderBare(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

const authState = {
  isAuthenticated: true,
  isSuperuser: true,
  isLoading: false,
};

vi.mock("../../../hooks/useAuth", () => ({
  useAuth: () => authState,
}));

vi.mock("../../../i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key, locale: "pt" }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import AdminDashboardPage from "./page";

function makeMcpQueryStats(overrides: Record<string, unknown> = {}) {
  return {
    top_indicators: [
      { indicator: "pe10", screen_count: 30 },
      { indicator: "current_ratio", screen_count: 4 },
    ],
    top_countries: [{ country: "BR", screen_count: 12 }],
    top_sectors: [{ sector: "Oil", screen_count: 5 }],
    zero_result_screens: { count: 3, total_screens: 40 },
    failed_symbol_lookups: [{ symbol: "NOPE9", request_count: 2 }],
    ...overrides,
  };
}

function makeMcpStats(overrides: Record<string, unknown> = {}) {
  return {
    queries: makeMcpQueryStats(),
    periods: {
      day: { total_calls: 12, tool_calls: 9, unique_clients: 3, failed_calls: 1, rate_limited_calls: 0 },
      week: { total_calls: 40, tool_calls: 31, unique_clients: 7, failed_calls: 2, rate_limited_calls: 1 },
      month: { total_calls: 90, tool_calls: 70, unique_clients: 11, failed_calls: 4, rate_limited_calls: 1 },
      year: { total_calls: 90, tool_calls: 70, unique_clients: 11, failed_calls: 4, rate_limited_calls: 1 },
      all_time: { total_calls: 90, tool_calls: 70, unique_clients: 11, failed_calls: 4, rate_limited_calls: 1 },
    },
    top_tools: [
      { tool_name: "screen_companies", call_count: 45 },
      { tool_name: "get_company", call_count: 20 },
    ],
    top_clients: [{ client_name: "claude-code", connection_count: 6 }],
    daily_calls: [
      { date: "2026-08-14", call_count: 5 },
      { date: "2026-08-15", call_count: 12 },
    ],
    ...overrides,
  };
}

function makeUserStats(overrides: Record<string, unknown> = {}) {
  return {
    email: "someone@example.com",
    date_joined: "2026-03-21T16:01:00Z",
    last_login: "2026-08-19T14:07:00Z",
    allow_contact: false,
    is_superuser: false,
    page_views: { day: 1, week: 2, month: 3 },
    lookups: { week: 4 },
    favorites_count: 0,
    saved_lists_count: 0,
    visits_count: 0,
    ...overrides,
  };
}

function makeDashboardData(overrides: Record<string, unknown> = {}) {
  return {
    users: [],
    page_views: {
      day: { total_views: 100, unique_visitors: 20, authenticated_views: 5, anonymous_views: 95 },
    },
    top_pages: [],
    top_tickers: {},
    signup_stats: { total: 3, day: 0, week: 1, month: 2, year: 3 },
    mcp: makeMcpStats(),
    favorites_count: 0,
    saved_lists_count: 0,
    alerts_created_count: 0,
    active_alerts_count: 0,
    ...overrides,
  };
}

function mockDashboardResponse(data: Record<string, unknown>) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => data }),
  );
}

async function findMcpSection(): Promise<HTMLElement> {
  return screen.findByRole("region", { name: "Servidor MCP" });
}

describe("AdminDashboardPage — users section", () => {
  beforeEach(() => {
    authState.isAuthenticated = true;
    authState.isSuperuser = true;
    authState.isLoading = false;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows only the collapsed heading with the user count on page load", async () => {
    mockDashboardResponse(makeDashboardData({ users: [makeUserStats()] }));
    render(<AdminDashboardPage />);

    const toggle = await screen.findByRole("button", { name: "Usuários (1)" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("someone@example.com")).toBeNull();
  });

  it("reveals the user table when the heading is clicked", async () => {
    mockDashboardResponse(makeDashboardData({ users: [makeUserStats()] }));
    render(<AdminDashboardPage />);

    const toggle = await screen.findByRole("button", { name: "Usuários (1)" });
    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("someone@example.com")).toBeTruthy();
  });

  it("collapses the user table again on a second click", async () => {
    mockDashboardResponse(makeDashboardData({ users: [makeUserStats()] }));
    render(<AdminDashboardPage />);

    const toggle = await screen.findByRole("button", { name: "Usuários (1)" });
    fireEvent.click(toggle);
    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("someone@example.com")).toBeNull();
  });
});

describe("AdminDashboardPage: alert overview cards", () => {
  beforeEach(() => {
    authState.isAuthenticated = true;
    authState.isSuperuser = true;
    authState.isLoading = false;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows the lifetime count of created alerts in its own card", async () => {
    mockDashboardResponse(makeDashboardData({ alerts_created_count: 20, active_alerts_count: 7 }));
    render(<AdminDashboardPage />);

    const label = await screen.findByText("Alertas criados");
    expect(within(label.parentElement as HTMLElement).getByText("20")).toBeTruthy();
  });

  it("shows the count of currently active alerts in its own card", async () => {
    mockDashboardResponse(makeDashboardData({ alerts_created_count: 20, active_alerts_count: 7 }));
    render(<AdminDashboardPage />);

    const label = await screen.findByText("Alertas ativos");
    expect(within(label.parentElement as HTMLElement).getByText("7")).toBeTruthy();
  });

  it("renders a response cached before the alert counts existed", async () => {
    // The query cache persists to localStorage for a day, so the first render
    // after a deploy can carry the previous response shape. Formatting a
    // missing count used to throw and take the whole page down.
    const responseFromBeforeAlertCounts: Record<string, unknown> = makeDashboardData();
    delete responseFromBeforeAlertCounts.alerts_created_count;
    delete responseFromBeforeAlertCounts.active_alerts_count;
    mockDashboardResponse(responseFromBeforeAlertCounts);
    render(<AdminDashboardPage />);

    const createdLabel = await screen.findByText("Alertas criados");
    expect(within(createdLabel.parentElement as HTMLElement).getByText("…")).toBeTruthy();
    const activeLabel = screen.getByText("Alertas ativos");
    expect(within(activeLabel.parentElement as HTMLElement).getByText("…")).toBeTruthy();
    expect(screen.getByText("Painel de Administração")).toBeTruthy();
  });

  it("formats large alert counts with the locale number formatter", async () => {
    mockDashboardResponse(makeDashboardData({ alerts_created_count: 1234, active_alerts_count: 5678 }));
    render(<AdminDashboardPage />);

    const createdLabel = await screen.findByText("Alertas criados");
    expect(within(createdLabel.parentElement as HTMLElement).getByText("1.234")).toBeTruthy();
    const activeLabel = screen.getByText("Alertas ativos");
    expect(within(activeLabel.parentElement as HTMLElement).getByText("5.678")).toBeTruthy();
  });
});

describe("AdminDashboardPage — MCP usage section", () => {
  beforeEach(() => {
    authState.isAuthenticated = true;
    authState.isSuperuser = true;
    authState.isLoading = false;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows MCP tool calls in the last 24h as an overview card", async () => {
    // tool_calls (9), not total_calls (12): every connection also logs its
    // protocol handshake (initialize, tools/list, notifications), which is
    // audit detail, not usage — the card must count real tool invocations.
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const card = await screen.findByText("Tools MCP (24h)");
    expect(within(card.parentElement as HTMLElement).getByText("9")).toBeTruthy();
  });

  it("renders one row per period with calls, tool calls and unique clients", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    const weekRow = within(section).getByText("7 dias").closest("tr") as HTMLElement;
    const cells = within(weekRow).getAllByRole("cell").map((cell) => cell.textContent);
    expect(cells).toEqual(["7 dias", "40", "31", "7", "2", "1"]);
  });

  it("ranks the most-called tools", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getByText("screen_companies")).toBeTruthy();
    expect(within(section).getByText("get_company")).toBeTruthy();
  });

  it("lists the clients that connected", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getByText("claude-code")).toBeTruthy();
  });

  it("says so plainly when nothing has been recorded yet", async () => {
    mockDashboardResponse(
      makeDashboardData({ mcp: makeMcpStats({ top_tools: [], top_clients: [] }) }),
    );
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getByText("Nenhuma chamada registrada")).toBeTruthy();
    expect(within(section).getByText("Nenhum cliente identificado")).toBeTruthy();
  });

  it("ranks the indicators, countries and sectors screens actually used", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getByText("pe10")).toBeTruthy();
    expect(within(section).getByText("current_ratio")).toBeTruthy();
    expect(within(section).getByText("BR")).toBeTruthy();
    expect(within(section).getByText("Oil")).toBeTruthy();
  });

  it("shows the zero-result screen rate", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(
      within(section).getByText("Screens sem resultado: 3 de 40"),
    ).toBeTruthy();
  });

  it("lists the symbols callers asked for that could not be served", async () => {
    mockDashboardResponse(makeDashboardData());
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    const symbolRow = within(section).getByText("NOPE9").closest("tr") as HTMLElement;
    expect(within(symbolRow).getByText("2")).toBeTruthy();
  });

  it("says so plainly when no queries were mined yet", async () => {
    mockDashboardResponse(
      makeDashboardData({
        mcp: makeMcpStats({
          queries: makeMcpQueryStats({
            top_indicators: [],
            top_countries: [],
            top_sectors: [],
            zero_result_screens: { count: 0, total_screens: 0 },
            failed_symbol_lookups: [],
          }),
        }),
      }),
    );
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getAllByText("Nenhum registro").length).toBe(4);
  });

  it("does not crash on a backend without query stats", async () => {
    mockDashboardResponse(
      makeDashboardData({ mcp: makeMcpStats({ queries: undefined }) }),
    );
    render(<AdminDashboardPage />);

    const section = await findMcpSection();
    expect(within(section).getByText("screen_companies")).toBeTruthy();
    expect(within(section).queryByText("Consultas (30 dias)")).toBeNull();
  });

  it("does not crash when the API omits the mcp section", async () => {
    const { mcp: _omitted, ...withoutMcp } = makeDashboardData();
    mockDashboardResponse(withoutMcp);
    render(<AdminDashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Painel de Administração/i })).toBeTruthy();
    });
    expect(screen.queryByRole("region", { name: "Servidor MCP" })).toBeNull();
  });
});
