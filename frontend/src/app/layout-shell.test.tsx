// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

afterEach(cleanup);

const { mockPathname, mockPush, mockInvalidateQueries, mockIsSuperuser } =
  vi.hoisted(() => ({
    mockPathname: vi.fn(),
    mockPush: vi.fn(),
    mockInvalidateQueries: vi.fn(),
    mockIsSuperuser: vi.fn(),
  }));

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: { alt: string }) => <img alt={alt} {...props} />,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mockInvalidateQueries }),
}));

vi.mock("../components/SearchBar", () => ({
  SearchBar: () => <div data-testid="search-bar" />,
}));

vi.mock("../components/AuthHeader", () => ({
  AuthHeader: () => <div className="auth-header" data-testid="auth-header" />,
}));

vi.mock("../components/FeedbackButton", () => ({
  FeedbackProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useFeedback: () => ({ open: () => {} }),
}));

vi.mock("../components/EmailVerificationGate", () => ({
  EmailVerificationProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useEmailVerification: () => ({
    requireVerification: (action: () => void) => action(),
  }),
}));

vi.mock("../components/social/SocialSidebar", () => ({
  SocialSidebar: () => <div data-testid="social-sidebar" />,
}));

vi.mock("../components/LeftNav", () => ({
  LeftNav: ({ onOpenMcpAnnouncement }: { onOpenMcpAnnouncement: () => void }) => (
    <div data-testid="left-nav">
      <button type="button" data-testid="left-nav-mcp" onClick={onOpenMcpAnnouncement} />
    </div>
  ),
}));

vi.mock("../components/LeftNavContext", () => ({
  LeftNavProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useLeftNav: () => ({ open: false, toggle: () => {}, setOpen: () => {} }),
}));

vi.mock("../hooks/usePageTracking", () => ({
  usePageTracking: () => {},
}));

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({ isSuperuser: mockIsSuperuser() }),
}));

vi.mock("../components/assistant/AssistantBar", () => ({
  AssistantBar: ({ ticker, tab }: { ticker: string; tab: string }) => (
    <div data-testid="assistant-bar" data-ticker={ticker} data-tab={tab} />
  ),
}));

vi.mock("../styles/social-sidebar.css", () => ({}));
vi.mock("../styles/left-nav.css", () => ({}));

vi.mock("../i18n", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    locale: "en",
  }),
}));

vi.mock("../utils/trackRecord", () => ({
  trackRecordLine: (_translate: unknown, locale: string) =>
    `track record written for ${locale}`,
}));

import { LayoutShell } from "./layout-shell";
import { MCP_ANNOUNCEMENT_DISMISSED_STORAGE_KEY } from "../hooks/useMcpAnnouncement";

function createLocalStorageStub() {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
}

describe("LayoutShell", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/en/PETR4");
    mockPush.mockClear();
    mockInvalidateQueries.mockClear();
    mockIsSuperuser.mockReturnValue(false);
    vi.stubGlobal("localStorage", createLocalStorageStub());
  });

  it("renders the SPONDA header brand on auth pages", () => {
    mockPathname.mockReturnValue("/en/login");

    render(
      <LayoutShell>
        <div>Login content</div>
      </LayoutShell>,
    );

    const authHeader = document.querySelector(".app-header-auth");
    expect(authHeader).not.toBeNull();
    expect(authHeader!.querySelector(".app-header-logo")?.textContent).toBe(
      "SPONDA",
    );
    expect(
      authHeader!.querySelector('[data-testid="auth-header"]'),
    ).not.toBeNull();
    expect(document.querySelector('[data-testid="search-bar"]')).toBeNull();
    expect(authHeader!.textContent).not.toContain("screener.link_label");
  });

  it("prints the track record in the reader's language in the footer", () => {
    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    const performance = document.querySelector(".app-footer-performance");
    expect(performance).not.toBeNull();
    expect(performance!.textContent).toContain("track record written for en");
    expect(performance!.textContent).toContain("footer.past_results");
  });

  it("keeps the full header on non-auth pages", () => {
    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    const header = document.querySelector(".app-header");
    expect(header).not.toBeNull();
    expect(header!.classList.contains("app-header-auth")).toBe(false);
    expect(header!.querySelector(".app-header-logo")?.textContent).toBe(
      "SPONDA",
    );
    expect(document.querySelector('[data-testid="search-bar"]')).not.toBeNull();
    expect(header!.textContent).toContain("screener.link_label");
  });

  it("stops reserving sidebar gutters on auth pages", () => {
    mockPathname.mockReturnValue("/en/login");

    render(
      <LayoutShell>
        <div>Login content</div>
      </LayoutShell>,
    );

    const body = document.querySelector(".app-body")!;
    expect(body.classList.contains("app-body-full-width")).toBe(true);
    expect(document.querySelector('[data-testid="left-nav"]')).toBeNull();
    expect(document.querySelector('[data-testid="social-sidebar"]')).toBeNull();
  });

  it("keeps the sidebar gutters on non-auth pages", () => {
    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    const body = document.querySelector(".app-body")!;
    expect(body.classList.contains("app-body-full-width")).toBe(false);
  });

  it("shows the MCP announcement on first load and hides it after dismissal", () => {
    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    expect(document.querySelector(".mcp-announcement-overlay")).not.toBeNull();

    fireEvent.click(screen.getByText("mcp.maybe_later"));

    expect(document.querySelector(".mcp-announcement-overlay")).toBeNull();
    expect(
      window.localStorage.getItem(MCP_ANNOUNCEMENT_DISMISSED_STORAGE_KEY),
    ).toBe("true");
  });

  it("does not show the MCP announcement when it was dismissed before", () => {
    window.localStorage.setItem(MCP_ANNOUNCEMENT_DISMISSED_STORAGE_KEY, "true");

    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    expect(document.querySelector(".mcp-announcement-overlay")).toBeNull();
  });

  it("reopens the MCP announcement from the header MCP button", () => {
    window.localStorage.setItem(MCP_ANNOUNCEMENT_DISMISSED_STORAGE_KEY, "true");

    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    const mcpButton = document.querySelector(".app-header-mcp-link")!;
    expect(mcpButton).not.toBeNull();
    expect(mcpButton.textContent).toContain("MCP");

    fireEvent.click(mcpButton);

    expect(document.querySelector(".mcp-announcement-overlay")).not.toBeNull();
  });

  it("publishes the measured header height so the left nav can start below it", () => {
    // On phones the header wraps to two rows (search box on its own row),
    // so a hard-coded nav offset would leave the first rows hidden under it.
    const HEADER_HEIGHT = 110;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly callback: () => void) {}
        observe(target: Element) {
          vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
            height: HEADER_HEIGHT,
          } as DOMRect);
          this.callback();
        }
        disconnect() {}
      },
    );

    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    expect(
      document.documentElement.style.getPropertyValue("--app-header-height"),
    ).toBe(`${HEADER_HEIGHT}px`);
  });

  it("reopens the MCP announcement from the left nav entry", () => {
    window.localStorage.setItem(MCP_ANNOUNCEMENT_DISMISSED_STORAGE_KEY, "true");

    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );
    expect(document.querySelector(".mcp-announcement-overlay")).toBeNull();

    fireEvent.click(screen.getByTestId("left-nav-mcp"));

    expect(document.querySelector(".mcp-announcement-overlay")).not.toBeNull();
  });

  it("does not render the MCP button or announcement on auth pages", () => {
    mockPathname.mockReturnValue("/en/login");

    render(
      <LayoutShell>
        <div>Login content</div>
      </LayoutShell>,
    );

    expect(document.querySelector(".app-header-mcp-link")).toBeNull();
    expect(document.querySelector(".mcp-announcement-overlay")).toBeNull();
  });

  it("renders the assistant bar for a superuser on a company page", () => {
    mockIsSuperuser.mockReturnValue(true);
    mockPathname.mockReturnValue("/en/PETR4");

    render(
      <LayoutShell>
        <div>Company content</div>
      </LayoutShell>,
    );

    const assistantBar = screen.getByTestId("assistant-bar");
    expect(assistantBar.getAttribute("data-ticker")).toBe("PETR4");
  });
});
