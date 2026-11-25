import {readdir, readFile, writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// The server prefers gzip siblings. Regenerate them after changing source.
async function compress(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) await compress(file);
    else if (/\.(js|css|svg)$/.test(entry.name)) {
      await writeFile(file + '.gz', gzipSync(await readFile(file), {level: 9}));
    }
  }
}
await compress(fileURLToPath(new URL('../public/', import.meta.url)));
console.log('Compressed public assets regenerated.');
