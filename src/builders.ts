import type {
  ArticleDocument,
  AudioBlock,
  Block,
  BlockBase,
  CalloutBlock,
  ChartAxis,
  ChartBlock,
  ChartDatum,
  CodeBlock,
  CartesianChartBlock,
  CustomBlockRegistry,
  DividerBlock,
  EditorialNoteBlock,
  EmbedBase,
  FootnotesBlock,
  GalleryBlock,
  HeadingBlock,
  HeadingLevel,
  ImageBlock,
  Inline,
  InlineCodeSpan,
  InstagramEmbedBlock,
  JsonObject,
  ListBlock,
  ListItem,
  MapBlock,
  MapBounds,
  MapFeature,
  MapFeatures,
  MapLinePath,
  MapPolygonRing,
  MapPolygonRings,
  MapPosition,
  OrderedListBlock,
  Mark,
  MediaCredit,
  MentionSpan,
  ParagraphBlock,
  PollBlock,
  PollResults,
  PollSelection,
  ProportionalChartBlock,
  PullquoteBlock,
  QuoteBlock,
  RelatedLinksBlock,
  ScatterChartBlock,
  ScatterSeries,
  SpotifyEmbedBlock,
  TableBlock,
  TableCell,
  TableRow,
  TextSpan,
  TikTokEmbedBlock,
  VideoBlock,
  VimeoEmbedBlock,
  XEmbedBlock,
  YouTubeEmbedBlock,
  GenericEmbedBlock,
} from "./types.ts";

type Nullish<T> = T | null | undefined;
type BlockOptions = {
  readonly blockId?: Nullish<string>;
};
type LinkOptions = {
  readonly title?: Nullish<string>;
  readonly target?: Nullish<"_blank" | "_self">;
};
type MentionInput = {
  readonly label: string;
  readonly id?: Nullish<string>;
  readonly href?: Nullish<string>;
  readonly marks?: readonly MentionSpan["marks"][number][];
};
type MediaCreditInput = {
  readonly text: string;
  readonly href?: Nullish<string>;
};
type ImageInput = Omit<ImageBlock, "type" | "blockId" | "caption" | "credit"> & {
  readonly caption?: Nullish<readonly Inline[]>;
  readonly credit?: Nullish<MediaCreditInput>;
};
type TableCellInput = Omit<TableCell, "align" | "colspan" | "rowspan" | "header" | "scope"> & {
  readonly align?: Nullish<TableCell["align"]>;
  readonly colspan?: Nullish<number>;
  readonly rowspan?: Nullish<number>;
  readonly header?: boolean;
  readonly scope?: Nullish<TableCell["scope"]>;
};
type TableRowInput = {
  readonly cells: readonly TableCellInput[];
};
type ChartAxisInput = {
  readonly label?: Nullish<string>;
  readonly unit?: Nullish<string>;
};
type ChartOptions = BlockOptions & {
  readonly title?: Nullish<string>;
  readonly caption?: Nullish<readonly Inline[]>;
  readonly source?: Nullish<string>;
};
type AxisChartOptions = ChartOptions & {
  readonly xAxis?: Nullish<ChartAxisInput>;
  readonly yAxis?: Nullish<ChartAxisInput>;
};
type CartesianChartInput = AxisChartOptions & {
  readonly kind: CartesianChartBlock["kind"];
  readonly labels: readonly string[];
  readonly series: readonly {
    readonly name: string;
    readonly values: readonly number[];
  }[];
};
type ProportionalChartInput = ChartOptions & {
  readonly kind: ProportionalChartBlock["kind"];
  readonly data: readonly ChartDatum[];
};
type ScatterChartInput = AxisChartOptions & {
  readonly kind: "scatter";
  readonly series: readonly {
    readonly name: string;
    readonly points: readonly ScatterSeries["points"][number][];
  }[];
};
type ChartInput = CartesianChartInput | ProportionalChartInput | ScatterChartInput;
type MapFeatureBaseInput = {
  readonly id?: Nullish<string>;
  readonly label?: Nullish<string>;
  readonly description?: Nullish<readonly Inline[]>;
  readonly properties?: Nullish<JsonObject>;
};
type MapPointFeatureInput = MapFeatureBaseInput & {
  readonly kind: "point";
  readonly position: MapPosition;
};
type MapLineFeatureInput = MapFeatureBaseInput & {
  readonly kind: "line";
  readonly path: readonly MapPosition[];
};
type MapPolygonFeatureInput = MapFeatureBaseInput & {
  readonly kind: "polygon";
  readonly rings: readonly (readonly MapPosition[])[];
};
type MapFeatureInput = MapPointFeatureInput | MapLineFeatureInput | MapPolygonFeatureInput;
type MapInput = BlockOptions & {
  readonly title?: Nullish<string>;
  readonly caption?: Nullish<readonly Inline[]>;
  readonly center?: Nullish<MapPosition>;
  readonly zoom?: Nullish<number>;
  readonly bounds?: Nullish<MapBounds>;
  readonly features: readonly MapFeatureInput[];
  readonly source?: Nullish<string>;
};
type EmbedOptions = BlockOptions & {
  readonly title?: Nullish<string>;
  readonly caption?: Nullish<readonly Inline[]>;
};
type ListItemInput =
  | ListItem
  | readonly Inline[]
  | {
      readonly content: readonly Inline[];
      readonly children?: Nullish<readonly ListBlock[]>;
    };
type BulletListOptions = BlockOptions;
type OrderedListOptions = BlockOptions & {
  readonly start?: Nullish<number>;
};
type PollInput = BlockOptions & {
  readonly pollId?: Nullish<string>;
  readonly question: string;
  readonly description?: Nullish<string>;
  readonly options: readonly {
    readonly id: string;
    readonly label: string;
  }[];
  readonly selection?: PollSelection;
  readonly requireSelection?: boolean;
  readonly showResults?: PollBlock["showResults"];
  readonly closesAt?: Nullish<string>;
  readonly results?: Nullish<PollResults>;
};

export function doc<CustomBlocks extends CustomBlockRegistry = {}>(
  blocks: readonly Block<CustomBlocks>[],
): ArticleDocument<CustomBlocks> {
  return { type: "document", version: 1, blocks: [...blocks] };
}

export function text(value: string, marks?: readonly Mark[]): TextSpan {
  return { type: "text", text: value, marks: marks === undefined ? [] : [...marks] };
}

export function mention(input: MentionInput): MentionSpan {
  return {
    type: "mention",
    label: input.label,
    id: input.id ?? null,
    href: input.href ?? null,
    marks: input.marks === undefined ? [] : [...input.marks],
  };
}

export function inlineCode(code: string, marks?: InlineCodeSpan["marks"]): InlineCodeSpan {
  return { type: "inlineCode", code, marks: marks === undefined ? [] : [...marks] };
}

export const strong = { type: "strong" } as const;
export const emphasis = { type: "emphasis" } as const;
export const underline = { type: "underline" } as const;
export const strike = { type: "strike" } as const;
export const code = { type: "code" } as const;

export function link(href: string, options: LinkOptions = {}) {
  return {
    type: "link",
    href,
    title: options.title ?? null,
    target: options.target ?? null,
  } as const;
}

export function reference(referenceId: string) {
  return { type: "reference", referenceId } as const;
}

export function paragraph(content: readonly Inline[], options: BlockOptions = {}): ParagraphBlock {
  return { type: "paragraph", ...blockBase(options), content: [...content] };
}

export const p = paragraph;

export function heading(
  level: HeadingLevel,
  content: readonly Inline[],
  options: BlockOptions & { readonly anchor?: Nullish<string> } = {},
): HeadingBlock {
  return {
    type: "heading",
    ...blockBase(options),
    level,
    content: [...content],
    anchor: options.anchor ?? null,
  };
}

export function quote(
  content: readonly Inline[],
  options: BlockOptions & {
    readonly cite?: Nullish<string>;
    readonly source?: Nullish<string>;
  } = {},
): QuoteBlock {
  return {
    type: "quote",
    ...blockBase(options),
    content: [...content],
    cite: options.cite ?? null,
    source: options.source ?? null,
  };
}

export function pullquote(
  content: readonly Inline[],
  options: BlockOptions & { readonly attribution?: Nullish<string> } = {},
): PullquoteBlock {
  return {
    type: "pullquote",
    ...blockBase(options),
    content: [...content],
    attribution: options.attribution ?? null,
  };
}

export function list(
  kind: "bullet",
  items: readonly ListItemInput[],
  options?: BulletListOptions,
): ListBlock;
export function list(
  kind: "ordered",
  items: readonly ListItemInput[],
  options?: OrderedListOptions,
): OrderedListBlock;
export function list(
  kind: ListBlock["kind"],
  items: readonly ListItemInput[],
  options: BulletListOptions | OrderedListOptions = {},
): ListBlock {
  const normalizedItems = items.map((item) => normalizeListItem(item));
  return kind === "ordered"
    ? {
        type: "list",
        ...blockBase(options),
        kind: "ordered",
        items: normalizedItems,
        start: (options as OrderedListOptions).start ?? null,
      }
    : {
        type: "list",
        ...blockBase(options),
        kind: "bullet",
        items: normalizedItems,
      };
}

export function codeBlock(
  codeValue: string,
  options: BlockOptions & {
    readonly language?: Nullish<string>;
    readonly filename?: Nullish<string>;
  } = {},
): CodeBlock {
  return {
    type: "code",
    ...blockBase(options),
    code: codeValue,
    language: options.language ?? null,
    filename: options.filename ?? null,
  };
}

export function divider(options: BlockOptions = {}): DividerBlock {
  return { type: "divider", ...blockBase(options) };
}

export function callout(
  tone: CalloutBlock["tone"],
  content: readonly Inline[],
  options: BlockOptions & { readonly title?: Nullish<readonly Inline[]> } = {},
): CalloutBlock {
  return {
    type: "callout",
    ...blockBase(options),
    tone,
    title: normalizeInlineArray(options.title),
    content: [...content],
  };
}

export function image(input: ImageInput & BlockOptions): ImageBlock {
  return { type: "image", ...blockBase(input), ...normalizeImage(input) };
}

export function gallery(
  input: BlockOptions & {
    readonly images: readonly ImageInput[];
    readonly caption?: Nullish<readonly Inline[]>;
  },
): GalleryBlock {
  return {
    type: "gallery",
    ...blockBase(input),
    images: input.images.map((item) => normalizeImage(item)),
    caption: normalizeInlineArray(input.caption),
  };
}

export function video(
  input: BlockOptions &
    Omit<VideoBlock, "type" | "blockId" | "poster" | "title" | "caption"> & {
      readonly poster?: Nullish<string>;
      readonly title?: Nullish<string>;
      readonly caption?: Nullish<readonly Inline[]>;
    },
): VideoBlock {
  return {
    type: "video",
    ...blockBase(input),
    src: input.src,
    poster: input.poster ?? null,
    title: input.title ?? null,
    caption: normalizeInlineArray(input.caption),
  };
}

export function audio(
  input: BlockOptions &
    Omit<AudioBlock, "type" | "blockId" | "title" | "caption"> & {
      readonly title?: Nullish<string>;
      readonly caption?: Nullish<readonly Inline[]>;
    },
): AudioBlock {
  return {
    type: "audio",
    ...blockBase(input),
    src: input.src,
    title: input.title ?? null,
    caption: normalizeInlineArray(input.caption),
  };
}

export function tweet(
  input: EmbedOptions & { readonly tweetId: string; readonly provider?: "x" | "twitter" },
): XEmbedBlock {
  return {
    type: "embed",
    ...embedBase(input),
    provider: input.provider ?? "x",
    tweetId: input.tweetId,
  };
}

export const x = tweet;

export function youtube(
  input: EmbedOptions & { readonly videoId: string; readonly startSeconds?: Nullish<number> },
): YouTubeEmbedBlock {
  return {
    type: "embed",
    ...embedBase(input),
    provider: "youtube",
    videoId: input.videoId,
    startSeconds: input.startSeconds ?? null,
  };
}

export function instagram(
  input: EmbedOptions & { readonly shortcode: string },
): InstagramEmbedBlock {
  return { type: "embed", ...embedBase(input), provider: "instagram", shortcode: input.shortcode };
}

export function tiktok(input: EmbedOptions & { readonly videoId: string }): TikTokEmbedBlock {
  return { type: "embed", ...embedBase(input), provider: "tiktok", videoId: input.videoId };
}

export function vimeo(input: EmbedOptions & { readonly videoId: string }): VimeoEmbedBlock {
  return { type: "embed", ...embedBase(input), provider: "vimeo", videoId: input.videoId };
}

export function spotify(
  input: EmbedOptions & { readonly kind: SpotifyEmbedBlock["kind"]; readonly spotifyId: string },
): SpotifyEmbedBlock {
  return {
    type: "embed",
    ...embedBase(input),
    provider: "spotify",
    kind: input.kind,
    spotifyId: input.spotifyId,
  };
}

export function iframe(
  input: EmbedOptions & { readonly url: string; readonly aspectRatio?: Nullish<string> },
): GenericEmbedBlock {
  return {
    type: "embed",
    ...embedBase(input),
    provider: "generic",
    url: input.url,
    aspectRatio: input.aspectRatio ?? null,
  };
}

export const embed = iframe;

export function table(
  input: BlockOptions & {
    readonly header?: Nullish<TableRowInput>;
    readonly rows: readonly TableRowInput[];
    readonly caption?: Nullish<readonly Inline[]>;
    readonly source?: Nullish<string>;
  },
): TableBlock {
  return {
    type: "table",
    ...blockBase(input),
    header:
      input.header === undefined
        ? null
        : input.header === null
          ? null
          : normalizeTableRow(input.header),
    rows: input.rows.map((row) => normalizeTableRow(row)),
    caption: normalizeInlineArray(input.caption),
    source: input.source ?? null,
  };
}

export function chart(input: CartesianChartInput): CartesianChartBlock;
export function chart(input: ProportionalChartInput): ProportionalChartBlock;
export function chart(input: ScatterChartInput): ScatterChartBlock;
export function chart(input: ChartInput): ChartBlock {
  const base = {
    type: "chart",
    ...blockBase(input),
    title: input.title ?? null,
    caption: normalizeInlineArray(input.caption),
    source: input.source ?? null,
  } as const;

  if (input.kind === "pie" || input.kind === "donut") {
    assertNonEmpty(input.data, "Chart data must include at least one datum.");
    return {
      ...base,
      kind: input.kind,
      data: input.data.map((datum) => ({ label: datum.label, value: datum.value })),
    };
  }

  if (input.kind === "scatter") {
    assertNonEmpty(input.series, "Scatter charts must include at least one series.");
    return {
      ...base,
      kind: "scatter",
      xAxis: normalizeAxis(input.xAxis),
      yAxis: normalizeAxis(input.yAxis),
      series: input.series.map((series) => ({
        name: series.name,
        points: series.points.map((point) => ({ x: point.x, y: point.y })),
      })),
    };
  }

  if (input.kind !== "bar" && input.kind !== "line" && input.kind !== "area") {
    throw new TypeError("Unsupported chart kind.");
  }

  assertNonEmpty(input.labels, "Cartesian charts must include at least one label.");
  assertNonEmpty(input.series, "Cartesian charts must include at least one series.");
  for (const series of input.series) {
    if (series.values.length !== input.labels.length) {
      throw new RangeError("Each chart series must have the same number of values as labels.");
    }
  }
  return {
    ...base,
    kind: input.kind,
    labels: [...input.labels],
    series: input.series.map((series) => ({ name: series.name, values: [...series.values] })),
    xAxis: normalizeAxis(input.xAxis),
    yAxis: normalizeAxis(input.yAxis),
  };
}

export function map(input: MapInput): MapBlock {
  if (input.zoom !== undefined && input.zoom !== null) {
    assertNonNegativeFinite(input.zoom, "Map zoom must be a non-negative finite number.");
  }
  return {
    type: "map",
    ...blockBase(input),
    title: input.title ?? null,
    caption: normalizeInlineArray(input.caption),
    center: normalizeMapPosition(input.center),
    zoom: input.zoom ?? null,
    bounds: normalizeMapBounds(input.bounds),
    features: normalizeMapFeatures(input.features),
    source: input.source ?? null,
  };
}

export function poll(input: PollInput): PollBlock {
  assertNonEmpty(input.options, "Polls must include at least one option.");
  const optionIds = new Set<string>();
  for (const option of input.options) {
    if (optionIds.has(option.id)) throw new RangeError("Poll option ids must be unique.");
    optionIds.add(option.id);
  }
  validatePollSelection(input.selection, input.options.length);
  if (input.results !== undefined && input.results !== null) {
    assertNonNegativeInteger(
      input.results.totalVotes,
      "Poll total votes must be a non-negative integer.",
    );
    const resultOptionIds = new Set<string>();
    for (const result of input.results.options) {
      if (!optionIds.has(result.optionId)) {
        throw new RangeError("Poll results must reference existing option ids.");
      }
      if (resultOptionIds.has(result.optionId)) {
        throw new RangeError("Poll results must not repeat option ids.");
      }
      resultOptionIds.add(result.optionId);
      assertNonNegativeInteger(result.votes, "Poll option votes must be non-negative integers.");
    }
  }
  return {
    type: "poll",
    ...blockBase(input),
    pollId: input.pollId ?? null,
    question: input.question,
    description: input.description ?? null,
    options: input.options.map((option) => ({ id: option.id, label: option.label })),
    selection: normalizePollSelection(input.selection),
    requireSelection: input.requireSelection ?? true,
    showResults: input.showResults ?? "afterVote",
    closesAt: input.closesAt ?? null,
    results: normalizePollResults(input.results),
  };
}

export function relatedLinks(
  input: BlockOptions & {
    readonly title?: Nullish<string>;
    readonly links: readonly (Omit<RelatedLinksBlock["links"][number], "description"> & {
      readonly description?: Nullish<string>;
    })[];
  },
): RelatedLinksBlock {
  return {
    type: "relatedLinks",
    ...blockBase(input),
    title: input.title ?? null,
    links: input.links.map((item) => ({
      title: item.title,
      href: item.href,
      description: item.description ?? null,
    })),
  };
}

export function footnotes(
  footnoteItems: readonly (FootnotesBlock["footnotes"][number] | [string, readonly Inline[]])[],
  options: BlockOptions = {},
): FootnotesBlock {
  return {
    type: "footnotes",
    ...blockBase(options),
    footnotes: footnoteItems.map((item) =>
      Array.isArray(item)
        ? { referenceId: item[0], content: [...item[1]] }
        : { referenceId: item.referenceId, content: [...item.content] },
    ),
  };
}

export function editorialNote(
  kind: "correction" | "update",
  content: readonly Inline[],
  options: BlockOptions & { readonly date: string },
): EditorialNoteBlock;
export function editorialNote(
  kind: "editorNote",
  content: readonly Inline[],
  options?: BlockOptions & { readonly date?: Nullish<string> },
): EditorialNoteBlock;
export function editorialNote(
  kind: EditorialNoteBlock["kind"],
  content: readonly Inline[],
  options: BlockOptions & { readonly date?: Nullish<string> } = {},
): EditorialNoteBlock {
  if ((kind === "correction" || kind === "update") && options.date == null) {
    throw new TypeError("Correction and update editorial notes require a date.");
  }
  return {
    type: "editorialNote",
    ...blockBase(options),
    kind,
    date: kind === "editorNote" ? (options.date ?? null) : options.date,
    content: [...content],
  } as EditorialNoteBlock;
}

export function customBlock<const CustomBlock extends { readonly type: string }>(
  block: CustomBlock,
): CustomBlock {
  return block;
}

function blockBase(options: BlockOptions): BlockBase {
  return { blockId: options.blockId ?? null };
}

function embedBase(options: EmbedOptions): Omit<EmbedBase, "type"> {
  return {
    ...blockBase(options),
    title: options.title ?? null,
    caption: normalizeInlineArray(options.caption),
  };
}

function normalizeListItem(item: ListItemInput): ListItem {
  if (Array.isArray(item)) return { content: [...(item as readonly Inline[])], children: null };
  const structured = item as Exclude<ListItemInput, readonly Inline[]>;
  return {
    content: [...structured.content],
    children: structured.children == null ? null : [...structured.children],
  };
}

function normalizeImage(input: ImageInput): Omit<ImageBlock, "type" | "blockId"> {
  return {
    src: input.src,
    alt: input.alt,
    caption: normalizeInlineArray(input.caption),
    credit: normalizeCredit(input.credit),
  };
}

function normalizeCredit(input: Nullish<MediaCreditInput>): MediaCredit | null {
  if (input == null) return null;
  return { text: input.text, href: input.href ?? null };
}

function normalizeTableRow(row: TableRowInput): TableRow {
  return {
    cells: row.cells.map((cell) => ({
      content: [...cell.content],
      align: cell.align ?? null,
      colspan: cell.colspan ?? null,
      rowspan: cell.rowspan ?? null,
      header: cell.header ?? false,
      scope: cell.scope ?? null,
    })),
  };
}

function normalizeAxis(axis: Nullish<ChartAxisInput>): ChartAxis | null {
  if (axis == null) return null;
  return { label: axis.label ?? null, unit: axis.unit ?? null };
}

function normalizeMapFeatures(features: readonly MapFeatureInput[]): MapFeatures {
  assertNonEmpty(features, "Maps must include at least one feature.");
  return features.map((feature) => normalizeMapFeature(feature)) as MapFeatures;
}

function normalizeMapFeature(feature: MapFeatureInput): MapFeature {
  const base = {
    id: feature.id ?? null,
    label: feature.label ?? null,
    description: normalizeInlineArray(feature.description),
    properties: normalizeJsonObject(feature.properties),
  };

  switch (feature.kind) {
    case "point":
      return {
        ...base,
        kind: "point",
        position: normalizeRequiredMapPosition(feature.position),
      };
    case "line":
      return {
        ...base,
        kind: "line",
        path: normalizeMapLinePath(feature.path),
      };
    case "polygon":
      return {
        ...base,
        kind: "polygon",
        rings: normalizeMapPolygonRings(feature.rings),
      };
    default:
      throw new TypeError("Unsupported map feature kind.");
  }
}

function normalizeMapPosition(position: Nullish<MapPosition>): MapPosition | null {
  if (position == null) return null;
  assertLatitude(position.latitude);
  assertLongitude(position.longitude);
  return { latitude: position.latitude, longitude: position.longitude };
}

function normalizeRequiredMapPosition(position: MapPosition): MapPosition {
  assertLatitude(position.latitude);
  assertLongitude(position.longitude);
  return { latitude: position.latitude, longitude: position.longitude };
}

function normalizeMapLinePath(path: readonly MapPosition[]): MapLinePath {
  assertMinLength(path, 2, "Map line features must include at least two positions.");
  return path.map((position) => normalizeRequiredMapPosition(position)) as MapLinePath;
}

function normalizeMapPolygonRings(rings: readonly (readonly MapPosition[])[]): MapPolygonRings {
  assertNonEmpty(rings, "Map polygon features must include at least one ring.");
  return rings.map((ring) => normalizeMapRing(ring)) as MapPolygonRings;
}

function normalizeMapRing(ring: readonly MapPosition[]): MapPolygonRing {
  assertMinLength(ring, 3, "Map polygon rings must include at least three positions.");
  const normalized = ring.map((position) => normalizeRequiredMapPosition(position));
  const first = normalized[0];
  const last = normalized[normalized.length - 1];
  const withoutRepeatedClosingPosition =
    first !== undefined && last !== undefined && sameMapPosition(first, last)
      ? normalized.slice(0, -1)
      : normalized;
  assertMinLength(
    withoutRepeatedClosingPosition,
    3,
    "Map polygon rings must include at least three unique positions.",
  );
  assertMinDistinctMapPositions(
    withoutRepeatedClosingPosition,
    3,
    "Map polygon rings must include at least three unique positions.",
  );
  return withoutRepeatedClosingPosition as MapPolygonRing;
}

function normalizeJsonObject(input: Nullish<JsonObject>): JsonObject {
  if (input == null) return {};
  return { ...input };
}

function sameMapPosition(a: MapPosition, b: MapPosition): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

function assertMinDistinctMapPositions(
  positions: readonly MapPosition[],
  minimum: number,
  message: string,
): void {
  const distinct = new Set(
    positions.map((position) => `${position.latitude}:${position.longitude}`),
  );
  if (distinct.size < minimum) throw new RangeError(message);
}

function normalizeMapBounds(bounds: Nullish<MapBounds>): MapBounds | null {
  if (bounds == null) return null;
  assertLatitude(bounds.north);
  assertLatitude(bounds.south);
  assertLongitude(bounds.east);
  assertLongitude(bounds.west);
  if (bounds.south > bounds.north) {
    throw new RangeError("Map bounds south cannot be greater than north.");
  }
  return {
    north: bounds.north,
    south: bounds.south,
    east: bounds.east,
    west: bounds.west,
  };
}

function normalizePollSelection(selection: PollSelection | undefined): PollSelection {
  if (selection === undefined) return { kind: "single" };
  if (selection.kind === "single") return { kind: "single" };
  return { kind: "multiple", maxSelections: selection.maxSelections ?? null };
}

function validatePollSelection(selection: PollSelection | undefined, optionCount: number): void {
  if (selection === undefined || selection.kind === "single" || selection.maxSelections === null) {
    return;
  }
  assertPositiveInteger(selection.maxSelections, "Poll max selections must be a positive integer.");
  if (selection.maxSelections > optionCount) {
    throw new RangeError("Poll max selections cannot exceed the number of options.");
  }
}

function normalizePollResults(results: Nullish<PollResults>): PollResults | null {
  if (results == null) return null;
  return {
    totalVotes: results.totalVotes,
    options: results.options.map((option) => ({
      optionId: option.optionId,
      votes: option.votes,
    })),
  };
}

function normalizeInlineArray(input: Nullish<readonly Inline[]>): Inline[] | null {
  return input == null ? null : [...input];
}

function assertNonEmpty<T>(items: readonly T[], message: string): void {
  if (items.length === 0) throw new RangeError(message);
}

function assertMinLength<T>(items: readonly T[], minimum: number, message: string): void {
  if (items.length < minimum) throw new RangeError(message);
}

function assertPositiveInteger(value: number, message: string): void {
  if (!Number.isInteger(value) || value <= 0) throw new RangeError(message);
}

function assertNonNegativeInteger(value: number, message: string): void {
  if (!Number.isInteger(value) || value < 0) throw new RangeError(message);
}

function assertNonNegativeFinite(value: number, message: string): void {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(message);
}

function assertLatitude(value: number): void {
  if (!Number.isFinite(value) || value < -90 || value > 90) {
    throw new RangeError("Map latitude must be a finite number between -90 and 90.");
  }
}

function assertLongitude(value: number): void {
  if (!Number.isFinite(value) || value < -180 || value > 180) {
    throw new RangeError("Map longitude must be a finite number between -180 and 180.");
  }
}
