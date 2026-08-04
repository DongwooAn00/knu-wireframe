import "server-only";

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { ScreenDocument } from "@/types/screen";
import type { UdcCatalogItem } from "@/types/knowledge";

const KNOWLEDGE_ROOT = path.join(process.cwd(), "knowledge");
const MAX_DOMAINS = 1;
const MAX_UDCS = 2;
const MAX_EXAMPLES = 1;
const MAX_KNOWLEDGE_CHARACTERS = 120_000;

interface KnowledgeCandidate {
  id: string;
  type: "domain" | "udc" | "example";
  keywords: string[];
  relatedUdc: string[];
  files: string[];
  score: number;
}

export interface ScreenKnowledgeContext {
  content: string;
  sources: string[];
  requiredUdcIds: string[];
  unknownUdcIds: string[];
}

export async function loadScreenKnowledge(
  request: string,
  screen: ScreenDocument,
): Promise<ScreenKnowledgeContext> {
  const searchText = normalizeSearchText(
    `${request} ${screen.title} ${screen.description}`,
  );
  const designFiles = await listFiles(path.join(KNOWLEDGE_ROOT, "design"), ".md");
  const domains = await loadMarkdownCandidates("domains", "domain");
  const udcs = await loadDirectoryCandidates("udc", "udc", "component.html");
  const examples = await loadDirectoryCandidates(
    "examples",
    "example",
    "screen.html",
  );
  const requestedUdcIds = extractRequestedUdcIds(request);
  const availableUdcIds = new Set(udcs.map((candidate) => candidate.id));
  const requiredUdcIds = requestedUdcIds.filter((id) =>
    availableUdcIds.has(id),
  );
  const unknownUdcIds = requestedUdcIds.filter(
    (id) => !availableUdcIds.has(id),
  );

  scoreCandidates(domains, searchText);
  const selectedDomains = selectCandidates(domains, MAX_DOMAINS);
  const relatedUdcIds = new Set(
    selectedDomains.flatMap((domain) => domain.relatedUdc),
  );

  scoreCandidates(udcs, searchText, relatedUdcIds);
  const forcedUdcs = requiredUdcIds
    .map((id) => udcs.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is KnowledgeCandidate => Boolean(candidate));
  const selectedUdcs = [
    ...forcedUdcs,
    ...selectCandidates(
      udcs.filter((candidate) => !requiredUdcIds.includes(candidate.id)),
      MAX_UDCS,
    ),
  ];

  scoreCandidates(examples, searchText);
  const selectedExamples = selectCandidates(examples, MAX_EXAMPLES);

  const selectedFiles = [
    ...designFiles,
    ...selectedDomains.flatMap((candidate) => candidate.files),
    ...selectedUdcs.flatMap((candidate) => candidate.files),
    ...selectedExamples.flatMap((candidate) => candidate.files),
  ];

  const sections: string[] = [];
  const sources: string[] = [];
  let totalLength = 0;

  for (const filePath of selectedFiles) {
    const content = (await readFile(filePath, "utf8")).trim();
    if (!content) continue;

    const relativePath = toKnowledgePath(filePath);
    const section = `\n===== ${relativePath} =====\n${content}\n`;
    if (totalLength + section.length > MAX_KNOWLEDGE_CHARACTERS) break;

    sections.push(section);
    sources.push(relativePath);
    totalLength += section.length;
  }

  return {
    content: sections.join(""),
    sources,
    requiredUdcIds,
    unknownUdcIds,
  };
}

export async function loadUdcCatalog(): Promise<UdcCatalogItem[]> {
  const root = path.join(KNOWLEDGE_ROOT, "udc");
  const entries = await readdir(root, { withFileTypes: true });

  return Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .sort((left, right) => left.name.localeCompare(right.name))
      .map(async (entry) => {
        const directoryPath = path.join(root, entry.name);
        const metadataContent = await readFile(
          path.join(directoryPath, "metadata.md"),
          "utf8",
        );
        const componentHtml = await readFile(
          path.join(directoryPath, "component.html"),
          "utf8",
        );
        const metadata = parseFrontmatter(metadataContent);

        return {
          id: metadata.id || entry.name,
          title: metadata.title || entry.name,
          description: extractPurpose(metadataContent),
          keywords: metadata.keywords,
          componentHtml: componentHtml.trim(),
        };
      }),
  );
}

function extractRequestedUdcIds(request: string): string[] {
  return Array.from(
    new Set(
      Array.from(request.matchAll(/@([a-z0-9]+(?:-[a-z0-9]+)*)/gi), (match) =>
        match[1].toLowerCase(),
      ).filter((id) =>
        new RegExp(
          `(?:^|[\\s,(])@${id}(?=$|[\\s,.)]|[은는이가을를와과로도에])`,
          "i",
        ).test(request),
      ),
    ),
  );
}

async function loadMarkdownCandidates(
  directory: string,
  type: KnowledgeCandidate["type"],
): Promise<KnowledgeCandidate[]> {
  const files = await listFiles(path.join(KNOWLEDGE_ROOT, directory), ".md");
  return Promise.all(
    files.map(async (filePath) => {
      const metadata = parseFrontmatter(await readFile(filePath, "utf8"));
      return {
        id: metadata.id || path.basename(filePath, ".md"),
        type,
        keywords: metadata.keywords,
        relatedUdc: metadata.relatedUdc,
        files: [filePath],
        score: 0,
      };
    }),
  );
}

async function loadDirectoryCandidates(
  directory: string,
  type: KnowledgeCandidate["type"],
  contentFilename: string,
): Promise<KnowledgeCandidate[]> {
  const root = path.join(KNOWLEDGE_ROOT, directory);
  const entries = await readdir(root, { withFileTypes: true });

  return Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const directoryPath = path.join(root, entry.name);
        const metadataPath = path.join(directoryPath, "metadata.md");
        const contentPath = path.join(directoryPath, contentFilename);
        const metadataContent = await readFile(metadataPath, "utf8");
        const content = await readFile(contentPath, "utf8");
        const metadata = parseFrontmatter(metadataContent);

        return {
          id: metadata.id || entry.name,
          type,
          keywords: metadata.keywords,
          relatedUdc: metadata.relatedUdc,
          files: content.trim()
            ? [metadataPath, contentPath]
            : metadataContent.trim()
              ? [metadataPath]
              : [],
          score: 0,
        };
      }),
  );
}

function scoreCandidates(
  candidates: KnowledgeCandidate[],
  searchText: string,
  boostedIds = new Set<string>(),
) {
  for (const candidate of candidates) {
    const keywordScore = candidate.keywords.reduce((score, keyword) => {
      const normalizedKeyword = normalizeSearchText(keyword);
      if (!normalizedKeyword || !searchText.includes(normalizedKeyword)) {
        return score;
      }
      return score + Math.max(2, normalizedKeyword.length);
    }, 0);

    candidate.score =
      keywordScore + (boostedIds.has(candidate.id) ? 2 : 0);
  }
}

function selectCandidates(
  candidates: KnowledgeCandidate[],
  limit: number,
): KnowledgeCandidate[] {
  return candidates
    .filter((candidate) => candidate.score > 0 && candidate.files.length > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

async function listFiles(directory: string, extension: string) {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries
    .filter(
      (entry) => entry.isFile() && entry.name.toLowerCase().endsWith(extension),
    )
    .map((entry) => path.join(directory, entry.name))
    .sort();
}

function parseFrontmatter(source: string) {
  const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter) {
    return { id: "", title: "", keywords: [], relatedUdc: [] };
  }

  return {
    id: readScalar(frontmatter[1], "id"),
    title: readScalar(frontmatter[1], "title"),
    keywords: readList(frontmatter[1], "keywords"),
    relatedUdc: readList(frontmatter[1], "relatedUdc"),
  };
}

function extractPurpose(source: string): string {
  return (
    source
      .match(/^# 목적\s*\r?\n+([^#\r\n][^\r\n]*)/m)?.[1]
      ?.trim() ?? ""
  );
}

function readScalar(frontmatter: string, key: string): string {
  return (
    frontmatter.match(new RegExp(`^${key}:\\s*([^\\r\\n]+)`, "m"))?.[1].trim() ??
    ""
  );
}

function readList(frontmatter: string, key: string): string[] {
  const block = frontmatter.match(
    new RegExp(`^${key}:\\s*\\r?\\n((?:[ \\t]+-[^\\r\\n]*\\r?\\n?)*)`, "m"),
  )?.[1];
  if (!block) return [];

  return Array.from(block.matchAll(/^[ \t]+-\s*(.+)$/gm), (match) =>
    match[1].trim(),
  );
}

function normalizeSearchText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "");
}

function toKnowledgePath(filePath: string): string {
  return path.relative(process.cwd(), filePath).replaceAll("\\", "/");
}
