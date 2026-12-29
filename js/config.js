'use strict';

(function (root) {
  var INVOICESNAP_CONFIG = Object.freeze({
    appName: 'InvoiceSnap',
    version: '1.0.1',
    proPriceLabel: '$15',
    limits: Object.freeze({
      freeMaxExports: 2,
      freeMaxLineItems: 3
    }),
    storageKeys: Object.freeze({
      theme: 'invoicesnap_theme_v1',
      lang: 'invoicesnap_lang_v1',
      draft: 'invoicesnap_draft_v1',
      profile: 'invoicesnap_profile_v1',
      clients: 'invoicesnap_clients_v1',
      ledger: 'invoicesnap_ledger_v1',
      counter: 'invoicesnap_counter_v1',
      license: 'invoicesnap_license_v1',
      accent: 'invoicesnap_accent_v1',
      logo: 'invoicesnap_logo_v1',
      freeExports: 'invoicesnap_free_exports_v1'
    }),
    gumroad: Object.freeze({
      productId: 'UGVhT5gojCxHKBNyKkt6HQ==',
      productPermalink: 'invoicesnap',
      checkoutUrl: 'https://alpovic.gumroad.com/l/invoicesnap',
      webProxyEndpoint: '/api/gumroad-verify',
      directEndpoint: 'https://api.gumroad.com/v2/licenses/verify'
    }),
    accents: Object.freeze({
      navy: Object.freeze({
        id: 'navy',
        primary: '#1E3A5F',
        soft: '#EEF3F9',
        border: '#C7D6E8'
      }),
      emerald: Object.freeze({
        id: 'emerald',
        primary: '#0F6B52',
        soft: '#EAF6F2',
        border: '#B8E0D2'
      }),
      slate: Object.freeze({
        id: 'slate',
        primary: '#334155',
        soft: '#F1F5F9',
        border: '#CBD5E1'
      })
    })
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = INVOICESNAP_CONFIG;
  } else {
    root.INVOICESNAP_CONFIG = INVOICESNAP_CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
