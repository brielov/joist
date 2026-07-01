import type {
  ArticleDocument,
  Block,
  BuiltInBlock,
  CustomBlockRegistry,
  EmbedProvider,
  Footnote,
  HeadingBlock,
  Inline,
  ListBlock,
  MapBlock,
  ReferenceMark,
  TableBlock,
} from "./types.ts";

export type TableOfContentsItem = {
  level: HeadingBlock["level"];
  text: string;
  anchor: string | null;
  blockId: string | null;
};

export type TextExtractionOptions = {
  includeCaptions?: boolean;
  includeTables?: boolean;
  includeFootnotes?: boolean;
  includeEditorialNotes?: boolean;
  includeCode?: boolean;
  includeMaps?: boolean;
};

export type ExcerptOptions = TextExtractionOptions & {
  maxChars?: number;
  maxWords?: number;
  includeLeadHeading?: boolean;
};

export type ReadingTimeOptions = TextExtractionOptions & {
  wordsPerMinute?: number;
};

export type ReadingTime = {
  words: number;
  minutes: number;
  textMinutes: number;
  mediaCount: number;
};

export type ContentStats = {
  words: number;
  blocks: number;
  headings: number;
  embeds: number;
  images: number;
  tables: number;
  charts: number;
  maps: number;
  polls: number;
  footnotes: number;
};

export type ReferenceUsage = {
  references: ReferenceMark[];
  footnotes: Footnote[];
};

export type BlockIssue = {
  blockId: string | null;
  type: string;
  message: string;
};

export function getTableOfContents<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: {
    minLevel?: HeadingBlock["level"];
    maxLevel?: HeadingBlock["level"];
    requireAnchor?: boolean;
  } = {},
): TableOfContentsItem[] {
  const minLevel = options.minLevel ?? 1;
  const maxLevel = options.maxLevel ?? 6;
  const requireAnchor = options.requireAnchor ?? false;
  const items: TableOfContentsItem[] = [];

  for (const block of walkBlocks(document)) {
    if (block.type !== "heading") continue;
    if (block.level < minLevel || block.level > maxLevel) continue;
    if (requireAnchor && block.anchor === null) continue;
    items.push({
      level: block.level,
      text: inlineText(block.content),
      anchor: block.anchor,
      blockId: block.blockId,
    });
  }

  return items;
}

export function getPlainText<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: TextExtractionOptions = {},
): string {
  return getTextParts(document, options).join("\n\n").trim();
}

export function getExcerpt<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: ExcerptOptions = {},
): string {
  const maxChars = options.maxChars ?? 160;
  const maxWords = options.maxWords;
  const parts: string[] = [];

  for (const block of walkBlocks(document)) {
    if (!options.includeLeadHeading && block.type === "heading" && parts.length === 0) continue;
    const text = blockText(block, options);
    if (text.length > 0) parts.push(text);
    const candidate = parts.join(" ").trim();
    if (
      candidate.length >= maxChars ||
      (maxWords !== undefined && countWordsInText(candidate) >= maxWords)
    )
      break;
  }

  let excerpt = parts.join(" ").replace(/\s+/g, " ").trim();
  if (maxWords !== undefined) excerpt = excerpt.split(/\s+/).slice(0, maxWords).join(" ");
  if (excerpt.length > maxChars) excerpt = excerpt.slice(0, maxChars).trimEnd();
  return excerpt;
}

export function countWords<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: TextExtractionOptions = {},
): number {
  return countWordsInText(getPlainText(document, options));
}

export function estimateReadingTime<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: ReadingTimeOptions = {},
): ReadingTime {
  const wordsPerMinute = options.wordsPerMinute ?? 225;
  const words = countWords(document, options);
  const textMinutes = words / wordsPerMinute;
  const stats = getContentStats(document);
  const mediaCount = stats.embeds + stats.images + stats.maps;

  return {
    words,
    minutes: Math.max(1, Math.ceil(textMinutes)),
    textMinutes,
    mediaCount,
  };
}

export function getContentStats<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): ContentStats {
  const stats: ContentStats = {
    words: countWords(document),
    blocks: 0,
    headings: 0,
    embeds: 0,
    images: 0,
    tables: 0,
    charts: 0,
    maps: 0,
    polls: 0,
    footnotes: 0,
  };

  for (const block of walkBlocks(document)) {
    stats.blocks += 1;
    if (block.type === "heading") stats.headings += 1;
    if (block.type === "embed") stats.embeds += 1;
    if (block.type === "image") stats.images += 1;
    if (block.type === "gallery") stats.images += block.images.length;
    if (block.type === "table") stats.tables += 1;
    if (block.type === "chart") stats.charts += 1;
    if (block.type === "map") stats.maps += 1;
    if (block.type === "poll") stats.polls += 1;
    if (block.type === "footnotes") stats.footnotes += block.footnotes.length;
  }

  return stats;
}

export function getReferences<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): ReferenceUsage {
  const references: ReferenceMark[] = [];
  const footnotes: Footnote[] = [];

  walkInline(document, (inline) => {
    if ("marks" in inline) {
      for (const mark of inline.marks) {
        if (mark.type === "reference") references.push(mark);
      }
    }
  });

  for (const block of walkBlocks(document)) {
    if (block.type === "footnotes") footnotes.push(...block.footnotes);
  }

  return { references, footnotes };
}

export function findDanglingReferences<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): ReferenceMark[] {
  const { references, footnotes } = getReferences(document);
  const footnoteIds = new Set(footnotes.map((footnote) => footnote.referenceId));
  return references.filter((reference) => !footnoteIds.has(reference.referenceId));
}

export function findDuplicateBlockIds<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const block of walkBlocks(document)) {
    const blockId = "blockId" in block ? block.blockId : null;
    if (blockId === null) continue;
    if (seen.has(blockId)) duplicates.add(blockId);
    seen.add(blockId);
  }

  return [...duplicates];
}

export function walkBlocks<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): BuiltInBlock[] {
  const blocks: BuiltInBlock[] = [];
  for (const block of document.blocks) appendBuiltInBlock(block, blocks);
  return blocks;
}

export function walkInline<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  visitor: (inline: Inline) => void,
): void {
  for (const block of walkBlocks(document)) {
    for (const group of inlineGroups(block)) {
      for (const inline of group) visitor(inline);
    }
  }
}

export function generateHeadingAnchors<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): ArticleDocument<CustomBlocks> {
  const used = new Map<string, number>();
  return {
    ...document,
    blocks: document.blocks.map((block) => mapHeadingAnchors(block, used)),
  };
}

export function getRequiredEmbedProviders<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): EmbedProvider[] {
  const providers = new Set<EmbedProvider>();
  for (const block of walkBlocks(document)) {
    if (block.type === "embed") providers.add(block.provider);
  }
  return [...providers];
}

export function getAssetUrls<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
): string[] {
  const urls = new Set<string>();
  for (const block of walkBlocks(document)) {
    if (block.type === "image") urls.add(block.src);
    if (block.type === "gallery") {
      for (const image of block.images) urls.add(image.src);
    }
    if (block.type === "video") {
      urls.add(block.src);
      if (block.poster !== null) urls.add(block.poster);
    }
    if (block.type === "audio") urls.add(block.src);
    if (block.type === "embed" && block.provider === "generic") urls.add(block.url);
  }
  return [...urls];
}

function appendBuiltInBlock(block: unknown, blocks: BuiltInBlock[]): void {
  if (!isBuiltInBlock(block)) return;
  blocks.push(block);
  if (block.type !== "list") return;
  for (const item of block.items) {
    if (item.children === null) continue;
    for (const child of item.children) appendBuiltInBlock(child, blocks);
  }
}

function isBuiltInBlock(block: unknown): block is BuiltInBlock {
  if (typeof block !== "object" || block === null || !("type" in block)) return false;
  switch (block.type) {
    case "paragraph":
    case "heading":
    case "quote":
    case "pullquote":
    case "list":
    case "code":
    case "divider":
    case "callout":
    case "image":
    case "gallery":
    case "video":
    case "audio":
    case "embed":
    case "table":
    case "chart":
    case "map":
    case "poll":
    case "relatedLinks":
    case "footnotes":
    case "editorialNote":
      return true;
    default:
      return false;
  }
}

function getTextParts<CustomBlocks extends CustomBlockRegistry>(
  document: ArticleDocument<CustomBlocks>,
  options: TextExtractionOptions,
): string[] {
  const parts: string[] = [];
  for (const block of walkBlocks(document)) {
    const text = blockText(block, options);
    if (text.length > 0) parts.push(text);
  }
  return parts;
}

function blockText(block: BuiltInBlock, options: TextExtractionOptions): string {
  switch (block.type) {
    case "paragraph":
    case "heading":
    case "quote":
    case "pullquote":
      return inlineText(block.content);
    case "list":
      return block.items
        .map((item) => inlineText(item.content))
        .filter(Boolean)
        .join("\n");
    case "code":
      return options.includeCode === true ? block.code : "";
    case "callout":
      return [block.title === null ? "" : inlineText(block.title), inlineText(block.content)]
        .filter(Boolean)
        .join("\n");
    case "image":
      return options.includeCaptions === true && block.caption !== null
        ? inlineText(block.caption)
        : "";
    case "gallery":
      return options.includeCaptions === true && block.caption !== null
        ? inlineText(block.caption)
        : "";
    case "video":
    case "audio":
    case "embed":
    case "chart":
      return options.includeCaptions === true && block.caption !== null
        ? inlineText(block.caption)
        : "";
    case "map":
      if (options.includeMaps === true) return mapText(block);
      return options.includeCaptions === true && block.caption !== null
        ? inlineText(block.caption)
        : "";
    case "poll":
      return [
        block.question,
        block.description ?? "",
        ...block.options.map((option) => option.label),
      ]
        .filter(Boolean)
        .join("\n");
    case "table":
      return options.includeTables === true ? tableText(block) : "";
    case "relatedLinks":
      return block.links
        .map((link) => [link.title, link.description ?? ""].filter(Boolean).join(" "))
        .join("\n");
    case "footnotes":
      return options.includeFootnotes === true
        ? block.footnotes.map((footnote) => inlineText(footnote.content)).join("\n")
        : "";
    case "editorialNote":
      return options.includeEditorialNotes === true ? inlineText(block.content) : "";
    case "divider":
      return "";
  }
}

function inlineGroups(block: BuiltInBlock): Inline[][] {
  switch (block.type) {
    case "paragraph":
    case "heading":
    case "quote":
    case "pullquote":
      return [block.content];
    case "list":
      return block.items.map((item) => item.content);
    case "callout":
      return [block.title ?? [], block.content];
    case "image":
      return block.caption === null ? [] : [block.caption];
    case "gallery":
      return block.caption === null ? [] : [block.caption];
    case "video":
    case "audio":
    case "embed":
    case "chart":
      return block.caption === null ? [] : [block.caption];
    case "map":
      return mapInlineGroups(block);
    case "poll":
      return [];
    case "table":
      return tableInlineGroups(block);
    case "footnotes":
      return block.footnotes.map((footnote) => footnote.content);
    case "editorialNote":
      return [block.content];
    case "relatedLinks":
    case "code":
    case "divider":
      return [];
  }
}

function inlineText(content: readonly Inline[]): string {
  return content
    .map((inline) => {
      if (inline.type === "text") return inline.text;
      if (inline.type === "mention") return inline.label;
      return inline.code;
    })
    .join("");
}

function tableText(block: TableBlock): string {
  return tableInlineGroups(block)
    .map((group) => inlineText(group))
    .filter(Boolean)
    .join("\n");
}

function tableInlineGroups(block: TableBlock): Inline[][] {
  const groups: Inline[][] = [];
  if (block.header !== null) {
    for (const cell of block.header.cells) groups.push(cell.content);
  }
  for (const row of block.rows) {
    for (const cell of row.cells) groups.push(cell.content);
  }
  if (block.caption !== null) groups.push(block.caption);
  return groups;
}

function mapText(block: MapBlock): string {
  return [
    block.title ?? "",
    block.caption === null ? "" : inlineText(block.caption),
    ...block.features.map((feature) =>
      [feature.label ?? "", feature.description === null ? "" : inlineText(feature.description)]
        .filter(Boolean)
        .join("\n"),
    ),
  ]
    .filter(Boolean)
    .join("\n");
}

function mapInlineGroups(block: MapBlock): Inline[][] {
  const groups: Inline[][] = [];
  if (block.caption !== null) groups.push(block.caption);
  for (const feature of block.features) {
    if (feature.description !== null) groups.push(feature.description);
  }
  return groups;
}

function countWordsInText(text: string): number {
  const matches = text.trim().match(/\b[\p{L}\p{N}'-]+\b/gu);
  return matches === null ? 0 : matches.length;
}

function mapHeadingAnchors<CustomBlocks extends CustomBlockRegistry>(
  block: Block<CustomBlocks>,
  used: Map<string, number>,
): Block<CustomBlocks> {
  if (isBuiltInBlock(block) && block.type === "heading") {
    const base = block.anchor ?? slugifyHeading(inlineText(block.content));
    return { ...block, anchor: uniqueSlug(base, used) };
  }
  if (isBuiltInBlock(block) && block.type === "list") {
    return mapListHeadingAnchors(block, used);
  }
  return block;
}

function mapListHeadingAnchors(block: ListBlock, used: Map<string, number>): ListBlock {
  return {
    ...block,
    items: block.items.map((item) => ({
      ...item,
      children:
        item.children === null
          ? null
          : item.children.map((child) => mapBuiltInHeadingAnchors(child, used)),
    })),
  };
}

function mapBuiltInHeadingAnchors(block: ListBlock, used: Map<string, number>): ListBlock {
  return mapListHeadingAnchors(block, used);
}

export function slugifyHeading(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug.length === 0 ? "section" : slug;
}

function uniqueSlug(slug: string, used: Map<string, number>): string {
  const count = used.get(slug) ?? 0;
  used.set(slug, count + 1);
  return count === 0 ? slug : `${slug}-${count + 1}`;
}
