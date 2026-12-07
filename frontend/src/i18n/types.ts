export type Locale = "pt" | "en" | "es" | "zh" | "fr" | "de" | "it";

export interface TranslationDictionary {
  /* ── Common ── */
  "common.loading": string;
  "common.cancel": string;
  "common.remove": string;
  "common.save": string;
  "common.close": string;
  "common.delete": string;
  "common.or": string;
  "common.back": string;
  "common.year_singular": string;
  "common.year_plural": string;
  "common.year_abbrev": string;
  "common.month_singular": string;
  "common.month_plural": string;
  "common.day_singular": string;
  "common.day_plural": string;
  "common.hour_singular": string;
  "common.hour_plural": string;
  "common.minute_singular": string;
  "common.minute_plural": string;
  "common.companies": string;
  "common.of_analysis": string;
  "common.na": string;

  /* ── Header ── */
  "header.tagline": string;
  "header.menu": string;
  "header.currency": string;
  "header.reportsIn": string;
  "header.updatingData": string;
  "fundamentals.fxWarning": string;
  "fundamentals.shareCountWarning": string;

  /* ── Footer ── */
  "footer.tool_by": string;
  "footer.past_results": string;
  "footer.looking_for_partners": string;
  "footer.cumulative_return": string;
  "footer.track_record_period": string;

  /* ── Auth ── */
  "auth.login": string;
  "auth.signup": string;
  "auth.email": string;
  "auth.password": string;
  "auth.min_8_chars": string;
  "auth.confirm_password": string;
  "auth.allow_contact": string;
  "auth.passwords_dont_match": string;
  "auth.wrong_credentials": string;
  "auth.signup_error": string;
  "auth.connection_error": string;
  "auth.logging_in": string;
  "auth.creating": string;
  "auth.create_account": string;
  "auth.forgot_password": string;
  "auth.continue_with_google": string;
  "auth.my_account": string;
  "auth.restricted_access": string;
  "auth.must_be_logged_in": string;
  "auth.do_login": string;
  "auth.account_created": string;
  "auth.account_created_text": string;
  "auth.go_to_homepage": string;
  "auth.member_since": string;
  "auth.change_password": string;
  "auth.logout": string;
  "auth.back_to_homepage": string;
  "auth.change_password_title": string;
  "auth.current_password": string;
  "auth.new_password": string;
  "auth.confirm_new_password": string;
  "auth.change_password_error": string;
  "auth.password_changed": string;
  "auth.saving": string;
  "auth.change_password_button": string;
  "auth.delete_account": string;
  "auth.delete_account_title": string;
  "auth.delete_account_warning": string;
  "auth.delete_account_type_email": string;
  "auth.delete_account_button": string;
  "auth.delete_account_error": string;
  "auth.delete_account_email_mismatch": string;
  "auth.deleting": string;
  "auth.change_email": string;
  "auth.change_email_title": string;
  "auth.new_email": string;
  "auth.change_email_button": string;
  "auth.change_email_error": string;
  "auth.change_email_verification_sent": string;
  "auth.email_not_verified_note": string;
  "auth.email_not_verified_link": string;
  "auth.email_not_verified_tooltip_title": string;
  "auth.email_not_verified_tooltip_queries": string;
  "auth.email_not_verified_tooltip_favorites": string;
  "auth.email_not_verified_tooltip_features": string;
  "auth.resend_verification": string;
  "auth.resend_verification_sending": string;
  "auth.resend_verification_sent": string;
  "auth.resend_verification_error": string;
  "auth.preferences_update_error": string;
  "auth.preferences_saving": string;
  "auth.preferences_saved": string;

  /* ── Forgot / Reset Password ── */
  "forgot.title": string;
  "forgot.description": string;
  "forgot.email_sent": string;
  "forgot.email_sent_text": string;
  "forgot.back_to_login": string;
  "forgot.send_error": string;
  "forgot.sending": string;
  "forgot.send_link": string;
  "reset.title": string;
  "reset.invalid_link": string;
  "reset.invalid_link_text": string;
  "reset.request_new_link": string;
  "reset.success_title": string;
  "reset.success_text": string;
  "reset.new_password": string;
  "reset.confirm_new_password": string;
  "reset.error": string;
  "reset.saving": string;
  "reset.submit": string;

  /* ── Verify Email ── */
  "verify.verifying": string;
  "verify.success_title": string;
  "verify.success_text": string;
  "verify.invalid_link": string;
  "verify.invalid_token": string;
  "verify.error": string;
  "verify.expired_text": string;
  "verify.pending_title": string;
  "verify.pending_text": string;

  /* ── Feedback ── */
  "feedback.trigger": string;
  "feedback.title": string;
  "feedback.subtitle": string;
  "feedback.email_label": string;
  "feedback.message_label": string;
  "feedback.message_placeholder": string;
  "feedback.math_question": string;
  "feedback.wrong_answer": string;
  "feedback.send_error": string;
  "feedback.sending": string;
  "feedback.send": string;
  "feedback.thanks": string;
  "feedback.thanks_text": string;

  /* ── Search ── */
  "search.aria_label": string;
  "search.placeholder": string;

  /* ── Share ── */
  "share.label": string;
  "share.copied": string;
  "share.copy_link": string;
  "share.text_with_ticker": string;
  "share.text_without_ticker": string;

  /* ── Favorites ── */
  "favorites.title": string;
  "favorites.add": string;
  "favorites.remove": string;
  "favorites.add_prominent": string;
  "favorites.add_card_title": string;
  "favorites.search_placeholder": string;
  "favorites.remove_confirm": string;

  /* ── Popular ── */
  "popular.title": string;

  /* ── Quota ── */
  "quota.limit_reached": string;
  "quota.create_account": string;
  "quota.to_continue": string;

  /* ── Tabs ── */
  "tabs.metrics": string;
  "tabs.fundamentals": string;
  "tabs.compare": string;
  "tabs.charts": string;
  "tabs.sponds": string;

  /* ── Ticker page ── */
  "ticker.not_found_title": string;
  "ticker.not_found_text": string;

  /* ── Sector Peers ── */
  "sector.same_sector": string;

  /* ── Compare ── */
  "compare.debt_group": string;
  "compare.profitability_group": string;
  "compare.valuation_group": string;
  "compare.company": string;
  "compare.col_debt_to_equity": string;
  "compare.col_debt_ex_lease_to_equity": string;
  "compare.col_liabilities_to_equity": string;
  "compare.col_debt_to_earnings": string;
  "compare.col_debt_to_fcf": string;
  "compare.col_current_ratio": string;
  "compare.col_roe": string;
  "compare.col_price_to_book": string;
  "compare.col_pe": string;
  "compare.col_pfcf": string;
  "compare.col_peg": string;
  "compare.col_pfcf_peg": string;
  "compare.col_cagr_earnings": string;
  "compare.col_cagr_fcf": string;
  "compare.analyzing_last": string;
  "compare.auth_reorder": string;
  "compare.rename": string;
  "compare.duplicate": string;
  "compare.rename_list": string;
  "compare.new_name": string;
  "compare.delete_list": string;
  "compare.delete_confirm": string;
  "compare.duplicate_list": string;
  "compare.save_list": string;
  "compare.list_name": string;
  "compare.data_unavailable": string;
  "compare.add_company": string;
  "chart.scale_group": string;
  "chart.scale_absolute": string;
  "chart.scale_indexed": string;
  "chart.scale_indexed_fx": string;
  "chart.log_scale": string;
  "chart.fx_warning": string;

  /* ── Fundamentals ── */
  "fundamentals.nominal": string;
  "fundamentals.adjusted": string;
  "fundamentals.adjustedTooltip": string;
  "fundamentals.inflationLabel": string;
  "fundamentals.ipca": string;
  "fundamentals.cpi": string;
  "fundamentals.balance": string;
  "fundamentals.income": string;
  "fundamentals.cash_flow": string;
  "fundamentals.returns": string;
  "fundamentals.year": string;
  "fundamentals.no_data": string;
  "fundamentals.unavailable.insufficient_history": string;
  "fundamentals.unavailable.negative_earnings": string;
  "fundamentals.unavailable.negative_fcf": string;
  "fundamentals.unavailable.negative_earnings_short": string;
  "fundamentals.unavailable.negative_fcf_short": string;

  /* ── Fundamentals Column Labels ── */
  "fundamentals.col.debt": string;
  "fundamentals.col.liabilities": string;
  "fundamentals.col.equity": string;
  "fundamentals.col.debt_equity": string;
  "fundamentals.col.liab_equity": string;
  "fundamentals.col.current_ratio": string;
  "fundamentals.col.debt_earnings": string;
  "fundamentals.col.debt_fcf": string;
  "fundamentals.col.revenue": string;
  "fundamentals.col.net_income": string;
  "fundamentals.col.fcf": string;
  "fundamentals.col.operating_cf": string;
  "fundamentals.col.market_cap": string;
  "fundamentals.col.dividends": string;
  "fundamentals.col.pe": string;
  "fundamentals.col.pfcf": string;

  /* ── Charts ── */
  "charts.no_data": string;
  "charts.adjusted_price": string;
  "charts.what_is_adjusted": string;
  "charts.adjusted_explanation": string;
  "charts.historical": string;

  /* ── Chart Month Names ── */
  "charts.month.jan": string;
  "charts.month.feb": string;
  "charts.month.mar": string;
  "charts.month.apr": string;
  "charts.month.may": string;
  "charts.month.jun": string;
  "charts.month.jul": string;
  "charts.month.aug": string;
  "charts.month.sep": string;
  "charts.month.oct": string;
  "charts.month.nov": string;
  "charts.month.dec": string;

  /* ── Company Metrics Card ── */
  "metrics.more_info": string;
  "metrics.debt_section": string;
  "metrics.financial_note": string;
  "metrics.price_vs_results": string;
  "metrics.slider_caption": string;
  "metrics.slider_drag_hint": string;
  "metrics.annual_warning": string;
  "metrics.current_price": string;
  "metrics.market_cap": string;
  "metrics.years_of_data": string;
  "metrics.gross_debt_equity": string;
  "metrics.debt_ex_lease_equity": string;
  "metrics.liab_equity": string;
  "metrics.gross_debt_earnings": string;
  "metrics.gross_debt_fcf": string;
  "metrics.current_ratio": string;
  "metrics.average": string;
  "metrics.cagr_earnings": string;
  "metrics.cagr_fcf": string;
  "metrics.real": string;
  "metrics.lynch": string;
  "metrics.pfcfg_label": string;
  "metrics.share": string;
  "metrics.copy_link": string;
  "metrics.link_copied": string;
  "metrics.share_indicator": string;
  "metrics.expand_chart": string;
  "metrics.error.no_earnings_data": string;
  "metrics.error.no_cashflow_data": string;
  "metrics.error.pe_unavailable": string;
  "metrics.error.pe_negative": string;
  "metrics.error.pfcf_unavailable": string;
  "metrics.error.pfcf_negative": string;
  "metrics.error.negative_growth": string;

  /* ── Metrics Modal Explainers ── */
  "modal.balance_date": string;
  "modal.reference": string;
  "modal.components": string;
  "modal.calculation": string;
  "modal.gross_debt": string;
  "modal.leases": string;
  "modal.total_liabilities": string;
  "modal.equity": string;
  "modal.result": string;
  "modal.note": string;
  "modal.how_calculated": string;

  "modal.debt_equity_explain": string;
  "modal.debt_equity_compare": string;
  "modal.debt_ex_lease_explain": string;
  "modal.liab_equity_explain": string;
  "modal.liab_equity_broader": string;
  "modal.debt_earnings_explain": string;
  "modal.debt_earnings_note": string;
  "modal.debt_fcf_explain": string;
  "modal.current_ratio_explain": string;
  "modal.current_ratio_note": string;
  "modal.current_assets": string;
  "modal.current_liabilities": string;

  "modal.market_cap_explain": string;
  "modal.market_cap_price": string;
  "modal.market_cap_shares": string;

  "modal.pl10_explain": string;
  "modal.pl10_high_low": string;
  "modal.pl10_how_title": string;
  "modal.pl10_step1": string;
  "modal.pl10_step2": string;
  "modal.pl10_step3": string;
  "modal.pl10_col_year": string;
  "modal.pl10_col_net_income": string;
  "modal.pl10_col_ipca_factor": string;
  "modal.pl10_col_cpi_factor": string;
  "modal.pl10_col_adjusted": string;
  "modal.pl10_sum": string;
  "modal.pl10_avg_label": string;
  "modal.pl10_market_cap": string;
  "modal.pl10_divided_by": string;

  "modal.pfcl10_explain": string;
  "modal.pfcl10_compare": string;
  "modal.pfcl10_step1": string;
  "modal.pfcl10_col_fcf": string;
  "modal.pfcl10_col_adjusted": string;
  "modal.pfcl10_step2": string;
  "modal.pfcl10_sum": string;
  "modal.pfcl10_avg_label": string;
  "modal.pfcl10_divided_by": string;

  "modal.peg_explain": string;
  "modal.peg_below_one": string;
  "modal.pfclg_complement": string;
  "modal.cagr_explain": string;
  "modal.cagr_endpoint": string;
  "modal.cagr_regression": string;
  "modal.cagr_default": string;
  "modal.cagr_result": string;
  "modal.cagr_real_earnings": string;
  "modal.cagr_real_fcf": string;
  "modal.peg_excluded_note": string;

  "modal.title.debt_equity": string;
  "modal.title.debt_ex_lease": string;
  "modal.title.liab_equity": string;
  "modal.title.debt_earnings": string;
  "modal.title.debt_fcf": string;
  "modal.title.current_ratio": string;
  "modal.title.market_cap": string;
  "modal.title.peg": string;
  "modal.title.cagr_earnings": string;
  "modal.title.pfclg": string;
  "modal.title.cagr_fcf": string;

  "modal.quarterly_net_income": string;
  "modal.quarterly_operating": string;
  "modal.quarterly_investing": string;

  /* ── PE10 Explainer ── */
  "explainer.hide": string;
  "explainer.what_is_pe10": string;
  "explainer.pe10_text_1": string;
  "explainer.pe10_text_2": string;
  "explainer.pe10_text_3": string;
  "explainer.what_is_pfcf10": string;
  "explainer.pfcf10_text_1": string;
  "explainer.pfcf10_text_2": string;
  "explainer.pfcf10_fcf_vs_earnings": string;
  "explainer.pfcf10_text_3": string;
  "explainer.pfcf10_text_4": string;

  /* ── Company Analysis ── */
  "analysis.long_term": string;
  "analysis.previous_versions": string;
  "analysis.attribution": string;

  /* ── Homepage Cards ── */
  "homepage.price": string;
  "homepage.market_cap": string;
  "homepage.equity": string;
  "homepage.liabilities": string;
  "homepage.gross_debt": string;
  "homepage.current_ratio": string;
  "homepage.auth_save_layout": string;
  "homepage.debt_fcf": string;
  "homepage.pe10": string;
  "homepage.pfcf10": string;
  "homepage.cagr_earnings_short": string;
  "homepage.cagr_fcf_short": string;
  "homepage.price_to_book": string;
  "homepage.your_favorites": string;
  "homepage.favorites_empty_cta": string;

  /* ── Saved Lists ── */
  "lists.your_lists": string;
  "lists.see_all": string;
  "lists.and_more": string;
  "lists.term": string;
  "lists.view_full": string;
  "lists.more": string;
  "lists.page_title": string;
  "lists.page_hint": string;
  "lists.no_lists": string;
  "lists.must_login": string;

  /* ── Shared List ── */
  "shared.not_found": string;
  "shared.expired_text": string;
  "shared.title": string;
  "shared.shared_list": string;
  "shared.view_list": string;

  /* ── Subsector Names ── */
  "subsector.banks": string;
  "subsector.insurance": string;
  "subsector.construction": string;
  "subsector.malls": string;
  "subsector.rental": string;
  "subsector.agribusiness": string;
  "subsector.market_infra": string;
  "subsector.holdings": string;

  /* ── Language Toggle ── */
  "language.toggle_label": string;

  /* ── Visits ── */
  "visits.mark_visited": string;
  "visits.visited_today": string;
  "visits.add_note": string;
  "visits.schedule_revisit": string;
  "visits.next_revisit": string;
  "visits.recurrence": string;
  "visits.recurrence_none": string;
  "visits.recurrence_30d": string;
  "visits.recurrence_90d": string;
  "visits.recurrence_6mo": string;
  "visits.recurrence_1yr": string;
  "visits.save": string;
  "visits.upcoming": string;
  "visits.history": string;
  "visits.group_by_company": string;
  "visits.no_visits": string;
  "visits.no_upcoming": string;
  "visits.due_today": string;
  "visits.overdue": string;
  "visits.days_overdue": string;
  "visits.page_title": string;
  "visits.must_login": string;
  "visits.banner_due": string;
  "visits.banner_overdue": string;
  "visits.banner_change_settings": string;
  "visits.banner_cancel_recurrence": string;
  "visits.banner_cancel_confirm": string;
  "visits.last_visit": string;
  "visits.mark_visited_today": string;
  "dates.day_placeholder": string;
  "dates.month_placeholder": string;
  "dates.year_placeholder": string;
  "dates.open_calendar": string;
  "notifications.title": string;
  "notifications.no_pending": string;
  "notifications.mark_all_seen": string;
  "notifications.mark_seen": string;
  "notifications.see_all": string;
  "notifications.page_title": string;
  "notifications.previous": string;
  "notifications.next": string;
  "notifications.page_of": string;
  "notifications.triggered_alerts_title": string;
  "notifications.triggered_alert_text": string;
  "notifications.no_triggered_alerts": string;
  "notifications.revisits_title": string;

  /* ── Screener ── */
  "screener.page_title": string;
  "screener.page_hint": string;
  "screener.more_filters": string;
  "screener.sector": string;
  "screener.sector_all": string;
  "screener.country": string;
  "screener.country_all": string;
  "screener.min": string;
  "screener.max": string;
  "screener.clear_filters": string;
  "screener.debt_window": string;
  "screener.debt_window_loose": string;
  "screener.debt_window_years": string;
  "screener.no_results": string;
  "screener.loading": string;
  "screener.results_count": string;
  "screener.col_ticker": string;
  "screener.col_name": string;
  "screener.col_sector": string;
  "screener.load_more": string;
  "screener.link_label": string;
  "screener.presets_label": string;
  "screener.save_filters": string;
  "screener.filter_preset_name": string;
  "screener.confirm_delete_preset": string;
  "screener.save_as_list": string;
  "screener.save_list_description": string;
  "screener.list_name_placeholder": string;

  /* ── Indicator Alerts ── */
  "alerts.create": string;
  "alerts.manage": string;
  "alerts.title": string;
  "alerts.indicator": string;
  "alerts.comparison": string;
  "alerts.comparison_lte": string;
  "alerts.comparison_gte": string;
  "alerts.threshold": string;
  "alerts.threshold_millions": string;
  "alerts.active": string;
  "alerts.paused": string;
  "alerts.save": string;
  "alerts.delete": string;
  "alerts.confirm_delete": string;
  "alerts.no_alerts_for_ticker": string;
  "alerts.duplicate_error": string;
  "alerts.save_error": string;
  "alerts.must_login": string;
  "alerts.already_triggered": string;
  "alerts.page_title": string;
  "alerts.no_alerts": string;
  "alerts.triggered_badge": string;

  /* ── Header Links ── */
  "header.screener": string;
  "header.alerts": string;

  /* ── Learning Mode ── */
  "learning.toggle.label": string;
  "learning.toggle.title": string;
  "learning.toggle.aria_label": string;
  "learning.toggle.tooltip": string;
  "learning.tier.1": string;
  "learning.tier.2": string;
  "learning.tier.3": string;
  "learning.tier.4": string;
  "learning.tier.5": string;
  "learning.grade.title": string;
  "learning.grade.caption": string;
  "learning.grade.not_enough_data": string;
  "learning.grade.tooltip.title": string;
  "learning.grade.tooltip.intro": string;
  "learning.grade.tooltip.term": string;
  "learning.grade.tooltip.beta": string;
  "learning.tooltip.disclaimer": string;
  "learning.indicator.pe10.title": string;
  "learning.indicator.pe10.description": string;
  "learning.indicator.pfcf10.title": string;
  "learning.indicator.pfcf10.description": string;
  "learning.indicator.peg.title": string;
  "learning.indicator.peg.description": string;
  "learning.indicator.pfcfPeg.title": string;
  "learning.indicator.pfcfPeg.description": string;
  "learning.indicator.debtToEquity.title": string;
  "learning.indicator.debtToEquity.description": string;
  "learning.indicator.debtExLeaseToEquity.title": string;
  "learning.indicator.debtExLeaseToEquity.description": string;
  "learning.indicator.liabilitiesToEquity.title": string;
  "learning.indicator.liabilitiesToEquity.description": string;
  "learning.indicator.currentRatio.title": string;
  "learning.indicator.currentRatio.description": string;
  "learning.indicator.debtToAvgEarnings.title": string;
  "learning.indicator.debtToAvgEarnings.description": string;
  "learning.indicator.debtToAvgFCF.title": string;
  "learning.indicator.debtToAvgFCF.description": string;

  /* ── Social ── */
  "social.spond_noun": string;
  "social.spond_noun_plural": string;
  "social.compose.placeholder": string;
  "social.compose.placeholder_company": string;
  "social.compose.placeholder_reply": string;
  "social.compose.button": string;
  "social.compose.char_left": string;
  "social.compose.add_ticker": string;
  "social.compose.replying_to": string;
  "social.feed.tab_following": string;
  "social.feed.tab_global": string;
  "social.feed.tab_company": string;
  "social.feed.empty_following": string;
  "social.feed.empty_global": string;
  "social.feed.empty_company": string;
  "social.feed.empty_profile": string;
  "social.feed.login_to_follow": string;
  "social.feed.login_to_post": string;
  "social.spond.like": string;
  "social.spond.unlike": string;
  "social.spond.login_to_like": string;
  "social.spond.login_to_reply": string;
  "social.spond.reply": string;
  "social.spond.edit": string;
  "social.spond.delete": string;
  "social.spond.confirm_delete": string;
  "social.spond.deleted": string;
  "social.spond.show_replies": string;
  "social.spond.hide_replies": string;
  "social.spond.edit_window_remaining": string;
  "social.profile.edit_title": string;
  "social.profile.handle": string;
  "social.profile.handle_help": string;
  "social.profile.display_name": string;
  "social.profile.display_name_help": string;
  "social.profile.bio": string;
  "social.profile.bio_help": string;
  "social.profile.is_private": string;
  "social.profile.is_private_help": string;
  "social.profile.save": string;
  "social.profile.my_profile": string;
  "social.profile.followers": string;
  "social.profile.following": string;
  "social.profile.follow": string;
  "social.profile.following_button": string;
  "social.profile.requested": string;
  "social.profile.unfollow": string;
  "social.profile.mute": string;
  "social.profile.unmute": string;
  "social.profile.block": string;
  "social.profile.unblock": string;
  "social.profile.private_account": string;
  "social.profile.private_account_explainer": string;
  "social.notifications.title": string;
  "social.notifications.empty": string;
  "social.notifications.followed": string;
  "social.notifications.follow_requested": string;
  "social.notifications.replied": string;
  "social.notifications.mentioned": string;
  "social.notifications.liked": string;
  "social.notifications.accept": string;
  "social.notifications.reject": string;
  "social.notifications.mark_all_read": string;
  "social.notifications.unread_count": string;
  "social.errors.email_verification_required": string;
  "social.verification_modal.title": string;
  "social.verification_modal.body": string;
  "social.verification_modal.help": string;
  "social.verification_modal.waiting": string;
  "social.verification_modal.resend": string;
  "social.verification_modal.resent": string;
  "social.errors.throttled": string;
  "social.errors.handle_taken": string;
  "social.errors.invalid_handle": string;
  "social.errors.duplicate_body": string;
  "social.errors.edit_window_expired": string;
  "social.errors.handle_change_too_soon": string;
  "social.errors.body_too_long": string;
  "social.errors.too_many_mentions": string;
  "social.sidebar.collapse": string;
  "social.sidebar.expand": string;
  "social.card.open_sponds": string;
  "social.card.popover_title": string;

  /* ── Left navigation ── */
  "nav.toggle_open": string;
  "nav.toggle_close": string;
  "nav.home": string;
  "nav.blog": string;
  "nav.for_ai": string;
  "nav.account_menu_label": string;
  "nav.account_login": string;
  "nav.account_settings": string;
  "nav.account_sign_out": string;

  /* ── Assistant ── */
  "assistant.placeholder": string;
  "assistant.send": string;
  "assistant.stop": string;
  "assistant.close": string;
  "assistant.open": string;
  "assistant.error.upstream_timeout": string;
  "assistant.error.rate_limited": string;
  "assistant.error.internal": string;
  "assistant.error.ASSISTANT_FORBIDDEN": string;
  "assistant.error.assistant_limit": string;
  "assistant.error.assistant_unavailable": string;
  "assistant.error.assistant_interrupted": string;
  "assistant.error.network": string;
  "assistant.error.generic": string;

  /* ── MCP announcement ── */
  "mcp.header_button_title": string;
  "mcp.eyebrow": string;
  "mcp.title": string;
  "mcp.subtitle": string;
  "mcp.install_label": string;
  "mcp.tab_claude_app": string;
  "mcp.hint_claude_code": string;
  "mcp.hint_cursor": string;
  "mcp.hint_claude_app_path": string;
  "mcp.hint_claude_app_rest": string;
  "mcp.hint_chatgpt_path": string;
  "mcp.hint_chatgpt_rest": string;
  "mcp.copy": string;
  "mcp.copied": string;
  "mcp.try_asking": string;
  "mcp.query_screener": string;
  "mcp.query_company": string;
  "mcp.query_ranking": string;
  "mcp.meta": string;
  "mcp.maybe_later": string;
  /* ── Markdown pages ── */
  "markdown.intro": string;
  "markdown.section_price": string;
  "markdown.section_valuation": string;
  "markdown.section_leverage": string;
  "markdown.section_debt_coverage": string;
  "markdown.section_pe_windows": string;
  "markdown.section_analysis": string;
  "markdown.section_peers": string;
  "markdown.section_annual": string;
  "markdown.section_other_views": string;
  "markdown.col_indicator": string;
  "markdown.col_value": string;
  "markdown.col_window": string;
  "markdown.col_year": string;
  "markdown.col_company": string;
  "markdown.html_version": string;
  "markdown.definitions": string;
  "markdown.widest_window": string;
  "markdown.data_as_of": string;
  "markdown.no_indicators": string;
  "markdown.no_peers": string;
  "markdown.analysis_in_portuguese": string;
  "markdown.omitted_columns": string;
  "markdown.reports_in": string;
  "markdown.unavailable_window": string;
  "markdown.glossary_in_english": string;
}

export type TranslationKey = keyof TranslationDictionary;
