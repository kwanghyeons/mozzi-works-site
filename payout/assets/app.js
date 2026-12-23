/*!
 * app.js — UI, 다국어(한/영), 주소 공유, CSV, CTA
 * 계산은 전부 assets/calc.js에서 합니다. 이 파일은 표시와 상태만 다룹니다.
 */
(function () {
  "use strict";

  var C = window.Calc;

  /* ─────────────────────────────────────────────────────────────────────
   * 상품 링크
   *   URL을 넣으면 해당 카드가 페이지에 나타나고, 비어 있으면 숨습니다.
   *   (아직 열리지 않은 상품으로 보내는 죽은 링크를 만들지 않기 위한 장치)
   *   2026-12-22: 크몽 CTA 카드와 빈 플레이스홀더 링크를 전부 제거했다
   *   (Google Ads UBP 대응, 타 피클 이관 건). LINKS에는 라이브 Gumroad 상품만 둔다.
   *     · kit   : Gumroad 상품 주소      예) https://<스토어명>.gumroad.com/l/korea-market-entry-kit
   *     · ecom·solo·sea·brazil·sampler : 라이브 Gumroad OS·무료 샘플(2026-12-20 200·가격 확인)
   *   링크는 applyCta가 utm_source=calc&utm_medium=cta&utm_campaign=calc-<lang>-<key>를 붙여 씁니다.
   *   결과 영역 바로 아래 CTA([data-result-cta])는 같은 링크를 쓰되
   *   utm_source=calc&utm_medium=cta&utm_campaign=result-<ko|en>으로 추적합니다.
   * ───────────────────────────────────────────────────────────────────── */
  var LINKS = {
    kit: "https://anatomproject.gumroad.com/l/korea-market-entry-kit",
    ecom: "https://anatomproject.gumroad.com/l/korea-ecommerce-os",
    solo: "https://anatomproject.gumroad.com/l/korea-solo-founder-revenue-payout-tax-reserve-os",
    sea: "https://anatomproject.gumroad.com/l/sea-marketplace-profit-os",
    brazil: "https://anatomproject.gumroad.com/l/planilha-margem-mercado-livre-shopee-brasil",
    sampler: "https://anatomproject.gumroad.com/l/korean-business-phrase-sampler"
  };

  var I18N = {
    ko: {
      "meta.title": "수수료·마진 계산기 — 크몽·쿠팡·스마트스토어·Gumroad 실수령 비교 (2026)",
      "meta.desc": "판매가와 원가만 넣으면 채널별 실수령액·마진·손익분기가 바로 나옵니다. 목표 마진으로 판매가를 역산하고, 반품률·반품 비용과 내 요율(수수료율)까지 반영해 상품 여러 개를 한 표에서 비교·CSV로 저장하세요. 크몽 21.67%, 쿠팡, 스마트스토어, Gumroad·Etsy 요율 2026년 12월 기준, 회원가입 없이 무료.",

      "brand.name": "Mozzi Works",
      "brand.tag": "KoreaPayout · 수수료·실수령 비교",

      "nav.guide": "가이드",
      "guide.title": "수수료·정산 심화 가이드",
      "guide.lead": "15개 채널의 수수료·정산 시점·부가세 구조를 표로 정리하고, 마진 사례 3가지를 숫자로 따라갑니다. 요율 기준일과 근거도 함께 적었습니다.",
      "guide.link1": "15개 채널 비교표",
      "guide.link2": "마진 사례 3가지",
      "guide.link3": "부가세·도착원가",
      "guide.cta": "가이드 읽기",

      "hero.title": "팔면, 얼마가 남을까?",
      "hero.lead": "판매가와 원가만 넣으면 채널별 실수령액과 마진이 바로 나옵니다. 크몽·쿠팡·스마트스토어부터 Gumroad·Etsy·Fiverr·PayPal까지, 2026년 12월에 확인한 요율로 비교합니다. 회원가입 없이 브라우저에서만 계산되고 입력값은 서버로 가지 않습니다.",
      "hero.badgeUpdated": "요율 확인 2026-12-15",
      "hero.badgeNoLogin": "로그인 없음",
      "hero.badgeFree": "무료",
      "hero.badgeLocal": "입력값은 브라우저 밖으로 나가지 않습니다",
      "hero.proofKicker": "같은 50,000원, 채널만 바꾸면 이만큼 남습니다",
      "hero.proofNote": "가장 많이 남는 채널과 가장 적게 남는 채널의 차이는",
      "hero.proofNote2": "· 원가·배송비 0원, 요율만 반영",
      "proof.own_store": "자사몰",
      "proof.coupang": "쿠팡 기본",
      "proof.kmong": "크몽",

      "tabs.seller": "판매 정산",
      "tabs.import": "수입·마진",

      "toolbar.copy": "링크 복사",
      "toolbar.csv": "CSV 저장",
      "toolbar.reset": "초기화",
      "toolbar.copied": "링크를 복사했습니다",
      "toolbar.copyFail": "주소창의 링크를 복사하세요",
      "toolbar.resetDone": "예시 값으로 되돌렸습니다",
      "toolbar.csvDone": "CSV 파일을 저장했습니다",

      "seller.formTitle": "내 숫자",
      "seller.formHint": "표시된 칸만 채우면 됩니다. 비워 두면 0으로 계산합니다.",
      "seller.example": "예시 값이 들어 있습니다. 내 숫자로 바꿔 보세요.",

      "f.price": "판매가 (부가세 포함)",
      "f.price.hint": "고객이 실제로 결제하는 금액",
      "f.cost": "원가",
      "f.cost.hint": "재료비·매입가·제작 단가",
      "f.ship": "내가 부담하는 배송비",
      "f.ad": "건당 광고비",
      "f.fx": "환율 (원/USD)",
      "f.usd": "해외 판매가 (USD)",
      "f.usd.auto": "자동",
      "f.usd.custom": "직접 입력",
      "f.usd.hint": "비워 두면 판매가를 환율로 나눈 값",
      "f.usd.reset": "판매가 ÷ 환율로 되돌리기",
      "f.target": "월 목표 순이익",
      "f.target.hint": "가장 유리한 채널 기준으로 필요한 판매 건수를 계산합니다.",
      "group.goal": "목표",
      "group.costs": "반품·요율",
      "f.returnRate": "반품률",
      "f.returnCost": "반품 1건당 비용",
      "f.return.hint": "반품률만큼 판매가 되돌려주고, 반품 1건마다 회수·재포장 비용이 든다고 보고 건당 기대 비용(반품률 × 반품 비용)을 마진·손익분기·역산에 넣습니다.",
      "f.rates.toggle": "내 요율(수수료율)로 직접 계산",
      "f.rates.hint": "플랫폼에서 실제 적용받는 요율이 기본값과 다르면 채널별로 바꿔 계산하세요. 해외 채널은 비율 부분만 바뀌고 고정 수수료($0.50 등)는 그대로입니다. 이 설정은 이 브라우저에만 저장되고 공유 링크에는 담기지 않습니다.",
      "f.rates.reset": "기본 요율로 되돌리기",
      "f.rates.custom": "내 요율",
      "row.returnCost": "반품 기대 비용",
      "sum.returns": "반품률 {rate} · 건당 기대 반품 비용 {amount}을 반영했습니다.",
      "sum.customRates": "내 요율로 계산 중입니다.",

      "unit.krw": "원",
      "unit.fx": "원",

      "list.domestic": "국내 채널",
      "list.domestic.hint": "결제 금액에서 수수료를 뺀 실수령액입니다.",
      "list.global": "해외 채널 (USD → 원)",
      "list.global.hint": "USD로 받아 원화로 인출할 때의 실수령액입니다. 환전·인출 손실은 추정치를 포함합니다.",

      "row.net": "실수령",
      "row.margin": "마진",
      "row.rate": "마진율",
      "row.breakEven": "손익분기",
      "row.fee": "수수료",
      "row.fxLoss": "환전·인출 손실",

      "badge.best": "최고",
      "badge.worst": "최저",

      "sum.label": "가장 많이 남는 채널",
      "sum.caption": "실수령액",
      "sum.empty": "판매가를 입력하면 채널별 결과가 나옵니다.",
      "sum.spread": "같은 {price}인데 채널에 따라 최대 {amount} 차이가 납니다.",
      "sum.spreadShort": "채널 간 차액",
      "sum.margin": "마진",
      "sum.orders": "월 {target} 목표",
      "sum.ordersValue": "{n}건",
      "sum.allLoss": "이 가격에서는 모든 채널이 손해입니다. 가격이나 원가를 다시 보세요.",
      "sum.ownStoreNote": "자체몰은 수수료가 가장 낮지만 유입·CS·반품 비용을 직접 부담합니다.",

      "scen.title": "가격대별 마진",
      "scen.sub": "가격을 올리면 어디서 손해가 끝나는지 봅니다.",
      "scen.costRate": "원가율",
      "scen.hint": "입력한 원가율로 원가를 계산하고, 배송비·광고비는 반영하지 않습니다(계산 워크북과 같은 가정).",
      "scen.price": "판매가",

      "imp.formTitle": "수입 조건",
      "imp.formHint": "한국에 들어와 파는 상품의 도착원가와 마진을 계산합니다. 관세율은 HS 분류에 따라 다르니 관세사에게 확인하세요.",
      "imp.f.fob": "FOB 단가",
      "imp.f.freight": "운임·보험 (개당)",
      "imp.f.duty": "관세율",
      "imp.f.other": "기타 물류비 (개당)",
      "imp.f.price": "한국 판매가 (부가세 포함)",
      "imp.f.vat": "부가세율",
      "imp.f.channel": "판매 채널",
      "imp.breakdown": "계산 내역",
      "imp.breakdown.hint": "관세는 비용이고, 수입 부가세는 사업자라면 환급받는 돈입니다. 그래서 도착원가에 넣지 않습니다.",
      "imp.row.customs": "통관가액",
      "imp.row.customs.s": "상품가 + 국제 운임·보험",
      "imp.row.duty": "관세",
      "imp.row.duty.s": "실제 비용",
      "imp.row.importVat": "수입 부가세",
      "imp.row.importVat.s": "사업자라면 환급 대상 · 도착원가에 넣지 않음",
      "imp.row.landed": "도착원가 (개당)",
      "imp.row.landed.s": "통관가액 + 관세 + 기타 물류비",
      "imp.row.commission": "채널 수수료",
      "imp.row.revenue": "부가세 제외 매출",
      "imp.row.gross": "총마진",
      "imp.row.gross.s": "부가세를 빼지 않은 단순 계산",
      "imp.row.vatAdj": "부가세 반영 마진 (개당)",
      "imp.row.vatAdj.s": "부가세를 뺀 매출 − 채널 수수료 − 도착원가",
      "imp.row.rate": "마진율",
      "imp.row.breakEven": "손익분기 판매가",
      "imp.row.breakEven.s": "이 아래로 팔면 개당 손해",
      "imp.sum.label": "부가세 반영 마진 (개당)",
      "imp.sum.sub": "부가세 제외 매출의 {rate}가 남습니다.",
      "imp.sum.neg": "이 가격에서는 개당 {amount} 손해입니다.",
      "imp.empty": "값을 입력하면 계산됩니다.",
      "imp.note": "관세율은 제품의 HS 분류에 따라 다릅니다. 확정 전에 관세사에게 확인하세요. 부가세 반영 마진은 부가세 신고 대상 사업자 기준입니다.",

      "rates.title": "요율 근거",
      "rates.hint": "확인 = 플랫폼 공식 문서를 직접 읽고 확인한 값 · 추정 = 계산과 경험에 근거한 예상치. 요율은 바뀌므로 문서에 옮길 때는 기준일을 함께 적으세요.",
      "rates.col.channel": "채널",
      "rates.col.rate": "실효 수수료",
      "rates.col.settle": "정산",
      "rates.col.note": "근거",
      "rates.group.domestic": "국내",
      "rates.group.global": "해외",
      "rates.estimate": "추정",
      "rates.checked": "확인",
      "rates.source": "기준일 2026-12-15(Etsy는 2026-12-16 추가 확인) · 환율 1 USD = 1,330원(계획 환율). 원문 출처 목록은 저장소 README에 있습니다.",
      "rates.stamp": "요율 기준 {date}",
      "sticky.delta": "채널 간 차액 {amount}",
      "sticky.hint": "결과로 이동",

      "faq.title": "자주 묻는 질문",
      "faq.q1": "수수료율은 어디서 확인했나요?",
      "faq.a1": "각 플랫폼의 공식 도움말 문서를 직접 읽고 2026년 12월 15일 기준으로 확인했습니다. 채널별 출처는 위 요율표의 '근거' 칸에 있고, 원문 링크는 저장소 README에 정리했습니다. 요율이 바뀌면 assets/calc.js의 요율표만 고치면 전체 계산이 따라옵니다.",
      "faq.q2": "크몽 수수료는 왜 21.67%인가요?",
      "faq.a2": "판매 수수료 16.4%와 결제망 이용료 3.3%, 부가세를 합친 실효 요율입니다. 판매가 70만 원 이하 건에 적용되고, 70만 원을 넘으면 구간 요율이 낮아져 실효 요율도 내려갑니다.",
      "faq.q3": "부가세 포함 가격으로 넣어야 하나요?",
      "faq.a3": "네. 고객이 실제로 결제하는 부가세 포함 금액을 넣으세요. 부가세 신고 금액은 사업자 형태와 업종에 따라 달라지므로 세무 담당자에게 확인해야 합니다. 수입·마진 탭에서는 부가세를 제외한 매출과 마진을 따로 보여줍니다.",
      "faq.q4": "해외 채널의 인출·환전 손실은 정확한가요?",
      "faq.a4": "Gumroad는 한국 계좌로 원화가 직접 입금되어 환전 손실이 없습니다(확인). Fiverr·PayPal·Payhip·Ko-fi는 PayPal을 거치며, 표시된 7.5%·3%는 추정치입니다. Etsy는 달러로 리스팅하면 Etsy 환전 수수료가 붙지 않고 Payoneer 인출 손실만 남지만, 보수적으로 2.5%를 넣었습니다(내 요율로 조정 가능). 실제 손실은 인출 금액과 그날 환율에 따라 달라집니다.",
      "faq.q5": "계산 결과를 저장하거나 공유할 수 있나요?",
      "faq.a5": "입력값이 주소(URL)에 담기므로 '링크 복사'로 그대로 공유할 수 있습니다. 값은 브라우저 안에서만 계산되고 서버로 전송되지 않습니다. 'CSV 저장'으로 비교표를 엑셀에서 열 수 있습니다.",
      "faq.q6": "목표 마진이 되는 판매가는 어떻게 구하나요?",
      "faq.a6": "'목표 판매가 역산'에서 마진율(%) 또는 건당 마진 금액을 고르면, 원가·내 배송비·건당 광고비를 비용으로 두고 채널마다 목표에 닿는 최저 판매가를 계산합니다. 국내 채널은 100원 단위, 해외 채널은 0.01달러 단위로 올림해 표시합니다. 수수료율이 목표 마진율보다 커서 어떤 가격으로도 맞출 수 없는 채널은 '불가'로 표시합니다.",
      "faq.q7": "상품 여러 개를 비교할 수 있나요?",
      "faq.a7": "판매 정산 탭의 '상품 여러 개 비교'에 상품명·판매가·원가·배송비·광고비를 넣어 최대 12개까지 추가할 수 있습니다. 상품마다 15개 채널의 실수령·마진을 같은 요율로 계산해 어떤 채널이 가장 유리한지 보여주고, 'CSV 내보내기'로 상품×채널 전체를 엑셀에서 열 수 있습니다. 비교표는 브라우저에만 저장되며 서버로 전송되지 않습니다.",
      "faq.q8": "해외에 팔 때 달러 가격은 얼마로 정해야 하나요?",
      "faq.a8": "원하는 원화 마진을 먼저 정하고 역산표의 해외 채널 값을 보세요. Gumroad는 10% + $0.50 + 카드 2.9% + $0.30을 떼고 한국 계좌로 원화가 입금되므로, 같은 마진을 남기려면 PayPal·Fiverr보다 낮은 달러 가격으로도 됩니다. 환율은 입력칸에서 바꿀 수 있고 결과는 즉시 다시 계산됩니다.",
      "faq.q9": "반품률이나 실제 수수료율이 기본값과 다르면 어떻게 하나요?",
      "faq.a9": "'반품률'과 '반품 1건당 비용'을 넣으면 건당 기대 반품 비용(반품률 × 반품 비용)이 마진·손익분기·목표 판매가 역산에 함께 반영됩니다. 플랫폼에서 실제 적용받는 요율이 다르면 '내 요율(수수료율)로 직접 계산'을 켜고 채널별 요율을 바꾸세요. 해외 채널은 비율 부분만 바뀌고 고정 수수료($0.50 등)는 그대로입니다. 내 요율 설정은 이 브라우저에만 저장되고 공유 링크에는 담기지 않습니다.",

      "chart.title": "채널별로 얼마가 남나",
      "chart.hint": "막대는 판매가에서 내게 남는 금액입니다. 회색 부분이 채널과 비용이 가져간 돈입니다.",
      "chart.aria": "채널 {n}개의 실수령액을 막대로 비교한 차트",
      "split.label": "가장 유리한 채널의 구성",
      "split.fee": "수수료",
      "split.cost": "원가·배송·광고",
      "split.margin": "내 몫",

      "rev.title": "목표 판매가 역산 — 이만큼 남기려면 얼마에 팔아야 하나",
      "rev.hint": "위에서 넣은 원가·내 배송비·건당 광고비와 반품 기대 비용을 비용으로 두고, 채널마다 목표 마진에 닿는 최저 판매가를 계산합니다. 국내는 100원, 해외는 0.01달러 단위로 올림합니다.",
      "rev.modeLabel": "기준",
      "rev.modeRate": "마진율(%)",
      "rev.modeAmount": "건당 마진(원)",
      "rev.rateLabel": "목표 마진율",
      "rev.amountLabel": "목표 마진",
      "rev.col.channel": "채널",
      "rev.col.price": "필요 판매가",
      "rev.col.margin": "그 가격의 마진",
      "rev.col.rate": "마진율",
      "rev.impossible": "불가",
      "rev.impossible.hint": "수수료율이 목표보다 커서 어떤 가격으로도 맞출 수 없습니다",
      "rev.note.best": "목표에 닿는 가장 낮은 판매가는 {channel}의 {price}입니다.",
      "rev.note.none": "이 조건에서는 목표를 맞출 수 있는 채널이 없습니다. 목표 마진을 낮추거나 원가를 확인하세요.",
      "rev.note.zero": "원가·배송비·광고비 중 하나를 넣으면 역산이 시작됩니다.",
      "rev.note.diff": "같은 마진이라도 채널 수수료가 다르니 필요한 판매가가 이만큼 벌어집니다.",

      "cmp.title": "상품 여러 개 비교",
      "cmp.hint": "상품을 최대 12개까지 넣고, 같은 요율로 채널별 마진을 한 표에서 비교합니다. 표는 이 브라우저에만 저장됩니다.",
      "cmp.name": "상품명",
      "cmp.price": "판매가",
      "cmp.cost": "원가",
      "cmp.ship": "배송비",
      "cmp.ad": "광고비",
      "cmp.add": "표에 추가",
      "cmp.useCurrent": "위 입력값 그대로 추가",
      "cmp.csv": "CSV 내보내기",
      "cmp.empty": "아직 넣은 상품이 없습니다. 위에 상품명과 판매가를 넣고 '표에 추가'를 누르세요.",
      "cmp.note": "{n}개 상품 · 요율 기준일 {date} · 이 브라우저에만 저장됩니다.",
      "cmp.col.name": "상품",
      "cmp.col.price": "판매가",
      "cmp.col.best": "가장 유리한 채널",
      "cmp.col.net": "실수령",
      "cmp.col.margin": "마진",
      "cmp.col.rate": "마진율",
      "cmp.col.remove": "삭제",
      "cmp.added": "비교표에 추가했습니다",
      "cmp.removed": "비교표에서 지웠습니다",
      "cmp.full": "12개까지 넣을 수 있습니다. 하나를 지우고 다시 넣어 주세요",
      "cmp.needPrice": "판매가를 먼저 넣어 주세요",
      "cmp.csvDone": "상품×채널 CSV를 저장했습니다",
      "cmp.csvEmpty": "내보낼 상품이 없습니다",

      "cta.title": "계산기를 실제 실행으로 옮기려면",
      "cta.lead": "선택한 채널에 맞는 OS부터 보여 드립니다.",
      "cta.contextLabel": "내 상황",
      "cta.ctx.global": "글로벌 셀러",
      "cta.ctx.korea": "한국 1인 사업자",
      "cta.ctx.sea": "동남아 셀러",
      "cta.ctx.brazil": "브라질 셀러",
      "cta.gumroad": "Gumroad에서 보기",
      "cta.ecom.p1": "16개 채널 수수료·부가세·도착원가 12시트 엑셀 (수식 수정 가능)",
      "cta.ecom.p2": "120 SKU 단위경제·손익분기 판가·ROAS + 90일 플레이북 21쪽",
      "cta.solo.p1": "Gumroad·Fiverr·Etsy·Payoneer·PayPal + 국내 마켓 6개 채널 실효 수취율",
      "cta.solo.p2": "부가세·3.3%·종합소득세 예약금 12개월 워크북 + 12쪽 플레이북",
      "cta.sea.p1": "Shopee·Lazada·TikTok Shop 8개 마켓 수수료와 실수령",
      "cta.sea.p2": "고정 수수료 환산·필요 주문 수·최저 판매가 역산 + 10쪽 가이드",
      "cta.brazil.p1": "Mercado Livre Clássico·Premium vs Shopee Brasil (PT-BR)",
      "cta.brazil.p2": "R$ 79 고정비·무료배송·Simples Nacional·MEI + 12쪽 가이드",
      "cta.kit.p1": "같은 수수료 계산을 엑셀 워크북으로, 요율마다 기준일 표기",
      "cta.kit.p2": "카테고리별 인증·통관 기준선 + 90일 진입 순서 (한/영)",
      "cta.sampler.lead": "무료로 먼저 받아보기:",
      "cta.sampler.link": "무료 샘플 PDF ($0)",
      "cta.fine": "필요한 것만 고르세요. 이 페이지의 계산은 계속 무료입니다.",

      "rcta.kicker": "이 결과에 맞는 Gumroad OS",
      "rcta.title": "결과를 실제 실행으로 옮기기",
      "rcta.promo": "FIRSTWEEK30 입력 시 30% 할인 · 12/27까지",
      "rcta.match": "이 결과에 맞음",
      "rcta.withCode": "FIRSTWEEK30 적용가",
      "rcta.view": "Gumroad에서 보기 →",
      "rcta.ecom.desc": "16개 채널 수수료·부가세·도착원가 12시트 엑셀 + 90일 플레이북",
      "rcta.solo.desc": "국내·해외 채널 실효 수취율 + 부가세·종합소득세 예약금 12개월 워크북",
      "rcta.sea.desc": "Shopee·Lazada·TikTok Shop 8개 마켓 수수료·실수령·최저 판매가 역산",
      "rcta.brazil.desc": "Mercado Livre vs Shopee Brasil 수수료·R$ 79 고정비·Simples Nacional (PT-BR)",
      "rcta.guide": "15개 채널 수수료·정산 심화 가이드 읽기 →",
      "rcta.fine": "코드 FIRSTWEEK30은 12/27까지 유효합니다. 이 페이지의 계산은 계속 무료입니다.",

      "footer.line1": "요율 기준일 2026-12-15. 이 계산기는 참고용이며 세무·회계 판단을 대신하지 않습니다.",
      "footer.line2": "AI 도구로 초안을 만들고 직접 검수·검산했습니다. 입력값은 저장되지 않습니다.",
      "footer.disclaimer": "KoreaPayout은 Mozzi Works가 운영하는 독립 계산기이며, Etsy, Shopify, Amazon, Gumroad, Payoneer, PayPal, Stripe, Kmong과 제휴·보증·후원 관계가 없습니다. 모든 상표는 각 소유자의 권리입니다.",
      "footer.operator": "운영자: Mozzi Works (Kwanghyeon Baek)",
      "footer.contact": "문의:",
      "footer.privacy": "개인정보처리방침",
      "footer.terms": "이용약관"
    },

    en: {
      "meta.title": "Fee & Margin Calculator — Kmong, Coupang, Naver, Gumroad (2026)",
      "meta.desc": "Enter a price and a cost to get net payout, margin and break-even for every channel — Kmong, Coupang, Naver, Gumroad, Etsy, Fiverr, PayPal — with your return rate, return cost and own fee rates applied. Reverse the price that hits your target margin, compare 12 products, export CSV. Rates checked December 2026, free.",

      "brand.name": "Mozzi Works",
      "brand.tag": "KoreaPayout · Fees & net payout",

      "nav.guide": "Guide",
      "guide.title": "The fee & settlement guide",
      "guide.lead": "All 15 channels with their fee, settlement timing and VAT structure in one table, plus three worked margin cases and the date each rate was checked.",
      "guide.link1": "15-channel table",
      "guide.link2": "Three margin cases",
      "guide.link3": "VAT & landed cost",
      "guide.cta": "Read the guide",

      "hero.title": "What actually lands in your account?",
      "hero.lead": "Enter a price and a cost. Get net payout, margin and break-even for every channel — Kmong, Coupang and Naver Smart Store in Korea; Gumroad, Etsy, Fiverr, PayPal, Payhip and Ko-fi abroad — using rates checked in December 2026. No sign-up: the math runs in your browser and nothing is sent to a server.",
      "hero.badgeUpdated": "Rates checked 15 Dec 2026",
      "hero.badgeNoLogin": "No sign-up",
      "hero.badgeFree": "Free",
      "hero.badgeLocal": "Your inputs never leave the browser",
      "hero.proofKicker": "The same ₩50,000 — here is what each channel leaves you",
      "hero.proofNote": "The gap between the best and the worst channel:",
      "hero.proofNote2": "· zero cost and shipping, fee rates only",
      "proof.own_store": "Own store",
      "proof.coupang": "Coupang base",
      "proof.kmong": "Kmong",

      "tabs.seller": "Seller payout",
      "tabs.import": "Import & margin",

      "toolbar.copy": "Copy link",
      "toolbar.csv": "Download CSV",
      "toolbar.reset": "Reset",
      "toolbar.copied": "Link copied",
      "toolbar.copyFail": "Copy the address from the URL bar",
      "toolbar.resetDone": "Back to the example numbers",
      "toolbar.csvDone": "CSV file saved",

      "seller.formTitle": "Your numbers",
      "seller.formHint": "Fill the highlighted fields. Anything left empty counts as zero.",
      "seller.example": "These are example numbers. Replace them with yours.",

      "f.price": "Selling price (VAT included)",
      "f.price.hint": "What the customer actually pays",
      "f.cost": "Cost of goods",
      "f.cost.hint": "Materials, purchase price or production cost",
      "f.ship": "Shipping you pay",
      "f.ad": "Ad spend per order",
      "f.fx": "FX rate (KRW per USD)",
      "f.usd": "Price abroad (USD)",
      "f.usd.auto": "auto",
      "f.usd.custom": "manual",
      "f.usd.hint": "Left empty, this is the price divided by the FX rate",
      "f.usd.reset": "Reset to price ÷ FX rate",
      "f.target": "Monthly profit target",
      "f.target.hint": "Orders needed are calculated for your best-performing channel.",
      "group.goal": "Target",
      "group.costs": "Returns & rates",
      "f.returnRate": "Return rate",
      "f.returnCost": "Cost per return",
      "f.return.hint": "Assumes that share of orders comes back and each return costs you the amount you enter. The expected cost per sale (rate × cost) goes into margin, break-even and the target-price table.",
      "f.rates.toggle": "Calculate with my own fee rates",
      "f.rates.hint": "Override the rate you actually pay on each channel. On global channels only the percentage part changes; fixed fees ($0.50 etc.) stay. Saved in this browser only — not in a shared link.",
      "f.rates.reset": "Reset to default rates",
      "f.rates.custom": "your rate",
      "row.returnCost": "Expected return cost",
      "sum.returns": "Includes an expected return cost of {amount} per sale (return rate {rate}).",
      "sum.customRates": "Calculating with your own fee rates.",

      "unit.krw": "KRW",
      "unit.fx": "KRW",

      "list.domestic": "Domestic channels",
      "list.domestic.hint": "Net payout after the platform's fee.",
      "list.global": "Global channels (USD → KRW)",
      "list.global.hint": "Net payout when you collect in USD and withdraw to a Korean account. Withdrawal and FX losses are estimates where marked.",

      "row.net": "Net payout",
      "row.margin": "Margin",
      "row.rate": "Margin %",
      "row.breakEven": "Break-even",
      "row.fee": "Fee",
      "row.fxLoss": "FX & withdrawal loss",

      "badge.best": "Best",
      "badge.worst": "Lowest",

      "sum.label": "Best net payout",
      "sum.caption": "You receive",
      "sum.empty": "Enter a selling price to see results.",
      "sum.spread": "Same {price} — the gap between the best and worst channel is {amount}.",
      "sum.spreadShort": "Gap across channels",
      "sum.margin": "Margin",
      "sum.orders": "{target} / month goal",
      "sum.ordersValue": "{n} orders",
      "sum.allLoss": "Every channel loses money at this price. Revisit the price or the cost.",
      "sum.ownStoreNote": "Your own store has the lowest fee, but you carry the traffic, CS and returns cost yourself.",

      "scen.title": "Margin by price point",
      "scen.sub": "See where a higher price stops losing money.",
      "scen.costRate": "Cost ratio",
      "scen.hint": "Cost is calculated at this ratio of the price. Shipping and ad spend are excluded — the same assumption as the workbook.",
      "scen.price": "Price",

      "imp.formTitle": "Import terms",
      "imp.formHint": "Landed cost and margin for a product you import and sell in Korea. Duty depends on the HS classification — confirm it with a customs broker.",
      "imp.f.fob": "FOB price",
      "imp.f.freight": "Freight & insurance (per unit)",
      "imp.f.duty": "Duty rate",
      "imp.f.other": "Other landed costs (per unit)",
      "imp.f.price": "Korean selling price (VAT incl.)",
      "imp.f.vat": "VAT rate",
      "imp.f.channel": "Channel",
      "imp.breakdown": "Breakdown",
      "imp.breakdown.hint": "Duty is a cost. Import VAT is money a VAT-registered seller recovers, so it is not added to the landed cost.",
      "imp.row.customs": "Customs value",
      "imp.row.customs.s": "Goods + international freight and insurance",
      "imp.row.duty": "Duty",
      "imp.row.duty.s": "A real cost",
      "imp.row.importVat": "Import VAT",
      "imp.row.importVat.s": "Recoverable if VAT-registered · not in landed cost",
      "imp.row.landed": "Landed cost per unit",
      "imp.row.landed.s": "Customs value + duty + other costs",
      "imp.row.commission": "Channel commission",
      "imp.row.revenue": "Revenue before VAT",
      "imp.row.gross": "Gross margin",
      "imp.row.gross.s": "Simple calculation, VAT not set aside",
      "imp.row.vatAdj": "VAT-adjusted margin per unit",
      "imp.row.vatAdj.s": "Revenue before VAT − commission − landed cost",
      "imp.row.rate": "Margin %",
      "imp.row.breakEven": "Break-even price",
      "imp.row.breakEven.s": "Below this you lose money on every unit",
      "imp.sum.label": "VAT-adjusted margin per unit",
      "imp.sum.sub": "{rate} of revenue before VAT is yours.",
      "imp.sum.neg": "At this price you lose {amount} per unit.",
      "imp.empty": "Enter values to calculate.",
      "imp.note": "Duty depends on the HS classification of your product — confirm it with a customs broker before you commit to a price. The VAT-adjusted margin assumes a VAT-registered seller.",

      "rates.title": "Where the rates come from",
      "rates.hint": "Checked = read in the platform's own documentation · Estimate = a planning assumption. Rates change; when you quote one, quote the date with it.",
      "rates.col.channel": "Channel",
      "rates.col.rate": "Effective fee",
      "rates.col.settle": "Settlement",
      "rates.col.note": "Source",
      "rates.group.domestic": "Domestic",
      "rates.group.global": "Global",
      "rates.estimate": "est.",
      "rates.checked": "checked",
      "rates.source": "Rates checked 15 December 2026 (Etsy checked 16 December 2026) · FX 1 USD = 1,330 KRW (planning rate). The source list is in the repository README.",
      "rates.stamp": "Rates as of {date}",
      "sticky.delta": "{amount} gap",
      "sticky.hint": "Jump to results",

      "faq.title": "Questions",
      "faq.q1": "Where do the rates come from?",
      "faq.a1": "Each rate was read in the platform's own documentation and checked on 15 December 2026. The per-channel source is in the 'Source' column of the table above, and the links are listed in the repository README. When a rate changes, editing the table in assets/calc.js updates every calculation.",
      "faq.q2": "Why is Kmong 21.67%?",
      "faq.a2": "That is the effective rate: 16.4% sales fee + 3.3% payment-network fee + VAT, for orders up to 700,000 KRW. Above that threshold the tier rate drops, so the effective rate does too.",
      "faq.q3": "Should I enter the price with VAT?",
      "faq.a3": "Yes — the amount the customer actually pays, VAT included. How VAT is reported depends on your business type, so confirm the filing amount with a tax professional. The Import & margin tab separates revenue before VAT from the margin.",
      "faq.q4": "Are the withdrawal and FX losses exact?",
      "faq.a4": "Gumroad pays KRW directly to a Korean account, so there is no conversion loss (checked). Fiverr, PayPal, Payhip and Ko-fi route money through PayPal, and the 7.5% and 3% shown are estimates. Etsy charges no conversion fee on USD listings, so only the Payoneer withdrawal loss applies; 2.5% is kept as a conservative figure you can override. The real loss depends on the withdrawal amount and that day's rate.",
      "faq.q5": "Can I save or share the result?",
      "faq.a5": "Your inputs live in the URL, so 'Copy link' shares the exact same view. Everything is calculated in your browser and nothing is sent to a server. 'Download CSV' saves the comparison table for Excel.",
      "faq.q6": "How do I find the price that hits my target margin?",
      "faq.a6": "In 'Target price', choose a margin rate or a margin amount per unit. Your cost, shipping and per-order ads are treated as costs, and each channel shows the lowest price that reaches the target: rounded up to ₩100 for domestic channels and to $0.01 for global ones. A channel whose fee is larger than your target margin is marked 'Not possible'.",
      "faq.q7": "Can I compare several products?",
      "faq.a7": "Add up to 12 products with name, price, cost, shipping and ad spend in 'Compare several products'. Every product is calculated against all 15 channels with the same rate table, so you can see which channel is best for each, and 'Export CSV' gives you the full product × channel table for Excel. The list is stored in your browser only.",
      "faq.q8": "What dollar price should I set for selling abroad?",
      "faq.a8": "Choose the margin you want in KRW first, then read the global rows of the target-price table. Gumroad takes 10% + $0.50 + card 2.9% + $0.30 and pays KRW into a Korean bank, so it needs a lower dollar price than PayPal or Fiverr to leave you the same margin. Change the FX rate in the form and everything recalculates.",
      "faq.q9": "What if my return rate or my real fee rates differ from the defaults?",
      "faq.a9": "Enter a return rate and a cost per return, and the expected cost per sale (rate × cost) is applied to margin, break-even and the target-price table. If you pay a different rate on a channel, tick 'Calculate with my own fee rates' and edit that channel: on global channels only the percentage part changes and the fixed fees stay. Your rate settings are stored in this browser only and are not carried in a shared link.",

      "chart.title": "What you keep, channel by channel",
      "chart.hint": "Each bar is what lands with you out of the selling price. The grey part is what the channel and your costs took.",
      "chart.aria": "Bar chart comparing net payout across {n} channels",
      "split.label": "How the best channel splits your price",
      "split.fee": "Fees",
      "split.cost": "Cost, shipping, ads",
      "split.margin": "Yours",

      "rev.title": "Target price — what to charge to keep this much",
      "rev.hint": "Your cost, shipping, per-order ad spend and expected return cost above are treated as costs. For each channel this shows the lowest price that still hits your target margin. Domestic prices round up to ₩100, global ones to $0.01.",
      "rev.modeLabel": "Target as",
      "rev.modeRate": "Margin rate (%)",
      "rev.modeAmount": "Margin per unit (KRW)",
      "rev.rateLabel": "Target margin rate",
      "rev.amountLabel": "Target margin",
      "rev.col.channel": "Channel",
      "rev.col.price": "Price needed",
      "rev.col.margin": "Margin at that price",
      "rev.col.rate": "Margin %",
      "rev.impossible": "Not possible",
      "rev.impossible.hint": "The fee is larger than your target, so no price reaches it",
      "rev.note.best": "The lowest price that reaches your target is {price} on {channel}.",
      "rev.note.none": "No channel can reach this target. Lower the target margin or check your cost.",
      "rev.note.zero": "Enter a cost, shipping or ad spend above to start the calculation.",
      "rev.note.diff": "Same margin, different fees — the price you need moves by this much between channels.",

      "cmp.title": "Compare several products",
      "cmp.hint": "Add up to 12 products and compare their margin on every channel with the same rate table. The list is stored in this browser only.",
      "cmp.name": "Product",
      "cmp.price": "Price",
      "cmp.cost": "Cost",
      "cmp.ship": "Shipping",
      "cmp.ad": "Ads",
      "cmp.add": "Add to table",
      "cmp.useCurrent": "Add the numbers above",
      "cmp.csv": "Export CSV",
      "cmp.empty": "No products yet. Enter a name and a price above, then press 'Add to table'.",
      "cmp.note": "{n} products · rates checked {date} · stored in this browser only.",
      "cmp.col.name": "Product",
      "cmp.col.price": "Price",
      "cmp.col.best": "Best channel",
      "cmp.col.net": "Net payout",
      "cmp.col.margin": "Margin",
      "cmp.col.rate": "Margin %",
      "cmp.col.remove": "Remove",
      "cmp.added": "Added to the table",
      "cmp.removed": "Removed from the table",
      "cmp.full": "Up to 12 products. Remove one and try again",
      "cmp.needPrice": "Enter a price first",
      "cmp.csvDone": "Product × channel CSV saved",
      "cmp.csvEmpty": "There is nothing to export",

      "cta.title": "If you want to act on this",
      "cta.lead": "The OS for your channel is shown first.",
      "cta.contextLabel": "Your situation",
      "cta.ctx.global": "Global seller",
      "cta.ctx.korea": "Korea solo founder",
      "cta.ctx.sea": "Southeast Asia",
      "cta.ctx.brazil": "Brazil",
      "cta.gumroad": "View on Gumroad",
      "cta.ecom.p1": "16 channels, VAT and landed cost as a 12-sheet editable workbook",
      "cta.ecom.p2": "120-SKU unit economics, break-even price and ROAS + 21-page playbook",
      "cta.solo.p1": "Gumroad, Fiverr, Etsy, Payoneer, PayPal and a Korean marketplace",
      "cta.solo.p2": "VAT, 3.3% withholding and income-tax reserve in a 12-month workbook",
      "cta.sea.p1": "Shopee, Lazada and TikTok Shop across 8 SEA markets",
      "cta.sea.p2": "Fixed fees, orders needed and minimum price + 10-page guide",
      "cta.brazil.p1": "Mercado Livre Clássico and Premium vs Shopee Brasil (PT-BR)",
      "cta.brazil.p2": "The R$ 79 fixed-fee band, free shipping, Simples Nacional and MEI",
      "cta.kit.p1": "The same fee math as an editable spreadsheet, with each rate dated",
      "cta.kit.p2": "Certificates, customs thresholds + a 90-day launch sequence (KR/EN)",
      "cta.sampler.lead": "Start free:",
      "cta.sampler.link": "Free sample PDF ($0)",
      "cta.fine": "Take only what you need. The calculator stays free.",

      "rcta.kicker": "Gumroad OS for this result",
      "rcta.title": "Turn this result into action",
      "rcta.promo": "30% off with FIRSTWEEK30 · until Dec 27",
      "rcta.match": "Matches this result",
      "rcta.withCode": "with FIRSTWEEK30",
      "rcta.view": "View on Gumroad →",
      "rcta.ecom.desc": "16 channels, VAT and landed cost in a 12-sheet workbook + 90-day playbook",
      "rcta.solo.desc": "Effective take-home rates + a 12-month VAT and income-tax reserve workbook",
      "rcta.sea.desc": "Shopee, Lazada and TikTok Shop: 8 markets, fees, net payout and minimum price",
      "rcta.brazil.desc": "Mercado Livre vs Shopee Brasil fees, the R$ 79 band and Simples Nacional (PT-BR)",
      "rcta.guide": "Read the 15-channel fee & settlement guide →",
      "rcta.fine": "The FIRSTWEEK30 code is valid until Dec 27. The calculator stays free.",

      "footer.line1": "Rates checked 15 December 2026. This calculator is a planning tool, not tax or accounting advice.",
      "footer.line2": "Drafted with AI tools and reviewed and verified by hand. Nothing you type is stored.",
      "footer.disclaimer": "KoreaPayout is operated by Mozzi Works and is an independent calculator. It is not affiliated with, endorsed by, or sponsored by Etsy, Shopify, Amazon, Gumroad, Payoneer, PayPal, Stripe, or Kmong. All trademarks belong to their respective owners.",
      "footer.operator": "Operated by Mozzi Works (Kwanghyeon Baek)",
      "footer.contact": "Contact:",
      "footer.privacy": "Privacy Policy",
      "footer.terms": "Terms of Service"
    }
  };

  var DEFAULTS = {
    price: 50000,
    cost: 12000,
    ship: 3000,
    ad: 0,
    returnRate: 0,
    returnCost: 0,
    fx: 1330,
    usd: "",
    target: 1000000,
    costRate: 30,
    fob: 12,
    freight: 1.2,
    duty: 8,
    other: 1500,
    iprice: 39900,
    vat: 10,
    channel: "coupang_beauty",
    rmMode: "rate",
    rmRate: 20,
    rmAmount: 10000,
    view: "seller",
    lang: ""
  };

  var MONEY_KEYS = ["price", "cost", "ship", "ad", "returnCost", "target", "other", "iprice"];
  var DECIMAL_KEYS = ["fx", "usd", "returnRate", "costRate", "fob", "freight", "duty", "vat"];

  var PARAM = {
    price: "p", cost: "c", ship: "s", ad: "a", fx: "f", usd: "u", target: "t",
    returnRate: "ret", returnCost: "rc",
    costRate: "cr", fob: "fob", freight: "frt", duty: "duty", other: "ot",
    iprice: "ip", vat: "vt", channel: "ch", view: "v", lang: "l",
    rmMode: "rm", rmRate: "rr", rmAmount: "ra"
  };

  var PRODUCTS_KEY = "payout.products";
  var RATES_KEY = "payout.rates";
  var MAX_PRODUCTS = 12;

  var state = {};
  var el = {};
  var edited = false;

  /* ── 언어·숫자 ─────────────────────────────────────────────────────── */
  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.ko;
    var out = dict[key];
    if (out === undefined) out = I18N.ko[key];
    if (out === undefined) out = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        out = out.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return out;
  }

  function fmtInt(n) {
    var v = Math.round(n);
    return v.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US");
  }

  function fmtKrw(n) {
    if (state.lang === "ko") return fmtInt(n) + "원";
    return (n < 0 ? "-₩" : "₩") + fmtInt(Math.abs(n));
  }

  function fmtUsd(n) {
    var v = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? "-$" : "$") + v;
  }

  function fmtPct(ratio) {
    return (ratio * 100).toFixed(1) + "%";
  }

  function fmtRate(n) {
    var v = Math.round(n * 100) / 100;
    return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(2)) + "%";
  }

  function label(row) {
    return row.label[state.lang] || row.label.ko;
  }

  /* ── 상태 ──────────────────────────────────────────────────────────── */
  function cloneDefaults() {
    var s = {};
    Object.keys(DEFAULTS).forEach(function (k) { s[k] = DEFAULTS[k]; });
    return s;
  }

  function detectLang() {
    // /en/ 계산기처럼 정적 페이지의 lang 이 en 이면 브라우저 언어·저장값과 무관하게 영문으로 연다.
    // (영문판은 별도 주소 /en/ 로 색인된다 — index.html 은 ko, en/index.html 은 en)
    if (document.documentElement.getAttribute("lang") === "en") return "en";
    try {
      var saved = localStorage.getItem("payout.lang");
      if (saved === "ko" || saved === "en") return saved;
    } catch (e) { /* 사생활 보호 모드 등 */ }
    var nav = (navigator.language || "ko").toLowerCase();
    return nav.indexOf("ko") === 0 ? "ko" : "en";
  }

  function readUrl() {
    var s = cloneDefaults();
    s.lang = detectLang();
    // ?l=en / ?l=ko 로 언어를 고정할 수 있다(영문 가이드·hreflang이 가리키는 주소).
    // 해시는 공유 링크의 상태를 담으므로, 해시의 l이 있으면 그쪽이 이긴다.
    var search = String(location.search || "").replace(/^\?/, "");
    if (search) {
      var q = new URLSearchParams(search).get("l");
      if (q === "ko" || q === "en") s.lang = q;
    }
    var hash = String(location.hash || "").replace(/^#/, "");
    if (!hash) return s;
    var params = new URLSearchParams(hash);
    Object.keys(PARAM).forEach(function (key) {
      var raw = params.get(PARAM[key]);
      if (raw === null) return;
      if (key === "view") {
        if (raw === "import" || raw === "seller") s.view = raw;
      } else if (key === "lang") {
        if (raw === "ko" || raw === "en") s.lang = raw;
      } else if (key === "channel") {
        s.channel = raw;
      } else if (key === "rmMode") {
        if (raw === "rate" || raw === "amount") s.rmMode = raw;
      } else if (key === "usd") {
        s.usd = raw === "" ? "" : C.toNumber(raw, 0);
      } else {
        s[key] = C.toNumber(raw, s[key]);
      }
    });
    return s;
  }

  function syncUrl() {
    var params = new URLSearchParams();
    Object.keys(PARAM).forEach(function (key) {
      if (key === "view" || key === "lang") return;
      var v = state[key];
      if (v === "" || v === null || v === undefined) return;
      var same = key === "channel" || key === "rmMode"
        ? v === DEFAULTS[key]
        : Math.abs(Number(v) - Number(DEFAULTS[key])) < 1e-9;
      if (same) return;
      params.set(PARAM[key], String(v));
    });
    if (state.view !== "seller") params.set("v", state.view);
    if (state.lang !== "ko") params.set("l", state.lang);
    var q = params.toString();
    try {
      history.replaceState(null, "", location.pathname + location.search + (q ? "#" + q : ""));
    } catch (e) { /* 파일 모드 등 */ }
  }

  /* ── 렌더: 히어로 숫자 증거 ──────────────────────────────────────────
   * 스크롤 전에 "이 도구가 무엇을 보여주는가"를 숫자로 증명한다.
   * 값은 calc.js로 다시 계산한다(5만 원 · 원가 0 · 요율만) — 요율표를 고치면
   * 히어로 숫자도 같이 움직이고, 정적 HTML의 숫자와 어깋나면 test_page가 잡는다.
   */
  var PROOF_IDS = ["own_store", "coupang", "kmong"];

  function proofResult() {
    return C.computeSeller({ price: 50000, cost: 0, ship: 0, ad: 0, fx: C.DEFAULT_FX, returnRate: 0, returnCost: 0 });
  }

  function renderHeroProof() {
    if (!el.heroProof) return;
    var res = proofResult();
    var all = res.domestic.concat(res.global);
    PROOF_IDS.forEach(function (id) {
      var row = null;
      all.forEach(function (r) { if (r.id === id) row = r; });
      var node = el.heroProof.querySelector('[data-proof-value="' + id + '"]');
      if (!node || !row) return;
      node.innerHTML = state.lang === "ko"
        ? fmtInt(row.netKrw) + '<span class="unit">' + t("unit.krw") + "</span>"
        : '<span class="unit">' + "₩" + "</span>" + fmtInt(row.netKrw);
    });
    var spreadNode = el.heroProof.querySelector("[data-proof-spread]");
    if (spreadNode) spreadNode.textContent = fmtInt(res.spread);
  }

  /* ── 렌더: 모바일 고정 요약 바 ────────────────────────────────────────
   * 좁은 화면에서 스크롤해도 실수령액이 사라지지 않게 한다.
   * CSS가 760px 이하에서만 띄우고, 값이 없으면 hidden.
   */
  function renderSticky(res) {
    if (!el.sticky) return;
    if (!res.ready || !res.best) {
      el.sticky.hidden = true;
      return;
    }
    var best = res.best;
    el.sticky.hidden = false;
    el.stickyLabel.textContent = label(best);
    el.stickyValue.textContent = fmtKrw(best.netKrw);
    el.stickyValue.classList.toggle("is-neg", best.margin < 0);
    el.stickyDelta.innerHTML = t("sticky.delta", { amount: "<b>" + fmtKrw(res.spread) + "</b>" });
  }

  /* ── 렌더: 요약 ───────────────────────────────────────────────────── */
  function rateStampHtml() {
    return '<span class="rate-stamp" data-rate-stamp>' +
      t("rates.stamp", { date: C.RATES_UPDATED }) + "</span>";
  }

  // 큰 숫자는 숫자만 키우고 통화 표기는 작게 — 핀테크 카드의 위계.
  function heroMoneyHtml(n) {
    var cls = n < 0 ? " is-neg" : "";
    if (state.lang === "ko") {
      return '<p class="sum-value' + cls + '">' + fmtInt(n) + '<span class="unit">' + t("unit.krw") + "</span></p>";
    }
    return '<p class="sum-value' + cls + '"><span class="unit-cur">₩</span>' + fmtInt(Math.abs(n)) + "</p>";
  }

  function renderSummary(res) {
    if (!res.ready) {
      el.summary.innerHTML =
        '<div class="sum-head"><span class="sum-label">' + t("sum.label") + "</span>" + rateStampHtml() + "</div>" +
        '<p class="sum-empty">' + t("sum.empty") + "</p>";
      return;
    }
    var best = res.best;
    var allLoss = !best || best.margin <= 0;
    var html = "";
    html += '<div class="sum-head"><span class="sum-label">' + t("sum.label") + "</span>";
    if (best) html += '<span class="sum-best">' + label(best) + "</span>";
    html += rateStampHtml();
    html += "</div>";
    if (best) {
      html += '<p class="sum-caption">' + t("sum.caption") + "</p>";
      html += heroMoneyHtml(best.netKrw);
      html += '<p class="sum-sub">' + (allLoss
        ? t("sum.allLoss")
        : t("sum.spread", { price: fmtKrw(res.price), amount: fmtKrw(res.spread) })) + "</p>";
      if (best.id === "own_store") {
        html += '<p class="sum-note">' + t("sum.ownStoreNote") + "</p>";
      }
      if (res.expectedReturn > 0) {
        html += '<p class="sum-note">' + t("sum.returns", {
          rate: fmtRate(res.returnRate),
          amount: fmtKrw(res.expectedReturn)
        }) + "</p>";
      }
      if (res.customRates) {
        html += '<p class="sum-note">' + t("sum.customRates") + "</p>";
      }
      html += '<div class="sum-grid">';
      html += "<div><span>" + t("sum.margin") + '</span><b class="' + (best.margin < 0 ? "is-neg" : "") + '">' +
        fmtKrw(best.margin) + "</b><small>" + fmtPct(best.marginRate) + "</small></div>";
      html += "<div><span>" + t("sum.spreadShort") + "</span><b>" + fmtKrw(res.spread) + "</b></div>";
      html += "<div><span>" + t("sum.orders", { target: fmtKrw(res.target) }) + "</span><b>" +
        (res.ordersNeeded ? t("sum.ordersValue", { n: fmtInt(res.ordersNeeded) }) : "—") + "</b></div>";
      html += "</div>";
    }
    el.summary.innerHTML = html;
  }

  /* ── 렌더: 채널 목록 ──────────────────────────────────────────────── */
  function channelHtml(r, bestId, worstId, priceKrw) {
    var isG = r.group === "global";
    var cls = "chan" + (r.id === bestId && bestId ? " is-best" : "");
    var badge = "";
    if (r.id === bestId) badge = '<span class="badge badge-best">' + t("badge.best") + "</span>";
    else if (r.id === worstId) badge = '<span class="badge badge-worst">' + t("badge.worst") + "</span>";

    var netMain = isG ? fmtUsd(r.netUsd) : fmtKrw(r.net);
    var netSub = isG ? "<small>" + fmtKrw(r.netKrw) + "</small>" : "";
    var breakEven = isG
      ? (r.breakEvenUsd === null ? "—" : fmtUsd(r.breakEvenUsd))
      : (r.breakEvenKrw === null ? "—" : fmtKrw(r.breakEvenKrw));
    var feeText = isG
      ? t("row.fee") + " <b>" + fmtUsd(r.feeUsd) + "</b> (" + fmtPct(r.feeRate) + ")" +
        (r.fxLossPct ? " · " + t("row.fxLoss") + " " + fmtRate(r.fxLossPct) : "")
      : t("row.fee") + " <b>" + fmtKrw(r.fee) + "</b> (" + fmtRate(r.ratePct) + ")";
    if (r.customRate) feeText += ' · <span class="rate-tag">' + t("f.rates.custom") + "</span>";
    if (r.returnCost > 0) feeText += " · " + t("row.returnCost") + " <b>" + fmtKrw(r.returnCost) + "</b>";

    var pct = priceKrw > 0 ? Math.max(0, Math.min(100, (r.netKrw / priceKrw) * 100)) : 0;

    return '<article class="' + cls + '">' +
      '<div class="chan-top"><h3 class="chan-name">' + label(r) + "</h3>" +
      '<span class="chan-tag">' + (r.label.tag ? r.label.tag[state.lang] : "") + "</span>" + badge + "</div>" +
      '<div class="chan-grid">' +
        "<div><span>" + t("row.net") + "</span><b>" + netMain + netSub + "</b></div>" +
        "<div><span>" + t("row.margin") + '</span><b class="' + (r.margin < 0 ? "is-neg" : "") + '">' + fmtKrw(r.margin) + "</b></div>" +
        "<div><span>" + t("row.rate") + "</span><b>" + fmtPct(r.marginRate) + "</b></div>" +
        "<div><span>" + t("row.breakEven") + "</span><b>" + breakEven + "</b></div>" +
      "</div>" +
      '<div class="bar"><i class="' + (r.netKrw < 0 ? "is-neg" : "") + '" style="width:' + pct.toFixed(1) + '%"></i></div>' +
      '<p class="chan-fee">' + feeText + "</p>" +
      "</article>";
  }

  function renderChannels(res) {
    if (!res.ready) {
      var msg = '<p class="hint">' + t("sum.empty") + "</p>";
      el.listDomestic.innerHTML = msg;
      el.listGlobal.innerHTML = msg;
      return;
    }
    var bestId = res.best ? res.best.id : null;
    var worstId = res.worst ? res.worst.id : null;
    el.listDomestic.innerHTML = res.domestic
      .slice()
      .sort(function (a, b) { return b.netKrw - a.netKrw; })
      .map(function (r) { return channelHtml(r, bestId, worstId, res.price); })
      .join("");
    el.listGlobal.innerHTML = res.global
      .slice()
      .sort(function (a, b) { return b.netKrw - a.netKrw; })
      .map(function (r) { return channelHtml(r, bestId, worstId, r.priceKrw); })
      .join("");
  }

  /* ── 렌더: 가격대별 ───────────────────────────────────────────────── */
  function renderScenario() {
    var sc = C.computeScenario({
      costRate: state.costRate,
      fx: state.fx,
      returnRate: state.returnRate,
      returnCost: state.returnCost,
      overrides: activeOverrides()
    });
    var html = "<thead><tr><th>" + t("scen.price") + "</th>";
    sc.channels.forEach(function (ch) { html += "<th>" + (ch[state.lang] || ch.ko) + "</th>"; });
    html += "</tr></thead><tbody>";
    sc.rows.forEach(function (row) {
      html += "<tr><td>" + fmtKrw(row.price) + "</td>";
      row.cells.forEach(function (v) {
        html += '<td class="' + (v < 0 ? "is-neg" : "") + '">' + fmtKrw(v) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody>";
    el.scenTable.innerHTML = html;
  }

  /* ── 렌더: 채널 차트 ─────────────────────────────────────────────── */
  function renderChart(res) {
    if (!res.ready) {
      el.chart.innerHTML = '<p class="hint">' + t("sum.empty") + "</p>";
      el.split.innerHTML = "";
      return;
    }
    var rows = res.domestic.concat(res.global).slice().sort(function (a, b) { return b.netKrw - a.netKrw; });
    var scale = 0;
    rows.forEach(function (r) { if (r.netKrw > scale) scale = r.netKrw; });
    el.chart.innerHTML = rows.map(function (r) {
      var pct = scale > 0 ? Math.max(0, Math.min(100, (r.netKrw / scale) * 100)) : 0;
      var cls = "chart-row" + (r.group === "global" ? " is-global" : "") + (r.netKrw < 0 ? " is-neg" : "") +
        (res.best && r.id === res.best.id ? " is-best" : "");
      return '<div class="' + cls + '" data-chan="' + r.id + '">' +
        '<span class="chart-name">' + label(r) + "</span>" +
        '<span class="chart-bar"><i style="width:' + pct.toFixed(1) + '%"></i></span>' +
        '<span class="chart-val">' + fmtKrw(r.netKrw) + "</span></div>";
    }).join("");
    el.chart.setAttribute("aria-label", t("chart.aria", { n: rows.length }));

    var best = res.best;
    if (!best) { el.split.innerHTML = ""; return; }
    var price = best.group === "global" ? best.priceKrw : res.price;
    var fee = Math.max(0, price - best.netKrw);
    var cost = Math.max(0, Math.min(price, best.fixedCost + (best.returnCost || 0)));
    var margin = Math.max(0, best.margin);
    var total = fee + cost + margin || 1;
    function seg(w, cls2) {
      var pct = (w / total) * 100;
      if (pct <= 0) return "";
      return '<span class="' + cls2 + '" style="width:' + pct.toFixed(1) + '%"></span>';
    }
    el.split.innerHTML =
      '<p class="split-title">' + t("split.label") + " · <b>" + label(best) + "</b></p>" +
      '<div class="split-bar">' +
        seg(fee, "seg-fee") + seg(cost, "seg-cost") + seg(margin, "seg-margin") +
      "</div>" +
      '<ul class="split-legend">' +
        '<li><i class="seg-fee"></i>' + t("split.fee") + " <b>" + fmtKrw(fee) + "</b></li>" +
        '<li><i class="seg-cost"></i>' + t("split.cost") + " <b>" + fmtKrw(cost) + "</b></li>" +
        '<li><i class="seg-margin"></i>' + t("split.margin") + " <b>" + fmtKrw(margin) + "</b></li>" +
      "</ul>";
  }

  /* ── 렌더: 목표 판매가 역산 ──────────────────────────────────────── */
  function renderReverse() {
    if (!el.revTable) return;
    var r = C.computeReverse({
      cost: state.cost,
      ship: state.ship,
      ad: state.ad,
      fx: state.fx,
      mode: state.rmMode,
      marginRate: state.rmRate,
      marginAmount: state.rmAmount,
      returnRate: state.returnRate,
      returnCost: state.returnCost,
      overrides: activeOverrides()
    });
    var all = r.domestic.concat(r.global);
    var html = "<thead><tr><th>" + t("rev.col.channel") + "</th><th>" + t("rev.col.price") +
      "</th><th>" + t("rev.col.margin") + "</th><th>" + t("rev.col.rate") + "</th></tr></thead><tbody>";
    all.forEach(function (row) {
      var cls = "rev-row" + (row.group === "global" ? " is-global" : "") +
        (r.cheapest && row.id === r.cheapest.id && row.group === r.cheapest.group ? " is-best" : "");
      var priceText;
      var marginText = "—";
      var rateText = "—";
      if (!row.achievable || row.priceKrw === null) {
        priceText = '<span class="is-muted" title="' + t("rev.impossible.hint") + '">' + t("rev.impossible") + "</span>";
      } else {
        priceText = row.group === "global"
          ? fmtUsd(row.priceUsd) + " <small>" + fmtKrw(row.priceKrw) + "</small>"
          : fmtKrw(row.priceKrw);
        var marginKrw = r.mode === "rate" ? row.priceKrw * r.value : r.value;
        marginText = fmtKrw(marginKrw);
        rateText = fmtPct(row.priceKrw > 0 ? marginKrw / row.priceKrw : 0);
      }
      html += '<tr class="' + cls + '"><td>' + (row.label[state.lang] || row.label.ko) + "</td>" +
        '<td class="rev-price">' + priceText + "</td>" +
        "<td>" + marginText + "</td><td>" + rateText + "</td></tr>";
    });
    html += "</tbody>";
    el.revTable.innerHTML = html;

    if (!r.ready) {
      el.revNote.textContent = t("rev.note.zero");
    } else if (!r.cheapest) {
      el.revNote.textContent = t("rev.note.none");
    } else {
      var price = r.cheapest.group === "global"
        ? fmtUsd(r.cheapest.priceUsd)
        : fmtKrw(r.cheapest.priceKrw);
      el.revNote.textContent = t("rev.note.best", {
        channel: r.cheapest.label[state.lang] || r.cheapest.label.ko,
        price: price
      }) + " " + t("rev.note.diff") +
        (r.expectedReturn > 0
          ? " " + t("sum.returns", { rate: fmtRate(r.returnRate), amount: fmtKrw(r.expectedReturn) })
          : "");
    }
  }

  /* ── 상품 비교 (브라우저에만 저장) ────────────────────────────────── */
  function loadProducts() {
    try {
      var raw = localStorage.getItem(PRODUCTS_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.slice(0, MAX_PRODUCTS).map(function (p) {
        return {
          name: String(p && p.name || "").slice(0, 60),
          price: C.toNumber(p && p.price, 0),
          cost: C.toNumber(p && p.cost, 0),
          ship: C.toNumber(p && p.ship, 0),
          ad: C.toNumber(p && p.ad, 0)
        };
      });
    } catch (e) {
      return [];
    }
  }

  function saveProducts() {
    try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(state.products)); } catch (e) { /* 무시 */ }
  }

  /* ── 내 요율 (이 브라우저에만 저장) ─────────────────────────────── */
  function defaultRates() {
    var out = {};
    C.DOMESTIC.forEach(function (c) { out[c.id] = c.rate; });
    C.GLOBAL.forEach(function (c) { out[c.id] = c.r1 + c.r2; });
    return out;
  }

  function loadRates() {
    var base = defaultRates();
    var rates = {};
    Object.keys(base).forEach(function (id) { rates[id] = base[id]; });
    var on = false;
    try {
      var raw = localStorage.getItem(RATES_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        on = !!(saved && saved.on);
        Object.keys(base).forEach(function (id) {
          var v = saved && saved.rates ? saved.rates[id] : undefined;
          if (v === undefined || v === null || v === "") return;
          var n = Number(v);
          if (isFinite(n) && n >= 0 && n <= 99) rates[id] = n;
        });
      }
    } catch (e) { /* 사생활 보호 모드 등 */ }
    return { on: on, rates: rates };
  }

  function saveRates() {
    try {
      localStorage.setItem(RATES_KEY, JSON.stringify({
        on: !!state.customRates,
        rates: state.rates || defaultRates()
      }));
    } catch (e) { /* 무시 */ }
  }

  /* 기본값과 다른 채널만 계산기에 넘긴다(기본값이면 넘기지 않아 결과가 같다). */
  function activeOverrides() {
    if (!state.customRates) return undefined;
    var base = defaultRates();
    var out = {};
    var any = false;
    Object.keys(base).forEach(function (id) {
      var v = state.rates ? C.toNumber(state.rates[id], base[id]) : base[id];
      if (Math.abs(v - base[id]) > 1e-9) {
        out[id] = v;
        any = true;
      }
    });
    return any ? out : undefined;
  }

  /* 판매 정산·역산·비교가 같은 숫자를 쓰도록 한 곳에서 모은다. */
  function sellerInput() {
    return {
      price: state.price,
      cost: state.cost,
      ship: state.ship,
      ad: state.ad,
      fx: state.fx,
      usd: state.usd,
      target: state.target,
      returnRate: state.returnRate,
      returnCost: state.returnCost,
      overrides: activeOverrides()
    };
  }

  function compareOptions() {
    return {
      fx: state.fx,
      returnRate: state.returnRate,
      returnCost: state.returnCost,
      overrides: activeOverrides()
    };
  }

  function rateRow(id, name, value, fixed) {
    return '<label class="rate-item" for="rate-' + id + '">' +
      '<span class="rate-name">' + escapeHtml(name) + "</span>" +
      '<span class="input-wrap input-wrap-sm">' +
        '<input type="text" id="rate-' + id + '" data-rate-id="' + id + '" inputmode="decimal" value="' + value + '">' +
        '<span class="unit">%</span>' +
      "</span>" +
      (fixed > 0 ? '<small class="rate-fixed">+ ' + fmtUsd(fixed) + "</small>" : "") +
      "</label>";
  }

  function renderRateGrid() {
    if (!el.rateGrid) return;
    var on = !!state.customRates;
    el.rateGrid.hidden = !on;
    if (el.btnRatesReset) el.btnRatesReset.hidden = !on;
    if (el.useCustomRates) el.useCustomRates.checked = on;
    if (!on) { el.rateGrid.innerHTML = ""; return; }
    if (!state.rates) state.rates = defaultRates();
    var base = defaultRates();
    var html = "";
    C.DOMESTIC.forEach(function (c) {
      html += rateRow(c.id, c[state.lang] || c.ko, state.rates[c.id] !== undefined ? state.rates[c.id] : base[c.id], 0);
    });
    C.GLOBAL.forEach(function (c) {
      html += rateRow(c.id, c[state.lang] || c.ko, state.rates[c.id] !== undefined ? state.rates[c.id] : base[c.id], (c.f1 || 0) + (c.f2 || 0));
    });
    el.rateGrid.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderCompare() {
    if (!el.cmpTable) return;
    var cmp = C.computeCompare(state.products, compareOptions());
    if (!cmp.count) {
      el.cmpTable.innerHTML = "";
      el.cmpNote.textContent = t("cmp.empty");
      return;
    }
    var html = "<thead><tr><th>" + t("cmp.col.name") + "</th><th>" + t("cmp.col.price") +
      "</th><th>" + t("cmp.col.best") + "</th><th>" + t("cmp.col.net") +
      "</th><th>" + t("cmp.col.margin") + "</th><th>" + t("cmp.col.rate") + "</th><th></th></tr></thead><tbody>";
    html += cmp.products.map(function (p) {
      var best = p.best;
      return "<tr>" +
        "<td class=\"cmp-name\">" + escapeHtml(p.name) + "</td>" +
        "<td>" + fmtKrw(p.price) + "</td>" +
        "<td>" + (best ? label(best) : "—") + "</td>" +
        "<td>" + (best ? fmtKrw(best.netKrw) : "—") + "</td>" +
        '<td class="' + (best && best.margin < 0 ? "is-neg" : "") + '">' + (best ? fmtKrw(best.margin) : "—") + "</td>" +
        "<td>" + (best ? fmtPct(best.marginRate) : "—") + "</td>" +
        '<td><button type="button" class="mini-btn" data-del="' + p.index + '" aria-label="' + t("cmp.col.remove") + '">×</button></td>' +
        "</tr>";
    }).join("");
    html += "</tbody>";
    el.cmpTable.innerHTML = html;
    el.cmpNote.textContent = t("cmp.note", { n: cmp.count, date: C.RATES_UPDATED }) +
      (cmp.expectedReturn > 0
        ? " " + t("sum.returns", { rate: fmtRate(cmp.returnRate), amount: fmtKrw(cmp.expectedReturn) })
        : "") +
      (cmp.overrides ? " " + t("sum.customRates") : "");
  }

  function addProduct(useCurrent) {
    var name = el.cmpName ? el.cmpName.value.trim() : "";
    var price, cost, ship, ad;
    if (useCurrent) {
      price = state.price;
      cost = state.cost;
      ship = state.ship;
      ad = state.ad;
    } else {
      price = C.toNumber(el.cmpPrice.value, 0);
      cost = C.toNumber(el.cmpCost.value, 0);
      ship = C.toNumber(el.cmpShip.value, 0);
      ad = C.toNumber(el.cmpAd.value, 0);
    }
    if (!price) { toast(t("cmp.needPrice")); return; }
    if (state.products.length >= MAX_PRODUCTS) { toast(t("cmp.full")); return; }
    state.products.push({
      name: name || (t("cmp.col.name") + " " + (state.products.length + 1)),
      price: price, cost: cost, ship: ship, ad: ad
    });
    saveProducts();
    renderCompare();
    toast(t("cmp.added"));
  }

  function removeProduct(idx) {
    if (idx < 0 || idx >= state.products.length) return;
    state.products.splice(idx, 1);
    saveProducts();
    renderCompare();
    toast(t("cmp.removed"));
  }

  /* ── 렌더: 수입·마진 ─────────────────────────────────────────────── */
  function renderImport() {
    // 수입 뷰는 판매가 대신 iprice(한국 판매가)를 씁니다. state를 그대로 넘기면 판매 정산
    // 판매가(price)를 읽어버리므로 필드를 명시적으로 골라 넘깁니다.
    var r = C.computeImport({
      fob: state.fob,
      freight: state.freight,
      duty: state.duty,
      fx: state.fx,
      other: state.other,
      price: state.iprice,
      vat: state.vat,
      channel: state.channel
    });
    var node = el.importSummary;
    if (!r.ready) {
      node.innerHTML =
        '<div class="sum-head"><span class="sum-label">' + t("imp.sum.label") + "</span></div>" +
        '<p class="sum-empty">' + t("imp.empty") + "</p>";
      el.importBreakdown.innerHTML = "";
      return;
    }
    var neg = r.vatAdj < 0;
    var head = '<div class="sum-head"><span class="sum-label">' + t("imp.sum.label") + "</span>" +
      '<span class="sum-best">' + (r.channel[state.lang] || r.channel.ko) + "</span></div>";
    var value = '<p class="sum-value' + (neg ? " is-neg" : "") + '">' + fmtKrw(r.vatAdj) + "</p>";
    var sub = neg
      ? '<p class="sum-sub">' + t("imp.sum.neg", { amount: fmtKrw(Math.abs(r.vatAdj)) }) + "</p>"
      : '<p class="sum-sub">' + t("imp.sum.sub", { rate: fmtPct(r.vatAdjRate) }) + "</p>";
    var grid = '<div class="sum-grid">' +
      "<div><span>" + t("row.margin") + "</span><b>" + fmtPct(r.vatAdjRate) + "</b></div>" +
      "<div><span>" + t("imp.row.landed") + "</span><b>" + fmtKrw(r.landed) + "</b></div>" +
      "<div><span>" + t("imp.row.breakEven") + "</span><b>" + (r.breakEven === null ? "—" : fmtKrw(r.breakEven)) + "</b></div>" +
      "</div>";
    node.innerHTML = head + value + sub + grid;

    var rows = [
      ["imp.row.customs", "imp.row.customs.s", fmtKrw(r.customsValue)],
      ["imp.row.duty", "imp.row.duty.s", fmtKrw(r.duty)],
      ["imp.row.importVat", "imp.row.importVat.s", fmtKrw(r.importVat)],
      ["imp.row.landed", "imp.row.landed.s", fmtKrw(r.landed)],
      ["imp.row.commission", "", "−" + fmtKrw(r.commission)],
      ["imp.row.revenue", "", fmtKrw(r.revenueExVat)],
      ["imp.row.gross", "imp.row.gross.s", fmtKrw(r.gross)],
      ["imp.row.vatAdj", "imp.row.vatAdj.s", fmtKrw(r.vatAdj)],
      ["imp.row.rate", "", fmtPct(r.vatAdjRate)],
      ["imp.row.breakEven", "imp.row.breakEven.s", r.breakEven === null ? "—" : fmtKrw(r.breakEven)]
    ];
    var html = "";
    rows.forEach(function (row) {
      var dt = t(row[0]) + (row[1] ? "<small>" + t(row[1]) + "</small>" : "");
      var ddClass = row[0] === "imp.row.vatAdj" && r.vatAdj < 0 ? " is-neg" : (row[0] === "imp.row.gross" && r.gross < 0 ? " is-neg" : "");
      var isEm = row[0] === "imp.row.vatAdj" ? " row-em" : "";
      html += "<div" + (isEm ? ' class="row-em"' : "") + "><dt>" + dt + "</dt><dd" + (ddClass ? ' class="' + ddClass.trim() + '"' : "") + ">" + row[2] + "</dd></div>";
    });
    el.importBreakdown.innerHTML = html;
  }

  /* ── 렌더: 요율표 ─────────────────────────────────────────────────── */
  function renderRates() {
    var html = "<thead><tr><th>" + t("rates.col.channel") + "</th><th>" + t("rates.col.rate") +
      "</th><th>" + t("rates.col.settle") + "</th><th>" + t("rates.col.note") + "</th></tr></thead><tbody>";
    html += '<tr class="group-row"><td colspan="4">' + t("rates.group.domestic") + "</td></tr>";
    C.DOMESTIC.forEach(function (ch) {
      html += "<tr><td><strong>" + (ch[state.lang] || ch.ko) + "</strong></td>" +
        '<td class="rate-cell">' + fmtRate(ch.rate) + "</td>" +
        "<td>" + ch.tag[state.lang] + "</td>" +
        '<td class="note-cell">' + ch.note[state.lang] + "</td></tr>";
    });
    html += '<tr class="group-row"><td colspan="4">' + t("rates.group.global") + "</td></tr>";
    C.GLOBAL.forEach(function (ch) {
      var fixed = (ch.f1 || 0) + (ch.f2 || 0);
      var rateText = fmtRate(ch.r1 + ch.r2) + (fixed ? " + " + fmtUsd(fixed) : "");
      if (ch.fx) rateText += " <small>(" + t("rates.estimate") + " " + fmtRate(ch.fx) + ")</small>";
      html += "<tr><td><strong>" + (ch[state.lang] || ch.ko) + "</strong></td>" +
        '<td class="rate-cell">' + rateText + "</td>" +
        "<td>" + ch.tag[state.lang] + "</td>" +
        '<td class="note-cell">' + ch.note[state.lang] + "</td></tr>";
    });
    html += "</tbody>";
    el.ratesTable.innerHTML = html;
  }

  /* ── 렌더: 전체 ───────────────────────────────────────────────────── */
  function renderAll() {
    var res = C.computeSeller(sellerInput());
    renderHeroProof();
    renderSummary(res);
    renderChart(res);
    renderChannels(res);
    renderSticky(res);
    renderScenario();
    toggleRevFields();
    renderReverse();
    renderCompare();
    renderImport();
    // 입력 중인 칸은 건드리지 않는다(커서 위치가 튀지 않도록). 값 갱신은 writeInputs가 맡는다.
    el.usdBadge.textContent = state.usd === "" ? t("f.usd.auto") : t("f.usd.custom");
    el.usdBadge.classList.toggle("is-off", state.usd !== "");
    applyCta(res);
    syncUrl();
  }

  /* ── 언어 적용 ────────────────────────────────────────────────────── */
  function applyLang() {
    document.documentElement.lang = state.lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-title]"), function (node) {
      node.title = t(node.getAttribute("data-i18n-title"));
    });
    document.title = t("meta.title");
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.desc"));
    Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (b) {
      var on = b.getAttribute("data-lang") === state.lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    el.exampleNotes.forEach(function (n) { n.textContent = t(n.dataset.exampleKey); });
    // 요율 기준일 표식은 결과 카드 옆에 있다 — 날짜는 calc.js의 RATES_UPDATED 하나에서 온다.
    Array.prototype.forEach.call(document.querySelectorAll("[data-rate-stamp]"), function (n) {
      n.textContent = t("rates.stamp", { date: C.RATES_UPDATED });
    });
    // 가이드 링크는 언어별 페이지로 보낸다(index → /guide.html, /en/guide.html).
    Array.prototype.forEach.call(document.querySelectorAll("[data-guide-link]"), function (a) {
      var ko = a.getAttribute("data-guide-ko");
      var en = a.getAttribute("data-guide-en");
      if (ko && en) a.setAttribute("href", state.lang === "en" ? en : ko);
    });
    fillChannelOptions();
    renderRates();
    renderRateGrid();
    applyCta();
    renderAll();
  }

  /* ── 상태 반영 ────────────────────────────────────────────────────── */
  function setView(view) {
    state.view = view === "import" ? "import" : "seller";
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) {
      var on = b.getAttribute("data-view") === state.view;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    el.panelSeller.classList.toggle("is-active", state.view === "seller");
    el.panelImport.classList.toggle("is-active", state.view === "import");
    el.panelSeller.hidden = state.view !== "seller";
    el.panelImport.hidden = state.view !== "import";
    syncUrl();
  }

  function fillChannelOptions() {
    var current = state.channel;
    el.channel.innerHTML = C.IMPORT_CHANNELS.map(function (ch) {
      return '<option value="' + ch.id + '">' + (ch[state.lang] || ch.ko) + "</option>";
    }).join("");
    el.channel.value = current;
  }

  function writeInputs() {
    MONEY_KEYS.forEach(function (key) {
      var node = document.querySelector('[data-key="' + key + '"]');
      if (!node) return;
      node.value = state[key] ? fmtInt(state[key]) : "";
    });
    DECIMAL_KEYS.forEach(function (key) {
      var node = document.querySelector('[data-key="' + key + '"]');
      if (!node) return;
      if (key === "usd") {
        node.value = state.usd === "" ? "" : Number(state.usd).toFixed(2);
      } else {
        node.value = state[key] === "" ? "" : String(state[key]);
      }
    });
    if (el.revMode) el.revMode.value = state.rmMode;
    if (el.rmRate) el.rmRate.value = state.rmRate === "" ? "" : String(state.rmRate);
    if (el.rmAmount) el.rmAmount.value = state.rmAmount ? fmtInt(state.rmAmount) : "";
    if (el.useCustomRates) el.useCustomRates.checked = !!state.customRates;
  }

  function toggleRevFields() {
    if (!el.revRateField) return;
    var rateMode = state.rmMode !== "amount";
    el.revRateField.hidden = !rateMode;
    el.revAmountField.hidden = rateMode;
  }

  function setState(key, raw, node) {
    if (key === "channel") {
      state[key] = raw;
    } else if (key === "usd") {
      state.usd = String(raw).trim() === "" ? "" : C.toNumber(raw, 0);
    } else {
      state[key] = C.toNumber(raw, 0);
    }
    if (!edited) {
      edited = true;
      el.exampleNotes.forEach(function (n) { n.hidden = true; });
    }
  }

  /* ── CTA ──────────────────────────────────────────────────────────── */
  // 사용자가 고른 상황(ctaContext). null이면 지금 계산 결과에서 자동으로 정한다.
  //   global — 해외 채널이 가장 유리하거나 수입 탭에서 Gumroad를 고른 경우 → Korea E-Commerce OS
  //   korea  — 국내 채널이 가장 유리한 경우                              → Korea Solo-Founder OS
  //   sea · brazil — 상황 칩으로 직접 고르는 경우                        → SEA OS · Planilha Brasil
  var ctaContext = null;

  function autoCtaContext(res) {
    if (state.view === "import") return state.channel === "gumroad" ? "global" : "korea";
    if (!res) res = C.computeSeller(sellerInput());
    return res.ready && res.best && res.best.group === "global" ? "global" : "korea";
  }

  function ctaUrl(url, key) {
    if (!url) return "";
    if (url.indexOf("utm_") >= 0) return url;
    var sep = url.indexOf("?") >= 0 ? "&" : "?";
    return url + sep + "utm_source=calc&utm_medium=cta&utm_campaign=" +
      (state.lang === "en" ? "calc-en-" : "calc-ko-") + key;
  }

  // 결과 영역 CTA: 캠페인은 result-ko / result-en 하나로 모은다(상품은 링크 경로로 구분).
  function resultCtaUrl(url) {
    if (!url) return "";
    if (url.indexOf("utm_") >= 0) return url;
    var sep = url.indexOf("?") >= 0 ? "&" : "?";
    return url + sep + "utm_source=calc&utm_medium=cta&utm_campaign=result-" +
      (state.lang === "en" ? "en" : "ko");
  }

  function applyCta(res) {
    var any = false;
    var ctx = ctaContext || autoCtaContext(res);
    Array.prototype.forEach.call(document.querySelectorAll("[data-cta-context]"), function (btn) {
      var on = btn.getAttribute("data-cta-context") === ctx;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-cta]"), function (card) {
      var key = card.getAttribute("data-cta");
      var url = LINKS[key];
      var show = !!url;
      card.hidden = !show;
      var recommended = show && card.getAttribute("data-context") === ctx;
      card.classList.toggle("is-recommended", recommended);
      if (show) {
        var a = card.querySelector("[data-cta-link]");
        if (a) a.href = ctaUrl(url, key);
        any = true;
      }
    });
    el.ctaBand.hidden = !any;
    // 결과 바로 아래 CTA 카드: 지금 결과/상황(ctx)에 맞는 상품을 강조하고 링크를 갱신한다.
    var rctaAny = false;
    Array.prototype.forEach.call(document.querySelectorAll("[data-result-cta]"), function (card) {
      var key = card.getAttribute("data-result-cta");
      var url = LINKS[key];
      var show = !!url;
      card.hidden = !show;
      if (show) {
        card.href = resultCtaUrl(url);
        card.classList.toggle("is-matched", card.getAttribute("data-context") === ctx);
        rctaAny = true;
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-result-cta-band]"), function (band) {
      band.hidden = !rctaAny;
    });
  }

  /* ── 동작 ─────────────────────────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("is-on"); }, 2200);
  }

  function copyLink() {
    var url = location.href;
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? t("toolbar.copied") : t("toolbar.copyFail"));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast(t("toolbar.copied")); }, fallback);
    } else {
      fallback();
    }
  }

  function saveCsv(lines, filename) {
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function todayStamp() {
    var d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  }

  function downloadCompareCsv() {
    if (!state.products.length) { toast(t("cmp.csvEmpty")); return; }
    var cmp = C.computeCompare(state.products, compareOptions());
    var lines = [["product", "price_krw", "cost_krw", "shipping_krw", "ad_krw", "channel", "group",
      "fee_krw", "net_krw", "margin_krw", "margin_rate", "break_even"].join(",")];
    cmp.products.forEach(function (p) {
      p.rows.forEach(function (r) {
        var feeKrw = r.group === "global" ? Math.round(r.feeUsd * cmp.fx) : r.fee;
        var be = r.group === "global"
          ? (r.breakEvenUsd === null ? "" : r.breakEvenUsd)
          : (r.breakEvenKrw === null ? "" : r.breakEvenKrw);
        lines.push([csv(p.name), p.price, p.cost, p.ship, p.ad, csv(label(r)), r.group,
          feeKrw, r.netKrw, r.margin, (r.marginRate * 100).toFixed(1) + "%", be].join(","));
      });
    });
    lines.push("");
    lines.push(["fx", cmp.fx].join(","));
    lines.push(["return_rate", cmp.returnRate].join(","));
    lines.push(["return_cost_per_return", cmp.returnCost].join(","));
    lines.push(["expected_return_cost", cmp.expectedReturn].join(","));
    lines.push(["rates_checked", C.RATES_UPDATED].join(","));
    saveCsv(lines, "product-compare-" + todayStamp() + ".csv");
    toast(t("cmp.csvDone"));
  }

  function downloadCsv() {
    var res = C.computeSeller(sellerInput());
    var lines = [];
    lines.push(["channel", "group", "fee_usd", "fee_krw", "net_usd", "net_krw", "margin_krw", "margin_rate", "break_even"].join(","));
    res.domestic.forEach(function (r) {
      lines.push([csv(label(r)), "domestic", "", r.fee, "", r.net, r.margin, (r.marginRate * 100).toFixed(1) + "%", r.breakEvenKrw === null ? "" : r.breakEvenKrw].join(","));
    });
    res.global.forEach(function (r) {
      lines.push([csv(label(r)), "global", r.feeUsd, "", r.netUsd, r.netKrw, r.margin, (r.marginRate * 100).toFixed(1) + "%", r.breakEvenUsd === null ? "" : r.breakEvenUsd].join(","));
    });
    lines.push("");
    lines.push(["input", "value"].join(","));
    [["price", state.price], ["cost", state.cost], ["shipping", state.ship], ["ad", state.ad],
     ["fx", state.fx], ["usd_price", res.usd], ["target", state.target],
     ["return_rate_pct", res.returnRate], ["cost_per_return", res.returnCost],
     ["expected_return_cost", res.expectedReturn],
     ["custom_rates", res.customRates ? "yes" : "no"]].forEach(function (row) {
      lines.push([row[0], row[1]].join(","));
    });
    lines.push(["rates_checked", C.RATES_UPDATED].join(","));
    saveCsv(lines, "payout-calculator-" + todayStamp() + ".csv");
    toast(t("toolbar.csvDone"));
  }

  function csv(v) {
    var s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function resetAll() {
    var products = state.products || [];
    state = cloneDefaults();
    state.products = products;  // 비교표는 초기화해도 지우지 않는다(지우는 버튼은 행별 ×).
    state.lang = document.documentElement.lang === "en" ? "en" : "ko";
    ctaContext = null;
    state.customRates = false;
    state.rates = defaultRates();
    saveRates();
    edited = false;
    el.exampleNotes.forEach(function (n) { n.hidden = false; });
    writeInputs();
    renderRateGrid();
    setView("seller");
    renderAll();
    toast(t("toolbar.resetDone"));
  }

  /* ── 바인딩 ───────────────────────────────────────────────────────── */
  function bind() {
    [el.formSeller, el.formImport].forEach(function (form) {
      form.addEventListener("input", function (ev) {
        var node = ev.target;
        if (!node || !node.dataset || !node.dataset.key) return;
        setState(node.dataset.key, node.value, node);
        renderAll();
      });
      form.addEventListener("change", function (ev) {
        var node = ev.target;
        if (!node || !node.dataset || !node.dataset.key) return;
        setState(node.dataset.key, node.value, node);
        renderAll();
      });
      form.addEventListener("focusin", function (ev) {
        var node = ev.target;
        if (!node || !node.dataset || !node.dataset.key) return;
        if (MONEY_KEYS.indexOf(node.dataset.key) >= 0) {
          node.value = node.value.replace(/,/g, "");
        }
      });
      form.addEventListener("focusout", function (ev) {
        var node = ev.target;
        if (!node || !node.dataset || !node.dataset.key) return;
        var key = node.dataset.key;
        if (MONEY_KEYS.indexOf(key) >= 0 && node.value !== "") {
          node.value = fmtInt(C.toNumber(node.value, 0));
        }
        renderAll();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (btn) {
      btn.addEventListener("click", function () { setView(btn.getAttribute("data-view")); });
    });

    // 상황 칩: 누르면 그 상황에 맞는 OS 카드를 강조한다(초기화하면 자동 추천으로 돌아간다).
    Array.prototype.forEach.call(document.querySelectorAll("[data-cta-context]"), function (btn) {
      btn.addEventListener("click", function () {
        ctaContext = btn.getAttribute("data-cta-context");
        applyCta();
      });
    });

    // 모바일 고정 요약 바: 누르면 결과 카드로 올라간다(링크가 아닌 장식용 요약).
    if (el.sticky) {
      el.sticky.addEventListener("click", function () {
        if (el.summary && el.summary.scrollIntoView) {
          el.summary.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (btn) {
      btn.addEventListener("click", function () {
        var lang = btn.getAttribute("data-lang");
        if (lang === state.lang) return;
        state.lang = lang;
        try { localStorage.setItem("payout.lang", lang); } catch (e) { /* 무시 */ }
        writeInputs();
        applyLang();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-preset]"), function (btn) {
      btn.addEventListener("click", function () {
        state.price = C.toNumber(btn.getAttribute("data-preset"), 0);
        el.price.value = fmtInt(state.price);
        if (!edited) {
          edited = true;
          el.exampleNotes.forEach(function (n) { n.hidden = true; });
        }
        renderAll();
      });
    });

    el.btnUsdAuto.addEventListener("click", function () {
      state.usd = "";
      document.getElementById("usd").value = "";
      renderAll();
    });

    document.getElementById("btn-copy").addEventListener("click", copyLink);
    document.getElementById("btn-csv").addEventListener("click", downloadCsv);
    document.getElementById("btn-reset").addEventListener("click", resetAll);

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
      }
    });

    if (el.revMode) {
      el.revMode.addEventListener("change", function () {
        state.rmMode = el.revMode.value === "amount" ? "amount" : "rate";
        renderAll();
      });
    }
    if (el.rmRate) {
      el.rmRate.addEventListener("input", function () {
        state.rmRate = C.toNumber(el.rmRate.value, 0);
        renderReverse();
        syncUrl();
      });
    }
    if (el.rmAmount) {
      el.rmAmount.addEventListener("input", function () {
        state.rmAmount = C.toNumber(el.rmAmount.value, 0);
        renderReverse();
        syncUrl();
      });
      el.rmAmount.addEventListener("focusout", function () {
        el.rmAmount.value = state.rmAmount ? fmtInt(state.rmAmount) : "";
      });
    }
    if (el.btnCmpAdd) el.btnCmpAdd.addEventListener("click", function () { addProduct(false); });
    if (el.useCustomRates) {
      el.useCustomRates.addEventListener("change", function () {
        state.customRates = !!el.useCustomRates.checked;
        if (!state.rates) state.rates = defaultRates();
        saveRates();
        renderRateGrid();
        renderAll();
      });
    }
    if (el.rateGrid) {
      el.rateGrid.addEventListener("input", function (ev) {
        var node = ev.target;
        if (!node || !node.dataset || !node.dataset.rateId) return;
        if (!state.rates) state.rates = defaultRates();
        var base = defaultRates();
        var id = node.dataset.rateId;
        // 빈 칸으로 지우면 그 채널은 기본 요율로 돌아간다(0%로 계산되지 않게).
        state.rates[id] = String(node.value).trim() === "" ? base[id] : C.toNumber(node.value, 0);
        saveRates();
        renderAll();
      });
    }
    if (el.btnRatesReset) {
      el.btnRatesReset.addEventListener("click", function () {
        state.rates = defaultRates();
        saveRates();
        renderRateGrid();
        renderAll();
        toast(t("toolbar.resetDone"));
      });
    }
    if (el.btnCmpCurrent) el.btnCmpCurrent.addEventListener("click", function () { addProduct(true); });
    if (el.btnCmpCsv) el.btnCmpCsv.addEventListener("click", downloadCompareCsv);
    if (el.cmpTable) {
      el.cmpTable.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-del]") : null;
        if (btn) removeProduct(parseInt(btn.getAttribute("data-del"), 10));
      });
    }

    window.addEventListener("hashchange", function () {
      var next = readUrl();
      next.products = state.products || [];
      next.customRates = state.customRates;
      next.rates = state.rates;
      state = next;
      writeInputs();
      setView(state.view);
      applyLang();
    });
  }

  /* ── 초기화 ───────────────────────────────────────────────────────── */
  function init() {
    state = readUrl();
    state.products = loadProducts();
    var savedRates = loadRates();
    state.customRates = savedRates.on;
    state.rates = savedRates.rates;

    el.summary = document.getElementById("summary");
    el.chart = document.getElementById("chart");
    el.split = document.getElementById("split");
    el.revTable = document.getElementById("rev-table");
    el.revNote = document.getElementById("rev-note");
    el.revMode = document.getElementById("rmMode");
    el.rmRate = document.getElementById("rmRate");
    el.rmAmount = document.getElementById("rmAmount");
    el.revRateField = document.getElementById("rev-rate-field");
    el.revAmountField = document.getElementById("rev-amount-field");
    el.cmpName = document.getElementById("cmpName");
    el.cmpPrice = document.getElementById("cmpPrice");
    el.cmpCost = document.getElementById("cmpCost");
    el.cmpShip = document.getElementById("cmpShip");
    el.cmpAd = document.getElementById("cmpAd");
    el.cmpTable = document.getElementById("cmp-table");
    el.cmpNote = document.getElementById("cmp-note");
    el.btnCmpAdd = document.getElementById("btn-cmp-add");
    el.btnCmpCurrent = document.getElementById("btn-cmp-current");
    el.btnCmpCsv = document.getElementById("btn-cmp-csv");
    el.importSummary = document.getElementById("import-summary");
    el.importBreakdown = document.getElementById("import-breakdown");
    el.listDomestic = document.getElementById("list-domestic");
    el.listGlobal = document.getElementById("list-global");
    el.scenTable = document.getElementById("scen-table");
    el.ratesTable = document.getElementById("rates-table");
    el.channel = document.getElementById("channel");
    el.price = document.getElementById("price");
    el.usdBadge = document.getElementById("usd-auto");
    el.panelSeller = document.getElementById("panel-seller");
    el.panelImport = document.getElementById("panel-import");
    el.formSeller = document.getElementById("form-seller");
    el.formImport = document.getElementById("form-import");
    el.toast = document.getElementById("toast");
    el.ctaBand = document.getElementById("cta-band");
    el.resultCtaBands = document.querySelectorAll("[data-result-cta-band]");
    el.btnUsdAuto = document.getElementById("btn-usd-auto");
    el.rateGrid = document.getElementById("rate-grid");
    el.useCustomRates = document.getElementById("useCustomRates");
    el.btnRatesReset = document.getElementById("btn-rates-reset");
    el.exampleNotes = Array.prototype.slice.call(document.querySelectorAll("[data-example-key]"));
    el.heroProof = document.getElementById("hero-proof");
    el.sticky = document.getElementById("sticky-sum");
    el.stickyLabel = document.getElementById("sticky-label");
    el.stickyValue = document.getElementById("sticky-value");
    el.stickyDelta = document.getElementById("sticky-delta");

    bind();
    writeInputs();
    setView(state.view);
    applyLang();

    // 계산 엔진을 테스트·디버깅에서 확인할 수 있게 노출
    window.App = {
      I18N: I18N,
      LINKS: LINKS,
      getState: function () { return state; },
      addProduct: addProduct,
      removeProduct: removeProduct
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
