(function(root){
  'use strict';
  function cleanName(value) {
    return String(value == null ? '' : value).trim();
  }
  function validate(form, zones, hasItems) {
    if (!hasItems) return 'empty-cart';
    if (!cleanName(form && form.name)) return 'name';
    if (!cleanName(form && form.addr)) return 'address';
    if (Array.isArray(zones) && zones.length) {
      var names = zones.map(function (zone) { return cleanName(zone && zone.name).toLocaleLowerCase(); });
      if (names.some(function (name) { return !name; })) return 'invalid-zones';
      if (new Set(names).size !== names.length) return 'duplicate-zones';
      if (zones.some(function (zone) {
        var price = Number(zone && zone.price);
        return !Number.isFinite(price) || price < 0;
      })) return 'invalid-zone-fee';
      var selected = cleanName(form && form.zone);
      if (!selected) return 'zone';
      var matches = zones.filter(function (zone) {
        return cleanName(zone && zone.name) === selected;
      });
      if (matches.length !== 1) return 'invalid-zone';
    }
    return null;
  }
  function deliveryFee(zoneName, zones, defaultFee) {
    if (Array.isArray(zones) && zones.length) {
      var matches = zones.filter(function (zone) {
        return cleanName(zone && zone.name) === cleanName(zoneName);
      });
      if (matches.length !== 1) return null;
      var selectedPrice = Number(matches[0].price);
      return Number.isFinite(selectedPrice) && selectedPrice >= 0 ? selectedPrice : null;
    }
    var fallback = Number(defaultFee);
    return Number.isFinite(fallback) && fallback >= 0 ? fallback : null;
  }
  function message(code) {
    var messages = {
      'empty-cart': 'اختار صنفًا متاحًا قبل إرسال الطلب.',
      'name': 'اكتب اسمك قبل إرسال الطلب.',
      'address': 'اكتب عنوان التوصيل بالتفصيل.',
      'zone': 'اختار منطقة التوصيل لحساب الرسوم الصحيحة.',
      'invalid-zone': 'منطقة التوصيل المختارة غير موجودة. اختار المنطقة من القائمة مرة أخرى.',
      'invalid-zones': 'إعدادات مناطق التوصيل غير مكتملة. تواصل مع المحل قبل إرسال الطلب.',
      'duplicate-zones': 'يوجد أكثر من منطقة بنفس الاسم. يرجى مراجعة إعدادات التوصيل.',
      'invalid-zone-fee': 'رسوم إحدى مناطق التوصيل غير صحيحة. يرجى مراجعة المحل.'
    };
    return messages[code] || 'راجع بيانات الطلب قبل الإرسال.';
  }
  var api = { validate: validate, deliveryFee: deliveryFee, message: message };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PMHOrderValidation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
