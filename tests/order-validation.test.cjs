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
test('calculates the selected zone fee and never silently uses zero for missing selection', () => {
  const zones = [{name:'المعادي',price:35},{name:'زهراء المعادي',price:25}];
  assert.equal(order.deliveryFee('المعادي',zones,0),35);
  assert.equal(order.deliveryFee('',zones,0),null);
  assert.equal(order.deliveryFee('غير موجود',zones,0),null);
});
test('uses the default fee only when no zones are configured', () => {
  assert.equal(order.deliveryFee('',[],18),18);
  assert.equal(order.deliveryFee('',[],0),0);
});

test('deployment keeps Hosting available when Firebase Storage bucket is not initialized', () => {
  const fs = require('node:fs');
  const workflow = fs.readFileSync('.github/workflows/firebase-deploy.yml', 'utf8');
  assert.match(workflow, /firebase deploy --only storage --project protein-meat-hub --non-interactive/);
  assert.match(workflow, /Firebase Storage has not been set up/);
  assert.match(workflow, /Storage rules remain pending until the bucket is enabled/);
  assert.match(workflow, /Missing FIREBASE_SERVICE_ACCOUNT_PROTEIN_MEAT_HUB/);
});

test('admin stores compressed product images in separate Firestore documents without requiring Storage', () => {
  const fs = require('node:fs');
  const admin = fs.readFileSync('admin.html', 'utf8');
  const menu = fs.readFileSync('index.html', 'utf8');
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  assert.match(admin, /collection\("menuImages"\)/);
  assert.match(admin, /imageData:data/);
  assert.match(admin, /imageRef=id/);
  assert.match(admin, /hydrateMenuImages/);
  assert.match(admin, /data\.length>900000/);
  assert.match(menu, /collection\("menuImages"\)/);
  assert.match(menu, /imageMap\[item\.imageRef\]/);
  assert.match(rules, /match \/menuImages\/\{imageId\}/);
  assert.match(rules, /email_verified == true/);
  assert.match(rules, /imageData\.size\(\) < 900000/);
});

test('Storage rules restrict writes to verified admin and approved image types', () => {
  const fs = require('node:fs');
  const rules = fs.readFileSync('storage.rules', 'utf8');
  assert.match(rules, /email_verified == true/);
  assert.match(rules, /request\.resource\.size > 0/);
  assert.match(rules, /request\.resource\.size < 5 \* 1024 \* 1024/);
  assert.match(rules, /image\/jpeg.*image\/png.*image\/webp.*image\/avif/);
});
