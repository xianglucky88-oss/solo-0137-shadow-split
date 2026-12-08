import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';

const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  const home = await fetch(`${origin}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /type="module"/);
  const script = await fetch(`${origin}/assets/app.js`);
  assert.match(script.headers.get('content-type'), /javascript/);
  await script.text();
  const model = await (await fetch(`${origin}${api}/sample`)).json();
  const post = body => fetch(`${origin}${api}/evaluate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
  const legacy = await post(JSON.stringify(model));
  assert.equal(legacy.status, 200);
  assert.equal((await legacy.json()).version, 1);
  const malformed = await post('{');
  assert.equal(malformed.status, 400);
  const invalid = await post('{}');
  assert.equal(invalid.status, 422);
  const missing = await fetch(`${origin}/assets/unknown.js`);
  assert.equal(missing.status, 404);
  const submit = async (operation, input, expected = 200) => {
    const response = await fetch(`${origin}${api}/${operation}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
    });
    const data = await response.json();
    assert.equal(response.status, expected, data.error);
    return data;
  };
  const experiment = (input, expected) => submit('sweep', input, expected);
  const calculate = input => submit('evaluate', input);

  const result = await experiment({ scene: model, sampleBudget: 1 });
  assert.equal(result.variants.length, 3);
  assert.ok(result.receivers > 0);
  assert.ok(result.variants.slice(1).every(variant => !variant.eligible));
  assert.equal(result.selected, 0);
  for (const variant of result.variants) {
    const baseline = await calculate({ ...model, pcf: variant.radius });
    assert.equal(variant.probe?.visibility, baseline.probe.lookup.visibility);
    for (const [i, layer] of variant.layers.entries()) {
      assert.equal(layer.compared, baseline.stats[i].compared);
      assert.equal(layer.falseLit + layer.falseShadow, baseline.stats[i].disagreements);
    }
  }
  await experiment({ scene: model, sampleBudget: 0 }, 422);
  console.log('HTTP 与共享参考、采样预算、逐级偏差和探针一致性通过');
} finally {
  server.close();
}
