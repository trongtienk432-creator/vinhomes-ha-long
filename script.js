const validateConsent = (form) => {
  const field = form.elements.consent;
  const error = document.getElementById(field.getAttribute('aria-describedby'));
  field.setAttribute('aria-invalid', String(!field.checked));
  error.textContent = field.checked ? '' : 'Vui lòng đồng ý với chính sách bảo mật để tiếp tục.';
  error.hidden = field.checked;
  return field.checked;
};

const LEAD_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxN_h9M6zKXihEY4azIiLXPSKH8m9Amv8ZAd4kHca0P9fQ2ZZLiogSTLuQ9bgmA3sGAHw/exec';
const leadRequests = new WeakMap();

const submitLead = async (leadForm, message, source, overrides = {}) => {
  if (leadForm.getAttribute('aria-busy') === 'true') return false;
  const payload = new URLSearchParams(new FormData(leadForm));
  payload.set('formSource', source);
  payload.set('cta', leadForm.dataset.cta || 'Nhận bảng giá & tư vấn dòng tiền');
  Object.entries(overrides).forEach(([key, value]) => payload.set(key, value));
  const fingerprint = payload.toString();
  let request = leadRequests.get(leadForm);
  if (!request || request.fingerprint !== fingerprint) {
    request = { fingerprint, id: crypto.randomUUID(), sent: false };
    leadRequests.set(leadForm, request);
  }
  message.hidden = false;
  if (request.sent) {
    message.textContent = 'MICC đã nhận đăng ký của Anh/Chị và sẽ liên hệ qua điện thoại/Zalo.';
    return true;
  }
  payload.set('requestId', request.id);
  const button = leadForm.querySelector('button[type="submit"]');
  const previousLabel = button.firstChild.textContent;
  const controls = [...leadForm.elements].filter(control => !control.disabled);
  controls.forEach(control => { control.disabled = true; });
  leadForm.setAttribute('aria-busy', 'true');
  button.firstChild.textContent = 'Đang gửi… ';
  message.textContent = 'Đang gửi thông tin, Anh/Chị vui lòng chờ…';
  message.dataset.state = 'pending';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(LEAD_ENDPOINT, {
      method: 'POST', body: payload, mode: 'cors', credentials: 'omit',
      redirect: 'follow', signal: controller.signal
    });
    if (!response.ok) throw new Error('HTTP_ERROR');
    const result = await response.json();
    if (result.ok !== true) throw new Error('SUBMISSION_REJECTED');
    request.sent = true;
    message.dataset.state = 'success';
    message.textContent = 'MICC đã nhận đăng ký của Anh/Chị và sẽ liên hệ qua điện thoại/Zalo.';
    try { window.sessionStorage.setItem('vgg-lead-sent', '1'); } catch (_) { /* storage blocked */ }
    return true;
  } catch (_) {
    message.dataset.state = 'error';
    message.textContent = 'Chưa xác nhận được đăng ký. Anh/Chị vui lòng thử lại hoặc gọi 086 260 8234 để được hỗ trợ.';
    return false;
  } finally {
    clearTimeout(timeout);
    controls.forEach(control => { control.disabled = false; });
    leadForm.removeAttribute('aria-busy');
    button.firstChild.textContent = previousLabel;
  }
};

// Validate both forms before sending contact details.

const form = document.querySelector('#lead-form');
const status = document.querySelector('#form-status');
if (form && status) {
  form.noValidate = true;
  const fields = [form.elements.name, form.elements.phone];
  const validateField = (field) => {
    const value = field.value.trim();
    const valid = field.name === 'name' ? value.length >= 2 : /^[+0-9 ()-]+$/.test(value) && value.replace(/\D/g, '').length >= 9 && value.replace(/\D/g, '').length <= 15;
    const error = document.getElementById(field.name === 'name' ? 'name-error' : 'phone-error');
    field.setAttribute('aria-invalid', String(!valid));
    error.textContent = valid ? '' : field.name === 'name' ? 'Vui lòng nhập họ tên ít nhất 2 ký tự.' : 'Vui lòng nhập số điện thoại hợp lệ (9–15 chữ số).';
    error.hidden = valid;
    return valid;
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.hidden = true;
    const results = fields.map(validateField);
    const consentValid = validateConsent(form);
    const firstInvalid = results.indexOf(false);
    if (firstInvalid !== -1) { fields[firstInvalid].focus(); return; }
    if (!consentValid) { form.elements.consent.focus(); return; }
    submitLead(form, status, 'landing-page');
  });
  fields.forEach(field => field.addEventListener('input', () => {
    status.hidden = true;
    if (field.getAttribute('aria-invalid') === 'true') validateField(field);
  }));
}

// Mid-page price request uses the same verified submission flow.
const priceRequestForm = document.querySelector('#price-request-form');
if (priceRequestForm) {
  const message = priceRequestForm.querySelector('.form-status');
  const fields = [priceRequestForm.elements.name, priceRequestForm.elements.phone];
  const validate = field => {
    const value = field.value.trim();
    const digits = value.replace(/\D/g, '');
    const valid = field.name === 'name' ? value.length >= 2 : /^[+0-9 ()-]+$/.test(value) && digits.length >= 9 && digits.length <= 15;
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    field.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
    error.textContent = valid ? '' : field.name === 'name' ? 'Vui lòng nhập họ tên ít nhất 2 ký tự.' : 'Vui lòng nhập số điện thoại hợp lệ (9–15 chữ số).';
    return valid;
  };
  priceRequestForm.addEventListener('submit', event => {
    event.preventDefault();
    if (priceRequestForm.getAttribute('aria-busy') === 'true') return;
    const results = fields.map(validate);
    const consentValid = validateConsent(priceRequestForm);
    const invalid = results.indexOf(false);
    if (invalid !== -1) { fields[invalid].focus(); return; }
    if (!consentValid) { priceRequestForm.elements.consent.focus(); return; }
    submitLead(priceRequestForm, message, 'price-request-section');
  });
  fields.forEach(field => field.addEventListener('input', () => {
    message.hidden = true;
    if (field.getAttribute('aria-invalid') === 'true') validate(field);
  }));
}

const getPopupSubmitLabel = (ctaLabel) => {
  const label = ctaLabel.toLocaleLowerCase('vi').normalize('NFC');
  if (/thăm quan|tham quan|thực địa|sa bàn/.test(label)) return 'Giữ lịch tham quan qua Zalo';
  return 'Gửi bảng giá qua Zalo';
};

// Lead popup: opens from CTAs (and exit intent on desktop only, once per session).
// Step 1 asks only for the Zalo number and sends the lead right away; step 2 (name,
// product) is optional and sent as a follow-up, so a half-finished popup still yields a lead.
const POPUP_DEFAULT_TITLE = 'Bảng giá & phiếu tính giá từng căn Đợt 1';
const POPUP_DEFAULT_SUB = 'Gửi qua Zalo trong 5 phút (giờ hành chính).';
const POPUP_VISIT_SUB = 'Chuyên viên nhắn Zalo xác nhận lịch trong giờ hành chính.';
const POPUP_STEP1_NAME = 'Khách để số Zalo (bước 1)';
const POPUP_NO_NAME = 'Khách chưa để tên';
const ARROW_SVG = '<span class="cta-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span>';
const DOC_ICON = '<svg class="lp-pdf" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 2.5V8h5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><rect class="lp-pdf-badge" x="1.5" y="11.5" width="16" height="7.5" rx="1.6"/><text x="9.5" y="17.2" text-anchor="middle">PDF</text></svg>';
// Step-2 interest chips: apartment CTAs offer unit types, every other CTA offers product lines.
const POPUP_KICKER = 'Vịnh Thiên Đường · Đợt 1';
const APARTMENT_KICKER = 'Chung cư · The Sunrise Bay';
const PRODUCT_OPTIONS = ['Liền kề', 'Song lập', 'Biệt thự đơn lập', 'Shophouse', 'Chung cư', 'Dinh thự'].map(label => ({ label, value: label }));
const APARTMENT_OPTIONS = ['Căn Studio', 'Căn 1PN+1', 'Căn 2PN'].map(label => ({ label, value: `Chung cư · ${label}` }));
const apartmentUnit = (text = '') => (/studio/i.test(text) ? 'Căn Studio' : /1PN\s*\+\s*1/i.test(text) ? 'Căn 1PN+1' : /2PN/i.test(text) ? 'Căn 2PN' : '');

const setupConversionPopup = () => {
  const ctaLinks = [...document.querySelectorAll('a[href="#dang-ky"]')].filter((link) => link.closest('.site-footer') === null);
  if (!ctaLinks.length) return;

  const popup = document.createElement('div');
  popup.className = 'conversion-popup';
  popup.hidden = true;
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-labelledby', 'lp-title');
  popup.setAttribute('aria-describedby', 'lp-sub');
  const bars = (n) => Array.from({ length: n }, () => '<i></i>').join('');
  popup.innerHTML = `
    <div class="lp-panel">
      <button class="lp-close" type="button" aria-label="Đóng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="lp-showcase">
        <div class="lp-heading">
          <p class="lp-kicker">${POPUP_KICKER}</p>
          <h2 id="lp-title">${POPUP_DEFAULT_TITLE}</h2>
          <p class="lp-sub" id="lp-sub">${POPUP_DEFAULT_SUB}</p>
        </div>
        <figure class="lp-mockup-frame" aria-hidden="true">
          <div class="lp-mockup">
            <div class="lp-doc lp-brochure"><img src="assets/images/vinhomes-global-gate-vinh-thien-duong-landscape.webp" alt="" loading="lazy" decoding="async"><b>VINHOMES GLOBAL GATE</b><small>Brochure dự án</small></div>
            <div class="lp-doc lp-sheet"><header>Bảng giá Đợt 1</header><ul>${'<li><span></span><em></em></li>'.repeat(6)}</ul><p class="lp-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Gửi qua Zalo</p></div>
            <div class="lp-doc lp-slip"><header>Phiếu tính giá</header><dl><dt>Giá căn</dt><dd>${bars(1)}</dd><dt>Ưu đãi</dt><dd>${bars(1)}</dd><dt>Thanh toán</dt><dd>${bars(1)}</dd></dl><p><span>Dòng tiền</span>${bars(1)}</p></div>
          </div>
          <figcaption>Hình ảnh minh họa</figcaption>
        </figure>
        <ul class="lp-benefits">
          <li>${DOC_ICON}Bảng giá & phiếu tính giá từng căn</li>
          <li>${DOC_ICON}Chính sách bán hàng đang áp dụng</li>
          <li>${DOC_ICON}Brochure & thông tin pháp lý dự án</li>
        </ul>
      </div>
      <div class="lp-body">
        <form class="lp-form lp-step1" novalidate>
          <p class="lp-step-label"><span>Bước 1/2</span> Chỉ cần số Zalo</p>
          <label for="lp-phone">Số Zalo nhận bảng giá</label>
          <input id="lp-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0912 345 678" required maxlength="20" aria-describedby="lp-phone-error">
          <p class="field-error" id="lp-phone-error" hidden></p>
          <input type="hidden" name="product">
          <label class="form-consent lp-consent"><input type="checkbox" name="consent" required aria-describedby="lp-consent-error"><span>Tôi đồng ý để MICC liên hệ tư vấn qua điện thoại/Zalo theo <a href="/chinh-sach-bao-mat.html" target="_blank" rel="noopener">Chính sách bảo mật</a>.</span></label>
          <p class="field-error" id="lp-consent-error" hidden></p>
          <button type="submit" class="lp-submit">Gửi bảng giá qua Zalo ${ARROW_SVG}</button>
          <p class="lp-micro">Gửi qua Zalo trong giờ hành chính · Không gọi làm phiền</p>
          <p class="form-status" role="status" hidden></p>
        </form>
        <form class="lp-form lp-step2" novalidate hidden>
          <p class="lp-done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg><span>Đã nhận số <strong class="lp-phone-echo"></strong>. Tài liệu sẽ được gửi qua Zalo.</span></p>
          <p class="lp-step-label"><span>Bước 2/2</span> Không bắt buộc, giúp gửi đúng tài liệu</p>
          <label for="lp-name">Anh/Chị tên là</label>
          <input id="lp-name" name="name" autocomplete="name" placeholder="VD: Anh Minh" maxlength="100">
          <fieldset class="lp-chips"><legend>Sản phẩm quan tâm</legend><div class="lp-chip-list"></div></fieldset>
          <button type="submit" class="lp-submit">Hoàn tất ${ARROW_SVG}</button>
          <button type="button" class="lp-skip">Bỏ qua bước này</button>
          <p class="form-status" role="status" hidden></p>
        </form>
        <div class="lp-success" hidden tabindex="-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5 10.5 15.5 16.5 9"/></svg>
          <h3>Cảm ơn <span class="lp-thanks-name">Anh/Chị</span>!</h3>
          <p>MICC đã nhận đăng ký và sẽ gửi tài liệu qua Zalo <strong class="lp-phone-echo"></strong> trong giờ hành chính.</p>
          <button type="button" class="lp-skip lp-finish">Tiếp tục xem dự án</button>
        </div>
        <div class="lp-foot">
          <a href="tel:0862608234">Hoặc gọi 086 260 8234</a>
          <details><summary>Lưu ý về thông tin dự án</summary><p>Giá bán và chính sách mang tính tham khảo/dự kiến; thông tin chính thức áp dụng theo văn bản niêm yết của Chủ đầu tư tại từng thời điểm. MICC là đơn vị phân phối, không phải website chính thức của Chủ đầu tư.</p></details>
        </div>
      </div>
    </div>`;
  document.body.append(popup);

  const panel = popup.querySelector('.lp-panel');
  const closeButton = popup.querySelector('.lp-close');
  const title = popup.querySelector('#lp-title');
  const sub = popup.querySelector('#lp-sub');
  const kicker = popup.querySelector('.lp-kicker');
  const chipList = popup.querySelector('.lp-chip-list');
  const step1 = popup.querySelector('.lp-step1');
  const step2 = popup.querySelector('.lp-step2');
  const success = popup.querySelector('.lp-success');
  const phone = step1.elements.phone;
  const phoneLabel = step1.querySelector('label[for=lp-phone]');
  const step1Status = step1.querySelector('.form-status');
  const step2Status = step2.querySelector('.form-status');
  const step1SubmitText = step1.querySelector('button[type=submit]').firstChild;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let stage = 'step1';
  let source = 'popup';
  let lastFocusedElement;

  const validatePhone = () => {
    const value = phone.value.trim();
    const digits = value.replace(/\D/g, '');
    const valid = /^[+0-9 ()-]+$/.test(value) && digits.length >= 9 && digits.length <= 15;
    const error = document.getElementById('lp-phone-error');
    phone.setAttribute('aria-invalid', String(!valid));
    error.textContent = valid ? '' : 'Vui lòng nhập số Zalo hợp lệ (9–15 chữ số).';
    error.hidden = valid;
    return valid;
  };
  const showStage = (next) => {
    stage = next;
    step1.hidden = next !== 'step1';
    step2.hidden = next !== 'step2';
    success.hidden = next !== 'done';
    panel.dataset.stage = next;
  };
  const focusables = () => [...popup.querySelectorAll('a[href], button, input:not([type=hidden]), summary, [tabindex="-1"]:not([hidden])')]
    .filter(item => !item.disabled && item.getClientRects().length && (item.tabIndex >= 0 || item === document.activeElement));

  const openPopup = ({ label = '', popupTitle = '', submitLabel = '', product = '', from = 'popup' } = {}) => {
    lastFocusedElement = document.activeElement;
    if (stage === 'step1' && step1.getAttribute('aria-busy') !== 'true') {
      const isVisit = /thăm quan|tham quan|thực địa|sa bàn/i.test(label);
      title.textContent = popupTitle || (isVisit ? label : POPUP_DEFAULT_TITLE);
      sub.textContent = isVisit ? POPUP_VISIT_SUB : POPUP_DEFAULT_SUB;
      phoneLabel.textContent = isVisit ? 'Số Zalo để xác nhận lịch' : 'Số Zalo nhận bảng giá';
      step1SubmitText.textContent = `${submitLabel || getPopupSubmitLabel(label)} `;
      step1.dataset.cta = step2.dataset.cta = popupTitle || label || POPUP_DEFAULT_TITLE;
      const isApartment = /chung cư/i.test(product);
      const unit = isApartment ? apartmentUnit(popupTitle || label) : '';
      const options = isApartment ? APARTMENT_OPTIONS : PRODUCT_OPTIONS;
      const selected = isApartment ? (unit ? `Chung cư · ${unit}` : '') : product;
      kicker.textContent = isApartment ? APARTMENT_KICKER : POPUP_KICKER;
      chipList.replaceChildren(...options.map(({ label: text, value }) => {
        const chip = document.createElement('label');
        chip.innerHTML = '<input type="radio" name="product"><span></span>';
        chip.firstChild.value = value;
        chip.firstChild.checked = value === selected;
        chip.lastChild.textContent = text;
        return chip;
      }));
      step1.elements.product.value = selected || product;
      step1Status.hidden = true;
      source = from;
    }
    popup.hidden = false;
    document.body.classList.add('has-open-conversion');
    window.requestAnimationFrame(() => {
      panel.scrollTop = 0;
      const target = stage === 'step1' && finePointer.matches ? phone : stage === 'done' ? success : closeButton;
      target.focus({ preventScroll: true });
    });
  };
  const closePopup = () => {
    popup.hidden = true;
    document.body.classList.remove('has-open-conversion');
    if (stage === 'done') { showStage('step1'); step1.reset(); step2.reset(); }
    lastFocusedElement?.focus?.({ preventScroll: true });
  };
  const finish = () => {
    const name = step2.elements.name.value.trim();
    popup.querySelector('.lp-thanks-name').textContent = name.length >= 2 ? name : 'Anh/Chị';
    showStage('done');
    success.focus({ preventScroll: true });
  };

  ctaLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const copy = link.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"], small').forEach(node => node.remove());
      openPopup({
        label: copy.textContent.replace(/\s+/g, ' ').trim(),
        popupTitle: link.dataset.popupTitle,
        submitLabel: link.dataset.popupSubmitLabel,
        product: link.dataset.popupProduct
      });
    });
  });

  step1.addEventListener('submit', async (event) => {
    event.preventDefault();
    step1Status.hidden = true;
    const phoneValid = validatePhone();
    const consentValid = validateConsent(step1);
    if (!phoneValid) { phone.focus(); return; }
    if (!consentValid) { step1.elements.consent.focus(); return; }
    const sent = await submitLead(step1, step1Status, `${source} · bước 1`, { name: POPUP_STEP1_NAME });
    if (!sent) return;
    popup.querySelectorAll('.lp-phone-echo').forEach(node => { node.textContent = phone.value.trim(); });
    step1Status.hidden = true;
    showStage('step2');
    step2.elements.name.focus({ preventScroll: true });
  });
  step2.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = step2.elements.name.value.trim();
    const chosen = step2.querySelector('input[name=product]:checked')?.value || '';
    const initial = step1.elements.product.value;
    if (!name && (!chosen || chosen === initial)) { finish(); return; }
    const sent = await submitLead(step2, step2Status, `${source} · bước 2 (bổ sung)`, {
      name: name.length >= 2 ? name : POPUP_NO_NAME,
      phone: phone.value.trim(),
      consent: 'on',
      product: chosen || initial
    });
    if (sent) finish();
  });
  popup.querySelectorAll('.lp-skip').forEach(button => button.addEventListener('click', () => {
    if (button.classList.contains('lp-finish')) closePopup(); else finish();
  }));
  phone.addEventListener('input', () => {
    step1Status.hidden = true;
    if (phone.getAttribute('aria-invalid') === 'true') validatePhone();
  });
  closeButton.addEventListener('click', closePopup);
  popup.addEventListener('click', (event) => {
    if (event.target === popup) closePopup();
  });
  document.addEventListener('keydown', (event) => {
    if (popup.hidden) return;
    if (event.key === 'Escape') closePopup();
    if (event.key === 'Tab') {
      const items = focusables();
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Exit intent: desktop mouse only, after 15s on page, once per session, never after a lead.
  const desktop = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  const readyAt = Date.now() + 15000;
  const store = (() => { try { return window.sessionStorage; } catch (_) { return null; } })();
  document.addEventListener('mouseout', (event) => {
    if (!desktop.matches || event.relatedTarget || event.clientY > 0 || Date.now() < readyAt) return;
    if (!popup.hidden || stage !== 'step1' || document.body.classList.contains('has-open-lightbox')) return;
    if (store?.getItem('vgg-exit-popup') || store?.getItem('vgg-lead-sent')) return;
    store?.setItem('vgg-exit-popup', '1');
    openPopup({ label: 'Exit intent: Nhận bảng giá', popupTitle: POPUP_DEFAULT_TITLE, from: 'popup-exit-intent' });
  });
};

setupConversionPopup();
document.querySelectorAll('input[name="consent"]').forEach(field => {
  field.addEventListener('change', () => validateConsent(field.form));
});

// Animate only on entry; cards remain visible if JavaScript or observers fail.
const valueCards = document.querySelectorAll('.values .value-card');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let valueObserver;
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  valueObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      if (!reducedMotion.matches) target.classList.add('is-entering');
      valueObserver.unobserve(target);
    });
  }, { threshold: 0.08 });
  valueCards.forEach((card) => {
    valueObserver.observe(card);
    card.addEventListener('animationend', () => card.classList.remove('is-entering'), { once: true });
  });
}
reducedMotion.addEventListener('change', ({ matches }) => {
  if (!matches) return;
  valueObserver?.disconnect();
  valueCards.forEach((card) => card.classList.remove('is-entering'));
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const setMenuOpen = (open) => {
  menuToggle.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('is-open', open);
};
menuToggle.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true'));
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.header')) setMenuOpen(false);
});
window.matchMedia('(max-width: 1200px)').addEventListener('change', () => setMenuOpen(false));

// Shared editorial motion: one entry per element, with visible fallback content.
const editorialTargets = document.querySelectorAll('.batch-section .batch-heading, .batch-section .batch-opening, .batch-section .batch-media, .amenities .experience-title, .amenities .experience-content, .paradise .paradise-intro');
let editorialObserver;
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  editorialObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      if (!reducedMotion.matches) target.classList.add('editorial-enter');
      editorialObserver.unobserve(target);
    });
  }, { threshold: 0.08 });
  editorialTargets.forEach(element => {
    editorialObserver.observe(element);
    element.addEventListener('animationend', event => {
      if (event.target === element || event.target === element.lastElementChild) {
        element.classList.remove('editorial-enter');
      }
    });
  });
}
reducedMotion.addEventListener('change', ({ matches }) => {
  if (!matches) return;
  editorialObserver?.disconnect();
  editorialTargets.forEach(element => element.classList.remove('editorial-enter'));
});

// Suppress the mobile bar while the form is visible or being edited.
const mobileBar = document.querySelector('.mobile-conversion');
const floatingPrice = document.querySelector('.floating-price');
const inlineLeadForms = [form, priceRequestForm].filter(Boolean);
const visibleLeadForms = new Set();
const syncMobileBar = () => {
  const hidden = visibleLeadForms.size > 0 || inlineLeadForms.some(item => item.contains(document.activeElement));
  mobileBar?.classList.toggle('is-suppressed', hidden);
  if (mobileBar) mobileBar.inert = hidden;
  floatingPrice?.classList.toggle('is-suppressed', hidden);
  document.querySelector('.floating-zalo')?.classList.toggle('is-suppressed', hidden);
};
if ('IntersectionObserver' in window) {
  const leadVisibility = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visibleLeadForms.add(entry.target);
      else visibleLeadForms.delete(entry.target);
    });
    syncMobileBar();
  }, { rootMargin: '0px 0px 96px 0px' });
  inlineLeadForms.forEach(item => leadVisibility.observe(item));
}
inlineLeadForms.forEach(item => {
  item.addEventListener('focusin', syncMobileBar);
  item.addEventListener('focusout', () => requestAnimationFrame(syncMobileBar));
});

// Pair each amenity label with its own visual; autoplay only while the gallery is visible.
const amenityGallerySets = [
  {
    root: document.querySelector('.paradise-amenities'),
    images: [
      ['assets/images/tien ich/ga-tod-ha-long-station.webp', 'Phối cảnh TOD Ga Depot Hạ Long & Outlet'],
      ['assets/images/tien ich/vinhomes-global-gate-golf.webp', 'Phối cảnh sân golf tại Vinhomes Global Gate Hạ Long'],
      ['assets/images/tien ich/be boi tren bien/be-boi-tren-bien-1.jpg', 'Phối cảnh biển hồ và bể bơi trên biển'],
      ['assets/images/tien ich/cong-vien-chu-de-vinh-binh-minh.jpg', 'Phối cảnh công viên chủ đề nội khu'],
      ['assets/images/tien ich/to-hop-am-thuc-mua-sam-giai-tri-phong-cach-trung-hoa.webp', 'Phối cảnh tổ hợp ẩm thực, mua sắm và giải trí']
    ]
  }
];

// Shared gallery controller: decode on demand, warm only the next nearby image.
const galleryImageCache = new Map();
const loadGalleryImage = (src) => {
  if (!galleryImageCache.has(src)) {
    const pending = new Promise((resolve, reject) => {
      const preload = new Image();
      preload.decoding = 'async';
      preload.fetchPriority = 'low';
      preload.onload = () => preload.decode().catch(() => {}).then(resolve);
      preload.onerror = reject;
      preload.src = src;
    }).catch(error => { galleryImageCache.delete(src); throw error; });
    galleryImageCache.set(src, pending);
  }
  return galleryImageCache.get(src);
};
const GALLERY_ICONS = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
};
// overlay: controls float on the image (round arrows, counter pill, icon play button) and touch swipe changes slides.
const setupGallery = ({ root, images, isProgress = false, overlay = false }) => {
  if (!root) return;
  const figure = root.matches('figure') ? root : root.querySelector('.batch-media');
  const image = figure?.querySelector('img');
  const link = figure?.querySelector('a');
  const caption = figure?.querySelector('figcaption');
  if (!image || !link || !caption) return;
  const details = [...root.querySelectorAll('.batch-detail')];
  if (details.length) root.classList.add('interactive-amenities');
  figure.classList.add('amenity-gallery');
  figure.setAttribute('aria-roledescription', 'bộ sưu tập ảnh');
  link.classList.add('gallery-image-link');
  image.loading = 'lazy';
  image.fetchPriority = 'low';
  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Điều khiển bộ ảnh');
  controls.innerHTML = overlay
    ? `<span class="amenity-gallery-count"></span><button type="button" class="gallery-play" aria-label="Tạm dừng trình chiếu"></button><button type="button" class="gallery-prev" aria-label="Ảnh trước">${GALLERY_ICONS.prev}</button><button type="button" class="gallery-next" aria-label="Ảnh tiếp theo">${GALLERY_ICONS.next}</button>`
    : '<span class="amenity-gallery-count"></span><button type="button" class="gallery-play" aria-label="Tạm dừng trình chiếu">Tạm dừng</button><button type="button" class="gallery-prev" aria-label="Ảnh trước">←</button><button type="button" class="gallery-next" aria-label="Ảnh tiếp theo">→</button>';
  if (overlay) figure.classList.add('gallery-overlay');
  link.after(controls);
  const status = document.createElement('span');
  status.className = 'gallery-status';
  status.setAttribute('role', 'status');
  figure.append(status);
  const count = controls.querySelector('.amenity-gallery-count');
  const play = controls.querySelector('.gallery-play');
  const captionLink = caption.querySelector('a');
  let activeIndex = 0, requestedIndex = 0, revision = 0;
  let visible = false, near = false, interacted = false, paused = reducedMotion.matches, hovered = false;
  let timer, outgoing;
  let animations = [];
  const stop = () => { clearTimeout(timer); timer = undefined; };
  const settle = () => {
    animations.forEach(animation => animation.cancel());
    animations = [];
    outgoing?.remove();
    outgoing = undefined;
  };
  const updatePlay = () => {
    if (overlay) play.innerHTML = paused ? GALLERY_ICONS.play : GALLERY_ICONS.pause;
    else play.textContent = paused ? 'Tự chạy' : 'Tạm dừng';
    play.setAttribute('aria-label', paused ? 'Bật trình chiếu tự động' : 'Tạm dừng trình chiếu');
    play.setAttribute('aria-pressed', String(!paused));
  };
  const warmNext = () => {
    if ((!near && !interacted) || document.hidden || navigator.connection?.saveData) return;
    loadGalleryImage(images[(activeIndex + 1) % images.length][0]).catch(() => {});
  };
  const sync = () => {
    const [src, alt] = images[activeIndex];
    image.src = src;
    image.alt = alt;
    link.href = src;
    link.setAttribute('aria-label', `Phóng to ảnh: ${alt}`);
    caption.firstChild.textContent = isProgress ? `${alt}. ` : `${alt} · Hình ảnh minh họa. `;
    if (captionLink) captionLink.href = src;
    count.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    details.forEach((item, index) => {
      item.classList.toggle('is-active', index === activeIndex);
      const summary = item.querySelector('summary');
      if (index === activeIndex) summary.setAttribute('aria-current', 'true');
      else summary.removeAttribute('aria-current');
    });
  };
  const start = () => {
    stop();
    if (!visible || paused || hovered || document.hidden || root.contains(document.activeElement)) return;
    timer = setTimeout(() => render((activeIndex + 1) % images.length), 5200);
  };
  const render = async (index, manual = false) => {
    requestedIndex = (index + images.length) % images.length;
    const next = requestedIndex;
    const token = ++revision;
    stop();
    if (manual) { interacted = true; paused = true; updatePlay(); }
    if (next === activeIndex) { settle(); figure.removeAttribute('aria-busy'); warmNext(); start(); return; }
    figure.setAttribute('aria-busy', 'true');
    try {
      await loadGalleryImage(images[next][0]);
      if (token !== revision) return;
      settle();
      if (!reducedMotion.matches && image.complete && image.naturalWidth) {
        outgoing = image.cloneNode();
        outgoing.classList.add('gallery-outgoing');
        outgoing.alt = '';
        outgoing.setAttribute('aria-hidden', 'true');
        link.append(outgoing);
      }
      activeIndex = next;
      sync();
      details.forEach((item, i) => { if (i !== activeIndex) item.open = false; });
      if (outgoing) {
        const options = { duration: overlay ? 650 : 400, easing: overlay ? 'cubic-bezier(.4,0,.2,1)' : 'ease-in-out' };
        const incoming = overlay ? [{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'scale(1)' }] : [{ opacity: 0 }, { opacity: 1 }];
        animations = [outgoing.animate([{ opacity: 1 }, { opacity: 0 }], options), image.animate(incoming, options)];
        animations[1].onfinish = settle;
      }
      if (manual) status.textContent = `Ảnh ${activeIndex + 1}/${images.length}: ${images[activeIndex][1]}`;
      warmNext();
    } catch {
      if (token === revision) {
        requestedIndex = activeIndex;
        if (manual) status.textContent = 'Chưa tải được ảnh. Vui lòng thử lại.';
      }
    } finally {
      if (token === revision) { figure.removeAttribute('aria-busy'); start(); }
    }
  };
  if (overlay) {
    let startX = 0, startY = 0, swiped = false;
    link.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') { startX = event.clientX; startY = event.clientY; swiped = false; } });
    link.addEventListener('pointerup', event => {
      if (event.pointerType === 'mouse') return;
      const dx = event.clientX - startX, dy = event.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; render(requestedIndex + (dx < 0 ? 1 : -1), true); }
    });
    // A swipe must not also open the lightbox.
    link.addEventListener('click', event => { if (swiped) { swiped = false; event.preventDefault(); event.stopImmediatePropagation(); } }, true);
  }
  controls.querySelector('.gallery-prev').addEventListener('click', () => render(requestedIndex - 1, true));
  controls.querySelector('.gallery-next').addEventListener('click', () => render(requestedIndex + 1, true));
  play.addEventListener('click', () => { paused = !paused; updatePlay(); warmNext(); start(); });
  figure.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    render(requestedIndex + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  details.forEach((item, index) => item.querySelector('summary').addEventListener('click', () => {
    render(index, true);
    details.forEach(other => { if (other !== item) other.open = false; });
  }));
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; stop(); } });
  root.addEventListener('pointerleave', () => { hovered = false; start(); });
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', () => requestAnimationFrame(start));
  document.addEventListener('visibilitychange', start);
  reducedMotion.addEventListener('change', ({ matches }) => {
    if (matches) { paused = true; settle(); }
    updatePlay(); start();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) { image.loading = 'eager'; warmNext(); }
    }, { rootMargin: '400px 0px' }).observe(figure);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }, { threshold: 0.2 }).observe(figure);
  }
  sync();
  updatePlay();
};

amenityGallerySets.forEach(setupGallery);

const subdistricts = document.querySelector('.paradise .batch-highlights');
if (subdistricts) {
  subdistricts.insertAdjacentHTML('beforebegin', '<p class="paradise-subdistrict-label">CÁC TIỂU KHU CỦA VỊNH THIÊN ĐƯỜNG</p>');
}
document.querySelectorAll('.batch-plan .batch-detail summary').forEach((summary) => {
  if (summary.firstChild?.nodeType === Node.TEXT_NODE) summary.firstChild.nodeValue = 'Bố trí từng tầng';
});

setupGallery({
  root: document.querySelector('.progress-gallery'),
  isProgress: true,
  overlay: true,
  images: [
    ['assets/images/tien do du an/tien do hlx 1.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 01'],
    ['assets/images/tien do du an/tien do hlx 2.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 02'],
    ['assets/images/tien do du an/tien do hlx 3.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 03'],
    ['assets/images/tien do du an/tien do hlx 4.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 04'],
    ['assets/images/tien do du an/tien do hlx 5.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 05'],
    ['assets/images/tien do du an/tien do hlx 6.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 06'],
    ['assets/images/tien do du an/tien do hlx 7.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 07'],
    ['assets/images/tien do du an/tien do hlx 8.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 08'],
    ['assets/images/tien do du an/tien do hlx 9.jpg', 'Ảnh tiến độ dự án tháng 12/2026 · góc nhìn 09']
  ]
});

setupGallery({
  root: document.querySelector('.sunrise-visual'),
  images: [
    ['assets/images/tong-quan-chung-cu-vin-ha-long.webp', 'Tổng quan The Sunrise Bay · Phối cảnh minh họa'],
    ['assets/images/chung cu/phoi-canh-chung-cu-vin-ha-long-xanh.webp', 'Phối cảnh chung cư Vinhomes Hạ Long · Hình ảnh minh họa'],
    ['assets/images/chung cu/tien-ich-chung-cu-vin-ha-long-xanh.webp', 'Tiện ích chung cư Vinhomes Hạ Long · Hình ảnh minh họa']
  ]
});

const setupImageLightbox = () => {
  const imageLinks = [...document.querySelectorAll('.batch-media a, .overview-image-link, .location-map-column a, .amenity-card-media, .lowrise-image')].filter(link => /\.(jpe?g|png|webp|avif|gif)$/i.test(link.getAttribute('href') || ''));
  if (!imageLinks.length) return;
  const lightbox = document.createElement('div');
  lightbox.className = 'image-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Phóng to ảnh');
  lightbox.hidden = true;
  lightbox.innerHTML = `<div class="image-lightbox-toolbar" role="group" aria-label="Điều khiển ảnh"><button type="button" data-zoom="out" aria-label="Thu nhỏ ảnh">−</button><output aria-live="polite">100%</output><button type="button" data-zoom="in" aria-label="Phóng to ảnh">+</button><button type="button" data-zoom="fit">Vừa màn hình</button><button class="image-lightbox-close" type="button" aria-label="Đóng ảnh phóng to">Đóng</button></div><div class="image-lightbox-viewport" tabindex="0" aria-label="Ảnh phóng to; cuộn để xem các vùng ảnh"><div class="image-lightbox-canvas"><img alt="" draggable="false"></div></div><p></p>`;
  document.body.append(lightbox);
  const img = lightbox.querySelector('img');
  const viewport = lightbox.querySelector('.image-lightbox-viewport');
  const caption = lightbox.querySelector('p');
  const closeButton = lightbox.querySelector('.image-lightbox-close');
  const zoomIn = lightbox.querySelector('[data-zoom=in]');
  const zoomOut = lightbox.querySelector('[data-zoom=out]');
  let lastFocusedElement, zoom = 1, fitWidth = 0, fitHeight = 0;
  const renderZoom = (next) => {
    const previous = zoom;
    zoom = Math.max(1, Math.min(4, next));
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / previous;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / previous;
    img.style.width = `${fitWidth * zoom}px`;
    img.style.height = `${fitHeight * zoom}px`;
    viewport.scrollLeft = zoom === 1 ? 0 : centerX * zoom - viewport.clientWidth / 2;
    viewport.scrollTop = zoom === 1 ? 0 : centerY * zoom - viewport.clientHeight / 2;
    lightbox.querySelector('output').textContent = `${Math.round(zoom * 100)}%`;
    zoomOut.disabled = zoom === 1;
    zoomIn.disabled = zoom === 4;
  };
  const fit = () => {
    if (lightbox.hidden || !img.naturalWidth) return;
    const ratio = Math.min(viewport.clientWidth / img.naturalWidth, viewport.clientHeight / img.naturalHeight, 1);
    fitWidth = img.naturalWidth * ratio;
    fitHeight = img.naturalHeight * ratio;
    renderZoom(1);
  };
  img.addEventListener('load', fit);
  img.addEventListener('error', () => { caption.textContent = 'Không tải được ảnh. Vui lòng đóng và thử lại.'; });
  const close = () => {
    lightbox.hidden = true;
    img.removeAttribute('src');
    document.body.classList.remove('has-open-lightbox');
    lastFocusedElement?.focus?.();
  };
  imageLinks.forEach(link => {
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.addEventListener('click', event => {
      event.preventDefault();
      const source = link.closest('figure')?.querySelector('img') || link.querySelector('img');
      lastFocusedElement = link;
      zoom = 1;
      img.style.width = img.style.height = '';
      img.alt = source?.alt || 'Ảnh dự án';
      caption.textContent = img.alt;
      zoomIn.disabled = zoomOut.disabled = true;
      lightbox.querySelector('output').textContent = '100%';
      lightbox.hidden = false;
      document.body.classList.add('has-open-lightbox');
      img.src = link.href;
      if (img.complete) fit();
      closeButton.focus();
    });
  });
  zoomIn.addEventListener('click', () => renderZoom(zoom + .5));
  zoomOut.addEventListener('click', () => renderZoom(zoom - .5));
  lightbox.querySelector('[data-zoom=fit]').addEventListener('click', fit);
  closeButton.addEventListener('click', close);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
  window.addEventListener('resize', fit);
  document.addEventListener('keydown', event => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') close();
    if (event.key === 'Tab') {
      const focusable = [...lightbox.querySelectorAll('button:not(:disabled), [tabindex="0"]')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
};

setupImageLightbox();

// Progressive enhancement: preserve all source plans and their existing lightbox links.
const setupFloorplanSelector = () => {
  const browser = document.querySelector('.products .batch-plan-browser');
  if (!browser) return;
  const navigation = browser.querySelector('.batch-plan-tabs');
  const links = [...navigation.querySelectorAll('a')];
  const panels = links.map(link => browser.querySelector(link.hash));
  if (panels.some(panel => !panel)) return;
  const stage = document.createElement('div');
  stage.className = 'floorplan-stage';
  navigation.after(stage);
  navigation.setAttribute('role', 'tablist');
  const tabs = links.map((link, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = `floorplan-choice-${index}`;
    button.innerHTML = link.innerHTML;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panels[index].id);
    link.replaceWith(button);
    const panel = panels[index];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    stage.append(panel);
    return button;
  });
  browser.classList.add('has-floorplan-selector');
  let selected = -1;
  let animations = [];
  const settle = () => {
    animations.forEach(animation => animation.cancel());
    animations = [];
    panels.forEach((panel, index) => {
      panel.classList.remove('is-leaving');
      panel.hidden = index !== selected;
      panel.inert = index !== selected;
    });
  };
  const select = (index, animate = true) => {
    if (index === selected) return;
    settle();
    const previous = panels[selected];
    selected = index;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      panel.inert = i !== index;
      tabs[i].setAttribute('aria-selected', String(i === index));
      tabs[i].tabIndex = i === index ? 0 : -1;
    });
    if (!animate || !previous || reducedMotion.matches) return;
    previous.hidden = false;
    previous.classList.add('is-leaving');
    const options = { duration: 400, easing: 'ease-in-out' };
    animations = [previous.animate([{ opacity: 1 }, { opacity: 0 }], options), panels[index].animate([{ opacity: 0 }, { opacity: 1 }], options)];
    animations[1].onfinish = settle;
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      select(next);
    });
  });
  const selectHash = () => {
    const index = panels.findIndex(panel => `#${panel.id}` === location.hash);
    if (index >= 0) select(index, false);
  };
  select(0, false);
  selectHash();
  window.addEventListener('hashchange', selectHash);
  reducedMotion.addEventListener('change', ({ matches }) => { if (matches) settle(); });
};
setupFloorplanSelector();

// Native disclosure supports click, touch and keyboard without changing anchor navigation.
const productMenu = document.querySelector('.nav-products');
if (productMenu) {
  let productHoverTimer;
  const hoverProducts = window.matchMedia('(min-width:1201px) and (hover:hover) and (pointer:fine)');
  const closeProductMenu = () => { clearTimeout(productHoverTimer); productMenu.open = false; };
  productMenu.addEventListener('pointerenter', () => {
    clearTimeout(productHoverTimer);
    if (hoverProducts.matches) productMenu.open = true;
  });
  productMenu.addEventListener('pointerleave', () => {
    if (hoverProducts.matches) productHoverTimer = setTimeout(() => {
      if (!productMenu.contains(document.activeElement)) closeProductMenu();
    }, 180);
  });
  productMenu.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!productMenu.contains(document.activeElement) && !productMenu.matches(':hover')) closeProductMenu();
    }, 0);
  });
  productMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeProductMenu));
  document.addEventListener('click', event => {
    if (!productMenu.contains(event.target)) closeProductMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && productMenu.open) {
      closeProductMenu();
      if (window.matchMedia('(min-width:1201px)').matches) productMenu.querySelector('summary').focus();
    }
  });
}

/* Swipe-carousel controls (prev/next + dots), shared by the value cards and amenity cards. */
const setupSwipeNav = (grid, cards, navClass = '') => {
  if (!grid || cards.length < 2) return () => {};
  const nav = document.createElement('div');
  nav.className = `values-carousel-nav ${navClass}`.trim();
  nav.innerHTML = '<button type="button" class="vc-prev" aria-label="Thẻ trước"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button><div class="vc-dots" aria-hidden="true">' + cards.map(() => '<span></span>').join('') + '</div><button type="button" class="vc-next" aria-label="Thẻ tiếp theo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>';
  grid.after(nav);
  const prev = nav.querySelector('.vc-prev');
  const next = nav.querySelector('.vc-next');
  const dots = [...nav.querySelectorAll('.vc-dots span')];
  const offset = card => card.offsetLeft - grid.offsetLeft - parseFloat(getComputedStyle(grid).paddingLeft);
  const current = () => cards.reduce((best, card, i) => (Math.abs(offset(card) - grid.scrollLeft) < Math.abs(offset(cards[best]) - grid.scrollLeft) ? i : best), 0);
  const update = () => {
    const atEnd = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 4;
    const i = atEnd ? cards.length - 1 : current();
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
    prev.disabled = grid.scrollLeft <= 4;
    next.disabled = atEnd;
  };
  const go = (dir) => {
    const target = cards[Math.max(0, Math.min(cards.length - 1, current() + dir))];
    grid.scrollTo({ left: offset(target), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  grid.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
  return update;
};

(() => {
  const grid = document.querySelector('.values .values-grid');
  if (grid) setupSwipeNav(grid, [...grid.querySelectorAll(':scope > .value-card')]);
})();

/* Amenity explorer: one group visible at a time (tabs), cards swipe on small screens. */
(() => {
  const explorer = document.querySelector('.amenity-explorer');
  if (!explorer) return;
  const tabs = [...explorer.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const updaters = panels.map(panel => {
    const track = panel.querySelector('.amenity-track');
    return setupSwipeNav(track, [...track.querySelectorAll('.amenity-card')], 'amenity-nav');
  });
  const select = (index, user = false, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    panels[index].querySelector('.amenity-track').scrollLeft = 0;
    updaters[index]();
    if (!user) return;
    const list = tabs[index].parentElement;
    list.scrollTo({ left: tabs[index].offsetLeft - list.offsetLeft - 16, behavior: 'smooth' });
    if (focus) tabs[index].focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, true));
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      select((keys[event.key] + tabs.length) % tabs.length, true, true);
    });
  });
  explorer.classList.add('is-tabbed');
  select(0);
})();
