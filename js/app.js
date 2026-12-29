'use strict';

(function () {
  var cfg = window.INVOICESNAP_CONFIG;
  var i18n = window.InvoiceSnapI18n;
  var calc = window.InvoiceSnapCalc;
  var store = window.InvoiceSnapStore;
  var gumroad = window.InvoiceSnapGumroad;
  var preview = window.InvoiceSnapPreview;
  var ledgerView = window.InvoiceSnapLedger;

  var state = {
    activeTab: 'editor',
    doc: null,
    ledger: [],
    clients: [],
    ledgerFilter: 'all',
    isPro: false,
    accent: 'navy',
    logo: '',
    themePref: 'system',
    verifyingLicense: false
  };

  var FREE_MAX_EXPORTS = (cfg && cfg.limits && cfg.limits.freeMaxExports) ? cfg.limits.freeMaxExports : 2;
  var FREE_MAX_LINE_ITEMS = (cfg && cfg.limits && cfg.limits.freeMaxLineItems) ? cfg.limits.freeMaxLineItems : 3;
  var FREE_EXPORTS_KEY = (cfg && cfg.storageKeys && cfg.storageKeys.freeExports) ? cfg.storageKeys.freeExports : 'invoicesnap_free_exports_v1';

  var toastTimer = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function getFreeExportsUsed() {
    try {
      var raw = localStorage.getItem(FREE_EXPORTS_KEY);
      var parsed = parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch (_e) {
      return 0;
    }
  }

  function getFreeExportsRemaining() {
    return Math.max(0, FREE_MAX_EXPORTS - getFreeExportsUsed());
  }

  function incrementFreeExportsUsed() {
    var next = getFreeExportsUsed() + 1;
    try {
      localStorage.setItem(FREE_EXPORTS_KEY, String(next));
    } catch (_e) {
      // Ignore storage error
    }
    return next;
  }

  function syncFreeQuotaUi() {
    var quotaEl = byId('printPdfQuota');
    if (quotaEl) {
      if (state.isPro) {
        quotaEl.textContent = '';
        quotaEl.hidden = true;
      } else {
        var remaining = getFreeExportsRemaining();
        quotaEl.textContent = '(' + remaining + '/' + FREE_MAX_EXPORTS + ' ' + i18n.t('freeQuotaWord') + ')';
        quotaEl.hidden = false;
      }
    }

    var itemQuotaEl = byId('lineItemsQuota');
    if (itemQuotaEl) {
      if (state.isPro) {
        itemQuotaEl.textContent = '';
        itemQuotaEl.hidden = true;
      } else {
        var count = state.doc && Array.isArray(state.doc.items) ? state.doc.items.length : 0;
        itemQuotaEl.textContent = '(' + count + '/' + FREE_MAX_LINE_ITEMS + ' ' + i18n.t('freeQuotaWord') + ')';
        itemQuotaEl.hidden = false;
      }
    }
  }

  function showToast(message, isError) {
    var banner = byId('toastBanner');
    if (!banner) {
      return;
    }
    banner.textContent = String(message || '');
    banner.classList.toggle('is-error', Boolean(isError));
    banner.classList.add('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      banner.classList.remove('is-visible');
    }, 2800);
  }

  function applyTheme(pref) {
    var safePref = pref === 'dark' || pref === 'light' ? pref : 'system';
    state.themePref = safePref;
    try {
      localStorage.setItem(cfg.storageKeys.theme, safePref);
    } catch (_e) {
      // Ignore
    }

    var resolved = safePref;
    if (safePref === 'system') {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolved = prefersDark ? 'dark' : 'light';
    }

    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-pref', safePref);
    document.documentElement.style.colorScheme = resolved;
    syncSettingsThemeButtons();
  }

  function cycleTheme() {
    var order = ['light', 'dark', 'system'];
    var idx = order.indexOf(state.themePref);
    var next = order[(idx + 1) % order.length];
    applyTheme(next);
  }

  function syncSettingsThemeButtons() {
    var map = {
      light: byId('btnThemeLight'),
      dark: byId('btnThemeDark'),
      system: byId('btnThemeSystem')
    };
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (map[k]) {
        var active = state.themePref === k;
        map[k].classList.toggle('is-active', active);
        map[k].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }
    var toggleBtn = byId('btnThemeToggle');
    if (toggleBtn) {
      var resolved = document.documentElement.getAttribute('data-theme') || 'light';
      toggleBtn.textContent = resolved === 'dark' ? '☾' : '☀';
    }
  }

  function syncSettingsLangButtons() {
    var lang = i18n.getLang();
    var btnEn = byId('btnLangEn');
    var btnTr = byId('btnLangTr');
    if (btnEn) {
      btnEn.classList.toggle('is-active', lang === 'en');
      btnEn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
    if (btnTr) {
      btnTr.classList.toggle('is-active', lang === 'tr');
      btnTr.setAttribute('aria-pressed', lang === 'tr' ? 'true' : 'false');
    }
    var topLangBtn = byId('btnLangToggle');
    if (topLangBtn) {
      topLangBtn.textContent = lang === 'tr' ? 'TR' : 'EN';
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName === 'ledger' ? 'ledger' : 'editor';
    var isEditor = state.activeTab === 'editor';

    var btnEditor = byId('tabBtnEditor');
    var btnLedger = byId('tabBtnLedger');
    var panelEditor = byId('panelEditor');
    var panelLedger = byId('panelLedger');

    if (btnEditor) {
      btnEditor.classList.toggle('is-active', isEditor);
      btnEditor.setAttribute('aria-selected', isEditor ? 'true' : 'false');
    }
    if (btnLedger) {
      btnLedger.classList.toggle('is-active', !isEditor);
      btnLedger.setAttribute('aria-selected', !isEditor ? 'true' : 'false');
    }
    if (panelEditor) {
      panelEditor.hidden = !isEditor;
    }
    if (panelLedger) {
      panelLedger.hidden = isEditor;
    }

    if (!isEditor) {
      renderLedgerView();
    }
  }

  function syncDocTypeButtons() {
    var isQuote = state.doc.documentType === 'quote';
    var btnInv = byId('btnTypeInvoice');
    var btnQuo = byId('btnTypeQuote');
    if (btnInv) {
      btnInv.classList.toggle('is-active', !isQuote);
      btnInv.setAttribute('aria-pressed', !isQuote ? 'true' : 'false');
    }
    if (btnQuo) {
      btnQuo.classList.toggle('is-active', isQuote);
      btnQuo.setAttribute('aria-pressed', isQuote ? 'true' : 'false');
    }
  }

  function populateEditorForm() {
    var d = state.doc;
    var map = [
      ['inputInvoiceNumber', d.invoiceNumber],
      ['selectCurrency', d.currency],
      ['inputIssueDate', d.issueDate],
      ['inputDueDate', d.dueDate],
      ['inputBizName', d.bizName],
      ['inputBizEmail', d.bizEmail],
      ['inputBizTaxId', d.bizTaxId],
      ['inputBizAddress', d.bizAddress],
      ['inputBizPayment', d.bizPayment],
      ['inputClientName', d.clientName],
      ['inputClientEmail', d.clientEmail],
      ['inputClientAddress', d.clientAddress],
      ['inputTaxRate', d.taxRate],
      ['inputDiscountRate', d.discountRate],
      ['inputNotes', d.notes]
    ];

    for (var i = 0; i < map.length; i += 1) {
      var el = byId(map[i][0]);
      if (el) {
        el.value = map[i][1] !== undefined && map[i][1] !== null ? String(map[i][1]) : '';
      }
    }

    syncDocTypeButtons();
    renderLineItemRows();
    renderClientSelectOptions();
    renderPreview();
  }

  function renderLineItemRows() {
    var container = byId('lineItemsContainer');
    if (!container) {
      return;
    }

    var items = state.doc.items;
    var totals = calc.computeTotals(state.doc);
    var frag = document.createDocumentFragment();

    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      var row = document.createElement('div');
      row.className = 'line-item-row';

      var descInput = document.createElement('input');
      descInput.type = 'text';
      descInput.className = 'field-input item-desc-input';
      descInput.placeholder = i18n.t('phItemDesc');
      descInput.value = item.description || '';
      descInput.setAttribute('aria-label', i18n.t('colDesc'));

      var qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '0';
      qtyInput.step = 'any';
      qtyInput.className = 'field-input item-num-input';
      qtyInput.value = String(item.qty);
      qtyInput.setAttribute('aria-label', i18n.t('colQty'));

      var rateInput = document.createElement('input');
      rateInput.type = 'number';
      rateInput.min = '0';
      rateInput.step = 'any';
      rateInput.className = 'field-input item-num-input';
      rateInput.value = String(item.rate);
      rateInput.setAttribute('aria-label', i18n.t('colRate'));

      var totalDisplay = document.createElement('div');
      totalDisplay.className = 'item-line-total';
      totalDisplay.textContent = calc.formatMoney(totals.lineTotals[i] || 0, state.doc.currency);

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn-icon-remove';
      removeBtn.textContent = '×';
      removeBtn.setAttribute('aria-label', i18n.t('btnRemoveItemAria'));
      removeBtn.disabled = items.length <= 1;

      (function (idx, totalEl) {
        descInput.addEventListener('input', function (ev) {
          state.doc.items[idx].description = ev.target.value;
          onDraftChanged();
        });
        qtyInput.addEventListener('input', function (ev) {
          state.doc.items[idx].qty = calc.clampNonNegative(ev.target.value);
          totalEl.textContent = calc.formatMoney(calc.computeLineTotal(state.doc.items[idx]), state.doc.currency);
          onDraftChanged();
        });
        rateInput.addEventListener('input', function (ev) {
          state.doc.items[idx].rate = calc.clampNonNegative(ev.target.value);
          totalEl.textContent = calc.formatMoney(calc.computeLineTotal(state.doc.items[idx]), state.doc.currency);
          onDraftChanged();
        });
        removeBtn.addEventListener('click', function () {
          if (state.doc.items.length > 1) {
            state.doc.items.splice(idx, 1);
            renderLineItemRows();
            onDraftChanged();
          }
        });
      })(i, totalDisplay);

      row.appendChild(descInput);
      row.appendChild(qtyInput);
      row.appendChild(rateInput);
      row.appendChild(totalDisplay);
      row.appendChild(removeBtn);
      frag.appendChild(row);
    }

    container.replaceChildren(frag);
    syncFreeQuotaUi();
  }

  function refreshLineItemTotals() {
    var container = byId('lineItemsContainer');
    if (!container) {
      return;
    }
    var totals = calc.computeTotals(state.doc);
    var totalEls = container.querySelectorAll('.item-line-total');
    for (var i = 0; i < totalEls.length; i += 1) {
      totalEls[i].textContent = calc.formatMoney(totals.lineTotals[i] || 0, state.doc.currency);
    }
  }

  function renderPreview() {
    var paper = byId('invoicePaper');
    if (paper) {
      preview.renderPaperPreview(paper, state.doc, {
        isPro: state.isPro,
        accent: state.accent,
        logo: state.logo
      });
    }

    var totals = calc.computeTotals(state.doc);
    var totalChip = byId('previewTotalChip');
    if (totalChip) {
      totalChip.textContent = calc.formatMoney(totals.grandTotal, state.doc.currency);
    }
  }

  function onDraftChanged() {
    store.saveDraft(state.doc);
    renderPreview();
  }

  function renderClientSelectOptions() {
    var select = byId('selectSavedClient');
    if (!select) {
      return;
    }
    var frag = document.createDocumentFragment();
    var defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = i18n.t('savedClientDefault');
    frag.appendChild(defaultOpt);

    for (var i = 0; i < state.clients.length; i += 1) {
      var cli = state.clients[i];
      var opt = document.createElement('option');
      opt.value = cli.id;
      opt.textContent = cli.name + (cli.email ? ' (' + cli.email + ')' : '');
      frag.appendChild(opt);
    }
    select.replaceChildren(frag);
    select.value = '';
  }

  function syncBrandingControls() {
    var accents = ['navy', 'emerald', 'slate'];
    var idMap = {
      navy: 'btnAccentNavy',
      emerald: 'btnAccentEmerald',
      slate: 'btnAccentSlate'
    };

    for (var i = 0; i < accents.length; i += 1) {
      var id = accents[i];
      var btn = byId(idMap[id]);
      if (btn) {
        var active = (state.isPro ? state.accent : 'navy') === id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    var logoStatus = byId('logoFileName');
    var btnRemove = byId('btnRemoveLogo');
    var hasLogo = state.isPro && Boolean(state.logo);
    if (logoStatus) {
      logoStatus.textContent = hasLogo ? i18n.t('logoUploaded') : i18n.t('logoNone');
    }
    if (btnRemove) {
      btnRemove.hidden = !hasLogo;
    }
  }

  function syncProUi() {
    var licState = gumroad.getLicenseState();
    state.isPro = licState.active;

    var badge = byId('proStatusBadge');
    if (badge) {
      badge.textContent = state.isPro ? i18n.t('badgePro') : i18n.t('badgeFree');
      badge.classList.toggle('is-pro', state.isPro);
    }

    var btnOpenPro = byId('btnOpenPro');
    if (btnOpenPro) {
      btnOpenPro.textContent = state.isPro ? i18n.t('btnManagePro') : i18n.t('btnUpgradePro');
      btnOpenPro.classList.toggle('is-pro-active', state.isPro);
    }

    var settingsStatus = byId('settingsLicenseStatus');
    if (settingsStatus) {
      settingsStatus.textContent = state.isPro ? i18n.t('settingsLicensePro') : i18n.t('settingsLicenseFree');
    }

    var proActiveBox = byId('proActiveBox');
    var proKeyForm = byId('proKeyForm');
    if (proActiveBox && proKeyForm) {
      proActiveBox.hidden = !state.isPro;
      proKeyForm.hidden = state.isPro;
      if (state.isPro) {
        var keyText = byId('proActiveKeyText');
        var emailText = byId('proActiveEmailText');
        if (keyText) {
          keyText.textContent = gumroad.maskLicenseKey(licState.licenseKey);
        }
        if (emailText) {
          emailText.textContent = licState.email || '';
          emailText.hidden = !licState.email;
        }
      }
    }

    var brandingRow = byId('proBrandingControls');
    if (brandingRow) {
      brandingRow.classList.toggle('is-locked', !state.isPro);
    }

    syncBrandingControls();
    syncFreeQuotaUi();
    renderPreview();
    if (state.activeTab === 'ledger') {
      renderLedgerView();
    }
  }

  function renderLedgerView() {
    ledgerView.renderLedger(state, {
      onSelectDoc: function (entry) {
        state.doc = JSON.parse(JSON.stringify(entry));
        store.saveDraft(state.doc);
        populateEditorForm();
        switchTab('editor');
        showToast(i18n.t('toastDocLoaded'));
      },
      onToggleStatus: function (entryId) {
        state.ledger = store.toggleLedgerStatus(entryId);
        renderLedgerView();
      },
      onDeleteDoc: function (entryId) {
        state.ledger = store.deleteLedgerEntry(entryId);
        renderLedgerView();
      },
      onLoadClient: function (clientObj) {
        state.doc.clientName = clientObj.name || '';
        state.doc.clientEmail = clientObj.email || '';
        state.doc.clientAddress = clientObj.address || '';
        store.saveDraft(state.doc);
        populateEditorForm();
        switchTab('editor');
        showToast(i18n.t('toastClientLoaded'));
      },
      onDeleteClient: function (clientId) {
        state.clients = store.deleteClient(clientId);
        renderClientSelectOptions();
        renderLedgerView();
      }
    });
  }

  function openDialog(dialogEl) {
    if (!dialogEl) {
      return;
    }
    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    } else {
      dialogEl.setAttribute('open', 'open');
    }
  }

  function closeDialog(dialogEl) {
    if (!dialogEl) {
      return;
    }
    if (typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
    } else {
      dialogEl.removeAttribute('open');
    }
  }

  function attachBackdropDismiss(dialogEl) {
    if (!dialogEl) {
      return;
    }
    dialogEl.addEventListener('click', function (ev) {
      if (ev.target !== dialogEl) {
        return;
      }
      var rect = dialogEl.getBoundingClientRect();
      var inside = ev.clientX >= rect.left && ev.clientX <= rect.right &&
        ev.clientY >= rect.top && ev.clientY <= rect.bottom;
      if (!inside) {
        closeDialog(dialogEl);
      }
    });
  }

  function requireProOrPrompt() {
    if (state.isPro) {
      return true;
    }
    showToast(i18n.t('toastProRequired'));
    openProModal();
    return false;
  }

  function openProModal() {
    var feedback = byId('licenseFeedback');
    if (feedback) {
      feedback.textContent = '';
      feedback.className = 'license-feedback';
    }
    openDialog(byId('dialogPro'));
    if (!state.isPro) {
      var input = byId('inputLicenseKey');
      if (input) {
        setTimeout(function () {
          input.focus();
        }, 50);
      }
    }
  }

  function openSettingsModal() {
    var seqInput = byId('inputNextSeq');
    if (seqInput) {
      seqInput.value = String(store.getNextSequence());
    }
    var confirmGroup = byId('resetConfirmGroup');
    var resetBtn = byId('btnResetAllData');
    if (confirmGroup) { confirmGroup.hidden = true; }
    if (resetBtn) { resetBtn.hidden = false; }

    syncSettingsThemeButtons();
    syncSettingsLangButtons();
    openDialog(byId('dialogSettings'));
  }

  function handleActivateLicense() {
    if (state.verifyingLicense) {
      return;
    }
    var input = byId('inputLicenseKey');
    var btn = byId('btnActivateLicense');
    var feedback = byId('licenseFeedback');
    var key = input ? input.value.trim() : '';

    if (!key) {
      if (feedback) {
        feedback.textContent = i18n.t('licenseErrEmpty');
        feedback.className = 'license-feedback is-error';
      }
      return;
    }

    state.verifyingLicense = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = i18n.t('btnActivating');
    }
    if (feedback) {
      feedback.textContent = '';
      feedback.className = 'license-feedback';
    }

    gumroad.verifyLicenseKey(key).then(function (res) {
      state.verifyingLicense = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = i18n.t('btnActivateLicense');
      }

      if (res.ok) {
        if (input) {
          input.value = '';
        }
        syncProUi();
        if (feedback) {
          feedback.textContent = i18n.t('licenseSuccess');
          feedback.className = 'license-feedback is-success';
        }
        showToast(i18n.t('licenseSuccess'));
      } else {
        var msgKey = 'licenseErrInvalid';
        if (res.reason === 'refunded') {
          msgKey = 'licenseErrRefunded';
        } else if (res.reason === 'network') {
          msgKey = 'licenseErrNetwork';
        }
        if (feedback) {
          feedback.textContent = i18n.t(msgKey);
          feedback.className = 'license-feedback is-error';
        }
      }
    });
  }

  function handleLogoFileSelection(file) {
    if (!file) {
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast(i18n.t('toastLogoError'), true);
      return;
    }

    var reader = new FileReader();
    reader.addEventListener('load', function () {
      var result = typeof reader.result === 'string' ? reader.result : '';
      if (!result || result.indexOf('data:image/') !== 0) {
        showToast(i18n.t('toastLogoError'), true);
        return;
      }

      // Downscale raster images so localStorage stays lean and PDF crisp
      var img = new Image();
      img.addEventListener('load', function () {
        var maxW = 360;
        var maxH = 140;
        var scale = Math.min(1, maxW / img.width, maxH / img.height);
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          var compressed = canvas.toDataURL('image/png');
          if (store.saveLogo(compressed)) {
            state.logo = compressed;
            syncBrandingControls();
            renderPreview();
            showToast(i18n.t('toastLogoUpdated'));
          } else {
            showToast(i18n.t('toastLogoError'), true);
          }
        }
      });
      img.addEventListener('error', function () {
        showToast(i18n.t('toastLogoError'), true);
      });
      img.src = result;
    });
    reader.addEventListener('error', function () {
      showToast(i18n.t('toastLogoError'), true);
    });
    reader.readAsDataURL(file);
  }

  function handleExportCsv() {
    if (!requireProOrPrompt()) {
      return;
    }
    if (!state.ledger || state.ledger.length === 0) {
      showToast(i18n.t('toastCsvEmpty'), true);
      return;
    }
    var csvText = calc.exportLedgerToCsv(state.ledger);
    var blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'invoicesnap-ledger-' + calc.getTodayIsoDate() + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast(i18n.t('toastCsvExported'));
  }

  function applyLanguageChange(lang) {
    i18n.setLang(lang);
    i18n.applyDomTranslations(document);
    syncSettingsLangButtons();
    syncProUi();
    renderLineItemRows();
    renderClientSelectOptions();
    renderPreview();
    if (state.activeTab === 'ledger') {
      renderLedgerView();
    }
  }

  function bindEvents() {
    // Tabs
    var tabEditor = byId('tabBtnEditor');
    var tabLedger = byId('tabBtnLedger');
    if (tabEditor) {
      tabEditor.addEventListener('click', function () { switchTab('editor'); });
    }
    if (tabLedger) {
      tabLedger.addEventListener('click', function () { switchTab('ledger'); });
    }

    // Header actions
    var btnLangToggle = byId('btnLangToggle');
    if (btnLangToggle) {
      btnLangToggle.addEventListener('click', function () {
        applyLanguageChange(i18n.getLang() === 'en' ? 'tr' : 'en');
      });
    }
    var btnThemeToggle = byId('btnThemeToggle');
    if (btnThemeToggle) {
      btnThemeToggle.addEventListener('click', function () { cycleTheme(); });
    }
    var btnOpenPro = byId('btnOpenPro');
    if (btnOpenPro) {
      btnOpenPro.addEventListener('click', function () { openProModal(); });
    }
    var btnOpenSettings = byId('btnOpenSettings');
    if (btnOpenSettings) {
      btnOpenSettings.addEventListener('click', function () { openSettingsModal(); });
    }

    // Document type toggle
    var btnTypeInvoice = byId('btnTypeInvoice');
    var btnTypeQuote = byId('btnTypeQuote');
    if (btnTypeInvoice) {
      btnTypeInvoice.addEventListener('click', function () {
        state.doc.documentType = 'invoice';
        if (state.doc.invoiceNumber && state.doc.invoiceNumber.indexOf('QUO-') === 0) {
          state.doc.invoiceNumber = state.doc.invoiceNumber.replace(/^QUO-/, 'INV-');
          var numEl = byId('inputInvoiceNumber');
          if (numEl) { numEl.value = state.doc.invoiceNumber; }
        }
        syncDocTypeButtons();
        onDraftChanged();
      });
    }
    if (btnTypeQuote) {
      btnTypeQuote.addEventListener('click', function () {
        state.doc.documentType = 'quote';
        if (state.doc.invoiceNumber && state.doc.invoiceNumber.indexOf('INV-') === 0) {
          state.doc.invoiceNumber = state.doc.invoiceNumber.replace(/^INV-/, 'QUO-');
          var numEl = byId('inputInvoiceNumber');
          if (numEl) { numEl.value = state.doc.invoiceNumber; }
        }
        syncDocTypeButtons();
        onDraftChanged();
      });
    }

    // Toolbar actions
    var btnLoadSample = byId('btnLoadSample');
    if (btnLoadSample) {
      btnLoadSample.addEventListener('click', function () {
        state.doc = store.createSampleDocument(i18n.getLang());
        store.saveDraft(state.doc);
        populateEditorForm();
        showToast(i18n.t('toastSampleLoaded'));
      });
    }

    var btnNewDoc = byId('btnNewDocument');
    if (btnNewDoc) {
      btnNewDoc.addEventListener('click', function () {
        var nextType = state.doc ? state.doc.documentType : 'invoice';
        var curr = state.doc ? state.doc.currency : 'USD';
        state.doc = store.createBlankDocument(nextType, { consumeSeq: true, currency: curr });
        store.saveDraft(state.doc);
        populateEditorForm();
        showToast(i18n.t('toastNewDoc'));
      });
    }

    var btnSaveToLedger = byId('btnSaveToLedger');
    if (btnSaveToLedger) {
      btnSaveToLedger.addEventListener('click', function () {
        if (!requireProOrPrompt()) {
          return;
        }
        var res = store.upsertLedgerEntry(state.doc);
        state.doc.id = res.entry.id;
        state.ledger = res.list;
        store.saveDraft(state.doc);
        showToast(i18n.t('toastSavedLedger'));
      });
    }

    var btnPrintPdf = byId('btnPrintPdf');
    if (btnPrintPdf) {
      btnPrintPdf.addEventListener('click', function () {
        if (!state.isPro) {
          if (getFreeExportsRemaining() <= 0) {
            showToast(i18n.t('toastFreeExportLimit'), true);
            openProModal();
            return;
          }
          incrementFreeExportsUsed();
          syncFreeQuotaUi();
        }
        var prevTitle = document.title;
        var docCode = (state.doc.invoiceNumber || 'InvoiceSnap').replace(/[^a-zA-Z0-9_-]/g, '_');
        document.title = docCode;
        window.print();
        setTimeout(function () {
          document.title = prevTitle;
        }, 500);
      });
    }

    // Standard form fields
    var textFields = [
      ['inputInvoiceNumber', 'invoiceNumber'],
      ['inputIssueDate', 'issueDate'],
      ['inputDueDate', 'dueDate'],
      ['inputBizName', 'bizName'],
      ['inputBizEmail', 'bizEmail'],
      ['inputBizTaxId', 'bizTaxId'],
      ['inputBizAddress', 'bizAddress'],
      ['inputBizPayment', 'bizPayment'],
      ['inputClientName', 'clientName'],
      ['inputClientEmail', 'clientEmail'],
      ['inputClientAddress', 'clientAddress'],
      ['inputNotes', 'notes']
    ];

    for (var i = 0; i < textFields.length; i += 1) {
      (function (elId, prop) {
        var inputEl = byId(elId);
        if (inputEl) {
          inputEl.addEventListener('input', function (ev) {
            state.doc[prop] = ev.target.value;
            onDraftChanged();
          });
        }
      })(textFields[i][0], textFields[i][1]);
    }

    var selectCurrency = byId('selectCurrency');
    if (selectCurrency) {
      selectCurrency.addEventListener('change', function (ev) {
        state.doc.currency = ev.target.value;
        refreshLineItemTotals();
        onDraftChanged();
      });
    }

    var inputTax = byId('inputTaxRate');
    if (inputTax) {
      inputTax.addEventListener('input', function (ev) {
        state.doc.taxRate = calc.clampPercent(ev.target.value);
        onDraftChanged();
      });
    }

    var inputDiscount = byId('inputDiscountRate');
    if (inputDiscount) {
      inputDiscount.addEventListener('input', function (ev) {
        state.doc.discountRate = calc.clampPercent(ev.target.value);
        onDraftChanged();
      });
    }

    // Add line item
    var btnAddItem = byId('btnAddLineItem');
    if (btnAddItem) {
      btnAddItem.addEventListener('click', function () {
        if (!state.isPro && state.doc.items.length >= FREE_MAX_LINE_ITEMS) {
          showToast(i18n.t('toastFreeItemLimit'), true);
          openProModal();
          return;
        }
        state.doc.items.push({
          id: store.createId('item'),
          description: '',
          qty: 1,
          rate: 0
        });
        renderLineItemRows();
        onDraftChanged();
      });
    }

    // Pro Branding: Logo & Accents
    var btnUploadLogo = byId('btnUploadLogo');
    var inputLogoFile = byId('inputLogoFile');
    var btnRemoveLogo = byId('btnRemoveLogo');

    if (btnUploadLogo && inputLogoFile) {
      btnUploadLogo.addEventListener('click', function () {
        if (!requireProOrPrompt()) {
          return;
        }
        inputLogoFile.value = '';
        inputLogoFile.click();
      });
      inputLogoFile.addEventListener('change', function (ev) {
        var file = ev.target.files && ev.target.files[0];
        if (file) {
          handleLogoFileSelection(file);
        }
      });
    }

    if (btnRemoveLogo) {
      btnRemoveLogo.addEventListener('click', function () {
        state.logo = '';
        store.saveLogo('');
        syncBrandingControls();
        renderPreview();
        showToast(i18n.t('toastLogoRemoved'));
      });
    }

    var accentBindings = [
      ['btnAccentNavy', 'navy'],
      ['btnAccentEmerald', 'emerald'],
      ['btnAccentSlate', 'slate']
    ];
    for (var a = 0; a < accentBindings.length; a += 1) {
      (function (btnId, accentKey) {
        var btn = byId(btnId);
        if (btn) {
          btn.addEventListener('click', function () {
            if (!requireProOrPrompt()) {
              return;
            }
            state.accent = store.saveAccent(accentKey);
            syncBrandingControls();
            renderPreview();
          });
        }
      })(accentBindings[a][0], accentBindings[a][1]);
    }

    // Client Directory quick actions inside Editor
    var btnSaveClient = byId('btnSaveClient');
    if (btnSaveClient) {
      btnSaveClient.addEventListener('click', function () {
        if (!requireProOrPrompt()) {
          return;
        }
        var res = store.upsertClient(state.doc);
        if (!res.ok) {
          showToast(i18n.t('toastClientEmpty'), true);
          return;
        }
        state.clients = res.list;
        renderClientSelectOptions();
        showToast(i18n.t('toastClientSaved'));
      });
    }

    var selectSavedClient = byId('selectSavedClient');
    if (selectSavedClient) {
      selectSavedClient.addEventListener('change', function (ev) {
        var chosenId = ev.target.value;
        if (!chosenId) {
          return;
        }
        if (!requireProOrPrompt()) {
          ev.target.value = '';
          return;
        }
        for (var c = 0; c < state.clients.length; c += 1) {
          if (state.clients[c].id === chosenId) {
            state.doc.clientName = state.clients[c].name || '';
            state.doc.clientEmail = state.clients[c].email || '';
            state.doc.clientAddress = state.clients[c].address || '';
            store.saveDraft(state.doc);
            populateEditorForm();
            showToast(i18n.t('toastClientLoaded'));
            break;
          }
        }
      });
    }

    // Ledger panel controls
    var btnLedgerUnlock = byId('btnLedgerUnlock');
    if (btnLedgerUnlock) {
      btnLedgerUnlock.addEventListener('click', function () { openProModal(); });
    }

    var filterBindings = [
      ['filterAll', 'all'],
      ['filterPaid', 'paid'],
      ['filterPending', 'pending'],
      ['filterOverdue', 'overdue']
    ];
    for (var f = 0; f < filterBindings.length; f += 1) {
      (function (btnId, filterKey) {
        var btn = byId(btnId);
        if (btn) {
          btn.addEventListener('click', function () {
            state.ledgerFilter = filterKey;
            renderLedgerView();
          });
        }
      })(filterBindings[f][0], filterBindings[f][1]);
    }

    var btnExportCsv = byId('btnExportCsv');
    if (btnExportCsv) {
      btnExportCsv.addEventListener('click', function () { handleExportCsv(); });
    }

    // Settings dialog
    var dialogSettings = byId('dialogSettings');
    attachBackdropDismiss(dialogSettings);
    var btnCloseSettings = byId('btnCloseSettings');
    if (btnCloseSettings) {
      btnCloseSettings.addEventListener('click', function () { closeDialog(dialogSettings); });
    }

    var btnThemeLight = byId('btnThemeLight');
    var btnThemeDark = byId('btnThemeDark');
    var btnThemeSystem = byId('btnThemeSystem');
    if (btnThemeLight) { btnThemeLight.addEventListener('click', function () { applyTheme('light'); }); }
    if (btnThemeDark) { btnThemeDark.addEventListener('click', function () { applyTheme('dark'); }); }
    if (btnThemeSystem) { btnThemeSystem.addEventListener('click', function () { applyTheme('system'); }); }

    var btnLangEn = byId('btnLangEn');
    var btnLangTr = byId('btnLangTr');
    if (btnLangEn) { btnLangEn.addEventListener('click', function () { applyLanguageChange('en'); }); }
    if (btnLangTr) { btnLangTr.addEventListener('click', function () { applyLanguageChange('tr'); }); }

    var btnSaveSeq = byId('btnSaveSeq');
    if (btnSaveSeq) {
      btnSaveSeq.addEventListener('click', function () {
        var seqEl = byId('inputNextSeq');
        if (seqEl) {
          var updated = store.setNextSequence(seqEl.value);
          seqEl.value = String(updated);
          showToast(i18n.t('toastSeqUpdated'));
        }
      });
    }

    var btnSettingsManagePro = byId('btnSettingsManagePro');
    if (btnSettingsManagePro) {
      btnSettingsManagePro.addEventListener('click', function () {
        closeDialog(dialogSettings);
        openProModal();
      });
    }

    var btnResetAllData = byId('btnResetAllData');
    var resetConfirmGroup = byId('resetConfirmGroup');
    var btnConfirmReset = byId('btnConfirmReset');
    var btnCancelReset = byId('btnCancelReset');
    if (btnResetAllData && resetConfirmGroup) {
      btnResetAllData.addEventListener('click', function () {
        btnResetAllData.hidden = true;
        resetConfirmGroup.hidden = false;
      });
    }
    if (btnCancelReset && btnResetAllData && resetConfirmGroup) {
      btnCancelReset.addEventListener('click', function () {
        resetConfirmGroup.hidden = true;
        btnResetAllData.hidden = false;
      });
    }
    if (btnConfirmReset && btnResetAllData && resetConfirmGroup) {
      btnConfirmReset.addEventListener('click', function () {
        store.resetAllData(true);
        state.doc = store.createBlankDocument('invoice', { consumeSeq: false });
        state.ledger = [];
        state.clients = [];
        state.accent = 'navy';
        state.logo = '';
        store.saveDraft(state.doc);
        populateEditorForm();
        syncBrandingControls();
        renderLedgerView();
        resetConfirmGroup.hidden = true;
        btnResetAllData.hidden = false;
        closeDialog(dialogSettings);
        showToast(i18n.t('toastDataReset'));
      });
    }

    // Pro dialog
    var dialogPro = byId('dialogPro');
    attachBackdropDismiss(dialogPro);
    var btnClosePro = byId('btnClosePro');
    if (btnClosePro) {
      btnClosePro.addEventListener('click', function () { closeDialog(dialogPro); });
    }

    var linkCheckout = byId('linkGumroadCheckout');
    if (linkCheckout && cfg.gumroad && cfg.gumroad.checkoutUrl) {
      linkCheckout.href = cfg.gumroad.checkoutUrl;
    }

    var btnActivate = byId('btnActivateLicense');
    var inputLicenseKey = byId('inputLicenseKey');
    if (btnActivate) {
      btnActivate.addEventListener('click', function () { handleActivateLicense(); });
    }
    if (inputLicenseKey) {
      inputLicenseKey.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          handleActivateLicense();
        }
      });
    }

    var btnDeactivate = byId('btnDeactivateLicense');
    if (btnDeactivate) {
      btnDeactivate.addEventListener('click', function () {
        gumroad.clearLicenseState();
        syncProUi();
        showToast(i18n.t('toastLicenseDeactivated'));
      });
    }

    // Listen to OS theme changes when set to system
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', function () {
          if (state.themePref === 'system') {
            applyTheme('system');
          }
        });
      }
    }
  }

  function init() {
    state.themePref = document.documentElement.getAttribute('data-theme-pref') || 'system';
    i18n.initLang();
    state.doc = store.loadDraft();
    state.ledger = store.loadLedger();
    state.clients = store.loadClients();
    state.accent = store.loadAccent();
    state.logo = store.loadLogo();

    i18n.applyDomTranslations(document);
    syncSettingsThemeButtons();
    syncSettingsLangButtons();
    bindEvents();
    syncProUi();
    populateEditorForm();
    switchTab('editor');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})();
