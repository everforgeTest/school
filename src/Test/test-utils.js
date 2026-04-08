const HotPocket = require('hotpocket-js-client');

async function connect(urls) {
  const userKeyPair = await HotPocket.generateKeys();
  const client = await HotPocket.createClient(urls, userKeyPair);
  if (!await client.connect()) throw new Error('Connection failed');
  return client;
}

function assertEqual(a, b, msg) {
  if (a !== b) throw new Error('Assertion failed: ' + msg + ` (expected ${b}, got ${a})`);
}

function assertSuccessResponse(res, msg) {
  if (!res || res.error) throw new Error('Expected success: ' + msg + ' got ' + JSON.stringify(res));
}

function assertErrorResponse(res, msg) {
  if (!res || !res.error) throw new Error('Expected error: ' + msg + ' got ' + JSON.stringify(res));
}

module.exports = { connect, assertEqual, assertSuccessResponse, assertErrorResponse };
