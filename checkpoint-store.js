const fs = require('node:fs');

function createCheckpointStore(filePath) {
  return {
    load() {
      try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
      }
    },
    save(checkpoint) {
      const temporaryPath = `${filePath}.tmp`;
      fs.writeFileSync(temporaryPath, JSON.stringify(checkpoint), { mode: 0o600 });
      fs.renameSync(temporaryPath, filePath);
    }
  };
}

module.exports = { createCheckpointStore };