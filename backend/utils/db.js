const fs = require('fs/promises');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

const DEFAULT_DB = {
  users: [],
  profiles: [],
  history: [],
};

let writeQueue = Promise.resolve();

async function ensureDbFile() {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

async function readDb() {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw || '{}');
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
    history: Array.isArray(parsed.history) ? parsed.history : [],
  };
}

function writeDb(updater) {
  const next = writeQueue.then(async () => {
    const current = await readDb();
    const updated = await updater(current);
    const tmpPath = `${DB_PATH}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(updated, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
    return updated;
  });
  writeQueue = next.catch(() => {});
  return next;
}

module.exports = {
  readDb,
  writeDb,
};
