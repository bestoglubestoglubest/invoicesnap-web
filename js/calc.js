'use strict';

(function (root) {
  var CURRENCIES = Object.freeze({
    USD: Object.freeze({ code: 'USD', symbol: '$', label: 'USD $' }),
    EUR: Object.freeze({ code: 'EUR', symbol: '€', label: 'EUR €' }),
    GBP: Object.freeze({ code: 'GBP', symbol: '£', label: 'GBP £' }),
    TRY: Object.freeze({ code: 'TRY', symbol: '₺', label: 'TRY ₺' })
  });

  function toFiniteNumber(value) {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : 0;
    }
    if (typeof value === 'string') {
      var trimmed = value.trim().replace(/,/g, '.');
      if (!trimmed) {
        return 0;
      }
      var parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }

  function round2(value) {
    var num = toFiniteNumber(value);
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function clampNonNegative(value) {
    var num = toFiniteNumber(value);
    return num < 0 ? 0 : num;
  }

  function clampPercent(value) {
    var num = toFiniteNumber(value);
    if (num < 0) {
      return 0;
    }
    if (num > 100) {
      return 100;
    }
    return num;
  }

  function getCurrencyMeta(code) {
    var key = typeof code === 'string' ? code.toUpperCase() : 'USD';
    return CURRENCIES[key] || CURRENCIES.USD;
  }

  function formatMoney(amount, currencyCode) {
    var meta = getCurrencyMeta(currencyCode);
    var num = round2(amount);
    var isNegative = num < 0;
    var abs = Math.abs(num);
    var formatted = abs.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return (isNegative ? '-' : '') + meta.symbol + formatted;
  }

  function computeLineTotal(item) {
    if (!item) {
      return 0;
    }
    var qty = clampNonNegative(item.qty);
    var rate = clampNonNegative(item.rate);
    return round2(qty * rate);
  }

  function computeTotals(doc) {
    var items = doc && Array.isArray(doc.items) ? doc.items : [];
    var lineTotals = [];
    var subtotalRaw = 0;

    for (var i = 0; i < items.length; i += 1) {
      var lineTotal = computeLineTotal(items[i]);
      lineTotals.push(lineTotal);
      subtotalRaw += lineTotal;
    }

    var subtotal = round2(subtotalRaw);
    var discountRate = clampPercent(doc ? doc.discountRate : 0);
    var discountAmount = round2(subtotal * (discountRate / 100));
    var taxableAmount = round2(Math.max(0, subtotal - discountAmount));
    var taxRate = clampPercent(doc ? doc.taxRate : 0);
    var taxAmount = round2(taxableAmount * (taxRate / 100));
    var grandTotal = round2(taxableAmount + taxAmount);

    return {
      lineTotals: lineTotals,
      subtotal: subtotal,
      discountRate: discountRate,
      discountAmount: discountAmount,
      taxableAmount: taxableAmount,
      taxRate: taxRate,
      taxAmount: taxAmount,
      grandTotal: grandTotal
    };
  }

  function getTodayIsoDate(nowDate) {
    var d = nowDate instanceof Date ? nowDate : new Date();
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function addDaysIso(isoDate, days) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
    var base = match
      ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
      : new Date();
    base.setDate(base.getDate() + (Number(days) || 0));
    return getTodayIsoDate(base);
  }

  function isValidIsoDate(str) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(str || ''));
  }

  function resolvePaymentStatus(entry, todayIso) {
    if (!entry) {
      return 'pending';
    }
    if (entry.status === 'paid') {
      return 'paid';
    }
    var today = isValidIsoDate(todayIso) ? todayIso : getTodayIsoDate();
    if (isValidIsoDate(entry.dueDate) && entry.dueDate < today) {
      return 'overdue';
    }
    return 'pending';
  }

  function computeLedgerKpis(entries, todayIso) {
    var list = Array.isArray(entries) ? entries : [];
    var today = isValidIsoDate(todayIso) ? todayIso : getTodayIsoDate();
    var totalBilled = 0;
    var collected = 0;
    var pending = 0;
    var overdue = 0;
    var counts = { total: 0, paid: 0, pending: 0, overdue: 0 };
    var byCurrency = {};

    for (var i = 0; i < list.length; i += 1) {
      var item = list[i];
      if (!item) {
        continue;
      }
      var amount = typeof item.grandTotal === 'number'
        ? round2(item.grandTotal)
        : computeTotals(item).grandTotal;
      var status = resolvePaymentStatus(item, today);
      var curr = getCurrencyMeta(item.currency).code;

      if (!byCurrency[curr]) {
        byCurrency[curr] = { totalBilled: 0, collected: 0, pending: 0, overdue: 0 };
      }

      counts.total += 1;
      totalBilled = round2(totalBilled + amount);
      byCurrency[curr].totalBilled = round2(byCurrency[curr].totalBilled + amount);

      if (status === 'paid') {
        counts.paid += 1;
        collected = round2(collected + amount);
        byCurrency[curr].collected = round2(byCurrency[curr].collected + amount);
      } else if (status === 'overdue') {
        counts.overdue += 1;
        overdue = round2(overdue + amount);
        byCurrency[curr].overdue = round2(byCurrency[curr].overdue + amount);
      } else {
        counts.pending += 1;
        pending = round2(pending + amount);
        byCurrency[curr].pending = round2(byCurrency[curr].pending + amount);
      }
    }

    var currencyKeys = Object.keys(byCurrency);
    var primaryCurrency = currencyKeys.length > 0 ? currencyKeys[0] : 'USD';
    var isMultiCurrency = currencyKeys.length > 1;

    return {
      totalBilled: totalBilled,
      collected: collected,
      pending: pending,
      overdue: overdue,
      counts: counts,
      byCurrency: byCurrency,
      primaryCurrency: primaryCurrency,
      isMultiCurrency: isMultiCurrency
    };
  }

  function sanitizeCsvCell(value) {
    var str = value === null || value === undefined ? '' : String(value);
    var normalized = str.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    var firstChar = normalized.charAt(0);
    var trimmedFirst = normalized.replace(/^[ \t]+/, '').charAt(0);
    var dangerous = firstChar === '=' || firstChar === '+' || firstChar === '-' || firstChar === '@' || firstChar === '\t' || firstChar === '\n' ||
      trimmedFirst === '=' || trimmedFirst === '+' || trimmedFirst === '-' || trimmedFirst === '@';

    if (dangerous) {
      normalized = "'" + normalized;
    }

    var needsQuotes = /[",\n]/.test(normalized);
    if (needsQuotes) {
      return '"' + normalized.replace(/"/g, '""') + '"';
    }
    return normalized;
  }

  function exportLedgerToCsv(entries, todayIso, options) {
    var opts = options || {};
    var includeBom = opts.includeBom !== false;
    var today = isValidIsoDate(todayIso) ? todayIso : getTodayIsoDate();
    var list = Array.isArray(entries) ? entries : [];

    var headers = [
      'Invoice Number',
      'Document Type',
      'Status',
      'Client Name',
      'Client Email',
      'Issue Date',
      'Due Date',
      'Currency',
      'Subtotal',
      'Discount',
      'Tax',
      'Grand Total',
      'Notes'
    ];

    var rows = [headers.map(sanitizeCsvCell).join(',')];

    for (var i = 0; i < list.length; i += 1) {
      var entry = list[i];
      if (!entry) {
        continue;
      }
      var totals = computeTotals(entry);
      var status = resolvePaymentStatus(entry, today).toUpperCase();
      var docType = entry.documentType === 'quote' ? 'QUOTE' : 'INVOICE';
      var curr = getCurrencyMeta(entry.currency).code;

      var row = [
        entry.invoiceNumber || '',
        docType,
        status,
        entry.clientName || '',
        entry.clientEmail || '',
        entry.issueDate || '',
        entry.dueDate || '',
        curr,
        totals.subtotal.toFixed(2),
        totals.discountAmount.toFixed(2),
        totals.taxAmount.toFixed(2),
        totals.grandTotal.toFixed(2),
        entry.notes || ''
      ];

      rows.push(row.map(sanitizeCsvCell).join(','));
    }

    var csvBody = rows.join('\r\n');
    return includeBom ? '\uFEFF' + csvBody : csvBody;
  }

  var api = Object.freeze({
    CURRENCIES: CURRENCIES,
    toFiniteNumber: toFiniteNumber,
    round2: round2,
    clampNonNegative: clampNonNegative,
    clampPercent: clampPercent,
    getCurrencyMeta: getCurrencyMeta,
    formatMoney: formatMoney,
    computeLineTotal: computeLineTotal,
    computeTotals: computeTotals,
    getTodayIsoDate: getTodayIsoDate,
    addDaysIso: addDaysIso,
    isValidIsoDate: isValidIsoDate,
    resolvePaymentStatus: resolvePaymentStatus,
    computeLedgerKpis: computeLedgerKpis,
    sanitizeCsvCell: sanitizeCsvCell,
    exportLedgerToCsv: exportLedgerToCsv
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapCalc = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
