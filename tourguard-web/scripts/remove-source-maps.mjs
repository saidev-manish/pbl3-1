 import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';

async function removeSourceMaps(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await removeSourceMaps(entryPath);
    } else if (entry.name.endsWith('.map')) {
      await rm(entryPath);
    }
  }));
}

await removeSourceMaps(path.join(process.cwd(), '.next'));
