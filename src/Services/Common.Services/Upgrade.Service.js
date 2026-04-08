const { FileService } = require('./FileService');
const { SharedService } = require('./SharedService');
const { SqliteDatabase } = require('./dbHandler').default;
const Tables = require('../../Constants/Tables');
const settings = require('../../settings.json').settings;

class UpgradeService {
  constructor(message) {
    this._message = message;
    this._dbContext = new SqliteDatabase(settings.dbPath);
  }

  async upgradeContract() {
    const resObj = {};
    try {
      const { version, description, zipBase64 } = this._message.data;
      if (typeof version !== 'number') throw new Error('Invalid version.');

      this._dbContext.open();
      let row = await this._dbContext.getLastRecord(Tables.CONTRACTVERSION);
      const currentVersion = row && row.Version ? row.Version : 1.0;
      if (version <= currentVersion) {
        throw new Error('Incoming version must be greater than current version.');
      }

      const zipBuf = Buffer.from(zipBase64, 'base64');
      FileService.writeFile(settings.newContractZipFileName, zipBuf);

      const shellScriptContent = "#!/bin/bash\
\
echo \"Post execution started\"\
\
! command -v unzip &>/dev/null && apt-get update && apt-get install --no-install-recommends -y unzip\
\
zip_file=\"" + settings.newContractZipFileName + "\"\
\
unzip -o -d ./ \"$zip_file\" >>/dev/null\
\
rm \"$zip_file\" >>/dev/null\
\
echo \"Upgrade bundle extracted.\"\
";

      FileService.writeFile(settings.postExecutionScriptName, shellScriptContent);
      FileService.changeMode(settings.postExecutionScriptName, 0o777);

      const data = {
        Version: version,
        Description: description,
        CreatedOn: SharedService.getCurrentTimestamp(),
        LastUpdatedOn: SharedService.getCurrentTimestamp()
      };
      const ins = await this._dbContext.insertValue(Tables.CONTRACTVERSION, data);
      resObj.success = { message: 'Contract upgraded.', id: ins.lastId, version: version };
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }
}

module.exports = { UpgradeService };
