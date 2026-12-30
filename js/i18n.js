'use strict';

(function (root) {
  var DICT = {
    en: {
      appTagline: 'Local Invoice & Quote Studio',
      tabEditor: 'Invoice & Quote Editor',
      tabLedger: 'Client & Payment Ledger',
      proPill: 'PRO',
      badgeFree: 'Free',
      badgePro: 'Pro Active',
      btnUpgradePro: 'Pro — $14.99',
      btnManagePro: 'Pro Active',
      btnSettings: 'Settings',
      btnThemeTooltip: 'Switch theme',
      btnLangTooltip: 'Switch language',
      docTypeInvoice: 'Invoice',
      docTypeQuote: 'Quote',
      btnLoadSample: 'Load Sample Invoice',
      btnNewDoc: 'New Document',
      btnSaveLedger: 'Save to Ledger',
      btnPrintPdf: 'Print / Save PDF',
      sectionDocDetails: 'Document Details',
      labelDocNumber: 'Invoice / Quote #',
      labelCurrency: 'Currency',
      labelIssueDate: 'Issue Date',
      labelDueDate: 'Due Date',
      labelBrandLogo: 'Business Logo (PRO)',
      btnUploadLogo: 'Upload Logo',
      btnRemoveLogo: 'Remove',
      logoNone: 'No logo uploaded',
      logoUploaded: 'Logo active',
      labelBrandAccent: 'Brand Accent (PRO)',
      accentNavy: 'Navy',
      accentEmerald: 'Emerald',
      accentSlate: 'Slate',
      sectionBusiness: 'Your Business (From)',
      labelBizName: 'Business or Your Name',
      phBizName: 'Studio North LLC',
      labelBizEmail: 'Email',
      phBizEmail: 'billing@studionorth.co',
      labelBizTaxId: 'Tax / VAT ID',
      phBizTaxId: 'US-84-2910482',
      labelBizAddress: 'Address',
      phBizAddress: '410 Market St, Suite 400\nSan Francisco, CA 94105',
      labelBizPayment: 'IBAN / Payment Instructions',
      phBizPayment: 'Bank: Mercury Business Checking\nRouting: 021000021 • Account: 9842100421\nPlease include invoice # in reference.',
      sectionClient: 'Client (Bill To)',
      savedClientDefault: 'Load saved client (PRO)...',
      btnSaveClient: 'Save Client',
      labelClientName: 'Client Name / Company',
      phClientName: 'Acme Digital Inc.',
      labelClientEmail: 'Client Email',
      phClientEmail: 'accounts@acmedigital.io',
      labelClientAddress: 'Client Address',
      phClientAddress: '200 Park Ave, Floor 12\nNew York, NY 10166',
      sectionItems: 'Line Items',
      btnAddItem: '+ Add Item',
      colDesc: 'Description',
      colQty: 'Qty',
      colRate: 'Rate',
      colTotal: 'Amount',
      phItemDesc: 'Design & development milestone...',
      btnRemoveItemAria: 'Remove line item',
      sectionTotalsNotes: 'Tax, Discount & Notes',
      labelTaxRate: 'Tax (%)',
      labelDiscountRate: 'Discount (%)',
      labelNotes: 'Notes & Terms',
      phNotes: 'Payment is due within 14 days. Thank you for your business.',
      previewLiveLabel: 'Live A4 Paper Preview',
      previewDocInvoice: 'INVOICE',
      previewDocQuote: 'QUOTE',
      previewFrom: 'FROM',
      previewBillTo: 'BILL TO',
      previewIssueDate: 'Issue Date',
      previewDueDate: 'Due Date',
      previewValidUntil: 'Valid Until',
      previewTaxId: 'Tax ID',
      previewItemDesc: 'Description',
      previewItemQty: 'Qty',
      previewItemRate: 'Rate',
      previewItemAmount: 'Amount',
      previewSubtotal: 'Subtotal',
      previewDiscount: 'Discount',
      previewTax: 'Tax',
      previewTotalDue: 'Total Due',
      previewEstimateTotal: 'Estimated Total',
      previewPaymentDetails: 'Payment Instructions',
      previewNotes: 'Notes',
      previewEmptyBiz: 'Your Business Name',
      previewEmptyClient: 'Client Name',
      previewEmptyItems: 'Add line items to preview your document.',
      previewFreeFooter: 'Generated with InvoiceSnap — Upgrade to Pro to remove branding',
      freeQuotaWord: 'Free',
      ledgerGateTitle: 'Client & Payment Ledger',
      ledgerGateSubtitle: 'Track every invoice you send, spot overdue payments automatically, reuse client profiles in 1 click, and export formula-safe accounting CSV files.',
      ledgerGateFeature1: '4 Live Payment KPIs (Total Billed, Collected, Pending, Overdue)',
      ledgerGateFeature2: 'Automatic Overdue Detection & 1-Click Paid Toggle',
      ledgerGateFeature3: 'Reusable Client Directory + Custom Logo & 3 Brand Accents',
      ledgerGateFeature4: 'RFC-4180 & Formula-Safe Accounting CSV Export',
      ledgerGateCta: 'Unlock Pro — $14.99 Lifetime',
      kpiTotalBilled: 'Total Billed',
      kpiCollected: 'Collected',
      kpiPending: 'Pending',
      kpiOverdue: 'Overdue',
      kpiDocsSuffix: 'docs',
      filterAll: 'All',
      filterPaid: 'Paid',
      filterPending: 'Pending',
      filterOverdue: 'Overdue',
      btnExportCsv: 'Export Accounting CSV',
      thNumber: 'Document #',
      thClient: 'Client',
      thIssued: 'Issued',
      thDue: 'Due',
      thTotal: 'Total',
      thStatus: 'Status',
      thActions: 'Actions',
      statusPaid: 'PAID',
      statusPending: 'PENDING',
      statusOverdue: 'OVERDUE',
      actionMarkPaid: 'Mark Paid',
      actionMarkPending: 'Mark Pending',
      actionDelete: 'Delete',
      ledgerEmpty: 'No saved documents yet. Create an invoice in the Editor and click "Save to Ledger".',
      ledgerFilterEmpty: 'No documents match this filter.',
      sectionClientDir: 'Saved Client Directory',
      clientDirHint: 'Click any client to populate the Editor.',
      clientDirEmpty: 'No saved clients yet. Fill in client details in the Editor and click "Save Client".',
      btnLoadClient: 'Load',
      settingsTitle: 'Settings',
      settingsThemeLabel: 'Appearance',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSystem: 'System',
      settingsLangLabel: 'Language',
      langEn: 'English',
      langTr: 'Türkçe',
      settingsSeqLabel: 'Next Auto-Increment Number',
      btnSaveSeq: 'Update',
      settingsLicenseLabel: 'License',
      settingsLicenseFree: 'Free Edition — 2 free PDF exports, up to 3 line items',
      settingsLicensePro: 'Pro Lifetime Edition Active',
      btnSettingsPro: 'Activate / Manage Pro',
      settingsDataLabel: 'Local Data',
      settingsDataHint: 'All data stays 100% on your device in browser localStorage.',
      btnResetData: 'Reset All Local Data',
      btnConfirmReset: 'Confirm Reset',
      btnCancelReset: 'Cancel',
      privacyLinkText: 'Privacy Policy (100% Local, Zero Tracking)',
      proModalTitle: 'InvoiceSnap Pro',
      proModalSubtitle: 'One-time $14.99 payment. Lifetime access across Web App & Browser Extension. Zero subscriptions.',
      proFeat1: 'Unlimited clean PDF exports (removes footer branding) & unlimited line items',
      proFeat2: 'Custom Business Logo & 3 Executive Brand Accents (Navy, Emerald, Slate)',
      proFeat3: 'Payment Ledger with Paid / Pending / Overdue KPIs',
      proFeat4: '1-Click Reusable Client Directory',
      proFeat5: 'Accounting CSV Export (Excel & formula-injection safe)',
      btnGetLicense: 'Get Lifetime License ($14.99) on Gumroad',
      labelLicenseKey: 'Already have a Gumroad license key?',
      phLicenseKey: 'Paste license key (e.g. A1B2C3D4-E5F6-...)',
      btnActivateLicense: 'Activate License',
      btnActivating: 'Verifying...',
      btnDeactivateLicense: 'Deactivate on This Device',
      proActiveTitle: 'Pro License Activated',
      licenseErrEmpty: 'Please enter your Gumroad license key.',
      licenseErrInvalid: 'Invalid license key. Check the key from your Gumroad receipt and try again.',
      licenseErrRefunded: 'This license has been refunded or disputed and cannot be activated.',
      licenseErrNetwork: 'Could not reach Gumroad verification server. Check your internet connection and retry.',
      licenseSuccess: 'Pro unlocked! All branding, ledger, and CSV features are now active.',
      toastSampleLoaded: 'Sample invoice loaded.',
      toastNewDoc: 'Started a fresh document.',
      toastSavedLedger: 'Saved to Payment Ledger.',
      toastClientSaved: 'Client saved to directory.',
      toastClientLoaded: 'Client loaded into editor.',
      toastClientEmpty: 'Enter a client name first.',
      toastDocLoaded: 'Document loaded into editor.',
      toastCsvExported: 'Accounting CSV exported.',
      toastCsvEmpty: 'No documents in ledger to export.',
      toastLogoUpdated: 'Business logo updated.',
      toastLogoRemoved: 'Business logo removed.',
      toastLogoError: 'Could not process image. Try a PNG or JPG under 2 MB.',
      toastSeqUpdated: 'Invoice counter updated.',
      toastDataReset: 'All local data has been reset.',
      toastProRequired: 'This is a Pro feature ($14.99 lifetime).',
      toastFreeExportLimit: 'Free PDF export limit reached (2/2). Unlock InvoiceSnap Pro for unlimited clean PDFs!',
      toastFreeItemLimit: 'Free plan supports up to 3 line items. Unlock InvoiceSnap Pro for unlimited items!',
      toastLicenseDeactivated: 'License removed from this device.',
      multiCurrencyNote: 'Mixed currencies shown using primary currency sum.'
    },
    tr: {
      appTagline: 'Yerel Fatura & Teklif Stüdyosu',
      tabEditor: 'Fatura & Teklif Editörü',
      tabLedger: 'Müşteri & Ödeme Defteri',
      proPill: 'PRO',
      badgeFree: 'Ücretsiz',
      badgePro: 'Pro Aktif',
      btnUpgradePro: 'Pro — $14.99',
      btnManagePro: 'Pro Aktif',
      btnSettings: 'Ayarlar',
      btnThemeTooltip: 'Tema değiştir',
      btnLangTooltip: 'Dil değiştir',
      docTypeInvoice: 'Fatura',
      docTypeQuote: 'Teklif',
      btnLoadSample: 'Örnek Fatura Yükle',
      btnNewDoc: 'Yeni Belge',
      btnSaveLedger: 'Deftere Kaydet',
      btnPrintPdf: 'Yazdır / PDF Kaydet',
      sectionDocDetails: 'Belge Detayları',
      labelDocNumber: 'Fatura / Teklif No',
      labelCurrency: 'Para Birimi',
      labelIssueDate: 'Düzenleme Tarihi',
      labelDueDate: 'Vade Tarihi',
      labelBrandLogo: 'İşletme Logosu (PRO)',
      btnUploadLogo: 'Logo Yükle',
      btnRemoveLogo: 'Kaldır',
      logoNone: 'Logo yüklenmedi',
      logoUploaded: 'Logo aktif',
      labelBrandAccent: 'Marka Rengi (PRO)',
      accentNavy: 'Lacivert',
      accentEmerald: 'Zümrüt',
      accentSlate: 'Antrasit',
      sectionBusiness: 'İşletmeniz (Gönderen)',
      labelBizName: 'İşletme veya Adınız',
      phBizName: 'Kuzey Tasarım Stüdyosu',
      labelBizEmail: 'E-posta',
      phBizEmail: 'fatura@kuzeytasarim.co',
      labelBizTaxId: 'Vergi No / VKN',
      phBizTaxId: 'TR-4829104821',
      labelBizAddress: 'Adres',
      phBizAddress: 'Levent Mah. Büyükdere Cad. No:120\nBeşiktaş, İstanbul',
      labelBizPayment: 'IBAN / Ödeme Bilgileri',
      phBizPayment: 'Banka: Garanti BBVA\nIBAN: TR32 0006 2000 1234 0006 2987 41\nAçıklamaya fatura numarasını yazınız.',
      sectionClient: 'Müşteri (Alıcı)',
      savedClientDefault: 'Kayıtlı müşteri yükle (PRO)...',
      btnSaveClient: 'Müşteriyi Kaydet',
      labelClientName: 'Müşteri Adı / Şirket',
      phClientName: 'Atlas Dijital A.Ş.',
      labelClientEmail: 'Müşteri E-postası',
      phClientEmail: 'muhasebe@atlasdijital.com',
      labelClientAddress: 'Müşteri Adresi',
      phClientAddress: 'Maslak Mah. Ahi Evran Cad. No:4\nSarıyer, İstanbul',
      sectionItems: 'Hizmet / Ürün Kalemleri',
      btnAddItem: '+ Kalem Ekle',
      colDesc: 'Açıklama',
      colQty: 'Adet',
      colRate: 'Birim Fiyat',
      colTotal: 'Tutar',
      phItemDesc: 'Tasarım ve geliştirme hizmeti...',
      btnRemoveItemAria: 'Kalemi sil',
      sectionTotalsNotes: 'Vergi, İndirim ve Notlar',
      labelTaxRate: 'KDV / Vergi (%)',
      labelDiscountRate: 'İndirim (%)',
      labelNotes: 'Notlar ve Koşullar',
      phNotes: 'Ödeme vadesi 14 gündür. Bizi tercih ettiğiniz için teşekkür ederiz.',
      previewLiveLabel: 'Canlı A4 Kağıt Önizleme',
      previewDocInvoice: 'FATURA',
      previewDocQuote: 'TEKLİF',
      previewFrom: 'GÖNDEREN',
      previewBillTo: 'ALICI',
      previewIssueDate: 'Düzenleme Tarihi',
      previewDueDate: 'Vade Tarihi',
      previewValidUntil: 'Geçerlilik Tarihi',
      previewTaxId: 'Vergi No',
      previewItemDesc: 'Açıklama',
      previewItemQty: 'Adet',
      previewItemRate: 'Birim Fiyat',
      previewItemAmount: 'Tutar',
      previewSubtotal: 'Ara Toplam',
      previewDiscount: 'İndirim',
      previewTax: 'Vergi',
      previewTotalDue: 'Ödenecek Toplam',
      previewEstimateTotal: 'Tahmini Toplam',
      previewPaymentDetails: 'Ödeme Bilgileri',
      previewNotes: 'Notlar',
      previewEmptyBiz: 'İşletme Adınız',
      previewEmptyClient: 'Müşteri Adı',
      previewEmptyItems: 'Belgeyi önizlemek için kalem ekleyin.',
      previewFreeFooter: 'InvoiceSnap ile oluşturuldu — Markayı kaldırmak için Pro\'ya geçin',
      freeQuotaWord: 'Ücretsiz',
      ledgerGateTitle: 'Müşteri & Ödeme Defteri',
      ledgerGateSubtitle: 'Gönderdiğiniz tüm faturaları takip edin, geciken ödemeleri otomatik görün, müşteri profillerini tek tıkla doldurun ve güvenli muhasebe CSV çıktısı alın.',
      ledgerGateFeature1: '4 Canlı Ödeme Göstergesi (Toplam, Tahsil Edilen, Bekleyen, Geciken)',
      ledgerGateFeature2: 'Otomatik Gecikme Tespiti ve Tek Tıkla Ödendi İşaretleme',
      ledgerGateFeature3: 'Kayıtlı Müşteri Rehberi + Özel Logo ve 3 Marka Rengi',
      ledgerGateFeature4: 'RFC-4180 ve Formül Korumalı Muhasebe CSV Dışa Aktarımı',
      ledgerGateCta: 'Pro Kilidini Aç — $14.99 Ömür Boyu',
      kpiTotalBilled: 'Toplam Faturalanan',
      kpiCollected: 'Tahsil Edilen',
      kpiPending: 'Bekleyen',
      kpiOverdue: 'Geciken',
      kpiDocsSuffix: 'belge',
      filterAll: 'Tümü',
      filterPaid: 'Ödendi',
      filterPending: 'Bekliyor',
      filterOverdue: 'Gecikti',
      btnExportCsv: 'Muhasebe CSV İndir',
      thNumber: 'Belge No',
      thClient: 'Müşteri',
      thIssued: 'Tarih',
      thDue: 'Vade',
      thTotal: 'Tutar',
      thStatus: 'Durum',
      thActions: 'İşlemler',
      statusPaid: 'ÖDENDİ',
      statusPending: 'BEKLİYOR',
      statusOverdue: 'GECİKTİ',
      actionMarkPaid: 'Ödendi Yap',
      actionMarkPending: 'Bekliyor Yap',
      actionDelete: 'Sil',
      ledgerEmpty: 'Henüz kayıtlı belge yok. Editörde bir fatura oluşturup "Deftere Kaydet"e tıklayın.',
      ledgerFilterEmpty: 'Bu filtreyle eşleşen belge bulunamadı.',
      sectionClientDir: 'Kayıtlı Müşteri Rehberi',
      clientDirHint: 'Editöre doldurmak için bir müşteriye tıklayın.',
      clientDirEmpty: 'Henüz kayıtlı müşteri yok. Editörde müşteri bilgilerini girip "Müşteriyi Kaydet"e tıklayın.',
      btnLoadClient: 'Yükle',
      settingsTitle: 'Ayarlar',
      settingsThemeLabel: 'Görünüm',
      themeLight: 'Açık',
      themeDark: 'Koyu',
      themeSystem: 'Sistem',
      settingsLangLabel: 'Dil',
      langEn: 'English',
      langTr: 'Türkçe',
      settingsSeqLabel: 'Sonraki Otomatik Belge Numarası',
      btnSaveSeq: 'Güncelle',
      settingsLicenseLabel: 'Lisans',
      settingsLicenseFree: 'Ücretsiz Sürüm — 2 ücretsiz PDF dışa aktarma, en fazla 3 kalem',
      settingsLicensePro: 'Pro Ömür Boyu Sürüm Aktif',
      btnSettingsPro: 'Pro Etkinleştir / Yönet',
      settingsDataLabel: 'Yerel Veriler',
      settingsDataHint: 'Tüm veriler %100 cihazınızda, tarayıcı localStorage alanında saklanır.',
      btnResetData: 'Tüm Yerel Verileri Sıfırla',
      btnConfirmReset: 'Sıfırlamayı Onayla',
      btnCancelReset: 'Vazgeç',
      privacyLinkText: 'Gizlilik Politikası (%100 Yerel, Sıfır Takip)',
      proModalTitle: 'InvoiceSnap Pro',
      proModalSubtitle: 'Tek seferlik $14.99 ödeme. Web Uygulaması ve Tarayıcı Eklentisinde ömür boyu kullanım. Abonelik yok.',
      proFeat1: 'Sınırsız ve filigransız PDF dışa aktarma + sınırsız hizmet/ürün kalemi',
      proFeat2: 'Özel İşletme Logosu ve 3 Kurumsal Marka Rengi (Lacivert, Zümrüt, Antrasit)',
      proFeat3: 'Ödendi / Bekliyor / Gecikti göstergeli Ödeme Defteri',
      proFeat4: 'Tek Tıkla Yeniden Kullanılabilir Müşteri Rehberi',
      proFeat5: 'Muhasebe CSV Dışa Aktarımı (Excel ve formül enjeksiyonuna güvenli)',
      btnGetLicense: 'Gumroad Üzerinden Ömür Boyu Lisans Al ($14.99)',
      labelLicenseKey: 'Gumroad lisans anahtarınız var mı?',
      phLicenseKey: 'Lisans anahtarını yapıştırın (örn. A1B2C3D4-E5F6-...)',
      btnActivateLicense: 'Lisansı Etkinleştir',
      btnActivating: 'Doğrulanıyor...',
      btnDeactivateLicense: 'Bu Cihazdan Kaldır',
      proActiveTitle: 'Pro Lisans Etkin',
      licenseErrEmpty: 'Lütfen Gumroad lisans anahtarınızı girin.',
      licenseErrInvalid: 'Geçersiz lisans anahtarı. Gumroad makbuzunuzdaki anahtarı kontrol edip tekrar deneyin.',
      licenseErrRefunded: 'Bu lisans iade edilmiş veya itiraz edilmiş olduğu için etkinleştirilemez.',
      licenseErrNetwork: 'Gumroad doğrulama sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      licenseSuccess: 'Pro etkinleştirildi! Tüm marka, ödeme defteri ve CSV özellikleri açıldı.',
      toastSampleLoaded: 'Örnek fatura yüklendi.',
      toastNewDoc: 'Yeni belge oluşturuldu.',
      toastSavedLedger: 'Ödeme Defterine kaydedildi.',
      toastClientSaved: 'Müşteri rehbere kaydedildi.',
      toastClientLoaded: 'Müşteri editöre yüklendi.',
      toastClientEmpty: 'Önce bir müşteri adı girin.',
      toastDocLoaded: 'Belge editöre yüklendi.',
      toastCsvExported: 'Muhasebe CSV dosyası indirildi.',
      toastCsvEmpty: 'Dışa aktarılacak kayıtlı belge yok.',
      toastLogoUpdated: 'İşletme logosu güncellendi.',
      toastLogoRemoved: 'İşletme logosu kaldırıldı.',
      toastLogoError: 'Görsel işlenemedi. 2 MB altında PNG veya JPG deneyin.',
      toastSeqUpdated: 'Fatura sayacı güncellendi.',
      toastDataReset: 'Tüm yerel veriler sıfırlandı.',
      toastProRequired: 'Bu özellik Pro sürümüne aittir ($14.99 ömür boyu).',
      toastFreeExportLimit: 'Ücretsiz PDF dışa aktarma sınırına ulaşıldı (2/2). Sınırsız ve filigransız PDF için InvoiceSnap Pro\'yu açın!',
      toastFreeItemLimit: 'Ücretsiz sürüm en fazla 3 kalem destekler. Sınırsız kalem için InvoiceSnap Pro\'yu açın!',
      toastLicenseDeactivated: 'Lisans bu cihazdan kaldırıldı.',
      multiCurrencyNote: 'Farklı para birimleri birincil para birimi toplamı ile gösterilir.'
    }
  };

  var currentLang = 'en';

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === 'tr' ? 'tr' : 'en';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('lang', currentLang);
    }
    try {
      var key = root.INVOICESNAP_CONFIG ? root.INVOICESNAP_CONFIG.storageKeys.lang : 'invoicesnap_lang_v1';
      localStorage.setItem(key, currentLang);
    } catch (_e) {
      // Ignore storage error
    }
    return currentLang;
  }

  function initLang() {
    var saved = 'en';
    try {
      var key = root.INVOICESNAP_CONFIG ? root.INVOICESNAP_CONFIG.storageKeys.lang : 'invoicesnap_lang_v1';
      var raw = localStorage.getItem(key);
      if (raw === 'tr' || raw === 'en') {
        saved = raw;
      }
    } catch (_e) {
      saved = 'en';
    }
    return setLang(saved);
  }

  function t(key) {
    var langPack = DICT[currentLang] || DICT.en;
    if (Object.prototype.hasOwnProperty.call(langPack, key)) {
      return langPack[key];
    }
    if (Object.prototype.hasOwnProperty.call(DICT.en, key)) {
      return DICT.en[key];
    }
    return key;
  }

  function applyDomTranslations(container) {
    var scope = container || document;
    var nodes = scope.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    }
    var phNodes = scope.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < phNodes.length; j += 1) {
      var phEl = phNodes[j];
      var phKey = phEl.getAttribute('data-i18n-placeholder');
      if (phKey) {
        phEl.setAttribute('placeholder', t(phKey));
      }
    }
    var titleNodes = scope.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titleNodes.length; k += 1) {
      var tEl = titleNodes[k];
      var tKey = tEl.getAttribute('data-i18n-title');
      if (tKey) {
        tEl.setAttribute('title', t(tKey));
        tEl.setAttribute('aria-label', t(tKey));
      }
    }
  }

  var api = Object.freeze({
    DICT: DICT,
    getLang: getLang,
    setLang: setLang,
    initLang: initLang,
    t: t,
    applyDomTranslations: applyDomTranslations
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapI18n = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
