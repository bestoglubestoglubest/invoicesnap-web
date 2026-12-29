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

  function renderLedger(state, handlers) {
    var calc = root.InvoiceSnapCalc;
    var i18n = root.InvoiceSnapI18n;
    var t = i18n.t;

    var proGate = document.getElementById('ledgerProGate');
    var workspace = document.getElementById('ledgerWorkspace');
    if (!proGate || !workspace) {
      return;
    }

    if (!state.isPro) {
      proGate.hidden = false;
      workspace.hidden = true;
      return;
    }

    proGate.hidden = true;
    workspace.hidden = false;

    var entries = Array.isArray(state.ledger) ? state.ledger : [];
    var activeFilter = state.ledgerFilter || 'all';
    var today = calc.getTodayIsoDate();
    var kpis = calc.computeLedgerKpis(entries, today);
    var curr = kpis.primaryCurrency || 'USD';

    var elTotal = document.getElementById('kpiTotalBilled');
    var elTotalCount = document.getElementById('kpiTotalCount');
    var elCollected = document.getElementById('kpiCollected');
    var elCollectedCount = document.getElementById('kpiCollectedCount');
    var elPending = document.getElementById('kpiPending');
    var elPendingCount = document.getElementById('kpiPendingCount');
    var elOverdue = document.getElementById('kpiOverdue');
    var elOverdueCount = document.getElementById('kpiOverdueCount');

    if (elTotal) { elTotal.textContent = calc.formatMoney(kpis.totalBilled, curr); }
    if (elTotalCount) { elTotalCount.textContent = kpis.counts.total + ' ' + t('kpiDocsSuffix'); }
    if (elCollected) { elCollected.textContent = calc.formatMoney(kpis.collected, curr); }
    if (elCollectedCount) { elCollectedCount.textContent = kpis.counts.paid + ' ' + t('kpiDocsSuffix'); }
    if (elPending) { elPending.textContent = calc.formatMoney(kpis.pending, curr); }
    if (elPendingCount) { elPendingCount.textContent = kpis.counts.pending + ' ' + t('kpiDocsSuffix'); }
    if (elOverdue) { elOverdue.textContent = calc.formatMoney(kpis.overdue, curr); }
    if (elOverdueCount) { elOverdueCount.textContent = kpis.counts.overdue + ' ' + t('kpiDocsSuffix'); }

    // Filter pills active state
    var filterMap = {
      all: document.getElementById('filterAll'),
      paid: document.getElementById('filterPaid'),
      pending: document.getElementById('filterPending'),
      overdue: document.getElementById('filterOverdue')
    };
    var filterKeys = Object.keys(filterMap);
    for (var f = 0; f < filterKeys.length; f += 1) {
      var fk = filterKeys[f];
      var fBtn = filterMap[fk];
      if (fBtn) {
        var isSelected = fk === activeFilter;
        fBtn.classList.toggle('is-active', isSelected);
        fBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      }
    }

    // Filter entries
    var filtered = entries.filter(function (entry) {
      if (activeFilter === 'all') {
        return true;
      }
      return calc.resolvePaymentStatus(entry, today) === activeFilter;
    });

    var tbody = document.getElementById('ledgerTableBody');
    var emptyEl = document.getElementById('ledgerEmptyState');
    if (tbody) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < filtered.length; i += 1) {
        var entry = filtered[i];
        var resolvedStatus = calc.resolvePaymentStatus(entry, today);
        var totals = calc.computeTotals(entry);
        var tr = el('tr', 'ledger-row');
        tr.setAttribute('tabindex', '0');

        (function (currentEntry) {
          tr.addEventListener('click', function () {
            if (handlers && handlers.onSelectDoc) {
              handlers.onSelectDoc(currentEntry);
            }
          });
          tr.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              if (handlers && handlers.onSelectDoc) {
                handlers.onSelectDoc(currentEntry);
              }
            }
          });
        })(entry);

        var numTd = el('td', 'td-doc-num');
        numTd.appendChild(el('span', 'doc-num-text', entry.invoiceNumber || '—'));
        var typeTag = el('span', 'doc-type-mini', entry.documentType === 'quote' ? t('docTypeQuote') : t('docTypeInvoice'));
        numTd.appendChild(typeTag);
        tr.appendChild(numTd);

        tr.appendChild(el('td', 'td-client', entry.clientName || '—'));
        tr.appendChild(el('td', 'td-date', entry.issueDate || '—'));
        tr.appendChild(el('td', 'td-date', entry.dueDate || '—'));
        tr.appendChild(el('td', 'td-amount', calc.formatMoney(totals.grandTotal, entry.currency)));

        var statusTd = el('td', 'td-status');
        var statusLabel = resolvedStatus === 'paid'
          ? t('statusPaid')
          : (resolvedStatus === 'overdue' ? t('statusOverdue') : t('statusPending'));
        statusTd.appendChild(el('span', 'status-pill status-' + resolvedStatus, statusLabel));
        tr.appendChild(statusTd);

        var actionsTd = el('td', 'td-actions');
        var actionsWrap = el('div', 'row-actions');

        var toggleBtn = el(
          'button',
          'btn btn-xs btn-ghost',
          resolvedStatus === 'paid' ? t('actionMarkPending') : t('actionMarkPaid')
        );
        toggleBtn.type = 'button';
        (function (entryId) {
          toggleBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (handlers && handlers.onToggleStatus) {
              handlers.onToggleStatus(entryId);
            }
          });
        })(entry.id);

        var delBtn = el('button', 'btn btn-xs btn-danger-ghost', t('actionDelete'));
        delBtn.type = 'button';
        (function (entryId) {
          delBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (handlers && handlers.onDeleteDoc) {
              handlers.onDeleteDoc(entryId);
            }
          });
        })(entry.id);

        actionsWrap.appendChild(toggleBtn);
        actionsWrap.appendChild(delBtn);
        actionsTd.appendChild(actionsWrap);
        tr.appendChild(actionsTd);

        frag.appendChild(tr);
      }
      tbody.replaceChildren(frag);
    }

    if (emptyEl) {
      if (filtered.length === 0) {
        emptyEl.hidden = false;
        emptyEl.textContent = entries.length === 0 ? t('ledgerEmpty') : t('ledgerFilterEmpty');
      } else {
        emptyEl.hidden = true;
      }
    }

    // Client directory
    renderClientDirectory(state.clients, handlers);
  }

  function renderClientDirectory(clients, handlers) {
    var i18n = root.InvoiceSnapI18n;
    var t = i18n.t;
    var listEl = document.getElementById('clientDirectoryList');
    var emptyEl = document.getElementById('clientDirectoryEmpty');
    if (!listEl || !emptyEl) {
      return;
    }

    var list = Array.isArray(clients) ? clients : [];
    if (list.length === 0) {
      listEl.replaceChildren();
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < list.length; i += 1) {
      var cli = list[i];
      var card = el('div', 'client-card');

      var info = el('div', 'client-card-info');
      info.appendChild(el('div', 'client-card-name', cli.name || '—'));
      if (cli.email) {
        info.appendChild(el('div', 'client-card-sub', cli.email));
      }
      if (cli.address) {
        info.appendChild(el('div', 'client-card-addr', cli.address.replace(/\n/g, ', ')));
      }

      var btns = el('div', 'client-card-actions');
      var loadBtn = el('button', 'btn btn-xs btn-secondary', t('btnLoadClient'));
      loadBtn.type = 'button';
      (function (clientObj) {
        loadBtn.addEventListener('click', function () {
          if (handlers && handlers.onLoadClient) {
            handlers.onLoadClient(clientObj);
          }
        });
      })(cli);

      var delBtn = el('button', 'btn btn-xs btn-danger-ghost', t('actionDelete'));
      delBtn.type = 'button';
      (function (clientId) {
        delBtn.addEventListener('click', function () {
          if (handlers && handlers.onDeleteClient) {
            handlers.onDeleteClient(clientId);
          }
        });
      })(cli.id);

      btns.appendChild(loadBtn);
      btns.appendChild(delBtn);

      card.appendChild(info);
      card.appendChild(btns);
      frag.appendChild(card);
    }

    listEl.replaceChildren(frag);
  }

  var api = Object.freeze({
    renderLedger: renderLedger,
    renderClientDirectory: renderClientDirectory
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapLedger = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
