'use strict';

(function (root) {
  function getConfig(overrideConfig) {
    if (overrideConfig && overrideConfig.gumroad) {
      return overrideConfig;
    }
    if (root && root.INVOICESNAP_CONFIG) {
      return root.INVOICESNAP_CONFIG;
    }
    return {
      storageKeys: { license: 'invoicesnap_license_v1' },
      gumroad: {
        productId: 'YOUR_GUMROAD_PRODUCT_ID',
        productPermalink: 'invoicesnap',
        checkoutUrl: 'https://alpovic.gumroad.com/l/invoicesnap',
        webProxyEndpoint: '/api/gumroad-verify',
        directEndpoint: 'https://api.gumroad.com/v2/licenses/verify'
      }
    };
  }

  function resolveVerifyEndpoint(protocol, overrideConfig) {
    var cfg = getConfig(overrideConfig);
    var proto = typeof protocol === 'string'
      ? protocol.toLowerCase()
      : (typeof window !== 'undefined' && window.location ? String(window.location.protocol || '').toLowerCase() : 'https:');

    if (proto === 'http:' || proto === 'https:') {
      return cfg.gumroad.webProxyEndpoint;
    }
    if (proto === 'chrome-extension:' || proto === 'moz-extension:' || proto === 'file:') {
      return cfg.gumroad.directEndpoint;
    }
    return cfg.gumroad.directEndpoint;
  }

  function getLicenseState(overrideConfig) {
    var cfg = getConfig(overrideConfig);
    var key = cfg.storageKeys ? cfg.storageKeys.license : 'invoicesnap_license_v1';
    try {
      var raw = localStorage.getItem(key);
      if (!raw) {
        return { active: false, licenseKey: '', email: '', verifiedAt: '' };
      }
      var parsed = JSON.parse(raw);
      if (parsed && parsed.active === true && typeof parsed.licenseKey === 'string' && parsed.licenseKey.length > 0) {
        return {
          active: true,
          licenseKey: parsed.licenseKey,
          email: typeof parsed.email === 'string' ? parsed.email : '',
          verifiedAt: typeof parsed.verifiedAt === 'string' ? parsed.verifiedAt : ''
        };
      }
    } catch (_e) {
      // Ignore corrupt storage
    }
    return { active: false, licenseKey: '', email: '', verifiedAt: '' };
  }

  function isProActive(overrideConfig) {
    return getLicenseState(overrideConfig).active === true;
  }

  function saveLicenseState(state, overrideConfig) {
    var cfg = getConfig(overrideConfig);
    var key = cfg.storageKeys ? cfg.storageKeys.license : 'invoicesnap_license_v1';
    try {
      localStorage.setItem(key, JSON.stringify({
        active: Boolean(state && state.active),
        licenseKey: state && state.licenseKey ? String(state.licenseKey) : '',
        email: state && state.email ? String(state.email) : '',
        verifiedAt: state && state.verifiedAt ? String(state.verifiedAt) : new Date().toISOString()
      }));
    } catch (_e) {
      // Storage quota or restricted mode
    }
  }

  function clearLicenseState(overrideConfig) {
    var cfg = getConfig(overrideConfig);
    var key = cfg.storageKeys ? cfg.storageKeys.license : 'invoicesnap_license_v1';
    try {
      localStorage.removeItem(key);
    } catch (_e) {
      // Ignore
    }
  }

  function maskLicenseKey(key) {
    var str = String(key || '').trim();
    if (str.length <= 8) {
      return str;
    }
    return str.slice(0, 4) + '••••' + str.slice(-4);
  }

  function verifyLicenseKey(rawKey, options) {
    var opts = options || {};
    var cfg = getConfig(opts.config);
    var key = String(rawKey || '').trim();
    if (!key) {
      return Promise.resolve({ ok: false, reason: 'empty' });
    }

    var endpoint = resolveVerifyEndpoint(opts.protocol, cfg);
    var fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!fetchImpl) {
      return Promise.resolve({ ok: false, reason: 'network' });
    }

    var body = new URLSearchParams();
    if (cfg.gumroad.productId && cfg.gumroad.productId !== 'YOUR_GUMROAD_PRODUCT_ID') {
      body.set('product_id', cfg.gumroad.productId);
    } else if (cfg.gumroad.productPermalink) {
      body.set('product_permalink', cfg.gumroad.productPermalink);
    }
    body.set('license_key', key);
    body.set('increment_uses_count', 'true');

    return fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    }).then(function (response) {
      return response.json().catch(function () {
        return null;
      }).then(function (data) {
        if (!response.ok || !data || data.success !== true) {
          return {
            ok: false,
            reason: 'invalid',
            message: data && data.message ? String(data.message) : ''
          };
        }

        var purchase = data.purchase || {};
        if (purchase.refunded || purchase.chargebacked || purchase.disputed) {
          return { ok: false, reason: 'refunded' };
        }

        var record = {
          active: true,
          licenseKey: key,
          email: typeof purchase.email === 'string' ? purchase.email : '',
          verifiedAt: new Date().toISOString()
        };

        if (opts.persist !== false) {
          saveLicenseState(record, cfg);
        }

        return { ok: true, state: record, endpoint: endpoint };
      });
    }).catch(function () {
      return { ok: false, reason: 'network', endpoint: endpoint };
    });
  }

  var api = Object.freeze({
    resolveVerifyEndpoint: resolveVerifyEndpoint,
    getLicenseState: getLicenseState,
    isProActive: isProActive,
    saveLicenseState: saveLicenseState,
    clearLicenseState: clearLicenseState,
    maskLicenseKey: maskLicenseKey,
    verifyLicenseKey: verifyLicenseKey
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.InvoiceSnapGumroad = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
