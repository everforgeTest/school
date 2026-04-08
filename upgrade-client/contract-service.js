const HotPocket = require('hotpocket-js-client');
const bson = require('bson');

class ContractService {
  constructor(servers) {
    this.servers = servers;
    this.userKeyPair = null;
    this.client = null;
    this.isConnectionSucceeded = false;
    this.promiseMap = new Map();
  }

  async init() {
    if (this.userKeyPair == null) this.userKeyPair = await HotPocket.generateKeys();
    if (this.client == null) this.client = await HotPocket.createClient(this.servers, this.userKeyPair, { protocol: HotPocket.protocols.json });

    this.client.on(HotPocket.events.disconnect, () => { this.isConnectionSucceeded = false; console.log('Disconnected'); });
    this.client.on(HotPocket.events.connectionChange, (server, action) => { console.log(server + ' ' + action); });
    this.client.on(HotPocket.events.contractOutput, (r) => {
      r.outputs.forEach((o) => {
        let output = o;
        try { output = JSON.parse(o); } catch (e) { try { output = bson.deserialize(o); } catch { output = o; } }
        const pId = output.promiseId;
        if (output.error) this.promiseMap.get(pId)?.rejecter(output.error);
        else this.promiseMap.get(pId)?.resolver(output.success ?? output);
        this.promiseMap.delete(pId);
      });
    });

    if (!this.isConnectionSucceeded) {
      if (!(await this.client.connect())) { console.log('Connection failed.'); return false; }
      console.log('HotPocket Connected.');
      this.isConnectionSucceeded = true;
    }
    return true;
  }

  sign(dataBuffer) {
    if (!this.client || !this.client.sign) throw new Error('Client signing not available.');
    const sigHex = this.client.sign(dataBuffer);
    return sigHex;
  }

  submitInputToContract(inp) {
    let resolver, rejecter;
    const promiseId = Math.random().toString(16).slice(2);
    const payload = { promiseId, ...inp };
    const buf = Buffer.from(JSON.stringify(payload));
    this.client.submitContractInput(buf).then((input) => {
      input?.submissionStatus.then((s) => {
        if (s.status !== 'accepted') throw new Error('Ledger_Rejection: ' + s.reason);
      });
    }).catch((e) => { console.error('Submit failed:', e); });

    return new Promise((resolve, reject) => {
      resolver = resolve; rejecter = reject; this.promiseMap.set(promiseId, { resolver, rejecter });
    });
  }
}

module.exports = ContractService;
