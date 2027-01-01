import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith('.jsx') || entry.name.endsWith('.js')) files.push(full);
  }
  return files;
}

function used(name, body) {
  const re = new RegExp(`\\b${name}\\b`);
  return re.test(body);
}

for (const file of walk(path.join(root, 'src'))) {
  if (file.endsWith('data.js') || file.endsWith('ui.jsx') || file.includes(`${path.sep}api${path.sep}`) || file.includes(`${path.sep}lib${path.sep}`) || file.includes(`${path.sep}hooks${path.sep}`) || file.includes(`${path.sep}context${path.sep}`)) continue;
  let text = fs.readFileSync(file, 'utf8');
  const original = text;

  text = text.replace(/import \{([\s\S]*?)\} from '([^']+)';/g, (full, names, from) => {
    const body = text.slice(text.indexOf(full) + full.length);
    const kept = names.split(',').map((part) => part.trim()).filter(Boolean).filter((name) => used(name.split(' as ').pop().trim(), body));
    if (!kept.length) return '';
    if (!names.includes('\n')) return `import { ${kept.join(', ')} } from '${from}';`;
    return `import {\n  ${kept.join(',\n  ')},\n} from '${from}';`;
  });

  text = text.replace(/const \{\n([\s\S]*?)\} = useDoctor\(\);/, (full, inner) => {
    const body = text.slice(text.indexOf(full) + full.length);
    const lines = inner.split('\n').map((line) => line.trim()).filter(Boolean);
    const kept = lines.filter((line) => {
      const alias = line.includes(':') ? line.split(':')[1].replace(',', '').trim() : line.replace(',', '').trim();
      return used(alias, body);
    });
    if (!kept.length) return 'const {} = useDoctor();';
    return `const {\n${kept.map((line) => `    ${line.endsWith(',') ? line : `${line},`}`).join('\n')}\n  } = useDoctor();`;
  });

  text = text.replace(/\n  const P = patientCatalog;\n/, (full) => used('P', text.replace(full, '\n')) ? full : '\n');
  text = text.replace(/\n  const byId = patientById;\n/, (full) => used('byId', text.replace(full, '\n')) ? full : '\n');
  text = text.replace(/\n{3,}/g, '\n\n');

  if (text !== original) fs.writeFileSync(file, text);
}

console.log('cleaned unused imports');
