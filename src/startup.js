const HotPocket = require('hotpocket-nodejs-contract');
const { Controller } = require('./controller');
const { DBInitializer } = require('./Data.Deploy/initDB');
const { SharedService } = require('./Services/Common.Services/SharedService');
const Tables = require('./Constants/Tables');
const { SqliteDatabase } = require('./Services/Common.Services/dbHandler').default;
const { loadEnvFromFile } = require('./Utils/loadEnv');

loadEnvFromFile();

const settings = require('./settings.json').settings;

function readUserPubKeyHex(user) {
  let pk = user.publicKey || user.pubKey || user.pubkey;
  if (!pk) return '';
  if (Buffer.isBuffer(pk)) return pk.toString('hex');
  if (typeof pk === 'string') return pk;
  try { return Buffer.from(pk).toString('hex'); } catch { return ''; }
}

const schoolContract = async (ctx) => {
  console.log('School system contract is running.');

  SharedService.context = ctx;
  const isReadOnly = ctx.readonly;

  if (!isReadOnly) {
    ctx.unl.onMessage((node, msg) => {
      try {
        const obj = JSON.parse(msg.toString());
        if (obj.type) SharedService.nplEventEmitter.emit(obj.type, node, msg);
      } catch (e) { /* ignore */ }
    });
  }

  try { await DBInitializer.init(); } catch (e) { console.error(e); }

  const dbContext = new SqliteDatabase(settings.dbPath);
  try {
    dbContext.open();
    const row = await dbContext.getLastRecord(Tables.CONTRACTVERSION);
    const ver = row && row.Version ? row.Version : 1.0;
    console.log('Current contract version:', ver);
  } catch (e) { console.error('Error while getting contract version', e); }
  finally { dbContext.close(); }

  const controller = new Controller();

  for (const user of ctx.users.list()) {
    for (const input of user.inputs) {
      const buf = await ctx.users.read(input);
      let message = null;
      try { message = JSON.parse(buf); } catch (e) { try { message = require('bson').deserialize(buf); } catch (e2) { message = null; } }
      if (!message) continue;
      message._userPubKeyHex = readUserPubKeyHex(user);
      await controller.handleRequest(user, message, isReadOnly);
    }
  }
};

const hpc = new HotPocket.Contract();
hpc.init(schoolContract, HotPocket.clientProtocols.JSON, true);
