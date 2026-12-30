import fs from 'node:fs';
import path from 'node:path';

export interface SecretScanFinding {
  file: string;
  line: number;
  kind: 'groq_key_pattern' | 'client_groq_env_ref';
}

export interface StartupSecurityReport {
  groqKeyPresent: boolean;
  groqKeyFormatValid: boolean;
  clientFindings: SecretScanFinding[];
}

const CLIENT_SCAN_TARGETS = ['src', 'public', 'dist', 'index.html'];
const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.html',
  '.css',
  '.svg',
  '.txt',
  '.webmanifest',
  '.md',
  '.map',
]);

// Matches Groq provider key prefixes and client-exposed env references (never logs secret value)
const LEAK_RULES: { kind: SecretScanFinding['kind']; regex: RegExp }[] = [
  { kind: 'groq_key_pattern', regex: /gsk_[A-Za-z0-9_-]{8,}/ },
  { kind: 'client_groq_env_ref', regex: /\b(?:VITE|NEXT_PUBLIC|REACT_APP)_GROQ_API_KEY\b/ },
];

function collectFiles(targetPath: string, rootDir: string, out: string[]): void {
  if (!fs.existsSync(targetPath)) return;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (TEXT_EXTENSIONS.has(path.extname(targetPath).toLowerCase())) {
      out.push(targetPath);
    }
    return;
  }
  if (!stat.isDirectory()) return;

  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const childPath = path.join(targetPath, entry.name);
    const resolved = path.resolve(childPath);
    const resolvedRoot = path.resolve(rootDir);
    if (!resolved.startsWith(resolvedRoot + path.sep)) continue;
    collectFiles(childPath, rootDir, out);
  }
}

export function scanClientFilesForLeakedKeys(
  rootDir = process.cwd()
): SecretScanFinding[] {
  const files: string[] = [];
  for (const rel of CLIENT_SCAN_TARGETS) {
    collectFiles(path.join(rootDir, rel), rootDir, files);
  }

  const findings: SecretScanFinding[] = [];
  for (const filePath of files) {
    let content: string;
    try {
      content = fs.readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of LEAK_RULES) {
        if (rule.regex.test(line)) {
          findings.push({
            file: path.relative(rootDir, filePath),
            line: i + 1,
            kind: rule.kind,
          });
        }
      }
    }
  }

  return findings;
}

export function assertStartupSecretsConfigured(options?: {
  rootDir?: string;
  strictMissingKey?: boolean;
  groqKeyOverride?: string;
}): StartupSecurityReport {
  const rootDir = options?.rootDir ?? process.cwd();
  const strictMissingKey =
    options?.strictMissingKey ??
    (process.env.NODE_ENV === 'production' || process.env.STRICT_GROQ_KEY === 'true');

  const clientFindings = scanClientFilesForLeakedKeys(rootDir);
  if (clientFindings.length > 0) {
    const locations = clientFindings
      .map((f) => `  - ${f.file}:${f.line} (${f.kind})`)
      .join('\n');
    throw new Error(
      `[SECURITY FATAL] Potential provider API key leak detected in client/public files:\n${locations}\nRemove all provider keys from client/public code and keep GROQ_API_KEY strictly server-side.`
    );
  }

  const rawKey = (
    options?.groqKeyOverride !== undefined
      ? options.groqKeyOverride
      : (process.env.GROQ_API_KEY ?? '')
  ).trim();
  const groqKeyPresent = rawKey.length > 0;
  const groqKeyFormatValid =
    groqKeyPresent &&
    rawKey.startsWith('gsk_') &&
    rawKey.length >= 20 &&
    !/\s/.test(rawKey);

  if (!groqKeyPresent) {
    const message =
      '[SECURITY ERROR] GROQ_API_KEY is missing from server environment. Configure GROQ_API_KEY strictly server-side (never in VITE_* or client code).';
    if (strictMissingKey) {
      throw new Error(message);
    }
    console.error(
      `\n${'='.repeat(72)}\n${message}\nRunning in grounded local fallback mode until GROQ_API_KEY is set.\n${'='.repeat(72)}\n`
    );
  } else if (!groqKeyFormatValid) {
    const message =
      '[SECURITY ERROR] GROQ_API_KEY appears malformed (expected non-whitespace gsk_* key).';
    if (strictMissingKey) {
      throw new Error(message);
    }
    console.error(`\n${'='.repeat(72)}\n${message}\n${'='.repeat(72)}\n`);
  }

  return {
    groqKeyPresent,
    groqKeyFormatValid,
    clientFindings,
  };
}
