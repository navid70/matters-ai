import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const MARKDOWN_EXTENSIONS = new Set(['.md', '.markdown']);
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage']);
const LINK_PATTERN = /!?\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+[^)]*)?\)/g;

function removeFencedCodeBlocks(source) {
  let fence = null;
  return source.split(/\r?\n/).map(line => {
    const trimmed = line.trimStart();
    const marker = trimmed.match(/^(`{3,}|~{3,})/);

    if (!fence && marker) {
      fence = { character: marker[1][0], length: marker[1].length };
      return '';
    }

    if (fence) {
      if (marker && marker[1][0] === fence.character && marker[1].length >= fence.length) {
        fence = null;
      }
      return '';
    }

    return line;
  }).join('\n');
}

function isExternalOrNonFileTarget(target) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/|\/|#)/i.test(target);
}

async function collectMarkdownFiles(directory, root, result = []) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRECTORIES.has(entry.name)) {
        await collectMarkdownFiles(path.join(directory, entry.name), root, result);
      }
      continue;
    }

    if (entry.isFile() && MARKDOWN_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      result.push(path.relative(root, path.join(directory, entry.name)).split(path.sep).join('/'));
    }
  }
  return result;
}

export async function validateLocalLinks(rootDirectory = process.cwd()) {
  const root = path.resolve(rootDirectory);
  const files = await collectMarkdownFiles(root, root);
  const errors = [];

  for (const relativeFile of files) {
    const absoluteFile = path.join(root, relativeFile);
    const source = await readFile(absoluteFile, 'utf8');
    const searchable = removeFencedCodeBlocks(source);
    LINK_PATTERN.lastIndex = 0;

    for (const match of searchable.matchAll(LINK_PATTERN)) {
      let target = match[1];
      if (target.startsWith('<') && target.endsWith('>')) target = target.slice(1, -1);
      if (isExternalOrNonFileTarget(target)) continue;

      let decodedTarget;
      try {
        decodedTarget = decodeURIComponent(target);
      } catch {
        errors.push({ file: relativeFile, line: searchable.slice(0, match.index).split('\n').length, target, reason: 'invalid URL encoding' });
        continue;
      }

      const fileTarget = decodedTarget.split(/[?#]/, 1)[0];
      if (!fileTarget) continue;

      const resolvedTarget = path.resolve(path.dirname(absoluteFile), fileTarget);
      try {
        await stat(resolvedTarget);
      } catch {
        errors.push({
          file: relativeFile,
          line: searchable.slice(0, match.index).split('\n').length,
          target,
          reason: 'target does not exist'
        });
      }
    }
  }

  return errors.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const errors = await validateLocalLinks(process.argv[2] ?? process.cwd());
  if (errors.length > 0) {
    for (const error of errors) {
      console.error(`${error.file}:${error.line}: ${error.target} (${error.reason})`);
    }
    process.exitCode = 1;
  } else {
    console.log('Local Markdown links: OK');
  }
}
