"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import Link from "next/link";
import { useAuth } from "../../../hooks/useAuth";
import { useTranslation } from "../../../i18n";
import { formatNumber } from "../../../utils/format";

interface UserStats {
  email: string;
  date_joined: string;
  last_login: string | null;
  allow_contact: boolean;
  is_superuser: boolean;
  page_views: Record<string, number>;
  lookups: Record<string, number>;
  favorites_count: number;
  saved_lists_count: number;
  visits_count: number;
}

interface PeriodViewStats {
  total_views: number;
  unique_visitors: number;
  authenticated_views?: number;
  anonymous_views?: number;
}

interface TopPage {
  path: string;
  view_count: number;
}

interface TopTicker {
  ticker: string;
  lookup_count: number;
}

interface PeriodMcpStats {
  total_calls: number;
  tool_calls: number;
  unique_clients: number;
  failed_calls: number;
  rate_limited_calls: number;
}

interface TopMcpTool {
  tool_name: string;
  call_count: number;
}

interface TopMcpClient {
  client_name: string;
  connection_count: number;
}

interface McpTopIndicator {
  indicator: string;
  screen_count: number;
}

interface McpTopCountry {
  country: string;
  screen_count: number;
}

interface McpTopSector {
  sector: string;
  screen_count: number;
}

interface McpFailedSymbolLookup {
  symbol: string;
  request_count: number;
}

interface McpQueryStats {
  top_indicators: McpTopIndicator[];
  top_countries: McpTopCountry[];
  top_sectors: McpTopSector[];
  zero_result_screens: { count: number; total_screens: number };
  failed_symbol_lookups: McpFailedSymbolLookup[];
}

interface McpStats {
  periods: Record<string, PeriodMcpStats>;
  top_tools: TopMcpTool[];
  top_clients: TopMcpClient[];
  daily_calls: { date: string; call_count: number }[];
  // Absent on a backend that predates query mining.
  queries?: McpQueryStats;
}

interface DashboardData {
  users: UserStats[];
  page_views: Record<string, PeriodViewStats>;
  top_pages: TopPage[];
  top_tickers: Record<string, TopTicker[]>;
  signup_stats: Record<string, number>;
  // Absent on a backend that predates the MCP usage section.
  mcp?: McpStats;
  favorites_count: number;
  saved_lists_count: number;
  // Absent in a response cached before the alert cards shipped. The query
  // cache persists to localStorage for a day (see providers.tsx), so the
  // first render after a deploy can carry the previous response shape.
  alerts_created_count?: number;
  active_alerts_count?: number;
}

// Shown in a card whose value the rendered response does not carry. A cached
// response is refetched on mount, so the number replaces it within moments.
const PENDING_VALUE_PLACEHOLDER = "…";

const PERIOD_LABELS: Record<string, string> = {
  day: "24h",
  week: "7 dias",
  month: "30 dias",
  year: "1 ano",
  all_time: "Total",
  total: "Total",
};

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboardPage() {
  const { isAuthenticated, isSuperuser, isLoading: authLoading } = useAuth();
  const { locale } = useTranslation();
  // The user table is long; it starts collapsed so the dashboard opens on the
  // aggregate stats, and the heading toggles it.
  const [userListVisible, setUserListVisible] = useState(false);
  // react-query rather than fetch-in-an-effect: loading, error and data stop
  // being three pieces of state kept in sync by hand, and `enabled` expresses
  // "only admins fetch this" without an early return that has to remember to
  // clear the loading flag.
  const {
    data: dashboardData = null,
    isLoading,
    error,
  } = useQuery<DashboardData>({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/auth/admin/dashboard/", { credentials: "include" });
      if (!response.ok) throw new Error("Acesso negado");
      return response.json() as Promise<DashboardData>;
    },
    enabled: !authLoading && isAuthenticated && isSuperuser,
  });

  if (authLoading || isLoading) {
    return (
      <div className="admin-container">
        <p className="admin-loading">Carregando…</p>
      </div>
    );
  }

  if (!isAuthenticated || !isSuperuser) {
    return (
      <div className="admin-container">
        <h1 className="admin-title">Acesso restrito</h1>
        <p className="admin-text">Esta página é exclusiva para administradores.</p>
        <p className="admin-link">
          <Link href={`/${locale}`}>Voltar para a página inicial</Link>
        </p>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="admin-container">
        <h1 className="admin-title">Erro</h1>
        <p className="admin-text">{error?.message || "Erro ao carregar dados"}</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <Link href={`/${locale}`} className="admin-back-link">← Voltar</Link>
      <h1 className="admin-title">Painel de Administração</h1>

      <div className="admin-overview-grid">
        <OverviewCard label="Usuários" value={dashboardData.signup_stats.total} locale={locale} />
        <OverviewCard label="Favoritos" value={dashboardData.favorites_count} locale={locale} />
        <OverviewCard label="Listas salvas" value={dashboardData.saved_lists_count} locale={locale} />
        <OverviewCard label="Alertas criados" value={dashboardData.alerts_created_count} locale={locale} />
        <OverviewCard label="Alertas ativos" value={dashboardData.active_alerts_count} locale={locale} />
        <OverviewCard label="Views (24h)" value={dashboardData.page_views.day?.total_views ?? 0} locale={locale} />
        <OverviewCard label="Únicos (24h)" value={dashboardData.page_views.day?.unique_visitors ?? 0} locale={locale} />
        <OverviewCard label="Novos usuários (7d)" value={dashboardData.signup_stats.week} locale={locale} />
        {/* tool_calls, not total_calls: every connection also logs its
            protocol handshake (initialize, tools/list, notifications),
            which is audit detail, not usage. */}
        <OverviewCard
          label="Tools MCP (24h)"
          value={dashboardData.mcp?.periods.day?.tool_calls ?? 0}
          locale={locale}
        />
      </div>

      <h2 className="admin-section-title">Visualizações de Página</h2>
      <table className="admin-table">
        <thead>
          <tr><th>Período</th><th>Total</th><th>Únicos</th><th>Autenticados</th><th>Anônimos</th></tr>
        </thead>
        <tbody>
          {["day", "week", "month", "year", "all_time"].map((period) => {
            const stats = dashboardData.page_views[period];
            if (!stats) return null;
            return (
              <tr key={period}>
                <td>{PERIOD_LABELS[period]}</td>
                <td>{formatNumber(stats.total_views, 0, locale)}</td>
                <td>{formatNumber(stats.unique_visitors, 0, locale)}</td>
                <td>{stats.authenticated_views != null ? formatNumber(stats.authenticated_views, 0, locale) : "—"}</td>
                <td>{stats.anonymous_views != null ? formatNumber(stats.anonymous_views, 0, locale) : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 className="admin-section-title">Páginas mais visitadas (30 dias)</h2>
      <table className="admin-table">
        <thead><tr><th>Página</th><th>Views</th></tr></thead>
        <tbody>
          {dashboardData.top_pages.map((page) => (
            <tr key={page.path}>
              <td className="admin-path-cell">{page.path || "/"}</td>
              <td>{formatNumber(page.view_count, 0, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="admin-link">
        <Link href={`/${locale}/admin/most-visited-pages`}>Ver todas as páginas →</Link>
      </p>

      <h2 className="admin-section-title">Tickers mais buscados</h2>
      <div className="admin-tickers-grid">
        {["day", "week", "month"].map((period) => {
          const tickers = dashboardData.top_tickers[period] || [];
          return (
            <div key={period}>
              <h3 className="admin-subsection-title">{PERIOD_LABELS[period]}</h3>
              {tickers.length === 0 ? (
                <p className="admin-text">Nenhum</p>
              ) : (
                <table className="admin-table admin-table-compact">
                  <tbody>
                    {tickers.map((ticker) => (
                      <tr key={ticker.ticker}>
                        <td>{ticker.ticker}</td>
                        <td>{ticker.lookup_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="admin-section-title">Cadastros</h2>
      <table className="admin-table">
        <thead><tr><th>Período</th><th>Novos</th></tr></thead>
        <tbody>
          {["day", "week", "month", "year", "total"].map((period) => (
            <tr key={period}>
              <td>{PERIOD_LABELS[period]}</td>
              <td>{dashboardData.signup_stats[period]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {dashboardData.mcp && (
        <section aria-labelledby="mcp-usage-heading">
          <h2 className="admin-section-title" id="mcp-usage-heading">Servidor MCP</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Período</th><th>Chamadas</th><th>Tools</th>
                <th>Clientes únicos</th><th>Erros</th><th>Bloqueadas</th>
              </tr>
            </thead>
            <tbody>
              {["day", "week", "month", "year", "all_time"].map((period) => {
                const stats = dashboardData.mcp?.periods[period];
                if (!stats) return null;
                return (
                  <tr key={period}>
                    <td>{PERIOD_LABELS[period]}</td>
                    <td>{formatNumber(stats.total_calls, 0, locale)}</td>
                    <td>{formatNumber(stats.tool_calls, 0, locale)}</td>
                    <td>{formatNumber(stats.unique_clients, 0, locale)}</td>
                    <td>{formatNumber(stats.failed_calls, 0, locale)}</td>
                    <td>{formatNumber(stats.rate_limited_calls, 0, locale)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="admin-tickers-grid">
            <div>
              <h3 className="admin-subsection-title">Tools mais chamadas (30 dias)</h3>
              {dashboardData.mcp.top_tools.length === 0 ? (
                <p className="admin-text">Nenhuma chamada registrada</p>
              ) : (
                <table className="admin-table admin-table-compact">
                  <tbody>
                    {dashboardData.mcp.top_tools.map((tool) => (
                      <tr key={tool.tool_name}>
                        <td>{tool.tool_name}</td>
                        <td>{formatNumber(tool.call_count, 0, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div>
              <h3 className="admin-subsection-title">Clientes conectados (30 dias)</h3>
              {dashboardData.mcp.top_clients.length === 0 ? (
                <p className="admin-text">Nenhum cliente identificado</p>
              ) : (
                <table className="admin-table admin-table-compact">
                  <tbody>
                    {dashboardData.mcp.top_clients.map((client) => (
                      <tr key={client.client_name}>
                        <td>{client.client_name}</td>
                        <td>{formatNumber(client.connection_count, 0, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {dashboardData.mcp.queries && (
            <>
              <h3 className="admin-subsection-title">Consultas (30 dias)</h3>
              <p className="admin-text">
                {`Screens sem resultado: ${dashboardData.mcp.queries.zero_result_screens.count} de ${dashboardData.mcp.queries.zero_result_screens.total_screens}`}
              </p>
              <div className="admin-tickers-grid">
                <McpRankingTable
                  title="Indicadores mais usados"
                  rows={dashboardData.mcp.queries.top_indicators.map((entry) => ({
                    label: entry.indicator,
                    count: entry.screen_count,
                  }))}
                  locale={locale}
                />
                <McpRankingTable
                  title="Países mais buscados"
                  rows={dashboardData.mcp.queries.top_countries.map((entry) => ({
                    label: entry.country,
                    count: entry.screen_count,
                  }))}
                  locale={locale}
                />
                <McpRankingTable
                  title="Setores mais buscados"
                  rows={dashboardData.mcp.queries.top_sectors.map((entry) => ({
                    label: entry.sector,
                    count: entry.screen_count,
                  }))}
                  locale={locale}
                />
                <McpRankingTable
                  title="Símbolos não atendidos"
                  rows={dashboardData.mcp.queries.failed_symbol_lookups.map((entry) => ({
                    label: entry.symbol,
                    count: entry.request_count,
                  }))}
                  locale={locale}
                />
              </div>
            </>
          )}
        </section>
      )}

      <h2 className="admin-section-title">
        <button
          type="button"
          className="admin-section-toggle"
          aria-expanded={userListVisible}
          onClick={() => setUserListVisible((visible) => !visible)}
        >
          <span aria-hidden="true" className="admin-section-toggle-indicator">
            {userListVisible ? "▾" : "▸"}
          </span>
          Usuários ({dashboardData.users.length})
        </button>
      </h2>
      {userListVisible && (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th><th>Cadastro</th><th>Último login</th><th>Contato</th>
                <th>Views 24h</th><th>Views 7d</th><th>Views 30d</th><th>Lookups 7d</th>
                <th>Favoritos</th><th>Listas</th><th>Visitadas</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.users.map((user) => (
                <tr key={user.email}>
                  <td className="admin-email-cell">
                    {user.email}
                    {user.is_superuser && <span className="admin-badge">admin</span>}
                  </td>
                  <td>{formatDate(user.date_joined)}</td>
                  <td>{formatDate(user.last_login)}</td>
                  <td>{user.allow_contact ? "✓" : "—"}</td>
                  <td>{user.page_views.day}</td>
                  <td>{user.page_views.week}</td>
                  <td>{user.page_views.month}</td>
                  <td>{user.lookups.week}</td>
                  <td>{user.favorites_count}</td>
                  <td>{user.saved_lists_count}</td>
                  <td>{user.visits_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function McpRankingTable({
  title,
  rows,
  locale,
}: {
  title: string;
  rows: { label: string; count: number }[];
  locale: string;
}) {
  return (
    <div>
      <h3 className="admin-subsection-title">{title}</h3>
      {rows.length === 0 ? (
        <p className="admin-text">Nenhum registro</p>
      ) : (
        <table className="admin-table admin-table-compact">
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{formatNumber(row.count, 0, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function OverviewCard({ label, value, locale }: { label: string; value: number | undefined; locale: string }) {
  return (
    <div className="admin-overview-card">
      <span className="admin-overview-value">
        {value === undefined ? PENDING_VALUE_PLACEHOLDER : formatNumber(value, 0, locale)}
      </span>
      <span className="admin-overview-label">{label}</span>
    </div>
  );
}
