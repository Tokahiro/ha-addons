// Reads version sections ("## 1.2.0 (date)", "## 1.2.0 - date", "## [1.2.0]") of a CHANGELOG.md.
//   section <file> <version>             prints the text of one version, fails if it is empty.
//   upstream <file> <base> <latest> <url>  prints the stable versions after <base> up to <latest>,
//                                        newest first, as "### Upstream <version>" sections.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function parse(text) {
  const sections = [];
  let fence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fence = !fence;
    const head = !fence && line.match(/^## +(.*)$/);
    if (head) {
      const [, version, rest] = head[1].match(/^\[?v?([^\s\]]+)\]?(.*)$/);
      sections.push({ version, date: rest.match(/\d{4}-\d{2}-\d{2}/)?.[0], lines: [] });
    } else {
      sections.at(-1)?.lines.push(line);
    }
  }
  return sections.map(({ version, date, lines }) => ({ version, date, body: lines.join('\n').trim() }));
}

export function section(text, version) {
  return parse(text).find((s) => s.version === version)?.body ?? '';
}

function compare(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

export function upstream(text, base, latest, url) {
  const [from, to] = [base, latest].map((v) => v.replace(/^v/, ''));
  return parse(text)
    .filter((s) => /^\d+\.\d+\.\d+$/.test(s.version) && s.body)
    .filter((s) => compare(s.version, from) > 0 && compare(s.version, to) <= 0)
    .sort((a, b) => compare(b.version, a.version))
    .map(({ version, date, body }) => {
      const text = body
        .replace(/^(#{2,5}) /gm, '#$1 ')
        // "#12" would point to an issue of the fork's repository.
        .replace(/(^|[\s(,])#(\d+)\b/gm, `$1[#$2](${url}/issues/$2)`);
      return `### Upstream ${version}${date ? ` (${date})` : ''}\n\n${text}\n`;
    })
    .join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, file, ...args] = process.argv.slice(2);
  const text = readFileSync(file, 'utf8');
  if (command === 'section') {
    const body = section(text, args[0]);
    if (!body) {
      console.error(`${file} has no text under "## ${args[0]}". Add the changes of this version there.`);
      process.exit(1);
    }
    console.log(body);
  } else if (command === 'upstream') {
    process.stdout.write(upstream(text, ...args));
  } else {
    console.error('Usage: changelog.mjs section <file> <version> | upstream <file> <base> <latest> <url>');
    process.exit(2);
  }
}
