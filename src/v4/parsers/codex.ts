/**
 * Weft Companion v4
 * Lore, documents and recoverable artifacts.
 *
 * Generated HTML is archival data only.
 * It must never be inserted as trusted DOM content.
 */

import {
  elements,
  inlineText,
  trackingSource,
} from "./markup";

import {
  bracketBlocks,
  removeBracketBlocks,
} from "./brackets";

export const DOCUMENT_TAGS = [
  "DOCUMENT",
  "LETTER",
  "RECORD",
  "TRANSCRIPT",
  "LOG",
  "ARCHIVE",
  "CLIPPING",
  "ANNOTATION",
] as const;

export type DocumentKind =
  typeof DOCUMENT_TAGS[number];

export type ArtifactKind =
  | "note"
  | "sign"
  | "screen"
  | "prop";

export interface LoreMention {
  term: string;
  key: string;
  definition: string | null;
  mentionOnly: boolean;
}

export interface ParsedDocument {
  kind: DocumentKind;
  title: string | null;
  content: string;
  index: number;
}

export interface ParsedArtifact {
  kind: ArtifactKind;
  title: string | null;
  sender: string | null;
  theme: string | null;
  content: string;
  index: number;
  containsMarkup: boolean;
}

export function normalizeLoreKey(
  input: string,
): string {
  return inlineText(input)
    .normalize("NFKC")
    .toLowerCase();
}

export function parseLore(
  input: string,
): LoreMention[] {
  const result: LoreMention[] = [];

  for (const node of elements(input, "lore")) {
    const term = inlineText(
      node.attributes.term ?? "",
    );

    if (!term) continue;

    const key = normalizeLoreKey(term);

    const definition = inlineText(node.body);

    const mentionOnly =
      !definition ||
      normalizeLoreKey(definition) === key;

    result.push({
      term,
      key,
      definition: mentionOnly ? null : definition,
      mentionOnly,
    });
  }

  return result;
}

/**
 * Preserve an established useful definition when
 * a later reply merely repeats the term itself.
 *
 * Conflicting rich definitions are retained as
 * alternatives for later reconciliation.
 */
export interface LoreRecord {
  term: string;
  key: string;
  definition: string | null;
  alternatives: string[];
  mentions: number;
}

export function combineLore(
  previous: LoreRecord | null,
  mention: LoreMention,
): LoreRecord {
  if (previous && previous.key !== mention.key) {
    throw new Error("Cannot combine different lore terms");
  }

  if (!previous) {
    return {
      term: mention.term,
      key: mention.key,
      definition: mention.definition,
      alternatives: [],
      mentions: 1,
    };
  }

  const alternatives = [...previous.alternatives];

  const definition =
    previous.definition ?? mention.definition;

  if (
    previous.definition &&
    mention.definition &&
    normalizeLoreKey(previous.definition) !==
      normalizeLoreKey(mention.definition) &&
    !alternatives.some(
      item =>
        normalizeLoreKey(item) ===
        normalizeLoreKey(mention.definition!),
    )
  ) {
    alternatives.push(mention.definition);
  }

  return {
    ...previous,
    definition,
    alternatives,
    mentions: previous.mentions + 1,
  };
}

export function parseDocuments(
  input: string,
): ParsedDocument[] {
  const result: ParsedDocument[] = [];

  for (const kind of DOCUMENT_TAGS) {
    for (const block of bracketBlocks(input, kind)) {
      result.push({
        kind,
        title: block.title,
        content: block.body,
        index: block.index,
      });
    }
  }

  return result.sort((a, b) => a.index - b.index);
}

export function parseArtifacts(
  input: string,
): ParsedArtifact[] {
  const result: ParsedArtifact[] = [];

  const source = input
    .replace(/<!--[\s\S]*?-->/g, "\n")
    .replace(/```[\s\S]*?```/g, "\n");

  const kinds: ArtifactKind[] = [
    "note",
    "sign",
    "screen",
    "prop",
  ];

  const props = elements(source, "prop");

  for (const kind of kinds) {
    for (const node of elements(source, kind)) {
      if (
        kind !== "prop" &&
        props.some(prop =>
          node.index > prop.index &&
          node.index < prop.index + prop.raw.length
        )
      ) {
        continue;
      }

      result.push({
        kind,

        title:
          node.attributes.title?.trim() ||
          null,

        sender:
          node.attributes.from?.trim() ||
          null,

        theme: node.attributes.th || null,

        content: node.body,

        index: node.index,

        containsMarkup:
          kind === "prop" ||
          /<[A-Za-z][^>]*>/.test(node.body),
      });
    }
  }

  return result.sort((a, b) => a.index - b.index);
}

export function parseCodexStructure(
  input: string,
) {
  const source = trackingSource(input);

  const documents = parseDocuments(source);

  const withoutDocuments = removeBracketBlocks(
    source,
    DOCUMENT_TAGS,
  );

  const artifactSource = removeBracketBlocks(
    input,
    DOCUMENT_TAGS,
  );

  return {
    lore: parseLore(withoutDocuments),

    documents,

    artifacts: parseArtifacts(artifactSource),
  };
}

export type ParsedCodexStructure =
  ReturnType<typeof parseCodexStructure>;
