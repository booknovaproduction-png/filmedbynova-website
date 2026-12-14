// Copies films and photos from the repo's upload folders (1/media, 2/media, 3/media
// and the DSC portraits at the root) into web/public/media, so the app serves them
// at /media/... The copies are not committed. Runs before `dev` and `build`.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(web, "..");
const out = join(web, "public", "media");
mkdirSync(out, { recursive: true });

let copied = 0;
const copy = (from, to) => {
  if (existsSync(to) && statSync(to).size === statSync(from).size) return;
  cpSync(from, to);
  copied += 1;
};

for (const dir of readdirSync(repo)) {
  const media = join(repo, dir, "media");
  if (!/^\d+$/.test(dir) || !existsSync(media)) continue;
  for (const file of readdirSync(media)) copy(join(media, file), join(out, file));
}
for (const file of readdirSync(repo)) {
  if (/^DSC.*\.jpg$/.test(file)) copy(join(repo, file), join(out, `portrait-${file.slice(3)}`));
}
console.log(`media: ${readdirSync(out).length} files in public/media (${copied} copied)`);
