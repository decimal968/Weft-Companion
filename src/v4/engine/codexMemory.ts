/**
 * Weft Companion v4
 * Persistent-ready Codex memory (lore, documents, environmental artifacts).
 *
 * Generated prop markup is preserved strictly as inert archival data.
 * All updates are pure.
 */

import {
  combineLore,
  normalizeLoreKey,
  type ArtifactKind,
  type DocumentKind,
  type LoreRecord,
  type ParsedCodexStructure,
} from "../parsers/codex";

export interface ArchivedLore extends LoreRecord {
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface ArchivedDocument {
  id: string;
  key: string;
  kind: DocumentKind;
  title: string | null;
  content: string;
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface ArchivedArtifact {
  id: string;
  key: string;
  kind: ArtifactKind;
  title: string | null;
  sender: string | null;
  theme: string | null;
  /** Inert archival data only — never render via innerHTML. */
  content: string;
  containsMarkup: boolean;
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface CodexMemory {
  turn: number;
  lore: ArchivedLore[];
  documents: ArchivedDocument[];
  artifacts: ArchivedArtifact[];
}

export interface CodexReconciliationOptions {
  maxLore?: number;
  maxDocuments?: number;
  maxArtifacts?: number;
}

export interface CodexUpdate {
  state: CodexMemory;
  newLore: string[];
  newDocuments: number;
  newArtifacts: number;
}

const DEFAULT_MAX_LORE = 200;
const DEFAULT_MAX_DOCUMENTS = 120;
const DEFAULT_MAX_ARTIFACTS = 80;

function cloneCodex(state: CodexMemory): CodexMemory {
  return {
    turn: state.turn,
    lore: state.lore.map(entry => ({
      ...entry,
      alternatives: [...entry.alternatives],
    })),
    documents: state.documents.map(doc => ({ ...doc })),
    artifacts: state.artifacts.map(art => ({ ...art })),
  };
}

function documentKey(
  kind: DocumentKind,
  title: string | null,
  content: string,
): string {
  return normalizeLoreKey(
    `${kind}|${title ?? ""}|${content}`,
  );
}

function artifactKey(
  kind: ArtifactKind,
  title: string | null,
  sender: string | null,
  content: string,
): string {
  return normalizeLoreKey(
    `${kind}|${title ?? ""}|${sender ?? ""}|${content}`,
  );
}

export function createCodexMemory(): CodexMemory {
  return {
    turn: 0,
    lore: [],
    documents: [],
    artifacts: [],
  };
}

export function reconcileCodex(
  previous: CodexMemory,
  codex: ParsedCodexStructure,
  turn: number,
  options: CodexReconciliationOptions = {},
): CodexUpdate {
  if (!Number.isSafeInteger(turn) || turn <= previous.turn) {
    throw new RangeError("Codex reconciliation requires a newer turn");
  }

  const state = cloneCodex(previous);
  state.turn = turn;

  const newLore: string[] = [];
  let newDocuments = 0;
  let newArtifacts = 0;

  // Lore (preserve first rich definition, count mentions, collect alternatives)
  for (const mention of codex.lore) {
    const existingIndex = state.lore.findIndex(entry => entry.key === mention.key);
    if (existingIndex >= 0) {
      const existing = state.lore[existingIndex];
      const merged = combineLore(existing, mention);
      state.lore[existingIndex] = {
        ...merged,
        firstSeenTurn: existing.firstSeenTurn,
        lastSeenTurn: turn,
      };
    } else {
      const created = combineLore(null, mention);
      state.lore.push({
        ...created,
        firstSeenTurn: turn,
        lastSeenTurn: turn,
      });
      newLore.push(created.term);
    }
  }

  // Documents (preserve source order, dedupe identical content)
  for (const doc of codex.documents) {
    const key = documentKey(doc.kind, doc.title, doc.content);
    const existing = state.documents.find(entry => entry.key === key);
    if (existing) {
      existing.lastSeenTurn = turn;
    } else {
      state.documents.push({
        id: `doc:${state.documents.length + 1}:t${turn}`,
        key,
        kind: doc.kind,
        title: doc.title,
        content: doc.content,
        firstSeenTurn: turn,
        lastSeenTurn: turn,
      });
      newDocuments++;
    }
  }

  // Artifacts (note/sign/screen/prop — raw markup kept strictly as inert data)
  for (const art of codex.artifacts) {
    const key = artifactKey(art.kind, art.title, art.sender, art.content);
    const existing = state.artifacts.find(entry => entry.key === key);
    if (existing) {
      existing.lastSeenTurn = turn;
    } else {
      state.artifacts.push({
        id: `art:${state.artifacts.length + 1}:t${turn}`,
        key,
        kind: art.kind,
        title: art.title,
        sender: art.sender,
        theme: art.theme,
        content: art.content,
        containsMarkup: art.containsMarkup,
        firstSeenTurn: turn,
        lastSeenTurn: turn,
      });
      newArtifacts++;
    }
  }

  // Bounded caps
  const maxLore = options.maxLore ?? DEFAULT_MAX_LORE;
  const maxDocs = options.maxDocuments ?? DEFAULT_MAX_DOCUMENTS;
  const maxArts = options.maxArtifacts ?? DEFAULT_MAX_ARTIFACTS;

  if (state.lore.length > maxLore) {
    state.lore = state.lore.slice(state.lore.length - maxLore);
  }
  if (state.documents.length > maxDocs) {
    state.documents = state.documents.slice(state.documents.length - maxDocs);
  }
  if (state.artifacts.length > maxArts) {
    state.artifacts = state.artifacts.slice(state.artifacts.length - maxArts);
  }

  return {
    state,
    newLore,
    newDocuments,
    newArtifacts,
  };
}

export function searchCodex(state: CodexMemory, query: string) {
  const needle = normalizeLoreKey(query);
  if (!needle) {
    return {
      lore: [...state.lore],
      documents: [...state.documents],
      artifacts: [...state.artifacts],
    };
  }

  return {
    lore: state.lore.filter(
      entry =>
        entry.key.includes(needle) ||
        normalizeLoreKey(entry.definition ?? "").includes(needle),
    ),
    documents: state.documents.filter(
      doc =>
        normalizeLoreKey(doc.title ?? "").includes(needle) ||
        normalizeLoreKey(doc.content).includes(needle),
    ),
    artifacts: state.artifacts.filter(
      art =>
        normalizeLoreKey(art.title ?? "").includes(needle) ||
        normalizeLoreKey(art.sender ?? "").includes(needle) ||
        normalizeLoreKey(art.content).includes(needle),
    ),
  };
}

export function publicCodexView(state: CodexMemory) {
  return {
    turn: state.turn,
    loreCount: state.lore.length,
    documentCount: state.documents.length,
    artifactCount: state.artifacts.length,
  };
}

export type PublicCodexView = ReturnType<typeof publicCodexView>;
