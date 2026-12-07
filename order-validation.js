(function(root){
  'use strict';
  function validate(form, zones, hasItems) {
    if (!hasItems) return 'empty-cart';
    if (!String(form && form.name || '').trim()) return 'name';
    if (!String(form && form.addr || '').trim()) return 'address';
    if (Array.isArray(zones) && zones.length) {
      var selected = String(form && form.zone || '').trim();
      if (!selected) return 'zone';
      if (!zones.some(function (zone) { return String(zone.name || '').trim() === selected; })) return 'invalid-zone';
    }
    return null;
  }
  function deliveryFee(zoneName, zones, defaultFee) {
    if (Array.isArray(zones) && zones.length) {
      var selected = zones.find(function (zone) { return String(zone.name || '').trim() === String(zoneName || '').trim(); });
      return selected ? Math.max(0, Number(selected.price) || 0) : null;
    }
    return Math.max(0, Number(defaultFee) || 0);
  }
  function message(code) {
    var messages = {
      'empty-cart': 'اختار صنفًا متاحًا قبل إرسال الطلب.',
      'name': 'اكتب اسمك قبل إرسال الطلب.',
      'address': 'اكتب عنوان التوصيل بالتفصيل.',
      'zone': 'اختار منطقة التوصيل لحساب الرسوم الصحيحة.',
      'invalid-zone': 'منطقة التوصيل المختارة غير موجودة. اختار المنطقة من القائمة مرة أخرى.'
    };
    return messages[code] || 'راجع بيانات الطلب قبل الإرسال.';
  }
  var api = { validate: validate, deliveryFee: deliveryFee, message: message };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PMHOrderValidation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
