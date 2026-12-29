'use strict';

(function (root) {
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function appendMultilineText(parent, text) {
    var lines = String(text || '').split('\n');
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i].trim();
      if (!line && i === lines.length - 1) {
        continue;
      }
      parent.appendChild(el('div', 'paper-line', line));
    }
  }

  function getAccentPalette(accentId, isPro) {
    var cfg = root.INVOICESNAP_CONFIG;
    var accents = cfg && cfg.accents ? cfg.accents : {
      navy: { id: 'navy', primary: '#1E3A5F', soft: '#EEF3F9', border: '#C7D6E8' }
    };
    if (!isPro) {
      return accents.navy;
    }
    return accents[accentId] || accents.navy;
  }

  function renderPaperPreview(container, doc, options) {
    if (!container || !doc) {
      return;
    }

    var opts = options || {};
    var isPro = Boolean(opts.isPro);
    var logoDataUrl = isPro && typeof opts.logo === 'string' && opts.logo.indexOf('data:image/') === 0 ? opts.logo : '';
    var palette = getAccentPalette(opts.accent, isPro);
    var calc = root.InvoiceSnapCalc;
    var i18n = root.InvoiceSnapI18n;
    var t = i18n ? i18n.t : function (k) { return k; };
    var totals = calc.computeTotals(doc);
    var isQuote = doc.documentType === 'quote';

    container.style.setProperty('--paper-accent', palette.primary);
    container.style.setProperty('--paper-accent-soft', palette.soft);
    container.style.setProperty('--paper-accent-border', palette.border);

    var frag = document.createDocumentFragment();

    // Top accent bar
    frag.appendChild(el('div', 'paper-top-rule'));

    // Header row: Left (Logo + Business), Right (Document Type + Number + Dates)
    var header = el('div', 'paper-header');

    var brandCol = el('div', 'paper-brand-col');
    if (logoDataUrl) {
      var logoImg = document.createElement('img');
      logoImg.className = 'paper-logo';
      logoImg.src = logoDataUrl;
      logoImg.alt = doc.bizName ? doc.bizName + ' logo' : 'Business logo';
      brandCol.appendChild(logoImg);
    }
    var bizTitle = el('div', 'paper-biz-name', doc.bizName && doc.bizName.trim() ? doc.bizName.trim() : t('previewEmptyBiz'));
    if (!doc.bizName || !doc.bizName.trim()) {
      bizTitle.classList.add('is-placeholder');
    }
    brandCol.appendChild(bizTitle);

    if (doc.bizEmail && doc.bizEmail.trim()) {
      brandCol.appendChild(el('div', 'paper-meta-subtle', doc.bizEmail.trim()));
    }
    if (doc.bizTaxId && doc.bizTaxId.trim()) {
      brandCol.appendChild(el('div', 'paper-meta-subtle', t('previewTaxId') + ': ' + doc.bizTaxId.trim()));
    }

    var docMetaCol = el('div', 'paper-doc-meta');
    docMetaCol.appendChild(el('div', 'paper-doc-badge', isQuote ? t('previewDocQuote') : t('previewDocInvoice')));
    docMetaCol.appendChild(el('div', 'paper-doc-number', doc.invoiceNumber || 'INV-0001'));

    var datesList = el('div', 'paper-dates');
    var issueRow = el('div', 'paper-date-row');
    issueRow.appendChild(el('span', 'paper-date-label', t('previewIssueDate')));
    issueRow.appendChild(el('span', 'paper-date-val', doc.issueDate || '—'));
    datesList.appendChild(issueRow);

    var dueRow = el('div', 'paper-date-row');
    dueRow.appendChild(el('span', 'paper-date-label', isQuote ? t('previewValidUntil') : t('previewDueDate')));
    dueRow.appendChild(el('span', 'paper-date-val', doc.dueDate || '—'));
    datesList.appendChild(dueRow);

    docMetaCol.appendChild(datesList);
    header.appendChild(brandCol);
    header.appendChild(docMetaCol);
    frag.appendChild(header);

    // Parties grid (From & Bill To)
    var parties = el('div', 'paper-parties');

    var fromBox = el('div', 'paper-party-box');
    fromBox.appendChild(el('div', 'paper-section-kicker', t('previewFrom')));
    fromBox.appendChild(el('div', 'paper-party-name', doc.bizName && doc.bizName.trim() ? doc.bizName.trim() : t('previewEmptyBiz')));
    if (doc.bizAddress && doc.bizAddress.trim()) {
      var fromAddr = el('div', 'paper-party-addr');
      appendMultilineText(fromAddr, doc.bizAddress);
      fromBox.appendChild(fromAddr);
    }

    var toBox = el('div', 'paper-party-box');
    toBox.appendChild(el('div', 'paper-section-kicker', t('previewBillTo')));
    var clientTitle = el('div', 'paper-party-name', doc.clientName && doc.clientName.trim() ? doc.clientName.trim() : t('previewEmptyClient'));
    if (!doc.clientName || !doc.clientName.trim()) {
      clientTitle.classList.add('is-placeholder');
    }
    toBox.appendChild(clientTitle);
    if (doc.clientEmail && doc.clientEmail.trim()) {
      toBox.appendChild(el('div', 'paper-party-email', doc.clientEmail.trim()));
    }
    if (doc.clientAddress && doc.clientAddress.trim()) {
      var toAddr = el('div', 'paper-party-addr');
      appendMultilineText(toAddr, doc.clientAddress);
      toBox.appendChild(toAddr);
    }

    parties.appendChild(fromBox);
    parties.appendChild(toBox);
    frag.appendChild(parties);

    // Line items table
    var table = el('table', 'paper-table');
    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    headRow.appendChild(el('th', 'col-desc', t('previewItemDesc')));
    headRow.appendChild(el('th', 'col-num', t('previewItemQty')));
    headRow.appendChild(el('th', 'col-num', t('previewItemRate')));
    headRow.appendChild(el('th', 'col-num', t('previewItemAmount')));
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    var items = Array.isArray(doc.items) ? doc.items : [];
    var hasAnyContent = false;

    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      if (!item) {
        continue;
      }
      var desc = String(item.description || '').trim();
      var qty = calc.clampNonNegative(item.qty);
      var rate = calc.clampNonNegative(item.rate);
      if (desc || rate > 0 || items.length === 1) {
        hasAnyContent = true;
      }
      var tr = document.createElement('tr');
      var descCell = el('td', 'col-desc', desc || '—');
      if (!desc) {
        descCell.classList.add('is-placeholder');
      }
      tr.appendChild(descCell);
      tr.appendChild(el('td', 'col-num', String(qty)));
      tr.appendChild(el('td', 'col-num', calc.formatMoney(rate, doc.currency)));
      tr.appendChild(el('td', 'col-num col-strong', calc.formatMoney(totals.lineTotals[i] || 0, doc.currency)));
      tbody.appendChild(tr);
    }

    if (!hasAnyContent) {
      var emptyRow = document.createElement('tr');
      var emptyTd = el('td', 'paper-empty-cell', t('previewEmptyItems'));
      emptyTd.setAttribute('colspan', '4');
      emptyRow.appendChild(emptyTd);
      tbody.appendChild(emptyRow);
    }

    table.appendChild(tbody);
    frag.appendChild(table);

    // Summary & Totals row
    var summaryWrap = el('div', 'paper-summary-wrap');

    var paymentCol = el('div', 'paper-payment-col');
    if (doc.bizPayment && doc.bizPayment.trim()) {
      paymentCol.appendChild(el('div', 'paper-section-kicker', t('previewPaymentDetails')));
      var payText = el('div', 'paper-payment-text');
      appendMultilineText(payText, doc.bizPayment);
      paymentCol.appendChild(payText);
    }

    var totalsCol = el('div', 'paper-totals-col');

    var subRow = el('div', 'paper-total-row');
    subRow.appendChild(el('span', '', t('previewSubtotal')));
    subRow.appendChild(el('span', 'paper-num', calc.formatMoney(totals.subtotal, doc.currency)));
    totalsCol.appendChild(subRow);

    if (totals.discountRate > 0) {
      var discRow = el('div', 'paper-total-row');
      discRow.appendChild(el('span', '', t('previewDiscount') + ' (' + totals.discountRate + '%)'));
      discRow.appendChild(el('span', 'paper-num', '-' + calc.formatMoney(totals.discountAmount, doc.currency)));
      totalsCol.appendChild(discRow);
    }

    if (totals.taxRate > 0) {
      var taxRow = el('div', 'paper-total-row');
      taxRow.appendChild(el('span', '', t('previewTax') + ' (' + totals.taxRate + '%)'));
      taxRow.appendChild(el('span', 'paper-num', calc.formatMoney(totals.taxAmount, doc.currency)));
      totalsCol.appendChild(taxRow);
    }

    var grandRow = el('div', 'paper-grand-total');
    grandRow.appendChild(el('span', '', isQuote ? t('previewEstimateTotal') : t('previewTotalDue')));
    grandRow.appendChild(el('span', 'paper-num', calc.formatMoney(totals.grandTotal, doc.currency)));
    totalsCol.appendChild(grandRow);

    summaryWrap.appendChild(paymentCol);
    summaryWrap.appendChild(totalsCol);
    frag.appendChild(summaryWrap);

    // Notes footer
    if (doc.notes && doc.notes.trim()) {
      var notesBox = el('div', 'paper-notes');
      notesBox.appendChild(el('div', 'paper-section-kicker', t('previewNotes')));
      var notesBody = el('div', 'paper-notes-body');
      appendMultilineText(notesBody, doc.notes);
      notesBox.appendChild(notesBody);
      frag.appendChild(notesBox);
    }

    // Subtle Free plan footer branding (removed automatically when Pro is active)
    if (!isPro) {
      frag.appendChild(el('div', 'paper-free-footer', t('previewFreeFooter')));
    }

    container.replaceChildren(frag);
  }

  var api = Object.freeze({
    renderPaperPreview: renderPaperPreview,
    getAccentPalette: getAccentPalette
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapPreview = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
