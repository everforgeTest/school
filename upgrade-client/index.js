const fs = require('fs');
const path = require('path');
const ContractService = require('./contract-service');

// Usage: node index.js <contractUrl> <zipFilePath> <version> <description>

(async () => {
  const contractUrl = process.argv[2];
  const filepath = process.argv[3];
  const versionStr = process.argv[4];
  const description = process.argv[5] || '';

  if (!contractUrl || !filepath || !versionStr) {
    console.error('Usage: node index.js <contractUrl> <zipFilePath> <version> <description>');
    process.exit(1);
  }

  const version = parseFloat(versionStr);
  if (isNaN(version)) { console.error('Invalid version'); process.exit(1); }

  const svc = new ContractService([contractUrl]);
  const ok = await svc.init();
  if (!ok) process.exit(1);

  const fileName = path.basename(filepath);
  const fileContent = fs.readFileSync(filepath);
  const zipBase64 = fileContent.toString('base64');
  const zipSignatureHex = svc.sign(fileContent);

  const submitData = {
    Service: 'Upgrade',
    Action: 'UpgradeContract',
    data: { version, description, zipBase64, zipSignatureHex }
  };

  console.log(`Uploading the file ${fileName} (${Math.round(fileContent.length / 1024)}KB)`);

  try {
    const res = await svc.submitInputToContract(submitData);
    console.log('Upgrade submission response:', res);
  } catch (e) {
    console.error('Upgrade submission failed:', e);
  } finally {
    process.exit(0);
  }
})();
