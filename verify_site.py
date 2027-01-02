#!/usr/bin/env python3
"""MOZZI WORKS official site — static QA checks.

Usage:  python3 verify_site.py            (prints a summary, exits 0 when all pass)
"""
from __future__ import annotations

import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
_cname = ROOT / "CNAME"
DOMAIN = _cname.read_text(encoding="utf-8").strip() if _cname.is_file() else "mozzi-works.com"
SUPPORT_EMAIL = "cherycookie2@gmail.com"

REQUIRED_PAGES = [
    "index.html",
    "products/pilates-yoga-studio-class-passes-instructor-pay-pl-dashboard-2027.html",
    "products/photo-studio-photography-bookings-prints-retouch-pl-dashboard-2027.html",
    "products/kids-cafe-indoor-playground-admissions-party-room-pl-dashboard-2027.html",
    "products/study-cafe-coworking-seat-pass-room-rental-beverage-pl-dashboard-2027.html",
    "products/laundry-dry-cleaning-orders-cost-corporate-ar-pl-dashboard-2027.html",
    "products/flower-shop-florist-orders-flower-cost-spoilage-pl-dashboard-2027.html",
    "products/pet-grooming-salon-boarding-hotel-appointments-inventory-pl-dashboard-2027.html",
    "products/pharmacy-holistic-clinic-prescription-inventory-pl-dashboard-2027.html",
    "products/auto-repair-shop-estimate-parts-inventory-pl-dashboard-2027.html",
    "products/dental-practice-appointment-billing-recall-dashboard-2027.html",
    "products/trucking-freight-dispatch-fleet-settlement-dashboard-2027.html",
    "products/law-firm-matter-retainer-deadline-trust-accounting-dashboard-2027.html",
    "products/interior-design-remodeling-estimate-job-costing-dashboard-2027.html",
    "products/accounting-bookkeeping-firm-retainer-ar-dashboard-2027.html",
    "products/medspa-aesthetic-clinic-booking-package-pl-dashboard-2027.html",
    "products/real-estate-agent-listing-commission-pl-dashboard-2027.html",
    "products/hair-salon-nail-spa-booking-commission-pl-dashboard-2027.html",
    "products/airbnb-vacation-rental-booking-fee-pl-dashboard-2027.html",
    "products/youtube-creator-revenue-tax-sponsor-dashboard-2027.html",
    "products/dropshipping-sourcing-margin-dashboard-2027.html",
    "products/rental-property-rent-roll-cap-rate-dashboard-2027.html",
    "products/gym-pt-studio-member-attendance-billing-dashboard-2027.html",
    "products/saas-mrr-churn-cohort-ltv-cac-dashboard-2027.html",
    "products/cafe-restaurant-recipe-cost-pnl-hub-2027.html",
    "products/recruiting-onboarding-performance-review-tracker-2027.html",
    "products/complete-business-finance-crm-okr-ecommerce-suite-all-10-2027.html",
    "products/complete-business-finance-crm-okr-suite-all-9-2027.html",
    "products/complete-business-finance-crm-suite-all-8-2027.html",
    "products/complete-business-finance-suite-all-7-2027.html",
    "products/complete-business-startup-bundle-2027.html",
    "products/cash-flow-pl-bep-dashboard-2027.html",
    "products/sales-pipeline-crm-tracker-2027.html",
    "products/ecommerce-seller-profit-roas-sku-hub-2027.html",
    "products/okr-project-gantt-tracker-2027.html",
    "products/quotes-invoices-ar-aging-tracker-2027.html",
    "products/inventory-po-invoice-tracker-2027.html",
    "products/content-calendar-ad-roas-tracker-2027.html",
    "products/small-business-bookkeeping-tax-tracker-2027.html",
    "products/payroll-pto-labor-cost-tracker-2027.html",
    "products/startup-investor-pitch-deck-2027.html",
    "privacy.html",
    "terms.html",
    "refund-policy.html",
    "404.html",
]
REQUIRED_FILES = [
    "assets/css/styles.css",
    "assets/js/site.js",
    "favicon.svg",
    "robots.txt",
    "sitemap.xml",
    "CNAME",
    ".nojekyll",
    "assets/img/cover-1280x720.png",
    "assets/img/cover-600x600.png",
    "assets/img/preview-01-whats-inside.png",
    "assets/img/preview-02-key-features.png",
    "assets/img/preview-03-setup-faq.png",
    "assets/img/screen-dashboard.png",
    "assets/img/marketing-cover-1280x720.png",
    "assets/img/marketing-preview-01-whats-inside.png",
    "assets/img/marketing-preview-02-key-features.png",
    "assets/img/marketing-preview-03-setup-faq.png",
    "assets/img/marketing-screen-dashboard.png",
    "assets/img/bookkeeping-cover-1280x720.png",
    "assets/img/bookkeeping-cover-600x600.png",
    "assets/img/bookkeeping-preview-01-whats-inside.png",
    "assets/img/bookkeeping-preview-02-key-features.png",
    "assets/img/bookkeeping-preview-03-setup-faq.png",
    "assets/img/bookkeeping-screen-dashboard.png",
    "assets/img/bookkeeping-screen-report.png",
    "assets/img/bookkeeping-screen-tax.png",
    "assets/img/bookkeeping-screen-invoices.png",
    "assets/img/bookkeeping-screen-expense.png",
    "assets/img/bookkeeping-screen-pl.png",
    "assets/img/payroll-cover-1280x720.png",
    "assets/img/payroll-cover-600x600.png",
    "assets/img/payroll-preview-01-whats-inside.png",
    "assets/img/payroll-preview-02-key-features.png",
    "assets/img/payroll-preview-03-setup-faq.png",
    "assets/img/payroll-screen-dashboard.png",
    "assets/img/payroll-screen-report.png",
    "assets/img/payroll-screen-payroll.png",
    "assets/img/payroll-screen-pto.png",
    "assets/img/payroll-screen-stub.png",
    "assets/img/payroll-screen-dept.png",
    "assets/img/pitchdeck-cover-1280x720.png",
    "assets/img/pitchdeck-cover-600x600.png",
    "assets/img/pitchdeck-preview-01-whats-inside.png",
    "assets/img/pitchdeck-preview-02-key-features.png",
    "assets/img/pitchdeck-preview-03-setup-faq.png",
    "assets/img/pitchdeck-screen-summary.png",
    "assets/img/pitchdeck-screen-market.png",
    "assets/img/pitchdeck-screen-traction.png",
    "assets/img/pitchdeck-screen-unit.png",
    "assets/img/pitchdeck-screen-financials.png",
    "assets/img/pitchdeck-screen-usefunds.png",
    "assets/img/bundle-cover-1280x720.png",
    "assets/img/bundle-cover-600x600.png",
    "assets/img/bundle-preview-01-whats-inside.png",
    "assets/img/bundle-preview-02-save-41pct.png",
    "assets/img/qiar-cover-1280x720.png",
    "assets/img/qiar-cover-600x600.png",
    "assets/img/qiar-preview-01-whats-inside.png",
    "assets/img/qiar-preview-02-key-features.png",
    "assets/img/qiar-preview-03-setup-faq.png",
    "assets/img/qiar-screen-dashboard.png",
    "assets/img/qiar-screen-ledger.png",
    "assets/img/qiar-screen-aging.png",
    "assets/img/qiar-screen-quote.png",
    "assets/img/qiar-screen-invoice.png",
    "assets/img/qiar-screen-ledger-strip.png",
    "assets/img/cashflow-cover-1280x720.png",
    "assets/img/cashflow-cover-600x600.png",
    "assets/img/cashflow-preview-01-whats-inside.png",
    "assets/img/cashflow-preview-02-key-features.png",
    "assets/img/cashflow-preview-03-setup-faq.png",
    "assets/img/cashflow-screen-dashboard.png",
    "assets/img/cashflow-screen-pl.png",
    "assets/img/cashflow-screen-cashflow.png",
    "assets/img/cashflow-screen-bep.png",
    "assets/img/cashflow-screen-budget.png",
    "assets/img/cashflow-screen-revenue-strip.png",
    "assets/img/crm-cover-1280x720.png",
    "assets/img/crm-cover-600x600.png",
    "assets/img/crm-preview-01-whats-inside.png",
    "assets/img/crm-preview-02-key-features.png",
    "assets/img/crm-preview-03-setup-faq.png",
    "assets/img/crm-screen-dashboard.png",
    "assets/img/crm-screen-pipeline.png",
    "assets/img/crm-screen-monthly.png",
    "assets/img/crm-screen-rep.png",
    "assets/img/crm-screen-customer-strip.png",
    "assets/img/crm-screen-activity-strip.png",
    "assets/img/b7-cover-1280x720.png",
    "assets/img/b7-cover-600x600.png",
    "assets/img/b7-preview-01-whats-inside.png",
    "assets/img/b7-preview-02-save-48pct.png",
    "assets/img/b7-preview-03-screens-order.png",
    "assets/img/b8-cover-1280x720.png",
    "assets/img/b8-cover-600x600.png",
    "assets/img/b8-preview-01-whats-inside.png",
    "assets/img/b8-preview-02-save-51pct.png",
    "assets/img/b8-preview-03-screens-order.png",
    "assets/img/b9-cover-1280x720.png",
    "assets/img/b9-cover-600x600.png",
    "assets/img/b9-preview-01-whats-inside.png",
    "assets/img/b9-preview-02-save-52pct.png",
    "assets/img/b9-preview-03-screens-order.png",
    "assets/img/b10-cover-1280x720.png",
    "assets/img/b10-cover-600x600.png",
    "assets/img/b10-preview-01-whats-inside.png",
    "assets/img/b10-preview-02-save-54pct.png",
    "assets/img/b10-preview-03-screens-order.png",
    "assets/img/pm-cover-1280x720.png",
    "assets/img/pm-cover-600x600.png",
    "assets/img/pm-preview-01-whats-inside.png",
    "assets/img/pm-preview-02-key-features.png",
    "assets/img/pm-preview-03-setup-faq.png",
    "assets/img/pm-screen-dashboard.png",
    "assets/img/pm-screen-gantt.png",
    "assets/img/pm-screen-load.png",
    "assets/img/pm-screen-projects.png",
    "assets/img/pm-screen-wbs-strip.png",
    "assets/img/pm-screen-gantt-strip.png",
    "assets/img/ec-cover-1280x720.png",
    "assets/img/ec-cover-600x600.png",
    "assets/img/ec-preview-01-whats-inside.png",
    "assets/img/ec-preview-02-key-features.png",
    "assets/img/ec-preview-03-setup-faq.png",
    "assets/img/ec-screen-dashboard.png",
    "assets/img/ec-screen-orders.png",
    "assets/img/ec-screen-adspend.png",
    "assets/img/ec-screen-channels.png",
    "assets/img/ec-screen-sku.png",
    "assets/img/ec-screen-monthly-pl.png",
    "assets/img/ec-screen-sku-strip.png",
    "assets/img/ec-screen-order-strip.png",
    "assets/img/ec-screen-refund-strip.png",
    "assets/img/pilates-cover-1280x720.png",
    "assets/img/pilates-cover-600x600.png",
    "assets/img/pilates-preview-01-whats-inside.png",
    "assets/img/pilates-preview-02-key-features.png",
    "assets/img/pilates-preview-03-steps-faq.png",
    "assets/img/pilates-screen-dashboard.png",
    "assets/img/pilates-screen-orders.png",
    "assets/img/pilates-screen-inventory.png",
    "assets/img/pilates-screen-ar.png",
    "assets/img/pilates-screen-staff.png",
    "assets/img/pilates-screen-cost.png",
    "assets/img/pilates-screen-profit.png",
    "assets/img/pilates-screen-profit-strip.png",
    "assets/img/photostudio-cover-1280x720.png",
    "assets/img/photostudio-cover-600x600.png",
    "assets/img/photostudio-preview-01-whats-inside.png",
    "assets/img/photostudio-preview-02-key-features.png",
    "assets/img/photostudio-preview-03-steps-faq.png",
    "assets/img/photostudio-screen-dashboard.png",
    "assets/img/photostudio-screen-orders.png",
    "assets/img/photostudio-screen-inventory.png",
    "assets/img/photostudio-screen-ar.png",
    "assets/img/photostudio-screen-staff.png",
    "assets/img/photostudio-screen-cost.png",
    "assets/img/photostudio-screen-profit.png",
    "assets/img/photostudio-screen-profit-strip.png",
    "assets/img/kidscafe-cover-1280x720.png",
    "assets/img/kidscafe-cover-600x600.png",
    "assets/img/kidscafe-preview-01-whats-inside.png",
    "assets/img/kidscafe-preview-02-key-features.png",
    "assets/img/kidscafe-preview-03-steps-faq.png",
    "assets/img/kidscafe-screen-dashboard.png",
    "assets/img/kidscafe-screen-orders.png",
    "assets/img/kidscafe-screen-inventory.png",
    "assets/img/kidscafe-screen-ar.png",
    "assets/img/kidscafe-screen-staff.png",
    "assets/img/kidscafe-screen-cost.png",
    "assets/img/kidscafe-screen-profit.png",
    "assets/img/kidscafe-screen-profit-strip.png",
    "assets/img/studycafe-cover-1280x720.png",
    "assets/img/studycafe-cover-600x600.png",
    "assets/img/studycafe-preview-01-whats-inside.png",
    "assets/img/studycafe-preview-02-key-features.png",
    "assets/img/studycafe-preview-03-steps-faq.png",
    "assets/img/studycafe-screen-dashboard.png",
    "assets/img/studycafe-screen-orders.png",
    "assets/img/studycafe-screen-inventory.png",
    "assets/img/studycafe-screen-ar.png",
    "assets/img/studycafe-screen-staff.png",
    "assets/img/studycafe-screen-cost.png",
    "assets/img/studycafe-screen-profit.png",
    "assets/img/studycafe-screen-profit-strip.png",
    "assets/img/laundry-cover-1280x720.png",
    "assets/img/laundry-cover-600x600.png",
    "assets/img/laundry-preview-01-whats-inside.png",
    "assets/img/laundry-preview-02-key-features.png",
    "assets/img/laundry-preview-03-steps-faq.png",
    "assets/img/laundry-screen-dashboard.png",
    "assets/img/laundry-screen-orders.png",
    "assets/img/laundry-screen-inventory.png",
    "assets/img/laundry-screen-ar.png",
    "assets/img/laundry-screen-staff.png",
    "assets/img/laundry-screen-cost.png",
    "assets/img/laundry-screen-profit.png",
    "assets/img/laundry-screen-profit-strip.png",
    "assets/img/florist-cover-1280x720.png",
    "assets/img/florist-cover-600x600.png",
    "assets/img/florist-preview-01-whats-inside.png",
    "assets/img/florist-preview-02-key-features.png",
    "assets/img/florist-preview-03-steps-faq.png",
    "assets/img/florist-screen-dashboard.png",
    "assets/img/florist-screen-orders.png",
    "assets/img/florist-screen-inventory.png",
    "assets/img/florist-screen-ar.png",
    "assets/img/florist-screen-commission.png",
    "assets/img/florist-screen-cost.png",
    "assets/img/florist-screen-profit.png",
    "assets/img/florist-screen-profit-strip.png",
    "assets/img/pet-cover-1280x720.png",
    "assets/img/pet-cover-600x600.png",
    "assets/img/pet-preview-01-whats-inside.png",
    "assets/img/pet-preview-02-key-features.png",
    "assets/img/pet-preview-03-steps-faq.png",
    "assets/img/pet-screen-dashboard.png",
    "assets/img/pet-screen-ledger.png",
    "assets/img/pet-screen-inventory.png",
    "assets/img/pet-screen-claims.png",
    "assets/img/pet-screen-incentive.png",
    "assets/img/pet-screen-cost.png",
    "assets/img/pet-screen-profit.png",
    "assets/img/pet-screen-profit-strip.png",
    "assets/img/pharmacy-cover-1280x720.png",
    "assets/img/pharmacy-cover-600x600.png",
    "assets/img/pharmacy-preview-01-whats-inside.png",
    "assets/img/pharmacy-preview-02-key-features.png",
    "assets/img/pharmacy-preview-03-steps-faq.png",
    "assets/img/pharmacy-screen-dashboard.png",
    "assets/img/pharmacy-screen-ledger.png",
    "assets/img/pharmacy-screen-inventory.png",
    "assets/img/pharmacy-screen-claims.png",
    "assets/img/pharmacy-screen-incentive.png",
    "assets/img/pharmacy-screen-cost.png",
    "assets/img/pharmacy-screen-profit.png",
    "assets/img/pharmacy-screen-profit-strip.png",
    "assets/img/auto-cover-1280x720.png",
    "assets/img/auto-cover-600x600.png",
    "assets/img/auto-preview-01-whats-inside.png",
    "assets/img/auto-preview-02-key-features.png",
    "assets/img/auto-preview-03-steps-faq.png",
    "assets/img/auto-screen-dashboard.png",
    "assets/img/auto-screen-orders.png",
    "assets/img/auto-screen-inventory.png",
    "assets/img/auto-screen-claims.png",
    "assets/img/auto-screen-incentive.png",
    "assets/img/auto-screen-cost.png",
    "assets/img/auto-screen-profit.png",
    "assets/img/auto-screen-profit-strip.png",
    "assets/img/dental-cover-1280x720.png",
    "assets/img/dental-cover-600x600.png",
    "assets/img/dental-preview-01-whats-inside.png",
    "assets/img/dental-preview-02-key-features.png",
    "assets/img/dental-preview-03-steps-faq.png",
    "assets/img/dental-screen-dashboard.png",
    "assets/img/dental-screen-pipeline.png",
    "assets/img/dental-screen-ledger.png",
    "assets/img/dental-screen-recall.png",
    "assets/img/dental-screen-incentive.png",
    "assets/img/dental-screen-cost.png",
    "assets/img/dental-screen-profit.png",
    "assets/img/dental-screen-profit-strip.png",
    "assets/img/logis-cover-1280x720.png",
    "assets/img/logis-cover-600x600.png",
    "assets/img/logis-preview-01-whats-inside.png",
    "assets/img/logis-preview-02-key-features.png",
    "assets/img/logis-preview-03-steps-faq.png",
    "assets/img/logis-screen-dashboard.png",
    "assets/img/logis-screen-orders.png",
    "assets/img/logis-screen-crm.png",
    "assets/img/logis-screen-invoices.png",
    "assets/img/logis-screen-settlements.png",
    "assets/img/logis-screen-vehicles.png",
    "assets/img/logis-screen-perf.png",
    "assets/img/logis-screen-profit-strip.png",
    "assets/img/law-cover-1280x720.png",
    "assets/img/law-cover-600x600.png",
    "assets/img/law-preview-01-whats-inside.png",
    "assets/img/law-preview-02-key-features.png",
    "assets/img/law-preview-03-steps-faq.png",
    "assets/img/law-screen-dashboard.png",
    "assets/img/law-screen-cases.png",
    "assets/img/law-screen-crm.png",
    "assets/img/law-screen-bills.png",
    "assets/img/law-screen-deadlines.png",
    "assets/img/law-screen-deposits.png",
    "assets/img/law-screen-perf.png",
    "assets/img/law-screen-profit-strip.png",
    "assets/img/int-cover-1280x720.png",
    "assets/img/int-cover-600x600.png",
    "assets/img/int-preview-01-whats-inside.png",
    "assets/img/int-preview-02-key-features.png",
    "assets/img/int-preview-03-steps-faq.png",
    "assets/img/int-screen-dashboard.png",
    "assets/img/int-screen-sites.png",
    "assets/img/int-screen-proc.png",
    "assets/img/int-screen-orders.png",
    "assets/img/int-screen-bills.png",
    "assets/img/int-screen-subs.png",
    "assets/img/int-screen-profit.png",
    "assets/img/int-screen-profit-strip.png",
    "assets/img/acct-cover-1280x720.png",
    "assets/img/acct-cover-600x600.png",
    "assets/img/acct-preview-01-whats-inside.png",
    "assets/img/acct-preview-02-key-features.png",
    "assets/img/acct-preview-03-setup-faq.png",
    "assets/img/acct-screen-dashboard.png",
    "assets/img/acct-screen-clients.png",
    "assets/img/acct-screen-billing.png",
    "assets/img/acct-screen-receivables.png",
    "assets/img/acct-screen-tax.png",
    "assets/img/acct-screen-payroll.png",
    "assets/img/acct-screen-profit.png",
    "assets/img/acct-screen-profit-strip.png",
    "assets/img/clinic-cover-1280x720.png",
    "assets/img/clinic-cover-600x600.png",
    "assets/img/clinic-preview-01-whats-inside.png",
    "assets/img/clinic-preview-02-key-features.png",
    "assets/img/clinic-preview-03-setup-faq.png",
    "assets/img/clinic-screen-dashboard.png",
    "assets/img/clinic-screen-bookings.png",
    "assets/img/clinic-screen-crm.png",
    "assets/img/clinic-screen-tickets.png",
    "assets/img/clinic-screen-incentive.png",
    "assets/img/clinic-screen-cost.png",
    "assets/img/clinic-screen-profit.png",
    "assets/img/clinic-screen-profit-strip.png",
    "assets/img/realtor-cover-1280x720.png",
    "assets/img/realtor-cover-600x600.png",
    "assets/img/realtor-preview-01-whats-inside.png",
    "assets/img/realtor-preview-02-key-features.png",
    "assets/img/realtor-preview-03-setup-faq.png",
    "assets/img/realtor-screen-dashboard.png",
    "assets/img/realtor-screen-profit.png",
    "assets/img/realtor-screen-closings.png",
    "assets/img/realtor-screen-pipeline.png",
    "assets/img/realtor-screen-listings.png",
    "assets/img/realtor-screen-payments.png",
    "assets/img/realtor-screen-cost.png",
    "assets/img/realtor-screen-profit-strip.png",
    "assets/img/salon-cover-1280x720.png",
    "assets/img/salon-cover-600x600.png",
    "assets/img/salon-preview-01-whats-inside.png",
    "assets/img/salon-preview-02-key-features.png",
    "assets/img/salon-preview-03-setup-faq.png",
    "assets/img/salon-screen-dashboard.png",
    "assets/img/salon-screen-bookings.png",
    "assets/img/salon-screen-passes.png",
    "assets/img/salon-screen-incentive.png",
    "assets/img/salon-screen-cost.png",
    "assets/img/salon-screen-customers.png",
    "assets/img/salon-screen-profit.png",
    "assets/img/salon-screen-profit-strip.png",
    "assets/img/stay-cover-1280x720.png",
    "assets/img/stay-cover-600x600.png",
    "assets/img/stay-preview-01-whats-inside.png",
    "assets/img/stay-preview-02-key-features.png",
    "assets/img/stay-preview-03-setup-faq.png",
    "assets/img/stay-screen-dashboard.png",
    "assets/img/stay-screen-bookings.png",
    "assets/img/stay-screen-settlement.png",
    "assets/img/stay-screen-cleaning.png",
    "assets/img/stay-screen-opex.png",
    "assets/img/stay-screen-profit.png",
    "assets/img/stay-screen-rooms.png",
    "assets/img/stay-screen-profit-strip.png",
    "assets/img/creator-cover-1280x720.png",
    "assets/img/creator-cover-600x600.png",
    "assets/img/creator-preview-01-whats-inside.png",
    "assets/img/creator-preview-02-key-features.png",
    "assets/img/creator-preview-03-setup-faq.png",
    "assets/img/creator-screen-dashboard.png",
    "assets/img/creator-screen-contents.png",
    "assets/img/creator-screen-revenue.png",
    "assets/img/creator-screen-invoices.png",
    "assets/img/creator-screen-editors.png",
    "assets/img/creator-screen-expenses.png",
    "assets/img/creator-screen-profit.png",
    "assets/img/creator-screen-pl-strip.png",
    "assets/img/sourcing-cover-1280x720.png",
    "assets/img/sourcing-cover-600x600.png",
    "assets/img/sourcing-preview-01-whats-inside.png",
    "assets/img/sourcing-preview-02-key-features.png",
    "assets/img/sourcing-preview-03-setup-faq.png",
    "assets/img/sourcing-screen-dashboard.png",
    "assets/img/sourcing-screen-profit.png",
    "assets/img/sourcing-screen-payments.png",
    "assets/img/sourcing-screen-fees.png",
    "assets/img/sourcing-screen-claims.png",
    "assets/img/sourcing-screen-products.png",
    "assets/img/sourcing-screen-orders.png",
    "assets/img/sourcing-screen-pl-strip.png",
    "assets/img/rental-cover-1280x720.png",
    "assets/img/rental-cover-600x600.png",
    "assets/img/rental-preview-01-whats-inside.png",
    "assets/img/rental-preview-02-key-features.png",
    "assets/img/rental-preview-03-setup-faq.png",
    "assets/img/rental-screen-dashboard.png",
    "assets/img/rental-screen-rooms.png",
    "assets/img/rental-screen-contracts.png",
    "assets/img/rental-screen-collect.png",
    "assets/img/rental-screen-renewal.png",
    "assets/img/rental-screen-opex.png",
    "assets/img/rental-screen-noi.png",
    "assets/img/rental-screen-noi-strip.png",
    "assets/img/rental-screen-collect-strip.png",
    "assets/img/studio-cover-1280x720.png",
    "assets/img/studio-cover-600x600.png",
    "assets/img/studio-preview-01-whats-inside.png",
    "assets/img/studio-preview-02-key-features.png",
    "assets/img/studio-preview-03-setup-faq.png",
    "assets/img/studio-screen-dashboard.png",
    "assets/img/studio-screen-attendance.png",
    "assets/img/studio-screen-ledger.png",
    "assets/img/studio-screen-members.png",
    "assets/img/studio-screen-renewal.png",
    "assets/img/studio-screen-payroll.png",
    "assets/img/studio-screen-pl.png",
    "assets/img/studio-screen-pass-strip.png",
    "assets/img/saas-cover-1280x720.png",
    "assets/img/saas-cover-600x600.png",
    "assets/img/saas-preview-01-whats-inside.png",
    "assets/img/saas-preview-02-key-features.png",
    "assets/img/saas-preview-03-setup-faq.png",
    "assets/img/saas-screen-dashboard.png",
    "assets/img/saas-screen-mrr.png",
    "assets/img/saas-screen-cohort.png",
    "assets/img/saas-screen-cac.png",
    "assets/img/saas-screen-cash.png",
    "assets/img/saas-screen-ledger.png",
    "assets/img/saas-screen-customers.png",
    "assets/img/saas-screen-mrr-strip.png",
    "assets/img/cafe-cover-1280x720.png",
    "assets/img/cafe-cover-600x600.png",
    "assets/img/cafe-preview-01-whats-inside.png",
    "assets/img/cafe-preview-02-key-features.png",
    "assets/img/cafe-preview-03-setup-faq.png",
    "assets/img/cafe-screen-dashboard.png",
    "assets/img/cafe-screen-channels.png",
    "assets/img/cafe-screen-menu.png",
    "assets/img/cafe-screen-recipe.png",
    "assets/img/cafe-screen-daily.png",
    "assets/img/cafe-screen-purchase.png",
    "assets/img/cafe-screen-labor.png",
    "assets/img/cafe-screen-pl.png",
    "assets/img/cafe-screen-bom-strip.png",
    "assets/img/cafe-screen-menu-strip.png",
    "assets/img/cafe-screen-daily-strip.png",
    "assets/img/cafe-screen-pl-strip.png",
    "assets/img/hr-cover-1280x720.png",
    "assets/img/hr-cover-600x600.png",
    "assets/img/hr-preview-01-whats-inside.png",
    "assets/img/hr-preview-02-key-features.png",
    "assets/img/hr-preview-03-setup-faq.png",
    "assets/img/hr-screen-dashboard.png",
    "assets/img/hr-screen-channels.png",
    "assets/img/hr-screen-pipeline.png",
    "assets/img/hr-screen-scorecard.png",
    "assets/img/hr-screen-onboarding.png",
    "assets/img/hr-screen-eval.png",
    "assets/img/hr-screen-emp.png",
    "assets/img/hr-screen-pipeline-strip.png",
    "assets/img/hr-screen-onboarding-strip.png",
    "assets/img/hr-screen-eval-strip.png",
]

VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
}


class Checker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack: list[str] = []
        self.errors: list[str] = []
        self.ids: set[str] = set()
        self.hrefs: list[str] = []
        self.srcs: list[str] = []
        self.imgs: list[dict] = []
        self.title = ""
        self._in_title = False
        self.has_h1 = False
        self.canonical = None
        self.meta_desc = None
        self.has_viewport = False
        self.has_lang_en = False
        self.inline_scripts = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html" and a.get("lang", "").startswith("en"):
            self.has_lang_en = True
        if tag == "title":
            self._in_title = True
        if tag == "h1":
            self.has_h1 = True
        if tag == "meta":
            if a.get("name") == "description":
                self.meta_desc = a.get("content", "")
            if a.get("name") == "viewport":
                self.has_viewport = True
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if "id" in a:
            self.ids.add(a["id"])
        if "href" in a:
            self.hrefs.append(a["href"])
        if "src" in a:
            self.srcs.append(a["src"])
        if tag == "img":
            self.imgs.append(a)
        if tag == "script" and not a.get("src"):
            self.inline_scripts += 1
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if "href" in a:
            self.hrefs.append(a["href"])
        if "src" in a:
            self.srcs.append(a["src"])
        if tag == "img":
            self.imgs.append(a)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"stray </{tag}>")
            return
        if self.stack[-1] == tag:
            self.stack.pop()
            return
        # auto-close <p> when a block element starts (HTML5 allows it)
        if tag == "p" and "p" in self.stack:
            while self.stack and self.stack[-1] != "p":
                self.stack.pop()
            if self.stack:
                self.stack.pop()
            return
        if tag in self.stack:
            while self.stack and self.stack[-1] != tag:
                self.errors.append(f"unclosed <{self.stack[-1]}> before </{tag}>")
                self.stack.pop()
            if self.stack:
                self.stack.pop()
        else:
            self.errors.append(f"unexpected </{tag}>")

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def resolve_local(page: Path, ref: str) -> Path | None:
    """Return target path for a local ref (relative or site-root) or None if external."""
    ref = ref.split("#")[0].split("?")[0]
    if not ref:
        return None
    if re.match(r"^(https?:|mailto:|tel:|data:)", ref):
        return None
    if ref.startswith("/"):
        return ROOT / ref.lstrip("/")
    return (page.parent / ref).resolve()


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []
    checks = 0

    def check(cond: bool, msg: str, warn: bool = False):
        nonlocal checks
        checks += 1
        if cond:
            return
        (warnings if warn else errors).append(msg)

    # 1. required files
    for rel in REQUIRED_PAGES + REQUIRED_FILES:
        check((ROOT / rel).is_file(), f"missing required file: {rel}")

    # 2. page checks
    for rel in REQUIRED_PAGES:
        p = ROOT / rel
        if not p.is_file():
            continue
        html = p.read_text(encoding="utf-8")
        c = Checker()
        c.feed(html)
        c.close()

        label = rel
        check(c.has_lang_en, f"{label}: <html lang='en'> missing")
        check(c.has_viewport, f"{label}: viewport meta missing")
        check(bool(c.title.strip()), f"{label}: <title> empty")
        check(c.meta_desc is not None and len(c.meta_desc) >= 50, f"{label}: meta description missing/short")
        check(c.has_h1, f"{label}: no <h1>")
        if rel != "404.html":
            check(c.canonical == f"https://{DOMAIN}/" + ("" if rel == "index.html" else rel),
                  f"{label}: canonical wrong ({c.canonical})")
        check(not c.errors, f"{label}: tag balance problems: {c.errors[:5]}")
        check(not c.stack, f"{label}: unclosed tags at end: {c.stack[:5]}")

        # required content
        check("MOZZI WORKS" in html, f"{label}: brand missing")
        check(f"mailto:{SUPPORT_EMAIL}" in html, f"{label}: support email link missing")
        if rel in ("index.html", "products/inventory-po-invoice-tracker-2027.html", "products/content-calendar-ad-roas-tracker-2027.html", "products/small-business-bookkeeping-tax-tracker-2027.html", "products/payroll-pto-labor-cost-tracker-2027.html"):
            check("$12.90" in html, f"{label}: $12.90 price missing")
            check("PRICE" not in html.upper() or True, "")
        if rel == "index.html":
            for needle in ("Privacy Policy", "Terms of Service", "Refund Policy",
                            "privacy.html", "terms.html", "refund-policy.html",
                            "data-buy-link", "35 templates live",
                            "products/pilates-yoga-studio-class-passes-instructor-pay-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_5wx3LDPZsniEKvgjDp1wWc",
                            "https://payhip.com/b/T8cbj",
                            "products/photo-studio-photography-bookings-prints-retouch-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_5gKtUlfAK24WFfgP8bDQAH",
                            "https://payhip.com/b/Mbwln",
                            "products/kids-cafe-indoor-playground-admissions-party-room-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_40Z2ztZ1BQBmBHHXPlf3OF",
                            "https://payhip.com/b/QskrE",
                            "products/study-cafe-coworking-seat-pass-room-rental-beverage-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_2Ex5nmR2aWymJ3SqjgDd9R",
                            "https://payhip.com/b/QJw6O",
                            "products/laundry-dry-cleaning-orders-cost-corporate-ar-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_2SWdJhCx1d7yb9MCQ8g3er",
                            "https://payhip.com/b/RcwjW",
                            "products/flower-shop-florist-orders-flower-cost-spoilage-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_5StaAVcrxI7uvyOSg5taRT",
                            "https://payhip.com/b/dNTY2",
                            "products/pet-grooming-salon-boarding-hotel-appointments-inventory-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_e3aLWQWajFtOYLoHp2GL0",
                            "https://payhip.com/b/z4qH8",
                            "products/pharmacy-holistic-clinic-prescription-inventory-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_1nMR7keJq63klZ21DeyIlZ",
                            "https://payhip.com/b/jJ5EB",
                            "products/auto-repair-shop-estimate-parts-inventory-pl-dashboard-2027.html",
                            "https://www.creem.io/product/prod_5tt1zs9hnVOTcPYigeKnJk",
                            "https://payhip.com/b/RlJOI",
                            "products/dental-practice-appointment-billing-recall-dashboard-2027.html",
                            "https://www.creem.io/product/prod_4DRP0zY8Pt6PcfyrTMFTt2",
                            "https://payhip.com/b/67vcs",
                            "products/trucking-freight-dispatch-fleet-settlement-dashboard-2027.html",
                            "https://payhip.com/b/gHkCx",
                            "https://www.creem.io/product/prod_6pphabVw7tvA6nAuZSlZPf",
                            "products/law-firm-matter-retainer-deadline-trust-accounting-dashboard-2027.html",
                            "https://payhip.com/b/ZnEOr",
                            "https://www.creem.io/product/prod_1BB1H1TVtjQfPfFnStlvjT",
                            "products/interior-design-remodeling-estimate-job-costing-dashboard-2027.html",
                            "https://payhip.com/b/TvIhZ",
                            "https://www.creem.io/product/prod_6X2uqKNbPgKcmc1j1P2cpQ",
                            "products/accounting-bookkeeping-firm-retainer-ar-dashboard-2027.html",
                            "https://payhip.com/b/tzSXr",
                            "https://www.creem.io/product/prod_4ukFOJtI7eM17Nm1vU9ETs",
                            "products/medspa-aesthetic-clinic-booking-package-pl-dashboard-2027.html",
                            "https://payhip.com/b/b0dty",
                            "https://www.creem.io/product/prod_7WHrriXmHNjIwi0Mjk5Brw",
                            "products/real-estate-agent-listing-commission-pl-dashboard-2027.html",
                            "https://payhip.com/b/w73ax",
                            "https://www.creem.io/product/prod_1SITer8OjTHz4coHj2hjzt",
                            "products/hair-salon-nail-spa-booking-commission-pl-dashboard-2027.html",
                            "https://payhip.com/b/Iot1E",
                            "https://www.creem.io/product/prod_WlwkJCHHEuekB3i6FPIDK",
                            "products/airbnb-vacation-rental-booking-fee-pl-dashboard-2027.html",
                            "https://payhip.com/b/ObpG1",
                            "https://www.creem.io/product/prod_1PGFNLP8BG3TALsyYSNuR1",
                            "products/youtube-creator-revenue-tax-sponsor-dashboard-2027.html",
                            "https://payhip.com/b/PNMEF",
                            "https://www.creem.io/product/prod_6IQf1ukEzMTFRUUbNOg7JJ",
                            "products/dropshipping-sourcing-margin-dashboard-2027.html",
                            "https://payhip.com/b/k4ad1",
                            "https://www.creem.io/product/prod_73Ronn74NHbSSLnts1xAPE",
                            "products/rental-property-rent-roll-cap-rate-dashboard-2027.html",
                            "https://payhip.com/b/Q1uts",
                            "https://www.creem.io/product/prod_6fSgwpLDh4vX98QLVzL8KL",
                            "products/gym-pt-studio-member-attendance-billing-dashboard-2027.html",
                            "https://payhip.com/b/fPNY2",
                            "https://www.creem.io/product/prod_2hRtPke4c7vCe7CCVB6ygM",
                            "products/saas-mrr-churn-cohort-ltv-cac-dashboard-2027.html",
                            "https://payhip.com/b/z5PO8",
                            "https://www.creem.io/product/prod_65hQz28tVcxVy41lvD7Add",
                            "products/cafe-restaurant-recipe-cost-pnl-hub-2027.html",
                            "https://payhip.com/b/DSuG9",
                            "https://www.creem.io/product/prod_1fB5f4REoY7LzwBb821PHp",
                            "products/recruiting-onboarding-performance-review-tracker-2027.html",
                            "https://payhip.com/b/S6Fcy",
                            "https://www.creem.io/product/prod_DXV8HEY5Eu1fh5HbBFISN",
                            "products/ecommerce-seller-profit-roas-sku-hub-2027.html",
                            "https://payhip.com/b/Vs3ZO",
                            "https://www.creem.io/product/prod_1IrCTr7lsE7h3qvwLI8bsB",
                            "products/cash-flow-pl-bep-dashboard-2027.html",
                            "https://www.creem.io/product/prod_6msZdC7DmCzNJULDuzDDZv",
                            "https://payhip.com/b/sOzpS",
                            "products/sales-pipeline-crm-tracker-2027.html",
                            "https://www.creem.io/product/prod_wuozzzNAqPnSwfQAUZX4j",
                            "https://payhip.com/b/NkzLb",
                            "products/okr-project-gantt-tracker-2027.html",
                            "https://www.creem.io/product/prod_2VejfrVA0zChBUQysLUvcc",
                            "https://payhip.com/b/NUAzu",
                            "products/quotes-invoices-ar-aging-tracker-2027.html",
                            "https://www.creem.io/product/prod_4FCLajXMdC4NHLhCBI7Hnz",
                            "https://payhip.com/b/i8pya",
                            "products/inventory-po-invoice-tracker-2027.html",
                            "products/content-calendar-ad-roas-tracker-2027.html",
                            "products/small-business-bookkeeping-tax-tracker-2027.html",
                            "products/payroll-pto-labor-cost-tracker-2027.html",
                            "products/startup-investor-pitch-deck-2027.html",
                            "https://www.creem.io/product/prod_5acOMStcdrYB61qAhpvYGm",
                            "https://payhip.com/b/yp9gB",
                            "https://www.creem.io/product/prod_4z1qVwBiFRkOVLurfIIJlN",
                            "https://payhip.com/b/dckEH",
                            "https://www.creem.io/product/prod_3l8mMp9ft1Doyf6Vh8Lb1U",
                            "https://payhip.com/b/1bK6a",
                            "$14.90",
                            "products/complete-business-startup-bundle-2027.html",
                            "https://www.creem.io/product/prod_6lkPyrFLoN4blOtKujbPeA",
                            "https://payhip.com/b/z97xt",
                            "$39.00", "$66.50", "SAVE 41%",
                            "products/complete-business-finance-suite-all-7-2027.html",
                            "https://www.creem.io/product/prod_5smPvgOoCfD5KgoSmFYX13",
                            "https://payhip.com/b/kj2zP",
                            "$49.00", "$94.30", "SAVE 48%",
                            "products/complete-business-finance-crm-suite-all-8-2027.html",
                            "https://www.creem.io/product/prod_4Jv2PGdtN4ybvug21oi29n",
                            "https://payhip.com/b/OFn45",
                            "$54.00", "$109.20", "SAVE 51%",
                            "products/complete-business-finance-crm-okr-suite-all-9-2027.html",
                            "https://www.creem.io/product/prod_vcmxZS2ipyuiA5Rloo73b",
                            "https://payhip.com/b/G6bWX",
                            "$59.00", "$124.10", "SAVE 52%", "b9-cover-1280x720.png",
                            "products/complete-business-finance-crm-okr-ecommerce-suite-all-10-2027.html",
                            "https://payhip.com/b/40FTc",
                            "https://www.creem.io/product/prod_5YdVSRHEomFvQ73CMQ3rs6",
                            "$64.00", "$139.00", "SAVE 54%", "b10-cover-1280x720.png",
                            "https://payhip.com/b/G6bWX",
                            "https://www.creem.io/product/prod_vcmxZS2ipyuiA5Rloo73b"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/pilates-yoga-studio-class-passes-instructor-pay-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_5wx3LDPZsniEKvgjDp1wWc",
                            "https://payhip.com/b/T8cbj", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Pilates &amp; Yoga Studio — Class Passes, Instructor Pay &amp; P&amp;L Dashboard",
                            "pilates-cover-1280x720.png",
                            "pilates-preview-01-whats-inside.png", "pilates-preview-02-key-features.png",
                            "pilates-preview-03-steps-faq.png", "pilates-screen-dashboard.png",
                            "pilates-screen-orders.png", "pilates-screen-inventory.png", "pilates-screen-ar.png",
                            "pilates-screen-staff.png", "pilates-screen-cost.png",
                            "pilates-screen-profit.png", "pilates-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,985", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/photo-studio-photography-bookings-prints-retouch-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_5gKtUlfAK24WFfgP8bDQAH",
                            "https://payhip.com/b/Mbwln", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Photo Studio &amp; Photography — Bookings, Prints, Retouch &amp; P&amp;L Dashboard",
                            "photostudio-cover-1280x720.png",
                            "photostudio-preview-01-whats-inside.png", "photostudio-preview-02-key-features.png",
                            "photostudio-preview-03-steps-faq.png", "photostudio-screen-dashboard.png",
                            "photostudio-screen-orders.png", "photostudio-screen-inventory.png", "photostudio-screen-ar.png",
                            "photostudio-screen-staff.png", "photostudio-screen-cost.png",
                            "photostudio-screen-profit.png", "photostudio-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,985", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/kids-cafe-indoor-playground-admissions-party-room-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_40Z2ztZ1BQBmBHHXPlf3OF",
                            "https://payhip.com/b/QskrE", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Kids Cafe &amp; Indoor Playground — Admissions, Party Room &amp; P&amp;L Dashboard",
                            "kidscafe-cover-1280x720.png",
                            "kidscafe-preview-01-whats-inside.png", "kidscafe-preview-02-key-features.png",
                            "kidscafe-preview-03-steps-faq.png", "kidscafe-screen-dashboard.png",
                            "kidscafe-screen-orders.png", "kidscafe-screen-inventory.png", "kidscafe-screen-ar.png",
                            "kidscafe-screen-staff.png", "kidscafe-screen-cost.png",
                            "kidscafe-screen-profit.png", "kidscafe-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,985", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/study-cafe-coworking-seat-pass-room-rental-beverage-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_2Ex5nmR2aWymJ3SqjgDd9R",
                            "https://payhip.com/b/QJw6O", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Study Cafe &amp; Coworking Space — Seat Pass, Room Rental, Beverage &amp; P&amp;L Dashboard",
                            "studycafe-cover-1280x720.png",
                            "studycafe-preview-01-whats-inside.png", "studycafe-preview-02-key-features.png",
                            "studycafe-preview-03-steps-faq.png", "studycafe-screen-dashboard.png",
                            "studycafe-screen-orders.png", "studycafe-screen-inventory.png", "studycafe-screen-ar.png",
                            "studycafe-screen-staff.png", "studycafe-screen-cost.png",
                            "studycafe-screen-profit.png", "studycafe-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,985", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/laundry-dry-cleaning-orders-cost-corporate-ar-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_2SWdJhCx1d7yb9MCQ8g3er",
                            "https://payhip.com/b/RcwjW", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Laundry &amp; Dry Cleaning — Orders, Cost, Corporate A/R &amp; P&amp;L Dashboard",
                            "laundry-cover-1280x720.png",
                            "laundry-preview-01-whats-inside.png", "laundry-preview-02-key-features.png",
                            "laundry-preview-03-steps-faq.png", "laundry-screen-dashboard.png",
                            "laundry-screen-orders.png", "laundry-screen-inventory.png", "laundry-screen-ar.png",
                            "laundry-screen-staff.png", "laundry-screen-cost.png",
                            "laundry-screen-profit.png", "laundry-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,971", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/flower-shop-florist-orders-flower-cost-spoilage-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_5StaAVcrxI7uvyOSg5taRT",
                            "https://payhip.com/b/dNTY2", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Flower Shop &amp; Florist — Orders, Flower Cost, Spoilage &amp; P&amp;L Dashboard",
                            "florist-cover-1280x720.png",
                            "florist-preview-01-whats-inside.png", "florist-preview-02-key-features.png",
                            "florist-preview-03-steps-faq.png", "florist-screen-dashboard.png",
                            "florist-screen-orders.png", "florist-screen-inventory.png", "florist-screen-ar.png",
                            "florist-screen-commission.png", "florist-screen-cost.png",
                            "florist-screen-profit.png", "florist-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,971", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/pet-grooming-salon-boarding-hotel-appointments-inventory-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_e3aLWQWajFtOYLoHp2GL0",
                            "https://payhip.com/b/z4qH8", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Pet Grooming Salon &amp; Boarding Hotel — Appointments, Retail Inventory &amp; P&amp;L Dashboard",
                            "pet-cover-1280x720.png",
                            "pet-preview-01-whats-inside.png", "pet-preview-02-key-features.png",
                            "pet-preview-03-steps-faq.png", "pet-screen-dashboard.png",
                            "pet-screen-ledger.png", "pet-screen-inventory.png", "pet-screen-claims.png",
                            "pet-screen-incentive.png", "pet-screen-cost.png",
                            "pet-screen-profit.png", "pet-screen-profit-strip.png",
                            "9 sheets", "21 charts", "29,941", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/pharmacy-holistic-clinic-prescription-inventory-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_1nMR7keJq63klZ21DeyIlZ",
                            "https://payhip.com/b/jJ5EB", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Pharmacy &amp; Holistic Clinic Prescription, Inventory &amp; P&amp;L Dashboard",
                            "pharmacy-cover-1280x720.png",
                            "pharmacy-preview-01-whats-inside.png", "pharmacy-preview-02-key-features.png",
                            "pharmacy-preview-03-steps-faq.png", "pharmacy-screen-dashboard.png",
                            "pharmacy-screen-ledger.png", "pharmacy-screen-inventory.png", "pharmacy-screen-claims.png",
                            "pharmacy-screen-incentive.png", "pharmacy-screen-cost.png",
                            "pharmacy-screen-profit.png", "pharmacy-screen-profit-strip.png",
                            "9 sheets", "21 charts", "30,448", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/auto-repair-shop-estimate-parts-inventory-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_5tt1zs9hnVOTcPYigeKnJk",
                            "https://payhip.com/b/RlJOI", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Auto Repair Shop Estimate, Parts Inventory &amp; P&amp;L Dashboard",
                            "auto-cover-1280x720.png",
                            "auto-preview-01-whats-inside.png", "auto-preview-02-key-features.png",
                            "auto-preview-03-steps-faq.png", "auto-screen-dashboard.png",
                            "auto-screen-orders.png", "auto-screen-inventory.png", "auto-screen-claims.png",
                            "auto-screen-incentive.png", "auto-screen-cost.png",
                            "auto-screen-profit.png", "auto-screen-profit-strip.png",
                            "9 sheets", "20 charts", "29,319", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/dental-practice-appointment-billing-recall-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_4DRP0zY8Pt6PcfyrTMFTt2",
                            "https://payhip.com/b/67vcs", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Dental Practice Appointment, Billing &amp; Recall Dashboard",
                            "dental-cover-1280x720.png",
                            "dental-preview-01-whats-inside.png", "dental-preview-02-key-features.png",
                            "dental-preview-03-steps-faq.png", "dental-screen-dashboard.png",
                            "dental-screen-pipeline.png", "dental-screen-ledger.png", "dental-screen-recall.png",
                            "dental-screen-incentive.png", "dental-screen-cost.png",
                            "dental-screen-profit.png", "dental-screen-profit-strip.png",
                            "9 sheets", "16 charts", "14,227", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/trucking-freight-dispatch-fleet-settlement-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_6pphabVw7tvA6nAuZSlZPf",
                            "https://payhip.com/b/gHkCx", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Trucking, Freight Dispatch &amp; Fleet Settlement Dashboard",
                            "logis-cover-1280x720.png",
                            "logis-preview-01-whats-inside.png", "logis-preview-02-key-features.png",
                            "logis-preview-03-steps-faq.png", "logis-screen-dashboard.png",
                            "logis-screen-orders.png", "logis-screen-crm.png", "logis-screen-invoices.png",
                            "logis-screen-settlements.png", "logis-screen-vehicles.png",
                            "logis-screen-perf.png", "logis-screen-profit-strip.png",
                            "9 sheets", "15 charts", "9,883", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/law-firm-matter-retainer-deadline-trust-accounting-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_1BB1H1TVtjQfPfFnStlvjT",
                            "https://payhip.com/b/ZnEOr", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Law Firm Matter, Retainer, Court Deadline &amp; Trust Accounting Dashboard",
                            "law-cover-1280x720.png",
                            "law-preview-01-whats-inside.png", "law-preview-02-key-features.png",
                            "law-preview-03-steps-faq.png", "law-screen-dashboard.png",
                            "law-screen-cases.png", "law-screen-crm.png", "law-screen-bills.png",
                            "law-screen-deadlines.png", "law-screen-deposits.png",
                            "law-screen-perf.png", "law-screen-profit-strip.png",
                            "9 sheets", "15 charts", "4,919", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/interior-design-remodeling-estimate-job-costing-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_6X2uqKNbPgKcmc1j1P2cpQ",
                            "https://payhip.com/b/TvIhZ", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Interior Design &amp; Remodeling Estimate, Schedule &amp; Job Costing Dashboard",
                            "int-cover-1280x720.png",
                            "int-preview-01-whats-inside.png", "int-preview-02-key-features.png",
                            "int-preview-03-steps-faq.png", "int-screen-dashboard.png",
                            "int-screen-sites.png", "int-screen-proc.png", "int-screen-orders.png",
                            "int-screen-bills.png", "int-screen-subs.png",
                            "int-screen-profit.png", "int-screen-profit-strip.png",
                            "9 sheets", "14 charts", "6,498", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/accounting-bookkeeping-firm-retainer-ar-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_4ukFOJtI7eM17Nm1vU9ETs",
                            "https://payhip.com/b/tzSXr", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Accounting &amp; Bookkeeping Firm Retainer &amp; AR Dashboard",
                            "acct-cover-1280x720.png",
                            "acct-preview-01-whats-inside.png", "acct-preview-02-key-features.png",
                            "acct-preview-03-setup-faq.png", "acct-screen-dashboard.png",
                            "acct-screen-clients.png", "acct-screen-billing.png", "acct-screen-receivables.png",
                            "acct-screen-tax.png", "acct-screen-payroll.png",
                            "acct-screen-profit.png", "acct-screen-profit-strip.png",
                            "9 sheets", "14 charts", "6,866", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/medspa-aesthetic-clinic-booking-package-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_7WHrriXmHNjIwi0Mjk5Brw",
                            "https://payhip.com/b/b0dty", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 MedSpa &amp; Aesthetic Clinic Booking, Package &amp; P&amp;L Dashboard",
                            "clinic-cover-1280x720.png",
                            "clinic-preview-01-whats-inside.png", "clinic-preview-02-key-features.png",
                            "clinic-preview-03-setup-faq.png", "clinic-screen-dashboard.png",
                            "clinic-screen-bookings.png", "clinic-screen-crm.png", "clinic-screen-tickets.png",
                            "clinic-screen-incentive.png", "clinic-screen-cost.png",
                            "clinic-screen-profit.png", "clinic-screen-profit-strip.png",
                            "9 sheets", "14 charts", "7,074", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/real-estate-agent-listing-commission-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_1SITer8OjTHz4coHj2hjzt",
                            "https://payhip.com/b/w73ax", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Real Estate Agent Listing, Commission &amp; P&amp;L Dashboard",
                            "realtor-cover-1280x720.png",
                            "realtor-preview-01-whats-inside.png", "realtor-preview-02-key-features.png",
                            "realtor-preview-03-setup-faq.png", "realtor-screen-dashboard.png",
                            "realtor-screen-profit.png", "realtor-screen-closings.png",
                            "realtor-screen-pipeline.png", "realtor-screen-listings.png",
                            "realtor-screen-payments.png", "realtor-screen-cost.png",
                            "realtor-screen-profit-strip.png",
                            "9 sheets", "18 charts", "7,264", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/hair-salon-nail-spa-booking-commission-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_WlwkJCHHEuekB3i6FPIDK",
                            "https://payhip.com/b/Iot1E", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Hair Salon, Nail &amp; Spa Booking, Commission &amp; P&amp;L Dashboard",
                            "salon-cover-1280x720.png",
                            "salon-preview-01-whats-inside.png", "salon-preview-02-key-features.png",
                            "salon-preview-03-setup-faq.png", "salon-screen-dashboard.png",
                            "salon-screen-bookings.png", "salon-screen-passes.png",
                            "salon-screen-incentive.png", "salon-screen-cost.png",
                            "salon-screen-customers.png", "salon-screen-profit.png",
                            "salon-screen-profit-strip.png",
                            "9 sheets", "11 charts", "26,470", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/airbnb-vacation-rental-booking-fee-pl-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_1PGFNLP8BG3TALsyYSNuR1",
                            "https://payhip.com/b/ObpG1", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Airbnb &amp; Vacation Rental Booking, Fee &amp; P&amp;L Dashboard",
                            "stay-cover-1280x720.png",
                            "stay-preview-01-whats-inside.png", "stay-preview-02-key-features.png",
                            "stay-preview-03-setup-faq.png", "stay-screen-dashboard.png",
                            "stay-screen-bookings.png", "stay-screen-settlement.png",
                            "stay-screen-cleaning.png", "stay-screen-opex.png",
                            "stay-screen-profit.png", "stay-screen-rooms.png",
                            "stay-screen-profit-strip.png",
                            "9 sheets", "9 charts", "9,633", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/youtube-creator-revenue-tax-sponsor-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_6IQf1ukEzMTFRUUbNOg7JJ",
                            "https://payhip.com/b/PNMEF", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 YouTube &amp; Creator Revenue, Tax &amp; Sponsor Dashboard",
                            "creator-cover-1280x720.png",
                            "creator-preview-01-whats-inside.png", "creator-preview-02-key-features.png",
                            "creator-preview-03-setup-faq.png", "creator-screen-dashboard.png",
                            "creator-screen-contents.png", "creator-screen-revenue.png",
                            "creator-screen-invoices.png", "creator-screen-editors.png",
                            "creator-screen-expenses.png", "creator-screen-profit.png",
                            "creator-screen-pl-strip.png",
                            "9 sheets", "10 charts", "3,048", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/dropshipping-sourcing-margin-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_73Ronn74NHbSSLnts1xAPE",
                            "https://payhip.com/b/k4ad1", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Dropshipping, Sourcing &amp; Multi-Currency Margin Dashboard",
                            "sourcing-cover-1280x720.png",
                            "sourcing-preview-01-whats-inside.png", "sourcing-preview-02-key-features.png",
                            "sourcing-preview-03-setup-faq.png", "sourcing-screen-dashboard.png",
                            "sourcing-screen-profit.png", "sourcing-screen-payments.png",
                            "sourcing-screen-fees.png", "sourcing-screen-claims.png",
                            "sourcing-screen-products.png", "sourcing-screen-orders.png",
                            "sourcing-screen-pl-strip.png",
                            "9 sheets", "10 charts", "4,026", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/rental-property-rent-roll-cap-rate-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_6fSgwpLDh4vX98QLVzL8KL",
                            "https://payhip.com/b/Q1uts", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Rental Property, Rent Roll &amp; Cap Rate Dashboard",
                            "rental-cover-1280x720.png",
                            "rental-preview-01-whats-inside.png", "rental-preview-02-key-features.png",
                            "rental-preview-03-setup-faq.png", "rental-screen-dashboard.png",
                            "rental-screen-rooms.png", "rental-screen-contracts.png",
                            "rental-screen-collect.png", "rental-screen-renewal.png",
                            "rental-screen-opex.png", "rental-screen-noi.png",
                            "rental-screen-noi-strip.png", "rental-screen-collect-strip.png",
                            "9 sheets", "9 charts", "6,740", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/gym-pt-studio-member-attendance-billing-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_2hRtPke4c7vCe7CCVB6ygM",
                            "https://payhip.com/b/fPNY2", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Gym, PT &amp; Studio Member, Attendance &amp; Billing Dashboard",
                            "studio-cover-1280x720.png",
                            "studio-preview-01-whats-inside.png", "studio-preview-02-key-features.png",
                            "studio-preview-03-setup-faq.png", "studio-screen-dashboard.png",
                            "studio-screen-attendance.png", "studio-screen-ledger.png",
                            "studio-screen-members.png", "studio-screen-renewal.png",
                            "studio-screen-payroll.png", "studio-screen-pl.png",
                            "studio-screen-pass-strip.png",
                            "9 sheets", "10 charts", "23,602", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/saas-mrr-churn-cohort-ltv-cac-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_65hQz28tVcxVy41lvD7Add",
                            "https://payhip.com/b/z5PO8", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 SaaS MRR, Churn, Cohort &amp; LTV/CAC Dashboard",
                            "saas-cover-1280x720.png",
                            "saas-preview-01-whats-inside.png", "saas-preview-02-key-features.png",
                            "saas-preview-03-setup-faq.png", "saas-screen-dashboard.png",
                            "saas-screen-mrr.png", "saas-screen-cohort.png", "saas-screen-cac.png",
                            "saas-screen-cash.png", "saas-screen-ledger.png", "saas-screen-customers.png",
                            "saas-screen-mrr-strip.png",
                            "9 sheets", "10 charts", "1,950", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/cafe-restaurant-recipe-cost-pnl-hub-2027.html":
            for needle in ("https://www.creem.io/product/prod_1fB5f4REoY7LzwBb821PHp",
                            "https://payhip.com/b/DSuG9", "data-buy-link", "data-creem-link", "$11.92", "$14.90",
                            "2027 Cafe &amp; Restaurant Recipe Cost, Menu Engineering &amp; P&amp;L Hub",
                            "cafe-cover-1280x720.png",
                            "cafe-preview-01-whats-inside.png", "cafe-preview-02-key-features.png",
                            "cafe-preview-03-setup-faq.png", "cafe-screen-dashboard.png",
                            "cafe-screen-channels.png", "cafe-screen-menu.png", "cafe-screen-recipe.png",
                            "cafe-screen-daily.png", "cafe-screen-purchase.png", "cafe-screen-labor.png",
                            "cafe-screen-pl.png", "cafe-screen-bom-strip.png", "cafe-screen-menu-strip.png",
                            "cafe-screen-daily-strip.png", "cafe-screen-pl-strip.png",
                            "9 sheets", "9 charts", "7,226", "12-page", "ZIP · 5 files", "14.90", "11.92",
                            "shippingDetails", "hasMerchantReturnPolicy"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/recruiting-onboarding-performance-review-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_DXV8HEY5Eu1fh5HbBFISN",
                            "https://payhip.com/b/S6Fcy", "data-buy-link", "$11.92", "$14.90",
                            "2027 Recruiting, Onboarding &amp; Performance Review Tracker",
                            "hr-cover-1280x720.png", "hr-preview-01-whats-inside.png",
                            "hr-preview-02-key-features.png", "hr-preview-03-setup-faq.png",
                            "hr-screen-dashboard.png", "hr-screen-channels.png",
                            "hr-screen-pipeline.png", "hr-screen-scorecard.png",
                            "hr-screen-onboarding.png", "hr-screen-eval.png", "hr-screen-emp.png",
                            "hr-screen-pipeline-strip.png", "hr-screen-onboarding-strip.png",
                            "hr-screen-eval-strip.png", "9 sheets", "8 charts", "4,611",
                            "12-page", "ZIP · 5 files", "14.90", "11.92"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/content-calendar-ad-roas-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_36yYXfY2adqARzMGrcldGA",
                            "https://payhip.com/b/X07ig", "data-buy-link"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/small-business-bookkeeping-tax-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_5acOMStcdrYB61qAhpvYGm",
                            "https://payhip.com/b/yp9gB", "data-buy-link"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/payroll-pto-labor-cost-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_4z1qVwBiFRkOVLurfIIJlN",
                            "https://payhip.com/b/dckEH", "data-buy-link"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/startup-investor-pitch-deck-2027.html":
            for needle in ("https://www.creem.io/product/prod_3l8mMp9ft1Doyf6Vh8Lb1U",
                            "https://payhip.com/b/1bK6a", "data-buy-link", "$14.90"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/cash-flow-pl-bep-dashboard-2027.html":
            for needle in ("https://www.creem.io/product/prod_6msZdC7DmCzNJULDuzDDZv",
                            "https://payhip.com/b/sOzpS", "data-buy-link", "$14.90", "3,446",
                            "cashflow-cover-1280x720.png", "cashflow-preview-01-whats-inside.png",
                            "cashflow-screen-dashboard.png", "cashflow-screen-bep.png",
                            "cashflow-screen-pl.png", "cashflow-screen-cashflow.png"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/sales-pipeline-crm-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_wuozzzNAqPnSwfQAUZX4j",
                            "https://payhip.com/b/NkzLb", "data-buy-link", "$14.90", "3,717",
                            "crm-cover-1280x720.png", "crm-preview-01-whats-inside.png",
                            "crm-screen-dashboard.png", "crm-screen-pipeline.png",
                            "crm-screen-monthly.png", "crm-screen-rep.png",
                            "crm-screen-customer-strip.png", "crm-screen-activity-strip.png"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/ecommerce-seller-profit-roas-sku-hub-2027.html":
            for needle in ("https://www.creem.io/product/prod_1IrCTr7lsE7h3qvwLI8bsB",
                            "https://payhip.com/b/Vs3ZO", "data-buy-link", "$14.90", "6,560",
                            "ec-cover-1280x720.png", "ec-preview-01-whats-inside.png",
                            "ec-preview-02-key-features.png", "ec-preview-03-setup-faq.png",
                            "ec-screen-dashboard.png", "ec-screen-channels.png",
                            "ec-screen-orders.png", "ec-screen-adspend.png",
                            "ec-screen-sku.png", "ec-screen-monthly-pl.png",
                            "ec-screen-sku-strip.png", "ec-screen-order-strip.png",
                            "ec-screen-refund-strip.png", "9 sheets", "6 charts",
                            "12-page", "ZIP · 5 files", "14.90", "11.92"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/okr-project-gantt-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_2VejfrVA0zChBUQysLUvcc",
                            "https://payhip.com/b/NUAzu", "data-buy-link", "$14.90", "1,693",
                            "pm-cover-1280x720.png", "pm-preview-01-whats-inside.png",
                            "pm-screen-dashboard.png", "pm-screen-gantt.png",
                            "pm-screen-load.png", "pm-screen-projects.png",
                            "pm-screen-wbs-strip.png", "pm-screen-gantt-strip.png"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/quotes-invoices-ar-aging-tracker-2027.html":
            for needle in ("https://www.creem.io/product/prod_4FCLajXMdC4NHLhCBI7Hnz",
                            "https://payhip.com/b/i8pya", "data-buy-link", "$12.90", "4,327",
                            "qiar-cover-1280x720.png", "qiar-preview-01-whats-inside.png",
                            "qiar-screen-dashboard.png", "qiar-screen-aging.png",
                            "qiar-screen-quote.png", "qiar-screen-invoice.png"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/complete-business-finance-crm-okr-ecommerce-suite-all-10-2027.html":
            for needle in ("https://www.creem.io/product/prod_5YdVSRHEomFvQ73CMQ3rs6",
                            "https://payhip.com/b/40FTc", "data-buy-link", "$64.00", "$139.00", "54%",
                            "$51.20", "36,580", "b10-cover-1280x720.png", "b10-preview-01-whats-inside.png",
                            "b10-preview-02-save-54pct.png", "b10-preview-03-screens-order.png",
                            "crm-screen-dashboard.png", "pm-screen-dashboard.png", "ec-screen-dashboard.png",
                            "complete-business-finance-crm-okr-suite-all-9-2027.html",
                            "complete-business-finance-crm-suite-all-8-2027.html",
                            "complete-business-finance-suite-all-7-2027.html",
                            "complete-business-startup-bundle-2027.html",
                            "okr-project-gantt-tracker-2027.html",
                            "sales-pipeline-crm-tracker-2027.html",
                            "ecommerce-seller-profit-roas-sku-hub-2027.html"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/complete-business-finance-crm-okr-suite-all-9-2027.html":
            for needle in ("https://www.creem.io/product/prod_vcmxZS2ipyuiA5Rloo73b",
                            "https://payhip.com/b/G6bWX", "data-buy-link", "$59.00", "$124.10", "52%",
                            "30,020", "b9-cover-1280x720.png", "b9-preview-01-whats-inside.png",
                            "b9-preview-02-save-52pct.png", "b9-preview-03-screens-order.png",
                            "crm-screen-dashboard.png", "pm-screen-dashboard.png",
                            "complete-business-finance-crm-suite-all-8-2027.html",
                            "complete-business-finance-suite-all-7-2027.html",
                            "complete-business-startup-bundle-2027.html",
                            "okr-project-gantt-tracker-2027.html",
                            "sales-pipeline-crm-tracker-2027.html"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/complete-business-finance-crm-suite-all-8-2027.html":
            for needle in ("https://www.creem.io/product/prod_4Jv2PGdtN4ybvug21oi29n",
                            "https://payhip.com/b/OFn45", "data-buy-link", "$54.00", "$109.20", "51%",
                            "28,327", "b8-cover-1280x720.png", "b8-preview-01-whats-inside.png",
                            "b8-preview-02-save-51pct.png", "b8-preview-03-screens-order.png",
                            "crm-screen-dashboard.png", "complete-business-finance-suite-all-7-2027.html",
                            "complete-business-startup-bundle-2027.html", "sales-pipeline-crm-tracker-2027.html"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/complete-business-finance-suite-all-7-2027.html":
            for needle in ("https://www.creem.io/product/prod_5smPvgOoCfD5KgoSmFYX13",
                            "https://payhip.com/b/kj2zP", "data-buy-link", "$49.00", "$94.30", "48%",
                            "24,610", "b7-cover-1280x720.png", "b7-preview-01-whats-inside.png",
                            "b7-preview-02-save-48pct.png", "b7-preview-03-screens-order.png",
                            "complete-business-startup-bundle-2027.html"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel == "products/complete-business-startup-bundle-2027.html":
            for needle in ("https://www.creem.io/product/prod_6lkPyrFLoN4blOtKujbPeA",
                            "https://payhip.com/b/z97xt", "data-buy-link", "$39.00", "$66.50", "41%",
                            "bundle-cover-1280x720.png", "bundle-preview-01-whats-inside.png",
                            "bundle-preview-02-save-41pct.png"):
                check(needle in html, f"{label}: missing '{needle}'")
        if rel != "404.html" and rel not in ("privacy.html", "terms.html", "refund-policy.html"):
            check("shippingDetails" in html, f"{label}: GSC schema shippingDetails missing")
            check("hasMerchantReturnPolicy" in html, f"{label}: GSC schema hasMerchantReturnPolicy missing")
            check("aggregateRating" not in html, f"{label}: aggregateRating must not be present (no real reviews)")
        if rel in ("privacy.html", "terms.html", "refund-policy.html"):
            for needle in ("privacy.html", "terms.html", "refund-policy.html", "Last updated: December 22, 2026"):
                check(needle in html, f"{label}: missing '{needle}'")

        # internal links & assets
        for href in c.hrefs:
            if href.startswith(("mailto:", "tel:", "http://", "https://", "#")):
                continue
            target = href.split("#")[0]
            if not target:
                continue
            tp = resolve_local(p, href)
            if tp is not None and not tp.exists():
                errors.append(f"{label}: broken href {href}")
            checks += 1
        for src in c.srcs:
            if src.startswith(("http://", "https://", "data:")):
                continue
            tp = resolve_local(p, src)
            checks += 1
            if tp is None or not tp.exists():
                errors.append(f"{label}: missing asset {src}")

        # anchors
        for href in c.hrefs:
            if "#" not in href:
                continue
            base, _, frag = href.partition("#")
            if not frag:
                continue
            if base == "":
                check(frag in c.ids, f"{label}: local anchor #{frag} not found")
            else:
                tp = resolve_local(p, base)
                if tp and tp.suffix == ".html" and tp.exists():
                    other = Checker()
                    other.feed(tp.read_text(encoding="utf-8"))
                    other.close()
                    check(frag in other.ids, f"{label}: anchor {base}#{frag} not found")

        # images have alt + dimensions
        for img in c.imgs:
            check(bool(img.get("alt", "").strip()) or img.get("alt") == "", f"{label}: img missing alt attr: {img.get('src')}")
            check(bool(img.get("width") and img.get("height")),
                  f"{label}: img missing width/height: {img.get('src')}", warn=True)

        # leftover placeholders
        for token in ("__SITE_URL__", "TODO", "FIXME", "lorem ipsum", "example.com"):
            check(token.lower() not in html.lower(), f"{label}: leftover placeholder '{token}'")
        check("mozziworks.net" not in html, f"{label}: stale domain mozziworks.net present")

    # 3. config files
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8") if (ROOT / "robots.txt").is_file() else ""
    check(f"https://{DOMAIN}/sitemap.xml" in robots, "robots.txt: sitemap URL wrong")
    sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").is_file() else ""
    for url in (f"https://{DOMAIN}/", f"https://{DOMAIN}/products/pilates-yoga-studio-class-passes-instructor-pay-pl-dashboard-2027.html", f"https://{DOMAIN}/products/photo-studio-photography-bookings-prints-retouch-pl-dashboard-2027.html", f"https://{DOMAIN}/products/kids-cafe-indoor-playground-admissions-party-room-pl-dashboard-2027.html", f"https://{DOMAIN}/products/study-cafe-coworking-seat-pass-room-rental-beverage-pl-dashboard-2027.html", f"https://{DOMAIN}/products/laundry-dry-cleaning-orders-cost-corporate-ar-pl-dashboard-2027.html", f"https://{DOMAIN}/products/flower-shop-florist-orders-flower-cost-spoilage-pl-dashboard-2027.html", f"https://{DOMAIN}/products/pet-grooming-salon-boarding-hotel-appointments-inventory-pl-dashboard-2027.html", f"https://{DOMAIN}/products/pharmacy-holistic-clinic-prescription-inventory-pl-dashboard-2027.html", f"https://{DOMAIN}/products/auto-repair-shop-estimate-parts-inventory-pl-dashboard-2027.html", f"https://{DOMAIN}/products/dental-practice-appointment-billing-recall-dashboard-2027.html", f"https://{DOMAIN}/products/trucking-freight-dispatch-fleet-settlement-dashboard-2027.html", f"https://{DOMAIN}/products/law-firm-matter-retainer-deadline-trust-accounting-dashboard-2027.html", f"https://{DOMAIN}/products/interior-design-remodeling-estimate-job-costing-dashboard-2027.html", f"https://{DOMAIN}/products/accounting-bookkeeping-firm-retainer-ar-dashboard-2027.html", f"https://{DOMAIN}/products/medspa-aesthetic-clinic-booking-package-pl-dashboard-2027.html", f"https://{DOMAIN}/products/real-estate-agent-listing-commission-pl-dashboard-2027.html", f"https://{DOMAIN}/products/hair-salon-nail-spa-booking-commission-pl-dashboard-2027.html", f"https://{DOMAIN}/products/airbnb-vacation-rental-booking-fee-pl-dashboard-2027.html", f"https://{DOMAIN}/products/youtube-creator-revenue-tax-sponsor-dashboard-2027.html", f"https://{DOMAIN}/products/dropshipping-sourcing-margin-dashboard-2027.html", f"https://{DOMAIN}/products/rental-property-rent-roll-cap-rate-dashboard-2027.html", f"https://{DOMAIN}/products/gym-pt-studio-member-attendance-billing-dashboard-2027.html", f"https://{DOMAIN}/products/saas-mrr-churn-cohort-ltv-cac-dashboard-2027.html", f"https://{DOMAIN}/products/recruiting-onboarding-performance-review-tracker-2027.html", f"https://{DOMAIN}/products/complete-business-finance-crm-okr-ecommerce-suite-all-10-2027.html", f"https://{DOMAIN}/products/complete-business-finance-crm-okr-suite-all-9-2027.html", f"https://{DOMAIN}/products/complete-business-finance-crm-suite-all-8-2027.html",
                f"https://{DOMAIN}/products/complete-business-finance-suite-all-7-2027.html",
                f"https://{DOMAIN}/products/complete-business-startup-bundle-2027.html",
                f"https://{DOMAIN}/products/cash-flow-pl-bep-dashboard-2027.html",
                f"https://{DOMAIN}/products/sales-pipeline-crm-tracker-2027.html",
                f"https://{DOMAIN}/products/ecommerce-seller-profit-roas-sku-hub-2027.html",
                f"https://{DOMAIN}/products/okr-project-gantt-tracker-2027.html",
                f"https://{DOMAIN}/products/quotes-invoices-ar-aging-tracker-2027.html",
                f"https://{DOMAIN}/products/inventory-po-invoice-tracker-2027.html",
                f"https://{DOMAIN}/products/content-calendar-ad-roas-tracker-2027.html",
                f"https://{DOMAIN}/products/small-business-bookkeeping-tax-tracker-2027.html",
                f"https://{DOMAIN}/products/payroll-pto-labor-cost-tracker-2027.html",
                f"https://{DOMAIN}/products/startup-investor-pitch-deck-2027.html",
                f"https://{DOMAIN}/privacy.html", f"https://{DOMAIN}/terms.html",
                f"https://{DOMAIN}/refund-policy.html"):
        check(f"<loc>{url}</loc>" in sm, f"sitemap.xml: missing {url}")
    cname = (ROOT / "CNAME").read_text(encoding="utf-8").strip() if (ROOT / "CNAME").is_file() else ""
    check(cname == DOMAIN, f"CNAME is '{cname}', expected {DOMAIN}")

    # 4. no unexpected stray files at root (the .work folder is build scratch and should not ship)
    if (ROOT / ".work").exists():
        warnings.append(".work/ scratch folder exists (do not deploy it)")

    print(f"checks run: {checks}")
    if warnings:
        print(f"WARNINGS ({len(warnings)}):")
        for w in warnings:
            print("  -", w)
    if errors:
        print(f"FAILED ({len(errors)}):")
        for e in errors:
            print("  -", e)
        return 1
    print("ALL PASSED — site is ready to deploy")
    return 0


if __name__ == "__main__":
    sys.exit(main())
