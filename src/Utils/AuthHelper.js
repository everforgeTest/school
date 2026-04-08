const nacl = require('tweetnacl');

function isMaintainer(userPubKeyHex) {
  const expected = (process.env.MAINTAINER_PUBKEY || '').toLowerCase();
  if (!expected || expected.length === 0) return false;
  const provided = (userPubKeyHex || '').toLowerCase();
  return provided === expected;
}

function verifySignatureEd25519(dataBuffer, signatureHex, pubKeyHex) {
  if (!signatureHex || !pubKeyHex) return false;
  try {
    const sig = Buffer.from(signatureHex, 'hex');
    const pk = Buffer.from(pubKeyHex, 'hex');
    return nacl.sign.detached.verify(new Uint8Array(dataBuffer), new Uint8Array(sig), new Uint8Array(pk));
  } catch (e) {
    return false;
  }
}

module.exports = { isMaintainer, verifySignatureEd25519 };
