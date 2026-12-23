/*!
 * calc.js — 수수료·정산 계산 로직 (이 앱의 유일한 계산 출처)
 *
 * 기준일: 2026-12-15 (프로젝트 요율표와 동일 값)
 * 참조: products/kmong-digital/workbooks/수수료·정산-계산기.xlsx
 *       products/gumroad/korea-market-entry-kit/Korea-Fee-Calculator.xlsx
 *
 * 브라우저에서는 window.Calc, 테스트에서는 module.exports 로 쓸 수 있다.
 * 반올림 순서는 엑셀 수식과 동일하게 맞췄다(중간값을 먼저 반올림한 뒤 다음 단계로).
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.Calc = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var RATES_UPDATED = "2026-12-15";
  var DEFAULT_FX = 1330; // 원/USD · 계획서 환율(수출입은행 고시 1,321.5 / 시장 1,339.5의 중간값)

  /* ── 국내 채널 ────────────────────────────────────────────────
   * rate: 판매가에 대한 실효 수수료율(%)
   * tag : 채널 카드에 한 줄로 보이는 짧은 표시
   * note: 요율 근거(하단 요율표에 표시)
   */
  var DOMESTIC = [
    {
      id: "kmong",
      ko: "크몽",
      en: "Kmong",
      rate: 21.67,
      tag: { ko: "구매확정 후 2일 정산", en: "Settles 2 days after confirmation" },
      note: {
        ko: "판매 수수료 16.4% + 결제망 이용료 3.3% + 부가세. 70만 원 이하 건의 실효 요율입니다. 70만 원 초과분은 요율 구간이 낮아집니다.",
        en: "16.4% sales fee + 3.3% payment-network fee + VAT. Effective rate for orders up to ₩700,000; above that the tier drops."
      }
    },
    {
      id: "coupang",
      ko: "쿠팡 (기본 7.8%)",
      en: "Coupang (7.8% base)",
      rate: 8.58,
      tag: { ko: "VAT 반영 실효", en: "VAT-inclusive effective" },
      note: {
        ko: "카테고리별 4~10.9%(VAT 별도) → 7.8% × 1.1 = 8.58%. 월 매출 100만 원 이상이면 서비스 이용료 55,000원/월이 별도로 붙습니다.",
        en: "Category rates 4–10.9% excluding VAT → 7.8% × 1.1. Above ₩1M monthly sales a ₩55,000/month service fee applies."
      }
    },
    {
      id: "coupang_beauty",
      ko: "쿠팡 (뷰티 9.6%)",
      en: "Coupang (beauty 9.6%)",
      rate: 10.56,
      tag: { ko: "VAT 반영 실효", en: "VAT-inclusive effective" },
      note: {
        ko: "뷰티 카테고리 9.6%(VAT 별도) × 1.1 = 10.56%. 결제 수수료는 따로 없습니다.",
        en: "Beauty category 9.6% excluding VAT × 1.1. No separate payment fee."
      }
    },
    {
      id: "coupang_fashion",
      ko: "쿠팡 (패션 10.5%)",
      en: "Coupang (fashion 10.5%)",
      rate: 11.55,
      tag: { ko: "VAT 반영 실효", en: "VAT-inclusive effective" },
      note: {
        ko: "패션 카테고리 10.5%(VAT 별도) × 1.1 = 11.55%. 판매가 전체에 부과됩니다.",
        en: "Fashion category 10.5% excluding VAT × 1.1, charged on the full customer price."
      }
    },
    {
      id: "smartstore_naver",
      ko: "스마트스토어 (네이버 유입)",
      en: "Naver Smart Store (Naver traffic)",
      rate: 6.63,
      tag: { ko: "Npay 3.63% + 3%", en: "Npay 3.63% + 3%" },
      note: {
        ko: "Npay 3.63%(일반 등급) + 판매 수수료 3%. Npay는 배송비에도 부과됩니다. 매출 등급이 낮으면 Npay 요율이 내려갑니다.",
        en: "Npay 3.63% (general tier) + 3% sales fee. Npay is also charged on delivery fees; lower tiers reduce the Npay rate."
      }
    },
    {
      id: "smartstore_marketing",
      ko: "스마트스토어 (마케팅 링크)",
      en: "Naver Smart Store (marketing link)",
      rate: 4.63,
      tag: { ko: "Npay 3.63% + 1%", en: "Npay 3.63% + 1%" },
      note: {
        ko: "Npay 3.63% + 판매자 마케팅 수수료 1%. 내 링크·네이버 광고 클릭으로 들어온 주문에만 적용됩니다.",
        en: "Npay 3.63% + 1% seller marketing fee. Applies only to orders from your own link or a Naver ad click."
      }
    },
    {
      id: "own_store",
      ko: "자체몰 (PG 2.5%)",
      en: "Own store (PG 2.5%)",
      rate: 2.5,
      tag: { ko: "CS·반품·광고비는 내 몫", en: "You carry CS, returns, ads" },
      note: {
        ko: "국내 카드 PG 일반 요율. 사업자·거래액에 따라 다릅니다. 수수료는 가장 낮지만 유입·CS·반품 비용을 직접 부담합니다.",
        en: "Typical domestic card PG rate; varies by provider and volume. Lowest fee, but you pay for traffic, CS and returns."
      }
    }
  ];

  /* ── 해외 채널 ────────────────────────────────────────────────
   * r1/f1: 판매 수수료율(%) / 고정 수수료(USD)
   * r2/f2: 두 번째 수수료(카드·결제 처리 등)
   * fx   : 인출·환전 손실(%). 확인된 값이 아니라 추정치인 경우 note에 표시.
   */
  var GLOBAL = [
    {
      id: "gumroad",
      ko: "Gumroad",
      en: "Gumroad",
      r1: 10, f1: 0.5, r2: 2.9, f2: 0.3, fx: 0,
      tag: { ko: "KRW 직접 입금 · 환전 손실 없음", en: "Paid in KRW · no FX loss" },
      note: {
        ko: "판매 10% + $0.50 + 카드 2.9% + $0.30. 한국 계좌로 KRW 직접 입금되어 환전 손실이 없습니다. 판매 후 7일 보류 → 매주 수요일 지급, 최소 ₩40,000.",
        en: "10% + $0.50 + card 2.9% + $0.30. Paid in KRW straight to a Korean bank, so no conversion loss. 7-day hold, paid weekly on Wednesday, ₩40,000 minimum."
      }
    },
    {
      id: "fiverr",
      ko: "Fiverr",
      en: "Fiverr",
      r1: 20, f1: 0, r2: 0, f2: 0, fx: 7.5,
      tag: { ko: "14일 후 정산 · 손실률 추정", en: "14-day clearing · loss estimated" },
      note: {
        ko: "수수료 20%, 주문 완료 후 14일 클리어링. 인출은 PayPal을 거치므로 환전·인출 손실 7.5%는 추정치입니다(확인된 요율 아님).",
        en: "20% commission, 14-day clearing after delivery. Withdrawal runs through PayPal, so the 7.5% loss is an estimate, not a published rate."
      }
    },
    {
      id: "upwork",
      ko: "Upwork",
      en: "Upwork",
      r1: 10, f1: 0.99, r2: 0, f2: 0, fx: 0,
      tag: { ko: "계약별 0~15% · $0.99 인출", en: "0–15% per contract · $0.99 payout" },
      note: {
        ko: "계약별 수수료 0~15%(여기서는 10% 가정) + 국내 계좌 인출 $0.99. 국내 은행으로 KRW 입금되어 4영업일 이내 도착합니다.",
        en: "Contract fee 0–15% (10% assumed here) + $0.99 direct-to-local-bank payout in KRW, within 4 business days."
      }
    },
    {
      id: "paypal",
      ko: "PayPal 직접 수취",
      en: "PayPal direct",
      r1: 4.4, f1: 0.3, r2: 0, f2: 0, fx: 3,
      tag: { ko: "환전 3% 별도", en: "+3% conversion" },
      note: {
        ko: "해외 판매 수취 4.40% + $0.30, 인출 시 환전 3%. ₩150,000 초과 인출은 무료, 미만은 ₩1,500입니다.",
        en: "4.40% + $0.30 on cross-border receipts, plus 3% conversion on withdrawal. Withdrawals over ₩150,000 are free; below that ₩1,500."
      }
    },
    {
      id: "payhip",
      ko: "Payhip",
      en: "Payhip",
      r1: 5, f1: 0, r2: 4.4, f2: 0.3, fx: 3,
      tag: { ko: "PayPal 경유 · 환전 3%", en: "Via PayPal · 3% conversion" },
      note: {
        ko: "Payhip 5% + PayPal 4.40% + $0.30 + 환전 3%. 무료 플랜 기준이며, 판매 즉시 PayPal로 들어옵니다.",
        en: "5% Payhip + 4.40% + $0.30 PayPal + 3% conversion. Free plan; funds land in PayPal immediately."
      }
    },
    {
      id: "kofi",
      ko: "Ko-fi",
      en: "Ko-fi",
      r1: 5, f1: 0, r2: 4.4, f2: 0.3, fx: 3,
      tag: { ko: "즉시 정산 · 최소 금액 없음", en: "Instant · no minimum" },
      note: {
        ko: "Ko-fi 5% + PayPal 4.40% + $0.30 + 환전 3%. 판매 즉시 PayPal 입금, 최소 정산 금액이 없습니다.",
        en: "5% Ko-fi + 4.40% + $0.30 PayPal + 3% conversion. Instant PayPal payout with no minimum."
      }
    },
    {
      /* Etsy — 한국 은행 계좌 기준. 요율 원문 확인 2026-12-16.
       * 리스팅비 $0.20은 리스팅 단위(4개월마다 갱신·판매 건당 아님)라
       * 건당 수수료에 넣지 않고 listing 필드로만 남긴다. 1건만 팔면
       * $0.70이지만 4개월에 10건 팔면 건당 $0.02가 되기 때문이다.
       */
      id: "etsy",
      ko: "Etsy",
      en: "Etsy",
      r1: 6.5, f1: 0, r2: 6.5, f2: 0.3, fx: 2.5,
      listing: 0.2,
      tag: { ko: "리스팅 $0.20/4개월 별도 · 환전 2.5%", en: "Listing $0.20 per 4 months · 2.5% FX" },
      note: {
        ko: "거래 6.5% + 결제 처리 6.5% + $0.30(한국 계좌 기준, Etsy 도움말 2026-12 확인). 리스팅비 $0.20은 리스팅마다 4개월에 한 번 붙는 별도 비용이라 건당 수수료에 넣지 않았습니다. 정산은 매주 월요일 Payoneer 계정으로 달러 입금되고, 신규 샵은 판매 후 14일 뒤부터 출금할 수 있으며 Payoneer에서 국내 계좌로 인출합니다. 표시된 2.5%는 달러가 아닌 통화로 리스팅할 때 Etsy가 떼는 환전 수수료로, Payoneer 인출 손실까지 포함한 보수적 값입니다. Offsite Ads는 15%(연 $10,000 이상 12%)이므로 샵 설정에서 꺼야 합니다.",
        en: "6.5% transaction + 6.5% + $0.30 payment processing for a Korean bank account (Etsy Help, checked December 2026). The $0.20 listing fee is charged per listing every four months and is not included per sale. Etsy pays in USD into a Payoneer account every Monday; a new shop's funds become available 14 days after the sale, and Payoneer transfers to a Korean bank. The 2.5% shown is Etsy's currency conversion fee when you list in a currency other than USD, kept as a conservative figure that also covers Payoneer withdrawal loss. Offsite Ads is 15% (12% above $10,000 a year) — turn it off in shop settings."
      }
    },
    {
      /* Payoneer — 15번째 채널(수취 구간만 계산). 요율 원문 확인 2026-12-16,
       * Payoneer 가격표 2026-01-01 개정: 수취 0% / 한국 원화 인출 정액 $1.50.
       * $1.50은 인출 1회당 정액이라 판매 건당 수수료가 아니다. 다른 채널의 고정
       * 수수료와 같은 자리(f1)에 두고 "판매할 때마다 한 번 인출한다"는 가정으로
       * 계산한다 — 실제로는 모아서 인출할수록 이 값의 비중이 내려간다.
       * 12개월 수취 $6,000 미만이면 연 $29.95 계정료가 있으나 연 단위 고정비라
       * 건당 수수료에 넣지 않고 annual 필드로만 남긴다(근거·FAQ에 안내).
       */
      id: "payoneer",
      ko: "Payoneer 직접 수취",
      en: "Payoneer direct",
      r1: 0, f1: 1.5, r2: 0, f2: 0, fx: 0,
      withdraw: 1.5,
      annual: 29.95,
      tag: { ko: "수취 0% · 인출 $1.50 정액", en: "0% to receive · $1.50 per withdrawal" },
      note: {
        ko: "수취 0%, 한국 원화 인출 정액 $1.50(2026-01-01 개정 가격표, 2026-12-16 확인). $1.50은 인출 1회당 정액이라 건당 수수료가 아니지만 다른 채널과 같은 기준으로 비교하려고 '판매할 때마다 한 번 인출'로 계산했습니다 — 모아서 인출하면 줄어듭니다. 12개월 수취액이 $6,000 미만이면 연 $29.95 계정료가 별도로 붙고(건당에 미포함), 카드로 직접 받으면 최대 3.99% + $0.49, 마켓플레이스(Etsy 등)에서 받는 돈은 플랫폼 수수료가 따로 떼진 뒤 Payoneer 구간만 붙습니다. 판매 채널이 아니라 수취·인출 경로이므로 유입은 직접 만들어야 합니다. 인출은 1~3영업일.",
        en: "0% to receive, flat $1.50 to withdraw to a Korean bank account (Payoneer price list effective 2026-01-01, checked 2026-12-16). The $1.50 is charged per withdrawal, not per sale, but it is counted here as one withdrawal per sale so the row compares like the others — withdrawing in batches lowers it. Below $6,000 received over 12 months a $29.95 annual account fee applies (not included per sale). Card payments cost up to 3.99% + $0.49, and money received from a marketplace such as Etsy loses that platform's fee first, with only the Payoneer leg shown here. Payoneer is a receiving rail, not a marketplace, so traffic is yours to bring. Withdrawals take 1–3 business days."
      }
    }
  ];

  /* ── 수입·마진 뷰 채널 ──────────────────────────────────────
   * Korea-Fee-Calculator.xlsx의 Rates 시트와 같은 값.
   */
  var IMPORT_CHANNELS = [
    {
      id: "coupang_beauty",
      ko: "쿠팡 (뷰티)",
      en: "Coupang (beauty)",
      r1: 10.56, f1: 0, r2: 0, f2: 0,
      note: { ko: "9.6%(VAT 별도) × 1.1", en: "9.6% excluding VAT × 1.1" }
    },
    {
      id: "coupang_fashion",
      ko: "쿠팡 (패션)",
      en: "Coupang (fashion)",
      r1: 11.55, f1: 0, r2: 0, f2: 0,
      note: { ko: "10.5%(VAT 별도) × 1.1", en: "10.5% excluding VAT × 1.1" }
    },
    {
      id: "coupang_home",
      ko: "쿠팡 (생활·홈)",
      en: "Coupang (home & living)",
      r1: 11.88, f1: 0, r2: 0, f2: 0,
      note: { ko: "10.8%(VAT 별도) × 1.1", en: "10.8% excluding VAT × 1.1" }
    },
    {
      id: "naver_general",
      ko: "스마트스토어 (네이버 유입)",
      en: "Naver Smart Store (Naver traffic)",
      r1: 6.63, f1: 0, r2: 0, f2: 0,
      note: { ko: "Npay 3.63% + 판매 3%", en: "Npay 3.63% + 3% sales" }
    },
    {
      id: "naver_marketing",
      ko: "스마트스토어 (마케팅 링크)",
      en: "Naver Smart Store (marketing link)",
      r1: 4.63, f1: 0, r2: 0, f2: 0,
      note: { ko: "Npay 3.63% + 마케팅 1%", en: "Npay 3.63% + 1% marketing" }
    },
    {
      id: "own_store",
      ko: "자체몰 (PG 2.5%)",
      en: "Own store (PG 2.5%)",
      r1: 2.5, f1: 0, r2: 0, f2: 0,
      note: { ko: "국내 카드 PG 일반 요율", en: "Typical domestic card PG rate" }
    },
    {
      id: "gumroad",
      ko: "Gumroad (해외 직판)",
      en: "Gumroad (cross-border)",
      r1: 10, f1: 0.5, r2: 2.9, f2: 0.3,
      note: { ko: "10% + $0.50 + 2.9% + $0.30", en: "10% + $0.50 + 2.9% + $0.30" }
    }
  ];

  /* ── 내 요율(직접 수정) ─────────────────────────────────────────
   * overrides: { "kmong": 18.5, "gumroad": 8 } 처럼 채널 id → 실효 요율(%)
   * 국내 채널은 이 값이 수수료율 전체를 대신하고, 해외 채널은 비율 부분
   * (r1 + r2)만 바뀐다. 고정 수수료($0.50 + $0.30 등)는 그대로 둔다.
   * 값이 없거나 0~99 밖이면 무시하고 기본 요율을 쓴다.
   */
  function sanitizeOverrides(raw) {
    if (!raw || typeof raw !== "object") return null;
    var out = null;
    Object.keys(raw).forEach(function (id) {
      var v = raw[id];
      if (v === "" || v === null || v === undefined) return;
      var n = toNumber(v, NaN);
      if (!isFinite(n) || n < 0 || n > 99) return;
      if (!out) out = {};
      out[id] = round2(n);
    });
    return out;
  }

  function applyOverrides(list, overrides) {
    if (!overrides) return list;
    return list.map(function (c) {
      if (overrides[c.id] === undefined) return c;
      var copy = {};
      Object.keys(c).forEach(function (k) { copy[k] = c[k]; });
      copy.rateOverride = overrides[c.id];
      return copy;
    });
  }

  function domesticRate(channel) {
    return channel.rateOverride === undefined || channel.rateOverride === null
      ? channel.rate
      : channel.rateOverride;
  }

  function globalPct(channel) {
    return channel.rateOverride === undefined || channel.rateOverride === null
      ? channel.r1 + channel.r2
      : channel.rateOverride;
  }

  /* ── 숫자 도우미 ─────────────────────────────────────────────── */
  function toNumber(value, fallback) {
    if (value === null || value === undefined) return fallback === undefined ? 0 : fallback;
    if (typeof value === "number") return isFinite(value) ? value : (fallback || 0);
    var cleaned = String(value).replace(/[^0-9.\-]/g, "");
    if (cleaned === "" || cleaned === "-" || cleaned === ".") return fallback === undefined ? 0 : fallback;
    var n = parseFloat(cleaned);
    return isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
  }

  function roundTo(x, digits) {
    var f = Math.pow(10, digits);
    var v = Math.round(Math.abs(x) * f + 1e-9) / f;
    return x < 0 ? -v : v;
  }

  function roundKRW(x) {
    return roundTo(x, 0);
  }

  function round2(x) {
    return roundTo(x, 2);
  }

  function safeDiv(a, b) {
    return b ? a / b : 0;
  }

  /* ── 판매 정산 ────────────────────────────────────────────────
   * fixedCost  : 원가 + 내 배송비 + 건당 광고비
   * returnCost : 반품률을 반영한 건당 기대 비용(반품률% × 반품 1건 비용)
   * 마진과 손익분기는 둘을 합친 금액에서 계산한다.
   */
  function domesticRow(channel, price, fixedCost, returnCost) {
    var ratePct = domesticRate(channel);
    var rate = ratePct / 100;
    var extra = returnCost || 0;
    var totalCost = fixedCost + extra;
    var fee = roundKRW(price * rate);
    var net = price - fee;
    var margin = net - totalCost;
    var breakEven = rate >= 1 ? null : roundKRW(totalCost / (1 - rate));
    return {
      id: channel.id,
      group: "domestic",
      label: channel,
      ratePct: ratePct,
      fee: fee,
      net: net,
      netKrw: net,
      margin: margin,
      marginRate: safeDiv(margin, price),
      breakEvenKrw: breakEven,
      fixedCost: fixedCost,
      returnCost: extra,
      customRate: channel.rateOverride !== undefined && channel.rateOverride !== null
    };
  }

  function globalRow(channel, usd, fx, fixedCost, returnCost) {
    var pct = globalPct(channel);
    var extra = returnCost || 0;
    var totalCost = fixedCost + extra;
    var feeUsd = channel.rateOverride === undefined || channel.rateOverride === null
      ? round2(
        usd * channel.r1 / 100 +
        channel.f1 +
        usd * channel.r2 / 100 +
        channel.f2
      )
      : round2(usd * channel.rateOverride / 100 + (channel.f1 || 0) + (channel.f2 || 0));
    var netUsd = round2((usd - feeUsd) * (1 - channel.fx / 100));
    var netKrw = roundKRW(netUsd * fx);
    var priceKrw = usd * fx;
    var margin = netKrw - totalCost;
    var k = 1 - pct / 100;
    var keep = 1 - channel.fx / 100;
    var breakEvenUsd = null;
    var breakEvenKrw = null;
    if (k > 0 && keep > 0 && fx > 0) {
      breakEvenUsd = Math.ceil((totalCost / (keep * fx) + channel.f1 + channel.f2) / k * 100 - 1e-9) / 100;
      breakEvenKrw = roundKRW(breakEvenUsd * fx);
    }
    return {
      id: channel.id,
      group: "global",
      label: channel,
      ratePct: pct,
      fxLossPct: channel.fx,
      feeUsd: feeUsd,
      feeRate: safeDiv(feeUsd, usd),
      netUsd: netUsd,
      netKrw: netKrw,
      priceKrw: priceKrw,
      margin: margin,
      marginRate: safeDiv(margin, priceKrw),
      breakEvenUsd: breakEvenUsd,
      breakEvenKrw: breakEvenKrw,
      fixedCost: fixedCost,
      returnCost: extra,
      customRate: channel.rateOverride !== undefined && channel.rateOverride !== null
    };
  }

  /* 반품률(%) × 반품 1건당 비용 → 건당 기대 반품 비용 */
  function expectedReturnCost(returnRate, returnCost) {
    var r = Math.max(0, Math.min(100, toNumber(returnRate, 0)));
    var c = Math.max(0, toNumber(returnCost, 0));
    return roundKRW(c * r / 100);
  }

  function computeSeller(input) {
    var i = input || {};
    var price = Math.max(0, toNumber(i.price, 0));
    var cost = Math.max(0, toNumber(i.cost, 0));
    var ship = Math.max(0, toNumber(i.ship, 0));
    var ad = Math.max(0, toNumber(i.ad, 0));
    var fx = toNumber(i.fx, DEFAULT_FX) > 0 ? toNumber(i.fx, DEFAULT_FX) : DEFAULT_FX;
    var fixedCost = cost + ship + ad;
    var usdAuto = round2(price / fx);
    var usd = i.usd === "" || i.usd === null || i.usd === undefined ? usdAuto : Math.max(0, toNumber(i.usd, usdAuto));
    var target = Math.max(0, toNumber(i.target, 0));
    var overrides = sanitizeOverrides(i.overrides);
    var returnRate = Math.max(0, Math.min(100, toNumber(i.returnRate, 0)));
    var returnCost = Math.max(0, toNumber(i.returnCost, 0));
    var expectedReturn = expectedReturnCost(returnRate, returnCost);

    var domestic = applyOverrides(DOMESTIC, overrides)
      .map(function (c) { return domesticRow(c, price, fixedCost, expectedReturn); });
    var global = applyOverrides(GLOBAL, overrides)
      .map(function (c) { return globalRow(c, usd, fx, fixedCost, expectedReturn); });

    var all = domestic.concat(global).filter(function (r) { return price > 0; });
    var best = null;
    var worst = null;
    all.forEach(function (r) {
      if (!best || r.netKrw > best.netKrw) best = r;
      if (!worst || r.netKrw < worst.netKrw) worst = r;
    });

    var ordersNeeded = 0;
    if (best && best.margin > 0 && target > 0) {
      ordersNeeded = Math.ceil(target / best.margin);
    }

    var orders = {};
    all.forEach(function (r) {
      orders[r.id] = r.margin > 0 && target > 0 ? Math.ceil(target / r.margin) : 0;
    });

    return {
      price: price,
      cost: cost,
      ship: ship,
      ad: ad,
      fx: fx,
      usd: usd,
      usdAuto: usdAuto,
      fixedCost: fixedCost,
      returnRate: returnRate,
      returnCost: returnCost,
      expectedReturn: expectedReturn,
      overrides: overrides,
      customRates: !!overrides,
      target: target,
      domestic: domestic,
      global: global,
      best: best,
      worst: worst,
      spread: best && worst ? best.netKrw - worst.netKrw : 0,
      ordersNeeded: ordersNeeded,
      orders: orders,
      ready: price > 0
    };
  }

  /* ── 수입·마진 (한국 진입) ──────────────────────────────────── */
  function getImportChannel(id) {
    for (var i = 0; i < IMPORT_CHANNELS.length; i++) {
      if (IMPORT_CHANNELS[i].id === id) return IMPORT_CHANNELS[i];
    }
    return IMPORT_CHANNELS[0];
  }

  function computeImport(input) {
    var i = input || {};
    var fob = Math.max(0, toNumber(i.fob, 0));
    var freight = Math.max(0, toNumber(i.freight, 0));
    var dutyPct = Math.max(0, toNumber(i.duty, 0));
    var fx = toNumber(i.fx, DEFAULT_FX) > 0 ? toNumber(i.fx, DEFAULT_FX) : DEFAULT_FX;
    var other = Math.max(0, toNumber(i.other, 0));
    var price = Math.max(0, toNumber(i.price, 0));
    var vatPct = Math.max(0, toNumber(i.vat, 10));
    var channel = getImportChannel(i.channel);

    var customsValue = (fob + freight) * fx;
    var duty = roundKRW(customsValue * dutyPct / 100);
    var importVat = roundKRW((customsValue + duty) * vatPct / 100);
    var landed = customsValue + duty + other;

    var fixedKrw = (channel.f1 || 0) * fx;
    var commission = roundKRW(
      price * channel.r1 / 100 + fixedKrw + price * channel.r2 / 100 + (channel.f2 || 0) * fx
    );
    var revenueExVat = roundKRW(price / (1 + vatPct / 100));
    var gross = price - commission - landed;
    var vatAdj = revenueExVat - commission - landed;
    var vatAdjRate = safeDiv(vatAdj, revenueExVat);

    var denom = (1 / (1 + vatPct / 100)) - channel.r1 / 100 - channel.r2 / 100;
    var breakEven = denom > 0 ? roundKRW((landed + fixedKrw + (channel.f2 || 0) * fx) / denom) : null;

    return {
      channel: channel,
      fob: fob,
      freight: freight,
      dutyPct: dutyPct,
      fx: fx,
      other: other,
      price: price,
      vatPct: vatPct,
      customsValue: customsValue,
      duty: duty,
      importVat: importVat,
      landed: landed,
      commission: commission,
      revenueExVat: revenueExVat,
      gross: gross,
      vatAdj: vatAdj,
      vatAdjRate: vatAdjRate,
      breakEven: breakEven,
      ready: price > 0
    };
  }

  /* ── 가격대별 비교 ───────────────────────────────────────────── */
  var SCENARIO_PRICES = [10000, 15000, 20000, 30000, 50000, 70000, 100000, 150000, 300000, 500000];

  var SCENARIO_CHANNELS = [
    { id: "kmong", ko: "크몽", en: "Kmong", kind: "domestic", rate: 21.67 },
    { id: "coupang", ko: "쿠팡", en: "Coupang", kind: "domestic", rate: 8.58 },
    { id: "smartstore", ko: "스마트스토어", en: "Smart Store", kind: "domestic", rate: 6.63 },
    { id: "gumroad", ko: "Gumroad", en: "Gumroad", kind: "global" }
  ];

  function computeScenario(input) {
    var i = input || {};
    var costRate = Math.max(0, toNumber(i.costRate, 30));
    var fx = toNumber(i.fx, DEFAULT_FX) > 0 ? toNumber(i.fx, DEFAULT_FX) : DEFAULT_FX;
    var gumroad = GLOBAL[0];
    var overrides = sanitizeOverrides(i.overrides);
    var expectedReturn = expectedReturnCost(i.returnRate, i.returnCost);
    // 시나리오의 스마트스토어 열은 판매 정산의 smartstore_naver와 같은 채널이다.
    var channels = SCENARIO_CHANNELS.map(function (ch) {
      var oid = ch.id === "smartstore" ? "smartstore_naver" : ch.id;
      if (!overrides || overrides[oid] === undefined) return ch;
      var copy = { id: ch.id, ko: ch.ko, en: ch.en, kind: ch.kind, rate: ch.rate, rateOverride: overrides[oid] };
      return copy;
    });
    return {
      costRate: costRate,
      fx: fx,
      expectedReturn: expectedReturn,
      overrides: overrides,
      prices: SCENARIO_PRICES.slice(),
      channels: channels,
      rows: SCENARIO_PRICES.map(function (price) {
        var cost = roundKRW(price * costRate / 100);
        return {
          price: price,
          cost: cost,
          cells: channels.map(function (ch) {
            if (ch.kind === "domestic") {
              var ratePct = ch.rateOverride === undefined ? ch.rate : ch.rateOverride;
              var fee = roundKRW(price * ratePct / 100);
              return price - fee - cost - expectedReturn;
            }
            var usd = round2(price / fx);
            var feeUsd = ch.rateOverride === undefined
              ? round2(usd * gumroad.r1 / 100 + gumroad.f1 + usd * gumroad.r2 / 100 + gumroad.f2)
              : round2(usd * ch.rateOverride / 100 + gumroad.f1 + gumroad.f2);
            var netKrw = roundKRW(round2(usd - feeUsd) * fx);
            return netKrw - cost - expectedReturn;
          })
        };
      })
    };
  }

  /* ── 목표 마진 → 필요 판매가 역산 ───────────────────────────────
   * mode = "rate"   : 판매가 대비 마진율(0~1)을 맞추는 가격
   * mode = "amount" : 건당 마진 금액(원)을 맞추는 가격
   *
   * 국내: 마진 = P(1-r) - 고정비
   *   rate   → P = 고정비 / (1 - r - m)
   *   amount → P = (고정비 + M) / (1 - r)
   * 해외: k = 1 - (r1+r2)/100, keep = 1 - fx%/100, F = f1 + f2
   *   netKrw = (usd·k - F)·keep·fx, 마진 = netKrw - 고정비
   *   rate   → usd = (고정비 + F·keep·fx) / (fx·(k·keep - m))
   *   amount → usd = ((고정비 + M)/(keep·fx) + F) / k
   * 분모가 0 이하이면 그 채널에서는 목표를 맞출 수 없다(achievable=false).
   */
  function reverseDomestic(channel, fixedCost, mode, value) {
    var r = domesticRate(channel) / 100;
    var price = null;
    if (mode === "rate") {
      var denom = 1 - r - value;
      if (denom > 0) price = fixedCost / denom;
    } else {
      var denom2 = 1 - r;
      if (denom2 > 0) price = (fixedCost + value) / denom2;
    }
    var achievable = price !== null && isFinite(price) && price > 0;
    var rounded = achievable ? Math.ceil(price / 100) * 100 : null;
    // 반올림(올림) 뒤에도 목표를 확실히 넘기는지 정산 로직으로 검산하고 100원씩 올린다.
    if (achievable) {
      var guard = 0;
      while (guard < 200) {
        var chk = domesticRow(channel, rounded, fixedCost);
        var ok = mode === "rate" ? chk.marginRate >= value - 1e-12 : chk.margin >= value - 1e-9;
        if (ok) break;
        rounded += 100;
        guard += 1;
      }
    }
    return {
      id: channel.id,
      group: "domestic",
      label: channel,
      achievable: achievable,
      priceKrw: rounded,
      priceExact: achievable ? price : null
    };
  }

  function reverseGlobal(channel, fixedCost, fx, mode, value) {
    var k = 1 - globalPct(channel) / 100;
    var keep = 1 - (channel.fx || 0) / 100;
    var F = (channel.f1 || 0) + (channel.f2 || 0);
    var usd = null;
    if (k > 0 && keep > 0 && fx > 0) {
      if (mode === "rate") {
        var denom = fx * (k * keep - value);
        if (denom > 0) usd = (fixedCost + F * keep * fx) / denom;
      } else {
        var denom2 = keep * fx * k;
        if (denom2 > 0) usd = (fixedCost + value) / denom2 + F / k;
      }
    }
    var achievable = usd !== null && isFinite(usd) && usd > 0;
    var rounded = achievable ? Math.ceil(usd * 100) / 100 : null;
    // 센트 단위 올림 뒤에도 목표를 넘기는지 검산하고 1센트씩 올린다(해외는 netUsd 반올림 손실이 있다).
    if (achievable) {
      var guardG = 0;
      while (guardG < 500) {
        var chkG = globalRow(channel, rounded, fx, fixedCost);
        var okG = mode === "rate" ? chkG.marginRate >= value - 1e-12 : chkG.margin >= value - 1e-9;
        if (okG) break;
        rounded = Math.round((rounded + 0.01) * 100) / 100;
        guardG += 1;
      }
    }
    return {
      id: channel.id,
      group: "global",
      label: channel,
      achievable: achievable,
      priceUsd: rounded,
      priceKrw: rounded === null ? null : Math.ceil(rounded * fx),
      priceUsdExact: achievable ? usd : null
    };
  }

  function computeReverse(input) {
    var i = input || {};
    var mode = i.mode === "amount" ? "amount" : "rate";
    var fx = toNumber(i.fx, DEFAULT_FX) > 0 ? toNumber(i.fx, DEFAULT_FX) : DEFAULT_FX;
    var fixedCost = Math.max(0, toNumber(i.cost, 0)) + Math.max(0, toNumber(i.ship, 0)) + Math.max(0, toNumber(i.ad, 0));
    var overrides = sanitizeOverrides(i.overrides);
    var returnRate = Math.max(0, Math.min(100, toNumber(i.returnRate, 0)));
    var returnCost = Math.max(0, toNumber(i.returnCost, 0));
    var expectedReturn = expectedReturnCost(returnRate, returnCost);
    // 반품 기대 비용도 회수해야 하므로 역산의 비용에 함께 넣는다.
    var totalCost = fixedCost + expectedReturn;
    var raw = mode === "amount"
      ? Math.max(0, toNumber(i.marginAmount, 0))
      : Math.max(0, toNumber(i.marginRate, 0));
    var value = mode === "rate" ? Math.min(0.95, raw / 100) : raw;
    var domestic = applyOverrides(DOMESTIC, overrides)
      .map(function (c) { return reverseDomestic(c, totalCost, mode, value); });
    var global = applyOverrides(GLOBAL, overrides)
      .map(function (c) { return reverseGlobal(c, totalCost, fx, mode, value); });
    var all = domestic.concat(global);
    var cheapest = null;
    all.forEach(function (r) {
      if (!r.achievable || r.priceKrw === null) return;
      if (!cheapest || r.priceKrw < cheapest.priceKrw) cheapest = r;
    });
    return {
      mode: mode,
      value: value,
      rawValue: raw,
      fx: fx,
      fixedCost: fixedCost,
      returnRate: returnRate,
      returnCost: returnCost,
      expectedReturn: expectedReturn,
      overrides: overrides,
      domestic: domestic,
      global: global,
      cheapest: cheapest,
      achievableCount: all.filter(function (r) { return r.achievable; }).length,
      total: all.length,
      ready: fixedCost > 0 || raw > 0
    };
  }

  /* ── 여러 상품 비교 ───────────────────────────────────────────────
   * products: [{ name, price, cost, ship, ad }]
   * 상품마다 같은 요율표로 채널 전체를 계산해, 어떤 채널이 그 상품에
   * 가장 유리한지와 채널별 마진을 한 표에 담는다.
   */
  function computeCompare(products, opts) {
    var list = (products || []).slice(0, 12);
    var fx = opts && toNumber(opts.fx, DEFAULT_FX) > 0 ? toNumber(opts.fx, DEFAULT_FX) : DEFAULT_FX;
    var returnRate = opts ? Math.max(0, Math.min(100, toNumber(opts.returnRate, 0))) : 0;
    var returnCost = opts ? Math.max(0, toNumber(opts.returnCost, 0)) : 0;
    var overrides = opts ? sanitizeOverrides(opts.overrides) : null;
    var rows = list.map(function (p, idx) {
      var price = Math.max(0, toNumber(p.price, 0));
      var res = computeSeller({
        price: price,
        cost: Math.max(0, toNumber(p.cost, 0)),
        ship: Math.max(0, toNumber(p.ship, 0)),
        ad: Math.max(0, toNumber(p.ad, 0)),
        fx: fx,
        returnRate: returnRate,
        returnCost: returnCost,
        overrides: overrides
      });
      var all = res.domestic.concat(res.global);
      return {
        index: idx,
        name: String(p.name || "").slice(0, 60) || ("#" + (idx + 1)),
        price: price,
        cost: res.cost,
        ship: res.ship,
        ad: res.ad,
        fx: fx,
        rows: all,
        best: res.best,
        worst: res.worst,
        spread: res.spread
      };
    });
    return {
      fx: fx,
      returnRate: returnRate,
      returnCost: returnCost,
      expectedReturn: expectedReturnCost(returnRate, returnCost),
      overrides: overrides,
      products: rows,
      count: rows.length
    };
  }

  return {
    RATES_UPDATED: RATES_UPDATED,
    DEFAULT_FX: DEFAULT_FX,
    DOMESTIC: DOMESTIC,
    GLOBAL: GLOBAL,
    IMPORT_CHANNELS: IMPORT_CHANNELS,
    SCENARIO_PRICES: SCENARIO_PRICES,
    SCENARIO_CHANNELS: SCENARIO_CHANNELS,
    toNumber: toNumber,
    roundKRW: roundKRW,
    round2: round2,
    computeSeller: computeSeller,
    computeImport: computeImport,
    computeScenario: computeScenario,
    computeReverse: computeReverse,
    computeCompare: computeCompare,
    getImportChannel: getImportChannel,
    expectedReturnCost: expectedReturnCost,
    sanitizeOverrides: sanitizeOverrides
  };
});
