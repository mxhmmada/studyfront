import { Block, BlockType } from '@/types/models';
import { v4 as uuidv4 } from 'uuid';

/**
 * Parse pasted markdown text into an array of blocks.
 * This handles block-level markdown syntax only.
 */
export function parseMarkdownToBlocks(markdown: string): Block[] {
  const lines = markdown.split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block (fenced)
    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({
        id: uuidv4(),
        type: 'code',
        content: codeLines.join('\n'),
        language: language || undefined,
      });
      continue;
    }

    // Equation block
    if (line.startsWith('$$')) {
      const eqLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('$$')) {
        eqLines.push(lines[i]);
        i++;
      }
      i++; // skip closing $$
      blocks.push({
        id: uuidv4(),
        type: 'equation',
        content: eqLines.join('\n'),
      });
      continue;
    }

    // Empty line → skip
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Divider
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      blocks.push({ id: uuidv4(), type: 'divider', content: '' });
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push({ id: uuidv4(), type: 'heading3', content: line.slice(4) });
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push({ id: uuidv4(), type: 'heading2', content: line.slice(3) });
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      blocks.push({ id: uuidv4(), type: 'heading1', content: line.slice(2) });
      i++;
      continue;
    }

    // Quote
    if (line.startsWith('> ')) {
      blocks.push({ id: uuidv4(), type: 'quote', content: line.slice(2) });
      i++;
      continue;
    }

    // Callout (custom syntax)
    if (line.startsWith('::: ') || line.startsWith('> ! ')) {
      const prefix = line.startsWith('::: ') ? 4 : 4;
      blocks.push({ id: uuidv4(), type: 'callout', content: line.slice(prefix) });
      i++;
      continue;
    }

    // To-do
    if (line.startsWith('- [ ] ') || line.startsWith('- [x] ') || line.startsWith('- [X] ')) {
      const checked = line.startsWith('- [x] ') || line.startsWith('- [X] ');
      blocks.push({ id: uuidv4(), type: 'to_do', content: line.slice(6), checked });
      i++;
      continue;
    }
    if (line.startsWith('[] ') || line.startsWith('[ ] ')) {
      const prefix = line.startsWith('[] ') ? 3 : 4;
      blocks.push({ id: uuidv4(), type: 'to_do', content: line.slice(prefix), checked: false });
      i++;
      continue;
    }

    // Bulleted list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      blocks.push({ id: uuidv4(), type: 'bulleted_list', content: line.slice(2) });
      i++;
      continue;
    }

    // Numbered list
    const numberedMatch = line.match(/^\d+\.\s(.*)$/);
    if (numberedMatch) {
      blocks.push({ id: uuidv4(), type: 'numbered_list', content: numberedMatch[1] });
      i++;
      continue;
    }

    // Default: text
    blocks.push({ id: uuidv4(), type: 'text', content: line });
    i++;
  }

  return blocks.length > 0 ? blocks : [{ id: uuidv4(), type: 'text', content: '' }];
}

/**
 * Check if pasted text looks like markdown (has markdown syntax).
 */
export function looksLikeMarkdown(text: string): boolean {
  const lines = text.split('\n');
  if (lines.length < 2) return false;
  
  const mdPatterns = [
    /^#{1,3}\s/,      // headings
    /^[-*]\s/,         // bullets
    /^\d+\.\s/,        // numbered
    /^>\s/,            // quote
    /^```/,            // code fence
    /^---+$/,          // divider
    /^- \[[ xX]\]/,    // to-do
    /^\$\$/,           // equation
  ];

  let matches = 0;
  for (const line of lines) {
    if (mdPatterns.some(p => p.test(line.trim()))) {
      matches++;
    }
  }

  // If at least 2 lines have markdown syntax, treat as markdown
  return matches >= 2;
}
