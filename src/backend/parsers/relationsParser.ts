import type { RelationLink } from '../../shared/types';
import { parseTagAttributes } from './xmlHealer';

export interface ParsedRelationGroup {
  name: string;
  links: RelationLink[];
  attributes: string[];
}

/**
 * Parses `<Relations>` blocks including PC `<rp n="Arjun">` + multiple `<rr>` + pipe-separated `<ra>`.
 */
export function parseRelations(text: string): ParsedRelationGroup[] {
  const results: ParsedRelationGroup[] = [];
  const blockRe = /<Relations[^>]*>([\s\S]*?)<\/Relations>/gi;
  let blockMatch: RegExpExecArray | null;

  while ((blockMatch = blockRe.exec(text)) !== null) {
    const body = blockMatch[1];
    const rpRe = /<rp([^>]*)>([\s\S]*?)<\/rp>/gi;
    let rpMatch: RegExpExecArray | null;

    while ((rpMatch = rpRe.exec(body)) !== null) {
      const attrs = parseTagAttributes(rpMatch[1]);
      const name = (attrs.n || attrs.name || '').trim();
      if (!name) continue;
      const inner = rpMatch[2];

      const links: RelationLink[] = [];
      const rrRe = /<rr([^>]*)>([\s\S]*?)<\/rr>/gi;
      let rrMatch: RegExpExecArray | null;
      while ((rrMatch = rrRe.exec(inner)) !== null) {
        const rrAttrs = parseTagAttributes(rrMatch[1]);
        const raw = rrMatch[2].replace(/\s+/g, ' ').trim();
        if (!raw) continue;

        const parts = raw.split('|').map((p) => p.trim()).filter(Boolean);
        let target = rrAttrs.to || rrAttrs.t || '';
        let label = '';
        let attitude = '';

        if (!target && parts.length > 0) {
          const arrowParts = parts[0].split(/->|→|:/).map((p) => p.trim());
          if (arrowParts.length >= 2) {
            target = arrowParts[0];
            label = arrowParts.slice(1).join(': ');
          } else {
            target = parts[0];
          }
        }
        if (parts.length >= 2 && !label) {
          label = parts[1];
        } else if (parts.length >= 2) {
          attitude = parts.slice(1).join(' | ');
        }
        if (parts.length >= 3 && !attitude) {
          attitude = parts.slice(2).join(' | ');
        }

        if (target) {
          links.push({ target, label, attitude, raw });
        }
      }

      const attributes: string[] = [];
      const raRe = /<ra[^>]*>([\s\S]*?)<\/ra>/gi;
      let raMatch: RegExpExecArray | null;
      while ((raMatch = raRe.exec(inner)) !== null) {
        const pieces = raMatch[1]
          .split('|')
          .map((p) => p.replace(/\s+/g, ' ').trim())
          .filter(Boolean);
        attributes.push(...pieces);
      }

      results.push({ name, links, attributes });
    }
  }

  return results;
}
