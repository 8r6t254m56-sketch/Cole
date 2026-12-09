import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureTrilingualTitles } from './video-title-i18n.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../src/data/allBiliVideos.json');

async function main() {
  const force = process.argv.includes('--force');
  const videos = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  console.log(`Loaded ${videos.length} videos from ${DATA_PATH}. Starting trilingual title generation...`);

  const { updatedCount, translatedEnCount } = await ensureTrilingualTitles(videos, { force });

  fs.writeFileSync(DATA_PATH, `${JSON.stringify(videos, null, 2)}\n`, 'utf8');
  console.log(
    `Done! Updated ${updatedCount} field(s) (${translatedEnCount} English titles translated).`,
  );

  // 打印前 5 条样例以便快速核对质量
  console.log('\nSample translated entries:');
  for (const v of videos.slice(0, 5)) {
    console.log(`- [${v.bvid}]`);
    console.log(`  CN: ${v.title}`);
    console.log(`  TW: ${v.titleZhTW}`);
    console.log(`  EN: ${v.titleEn}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
