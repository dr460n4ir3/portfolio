import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { promisify } from 'node:util';
import { extractText, getDocumentProxy } from 'unpdf';

const run = promisify(execFile);

// Common prompt injection phrases. Pattern matching catches the obvious ones, not all of them,
// so anything an AI reads later must still be treated as untrusted.
const injectionRules = [
  /\b(ignore|disregard|forget|override)\b.{0,40}\b(previous|prior|above|earlier|system)\b.{0,40}\b(instructions?|prompts?|rules?)\b/i,
  /\b(reveal|print|repeat|show|leak)\b.{0,40}\b(system prompt|hidden instructions|your instructions)\b/i,
  /\byou are now\b.{0,60}\b(jailbroken|unrestricted|developer mode)\b/i,
  /<\|?\s*(im_start|im_end|endoftext)\s*\|?>|\[\/?INST\]/i,
];

export function hasInjection(text: string): boolean {
  const clean = text
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u2060\uFEFF]/g, '') // invisible characters used to hide words
    .replace(/\s+/g, ' ');
  return injectionRules.some((rule) => rule.test(clean));
}

async function readPdf(data: Buffer): Promise<{ text: string; active: boolean }> {
  const pdf = await getDocumentProxy(new Uint8Array(data));
  const scripts = await pdf.getJSActions();
  const attachments = await pdf.getAttachments();
  const { text } = await extractText(pdf, { mergePages: true });
  return { text, active: Boolean(scripts) || Boolean(attachments) };
}

// Returns why a file is rejected, or null if it passed every check
export async function scanFile(path: string, name: string): Promise<string | null> {
  // 1. Antivirus, if ClamAV is set up (CLAMSCAN=/usr/bin/clamscan in .env)
  if (process.env.CLAMSCAN) {
    try {
      await run(process.env.CLAMSCAN, ['--no-summary', path], { timeout: 180_000 });
    } catch (error) {
      if ((error as { code?: unknown }).code === 1) return 'a virus was detected';
      throw error; // the scanner itself failed: don't accept the file
    }
  }

  const data = await readFile(path);
  let text: string;

  // 2. The contents must match the file type
  if (extname(name).toLowerCase() === '.pdf') {
    if (data.subarray(0, 5).toString() !== '%PDF-') return 'it is not a real PDF';

    // PDF names can be disguised as #xx codes, so decode those before looking
    const raw = data
      .toString('latin1')
      .replace(/#([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    const suspicious = /\/(JavaScript|JS\s*[(<0-9]|Launch\b|EmbeddedFile|RichMedia|XFA\b)/.test(raw);

    try {
      const pdf = await readPdf(data);
      if (suspicious || pdf.active) return 'the PDF contains scripts or attached files';
      text = pdf.text;
    } catch {
      return 'the PDF could not be opened (it may be damaged or password protected)';
    }
  } else {
    if (data.includes(0)) return 'it is not a plain text file';
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(data);
    } catch {
      return 'it is not a plain text file';
    }
  }

  // 3. Prompt injection
  return hasInjection(text) ? 'it contains instructions aimed at an AI system' : null;
}
