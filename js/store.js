'use strict';

(function (root) {
  function getKeys() {
    if (root.INVOICESNAP_CONFIG && root.INVOICESNAP_CONFIG.storageKeys) {
      return root.INVOICESNAP_CONFIG.storageKeys;
    }
    return {
      theme: 'invoicesnap_theme_v1',
      lang: 'invoicesnap_lang_v1',
      draft: 'invoicesnap_draft_v1',
      profile: 'invoicesnap_profile_v1',
      clients: 'invoicesnap_clients_v1',
      ledger: 'invoicesnap_ledger_v1',
      counter: 'invoicesnap_counter_v1',
      license: 'invoicesnap_license_v1',
      accent: 'invoicesnap_accent_v1',
      logo: 'invoicesnap_logo_v1'
    };
  }

  function safeReadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) {
        return fallback;
      }
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function safeWriteJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function createId(prefix) {
    var rnd = Math.random().toString(36).slice(2, 8);
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + rnd;
  }

  function getNextSequence() {
    var keys = getKeys();
    var raw = safeReadJson(keys.counter, 1001);
    var num = parseInt(raw, 10);
    return Number.isFinite(num) && num >= 1 ? num : 1001;
  }

  function setNextSequence(nextNum) {
    var keys = getKeys();
    var parsed = parseInt(nextNum, 10);
    var safeNum = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1001;
    safeWriteJson(keys.counter, safeNum);
    return safeNum;
  }

  function formatDocNumber(docType, seqNumber) {
    var prefix = docType === 'quote' ? 'QUO' : 'INV';
    var year = new Date().getFullYear();
    return prefix + '-' + year + '-' + String(seqNumber).padStart(4, '0');
  }

  function consumeNextDocNumber(docType) {
    var current = getNextSequence();
    setNextSequence(current + 1);
    return formatDocNumber(docType, current);
  }

  function loadBusinessProfile() {
    var keys = getKeys();
    var saved = safeReadJson(keys.profile, null);
    return {
      bizName: saved && typeof saved.bizName === 'string' ? saved.bizName : '',
      bizEmail: saved && typeof saved.bizEmail === 'string' ? saved.bizEmail : '',
      bizTaxId: saved && typeof saved.bizTaxId === 'string' ? saved.bizTaxId : '',
      bizAddress: saved && typeof saved.bizAddress === 'string' ? saved.bizAddress : '',
      bizPayment: saved && typeof saved.bizPayment === 'string' ? saved.bizPayment : ''
    };
  }

  function saveBusinessProfile(doc) {
    var keys = getKeys();
    safeWriteJson(keys.profile, {
      bizName: doc.bizName || '',
      bizEmail: doc.bizEmail || '',
      bizTaxId: doc.bizTaxId || '',
      bizAddress: doc.bizAddress || '',
      bizPayment: doc.bizPayment || ''
    });
  }

  function createBlankDocument(docType, options) {
    var opts = options || {};
    var calc = root.InvoiceSnapCalc;
    var today = calc ? calc.getTodayIsoDate() : new Date().toISOString().slice(0, 10);
    var due = calc ? calc.addDaysIso(today, 14) : today;
    var profile = loadBusinessProfile();
    var type = docType === 'quote' ? 'quote' : 'invoice';
    var docNumber = opts.consumeSeq ? consumeNextDocNumber(type) : formatDocNumber(type, getNextSequence());

    return {
      id: createId('doc'),
      documentType: type,
      invoiceNumber: docNumber,
      currency: opts.currency || 'USD',
      issueDate: today,
      dueDate: due,
      bizName: profile.bizName,
      bizEmail: profile.bizEmail,
      bizTaxId: profile.bizTaxId,
      bizAddress: profile.bizAddress,
      bizPayment: profile.bizPayment,
      clientName: '',
      clientEmail: '',
      clientAddress: '',
      items: [
        { id: createId('item'), description: '', qty: 1, rate: 0 }
      ],
      taxRate: 0,
      discountRate: 0,
      notes: '',
      status: 'pending'
    };
  }

  function createSampleDocument(lang) {
    var calc = root.InvoiceSnapCalc;
    var today = calc ? calc.getTodayIsoDate() : new Date().toISOString().slice(0, 10);
    var due = calc ? calc.addDaysIso(today, 14) : today;
    var isTr = lang === 'tr';

    if (isTr) {
      return {
        id: createId('doc'),
        documentType: 'invoice',
        invoiceNumber: formatDocNumber('invoice', getNextSequence()),
        currency: 'TRY',
        issueDate: today,
        dueDate: due,
        bizName: 'Kuzey Tasarım Stüdyosu',
        bizEmail: 'fatura@kuzeytasarim.co',
        bizTaxId: 'VKN 4829104821',
        bizAddress: 'Levent Mah. Büyükdere Cad. No:120\nBeşiktaş, İstanbul',
        bizPayment: 'Garanti BBVA • TR32 0006 2000 1234 0006 2987 41\nAlıcı: Kuzey Tasarım Stüdyosu',
        clientName: 'Atlas Dijital A.Ş.',
        clientEmail: 'muhasebe@atlasdijital.com',
        clientAddress: 'Maslak Mah. Ahi Evran Cad. No:4\nSarıyer, İstanbul',
        items: [
          { id: createId('item'), description: 'Ürün Arayüzü & Tasarım Sistemi Yenileme (Sprint 1)', qty: 1, rate: 32000 },
          { id: createId('item'), description: 'Ön Yüz Geliştirme & Performans Optimizasyonu (Saat)', qty: 18, rate: 1450 },
          { id: createId('item'), description: 'Mobil Uyumluluk & Erişilebilirlik Denetimi', qty: 1, rate: 6500 }
        ],
        taxRate: 20,
        discountRate: 5,
        notes: 'Ödeme vadesi 14 gündür. Havale açıklamasına fatura numarasını eklemenizi rica ederiz.',
        status: 'pending'
      };
    }

    return {
      id: createId('doc'),
      documentType: 'invoice',
      invoiceNumber: formatDocNumber('invoice', getNextSequence()),
      currency: 'USD',
      issueDate: today,
      dueDate: due,
      bizName: 'Northline Product Studio',
      bizEmail: 'billing@northlinestudio.co',
      bizTaxId: 'EIN 84-2910482',
      bizAddress: '410 Market St, Suite 400\nSan Francisco, CA 94105',
      bizPayment: 'Mercury Business Checking • Routing 021000021 • Acct 9842100421\nPlease include invoice number in transfer memo.',
      clientName: 'Harborview SaaS Inc.',
      clientEmail: 'ap@harborviewsaas.io',
      clientAddress: '200 Park Ave, Floor 12\nNew York, NY 10166',
      items: [
        { id: createId('item'), description: 'Web Application UI Architecture & Design System', qty: 1, rate: 2400 },
        { id: createId('item'), description: 'Frontend Implementation & QA Sprint (Hours)', qty: 16, rate: 125 },
        { id: createId('item'), description: 'Accessibility & Core Web Vitals Audit', qty: 1, rate: 450 }
      ],
      taxRate: 8,
      discountRate: 5,
      notes: 'Payment is due within 14 days via ACH or wire transfer. Thank you for partnering with Northline.',
      status: 'pending'
    };
  }

  function loadDraft() {
    var keys = getKeys();
    var saved = safeReadJson(keys.draft, null);
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.items)) {
      return createBlankDocument('invoice', { consumeSeq: false });
    }
    if (saved.items.length === 0) {
      saved.items = [{ id: createId('item'), description: '', qty: 1, rate: 0 }];
    }
    return saved;
  }

  function saveDraft(doc) {
    var keys = getKeys();
    safeWriteJson(keys.draft, doc);
    saveBusinessProfile(doc);
  }

  function loadLedger() {
    var keys = getKeys();
    var list = safeReadJson(keys.ledger, []);
    return Array.isArray(list) ? list : [];
  }

  function saveLedger(list) {
    var keys = getKeys();
    safeWriteJson(keys.ledger, Array.isArray(list) ? list : []);
  }

  function upsertLedgerEntry(doc) {
    var calc = root.InvoiceSnapCalc;
    var totals = calc ? calc.computeTotals(doc) : { grandTotal: 0 };
    var list = loadLedger();
    var entryId = doc.id || createId('doc');
    var snapshot = JSON.parse(JSON.stringify(doc));
    snapshot.id = entryId;
    snapshot.grandTotal = totals.grandTotal;
    snapshot.updatedAt = new Date().toISOString();
    if (!snapshot.status) {
      snapshot.status = 'pending';
    }

    var existingIndex = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === entryId) {
        existingIndex = i;
        break;
      }
    }

    if (existingIndex >= 0) {
      snapshot.status = list[existingIndex].status || snapshot.status;
      list[existingIndex] = snapshot;
    } else {
      list.unshift(snapshot);
      // Increment sequence if the saved invoice number matches current counter
      var currentSeq = getNextSequence();
      var expectedInv = formatDocNumber('invoice', currentSeq);
      var expectedQuo = formatDocNumber('quote', currentSeq);
      if (snapshot.invoiceNumber === expectedInv || snapshot.invoiceNumber === expectedQuo) {
        setNextSequence(currentSeq + 1);
      }
    }

    saveLedger(list);
    return { entry: snapshot, list: list };
  }

  function toggleLedgerStatus(id) {
    var list = loadLedger();
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === id) {
        list[i].status = list[i].status === 'paid' ? 'pending' : 'paid';
        list[i].updatedAt = new Date().toISOString();
        break;
      }
    }
    saveLedger(list);
    return list;
  }

  function deleteLedgerEntry(id) {
    var list = loadLedger().filter(function (item) {
      return item && item.id !== id;
    });
    saveLedger(list);
    return list;
  }

  function loadClients() {
    var keys = getKeys();
    var list = safeReadJson(keys.clients, []);
    return Array.isArray(list) ? list : [];
  }

  function saveClients(list) {
    var keys = getKeys();
    safeWriteJson(keys.clients, Array.isArray(list) ? list : []);
  }

  function upsertClient(clientData) {
    var name = String(clientData && clientData.clientName || '').trim();
    if (!name) {
      return { ok: false, list: loadClients() };
    }
    var email = String(clientData && clientData.clientEmail || '').trim();
    var address = String(clientData && clientData.clientAddress || '').trim();
    var list = loadClients();

    var idx = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].name && list[i].name.toLowerCase() === name.toLowerCase()) {
        idx = i;
        break;
      }
    }

    var record = {
      id: idx >= 0 ? list[idx].id : createId('cli'),
      name: name,
      email: email,
      address: address,
      updatedAt: new Date().toISOString()
    };

    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    saveClients(list);
    return { ok: true, client: record, list: list };
  }

  function deleteClient(id) {
    var list = loadClients().filter(function (c) {
      return c && c.id !== id;
    });
    saveClients(list);
    return list;
  }

  function loadAccent() {
    var keys = getKeys();
    try {
      var raw = localStorage.getItem(keys.accent);
      if (raw === 'navy' || raw === 'emerald' || raw === 'slate') {
        return raw;
      }
    } catch (_e) {
      // Ignore
    }
    return 'navy';
  }

  function saveAccent(accentId) {
    var keys = getKeys();
    var safe = accentId === 'emerald' || accentId === 'slate' ? accentId : 'navy';
    try {
      localStorage.setItem(keys.accent, safe);
    } catch (_e) {
      // Ignore
    }
    return safe;
  }

  function loadLogo() {
    var keys = getKeys();
    try {
      var raw = localStorage.getItem(keys.logo);
      if (typeof raw === 'string' && raw.indexOf('data:image/') === 0) {
        return raw;
      }
    } catch (_e) {
      // Ignore
    }
    return '';
  }

  function saveLogo(dataUrl) {
    var keys = getKeys();
    try {
      if (!dataUrl) {
        localStorage.removeItem(keys.logo);
        return true;
      }
      localStorage.setItem(keys.logo, dataUrl);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function resetAllData(preserveLicense) {
    var keys = getKeys();
    var removeList = [keys.draft, keys.profile, keys.clients, keys.ledger, keys.counter, keys.accent, keys.logo];
    if (!preserveLicense) {
      removeList.push(keys.license);
    }
    for (var i = 0; i < removeList.length; i += 1) {
      try {
        localStorage.removeItem(removeList[i]);
      } catch (_e) {
        // Ignore
      }
    }
  }

  var api = Object.freeze({
    createId: createId,
    getNextSequence: getNextSequence,
    setNextSequence: setNextSequence,
    formatDocNumber: formatDocNumber,
    consumeNextDocNumber: consumeNextDocNumber,
    createBlankDocument: createBlankDocument,
    createSampleDocument: createSampleDocument,
    loadDraft: loadDraft,
    saveDraft: saveDraft,
    loadLedger: loadLedger,
    saveLedger: saveLedger,
    upsertLedgerEntry: upsertLedgerEntry,
    toggleLedgerStatus: toggleLedgerStatus,
    deleteLedgerEntry: deleteLedgerEntry,
    loadClients: loadClients,
    saveClients: saveClients,
    upsertClient: upsertClient,
    deleteClient: deleteClient,
    loadAccent: loadAccent,
    saveAccent: saveAccent,
    loadLogo: loadLogo,
    saveLogo: saveLogo,
    resetAllData: resetAllData
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapStore = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
