const { UpgradeService } = require('../Services/Common.Services/Upgrade.Service');
const { isMaintainer, verifySignatureEd25519 } = require('../Utils/AuthHelper');

class UpgradeController {
  constructor(message) {
    this._message = message;
    this._service = new UpgradeService(message);
  }

  async handleRequest() {
    try {
      if (this._message.Action !== 'UpgradeContract') {
        return { error: { message: 'Invalid action' } };
      }
      const userPubKeyHex = (this._message._userPubKeyHex || '').toLowerCase();
      if (!isMaintainer(userPubKeyHex)) {
        return { error: { message: 'Unauthorized' } };
      }
      const { version, description, zipBase64, zipSignatureHex } = this._message.data || {};
      if (!zipBase64 || !zipSignatureHex) {
        return { error: { message: 'Missing zip/signature' } };
      }
      const zipBuf = Buffer.from(zipBase64, 'base64');
      const verified = verifySignatureEd25519(zipBuf, zipSignatureHex, userPubKeyHex);
      if (!verified) {
        return { error: { message: 'Signature verification failed' } };
      }
      return await this._service.upgradeContract();
    } catch (e) {
      return { error: { message: e.message } };
    }
  }
}

module.exports = { UpgradeController };
