'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const order = require('../order-validation.js');

test('blocks an empty cart', () => {
  assert.equal(order.validate({name:'A',addr:'B',zone:'Z'}, [{name:'Z',price:20}], false), 'empty-cart');
});
test('requires customer name and address', () => {
  assert.equal(order.validate({name:' ',addr:'B',zone:'Z'}, [{name:'Z',price:20}], true), 'name');
  assert.equal(order.validate({name:'A',addr:' ',zone:'Z'}, [{name:'Z',price:20}], true), 'address');
});
test('requires a configured delivery zone and rejects stale zone values', () => {
  const zones = [{name:'المعادي',price:35}];
  assert.equal(order.validate({name:'A',addr:'B',zone:''}, zones, true), 'zone');
  assert.equal(order.validate({name:'A',addr:'B',zone:'منطقة قديمة'}, zones, true), 'invalid-zone');
  assert.equal(order.validate({name:'A',addr:'B',zone:'المعادي'}, zones, true), null);
});
test('rejects duplicate, blank, and invalid-fee zone configurations', () => {
  assert.equal(order.validate({name:'A',addr:'B',zone:'المعادي'}, [{name:'المعادي',price:35},{name:'المعادي',price:20}], true), 'duplicate-zones');
  assert.equal(order.validate({name:'A',addr:'B',zone:'المعادي'}, [{name:'',price:35}], true), 'invalid-zones');
  assert.equal(order.validate({name:'A',addr:'B',zone:'المعادي'}, [{name:'المعادي',price:-1}], true), 'invalid-zone-fee');
  assert.equal(order.validate({name:'A',addr:'B',zone:'المعادي'}, [{name:'المعادي',price:'bad'}], true), 'invalid-zone-fee');
});
test('calculates the selected zone fee and rejects missing or ambiguous selection', () => {
  const zones = [{name:'المعادي',price:35},{name:'زهراء المعادي',price:25}];
  assert.equal(order.deliveryFee('المعادي',zones,0),35);
  assert.equal(order.deliveryFee('',zones,0),null);
  assert.equal(order.deliveryFee('غير موجود',zones,0),null);
  assert.equal(order.deliveryFee('المعادي',[{name:'المعادي',price:35},{name:'المعادي',price:20}],0),null);
});
test('uses a valid default fee only when no zones are configured', () => {
  assert.equal(order.deliveryFee('',[],18),18);
  assert.equal(order.deliveryFee('',[],0),0);
  assert.equal(order.deliveryFee('',[],-1),null);
});
test('deployment workflow treats Storage rules deployment as required', () => {
  const fs = require('node:fs');
  const workflow = fs.readFileSync('.github/workflows/firebase-deploy.yml', 'utf8');
  assert.match(workflow, /firebase deploy --only storage --project protein-meat-hub --non-interactive/);
  assert.doesNotMatch(workflow, /::warning::Firebase Storage/);
  assert.match(workflow, /Missing FIREBASE_SERVICE_ACCOUNT_PROTEIN_MEAT_HUB/);
});
test('admin refuses to save image data when Firebase Storage upload is unavailable', () => {
  const fs = require('node:fs');
  const admin = fs.readFileSync('admin.html', 'utf8');
  assert.match(admin, /if\(!storage\|\|!auth\.currentUser\)return Promise\.reject/);
  assert.match(admin, /throw storageError/);
  assert.doesNotMatch(admin, /falling back to compressed Firestore images/);
  assert.match(admin, /contentType:item\.contentType/);
});
test('admin blocks duplicate delivery zone names before saving', () => {
  const fs = require('node:fs');
  const admin = fs.readFileSync('admin.html', 'utf8');
  assert.match(admin, /توجد مناطق توصيل مكررة/);
  assert.match(admin, /new Set\(zoneNames\)/);
});
test('Storage rules restrict writes to verified admin and approved image types', () => {
  const fs = require('node:fs');
  const rules = fs.readFileSync('storage.rules', 'utf8');
  assert.match(rules, /email_verified == true/);
  assert.match(rules, /request\.resource\.size > 0/);
  assert.match(rules, /request\.resource\.size < 5 \* 1024 \* 1024/);
  assert.match(rules, /image\/jpeg.*image\/png.*image\/webp.*image\/avif/);
});

test('admin validates image MIME type and file size before compression', () => {
  const fs = require('node:fs');
  const admin = fs.readFileSync('admin.html', 'utf8');
  assert.match(admin, /image\\/\\(\?:jpeg\\|png\\|webp\\|avif\\)/);
  assert.match(admin, /file\.size>12\*1024\*1024/);
  assert.match(admin, /if\(!context\)/);
});
test('admin refuses blank or invalid delivery zones, default fees, and product prices', () => {
  const fs = require('node:fs');
  const admin = fs.readFileSync('admin.html', 'utf8');
  assert.match(admin, /zoneNames\.some\(function\(n\)\{return !n\}\)/);
  assert.match(admin, /!Number\.isFinite\(fee\)\|\|fee<0/);
  assert.match(admin, /!Number\.isFinite\(defaultFee\)\|\|defaultFee<0/);
  assert.match(admin, /!Number\.isFinite\(price\)\|\|price<0/);
});
