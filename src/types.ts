export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export interface JsonObject {
  [key: string]: JsonValue;
}

export type Nullable<T> = T | null;

export type ArticleDocument<CustomBlocks extends CustomBlockRegistry = {}> = {
  type: "document";
  version: 1;
  blocks: Block<CustomBlocks>[];
};

export type Document<CustomBlocks extends CustomBlockRegistry = {}> = ArticleDocument<CustomBlocks>;

export type CustomBlockRegistry = Record<string, CustomBlockShape>;
export type CustomBlockShape = {
  type: string;
};
export type CustomBlock<CustomBlocks extends CustomBlockRegistry> =
  CustomBlocks[keyof CustomBlocks];

export type Block<CustomBlocks extends CustomBlockRegistry = {}> =
  | BuiltInBlock
  | CustomBlock<CustomBlocks>;

export type BlockBase = {
  blockId: Nullable<string>;
};

export type BuiltInBlock =
  | ParagraphBlock
  | HeadingBlock
  | QuoteBlock
  | PullquoteBlock
  | ListBlock
  | CodeBlock
  | DividerBlock
  | CalloutBlock
  | ImageBlock
  | GalleryBlock
  | VideoBlock
  | AudioBlock
  | EmbedBlock
  | TableBlock
  | ChartBlock
  | MapBlock
  | PollBlock
  | RelatedLinksBlock
  | FootnotesBlock
  | EditorialNoteBlock;

export type Inline = TextSpan | MentionSpan | InlineCodeSpan;

export type TextSpan = {
  type: "text";
  text: string;
  marks: Mark[];
};

export type MentionSpan = {
  type: "mention";
  label: string;
  id: Nullable<string>;
  href: Nullable<string>;
  marks: Exclude<Mark, LinkMark>[];
};

export type InlineCodeSpan = {
  type: "inlineCode";
  code: string;
  marks: Exclude<Mark, CodeMark | LinkMark>[];
};

export type Mark =
  | StrongMark
  | EmphasisMark
  | UnderlineMark
  | StrikeMark
  | CodeMark
  | LinkMark
  | ReferenceMark;

export type StrongMark = { type: "strong" };
export type EmphasisMark = { type: "emphasis" };
export type UnderlineMark = { type: "underline" };
export type StrikeMark = { type: "strike" };
export type CodeMark = { type: "code" };
export type LinkMark = {
  type: "link";
  href: string;
  title: Nullable<string>;
  target: Nullable<"_blank" | "_self">;
};
export type ReferenceMark = {
  type: "reference";
  referenceId: string;
};

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type ParagraphBlock = BlockBase & {
  type: "paragraph";
  content: Inline[];
};

export type HeadingBlock = BlockBase & {
  type: "heading";
  level: HeadingLevel;
  content: Inline[];
  anchor: Nullable<string>;
};

export type QuoteBlock = BlockBase & {
  type: "quote";
  content: Inline[];
  cite: Nullable<string>;
  source: Nullable<string>;
};

export type PullquoteBlock = BlockBase & {
  type: "pullquote";
  content: Inline[];
  attribution: Nullable<string>;
};

export type ListKind = "bullet" | "ordered";
export type ListItem = {
  content: Inline[];
  children: Nullable<ListBlock[]>;
};

export type ListBase = BlockBase & {
  type: "list";
  items: ListItem[];
};

export type BulletListBlock = ListBase & {
  kind: "bullet";
};

export type OrderedListBlock = ListBase & {
  kind: "ordered";
  start: Nullable<number>;
};

export type ListBlock = BulletListBlock | OrderedListBlock;

export type CodeBlock = BlockBase & {
  type: "code";
  code: string;
  language: Nullable<string>;
  filename: Nullable<string>;
};

export type DividerBlock = BlockBase & {
  type: "divider";
};

export type CalloutTone = "note" | "info" | "warning" | "danger" | "success";
export type CalloutBlock = BlockBase & {
  type: "callout";
  tone: CalloutTone;
  title: Nullable<Inline[]>;
  content: Inline[];
};

export type MediaCredit = {
  text: string;
  href: Nullable<string>;
};

export type ImageBlock = BlockBase & {
  type: "image";
  src: string;
  alt: string;
  caption: Nullable<Inline[]>;
  credit: Nullable<MediaCredit>;
};

export type GalleryImage = Omit<ImageBlock, "type" | "blockId">;
export type GalleryBlock = BlockBase & {
  type: "gallery";
  images: GalleryImage[];
  caption: Nullable<Inline[]>;
};

export type VideoBlock = BlockBase & {
  type: "video";
  src: string;
  poster: Nullable<string>;
  title: Nullable<string>;
  caption: Nullable<Inline[]>;
};

export type AudioBlock = BlockBase & {
  type: "audio";
  src: string;
  title: Nullable<string>;
  caption: Nullable<Inline[]>;
};

export type EmbedProvider =
  | "x"
  | "twitter"
  | "youtube"
  | "instagram"
  | "tiktok"
  | "vimeo"
  | "spotify"
  | "generic";

export type EmbedBase = BlockBase & {
  type: "embed";
  title: Nullable<string>;
  caption: Nullable<Inline[]>;
};

export type XEmbedBlock = EmbedBase & {
  provider: "x" | "twitter";
  tweetId: string;
};

export type YouTubeEmbedBlock = EmbedBase & {
  provider: "youtube";
  videoId: string;
  startSeconds: Nullable<number>;
};

export type InstagramEmbedBlock = EmbedBase & {
  provider: "instagram";
  shortcode: string;
};

export type TikTokEmbedBlock = EmbedBase & {
  provider: "tiktok";
  videoId: string;
};

export type VimeoEmbedBlock = EmbedBase & {
  provider: "vimeo";
  videoId: string;
};

export type SpotifyEmbedKind = "track" | "album" | "playlist" | "episode" | "show";
export type SpotifyEmbedBlock = EmbedBase & {
  provider: "spotify";
  kind: SpotifyEmbedKind;
  spotifyId: string;
};

export type GenericEmbedBlock = EmbedBase & {
  provider: "generic";
  url: string;
  aspectRatio: Nullable<string>;
};

export type EmbedBlock =
  | XEmbedBlock
  | YouTubeEmbedBlock
  | InstagramEmbedBlock
  | TikTokEmbedBlock
  | VimeoEmbedBlock
  | SpotifyEmbedBlock
  | GenericEmbedBlock;

export type TableAlignment = "left" | "center" | "right";
export type TableCellScope = "row" | "col" | "rowgroup" | "colgroup";
export type TableCell = {
  content: Inline[];
  align: Nullable<TableAlignment>;
  colspan: Nullable<number>;
  rowspan: Nullable<number>;
  header: boolean;
  scope: Nullable<TableCellScope>;
};

export type TableRow = {
  cells: TableCell[];
};

export type TableBlock = BlockBase & {
  type: "table";
  header: Nullable<TableRow>;
  rows: TableRow[];
  caption: Nullable<Inline[]>;
  source: Nullable<string>;
};

export type CartesianChartKind = "bar" | "line" | "area";
export type ProportionalChartKind = "pie" | "donut";
export type ChartKind = CartesianChartKind | ProportionalChartKind | "scatter";
export type ChartSeries = {
  name: string;
  values: number[];
};

export type ChartDatum = {
  label: string;
  value: number;
};

export type ScatterPoint = {
  x: number;
  y: number;
};

export type ScatterSeries = {
  name: string;
  points: ScatterPoint[];
};

export type ChartAxis = {
  label: Nullable<string>;
  unit: Nullable<string>;
};

export type ChartBase = BlockBase & {
  type: "chart";
  title: Nullable<string>;
  caption: Nullable<Inline[]>;
  source: Nullable<string>;
};

export type CartesianChartBlock = ChartBase & {
  kind: CartesianChartKind;
  labels: string[];
  series: ChartSeries[];
  xAxis: Nullable<ChartAxis>;
  yAxis: Nullable<ChartAxis>;
};

export type ProportionalChartBlock = ChartBase & {
  kind: ProportionalChartKind;
  data: ChartDatum[];
};

export type ScatterChartBlock = ChartBase & {
  kind: "scatter";
  series: ScatterSeries[];
  xAxis: Nullable<ChartAxis>;
  yAxis: Nullable<ChartAxis>;
};

export type ChartBlock = CartesianChartBlock | ProportionalChartBlock | ScatterChartBlock;

export type MapPosition = {
  latitude: number;
  longitude: number;
};

export type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type MapLinePath = [MapPosition, MapPosition, ...MapPosition[]];
export type MapPolygonRing = [MapPosition, MapPosition, MapPosition, ...MapPosition[]];
export type MapPolygonRings = [MapPolygonRing, ...MapPolygonRing[]];

export type MapFeatureBase = {
  id: Nullable<string>;
  label: Nullable<string>;
  description: Nullable<Inline[]>;
  properties: JsonObject;
};

export type MapPointFeature = MapFeatureBase & {
  kind: "point";
  position: MapPosition;
};

export type MapLineFeature = MapFeatureBase & {
  kind: "line";
  path: MapLinePath;
};

export type MapPolygonFeature = MapFeatureBase & {
  kind: "polygon";
  rings: MapPolygonRings;
};

export type MapFeature = MapPointFeature | MapLineFeature | MapPolygonFeature;
export type MapFeatures = [MapFeature, ...MapFeature[]];

export type MapBlock = BlockBase & {
  type: "map";
  title: Nullable<string>;
  caption: Nullable<Inline[]>;
  center: Nullable<MapPosition>;
  zoom: Nullable<number>;
  bounds: Nullable<MapBounds>;
  features: MapFeatures;
  source: Nullable<string>;
};

export type PollSelection =
  | {
      kind: "single";
    }
  | {
      kind: "multiple";
      maxSelections: Nullable<number>;
    };

export type PollResultVisibility = "never" | "afterVote" | "afterClose" | "always";

export type PollOption = {
  id: string;
  label: string;
};

export type PollOptionResult = {
  optionId: string;
  votes: number;
};

export type PollResults = {
  totalVotes: number;
  options: PollOptionResult[];
};

export type PollBlock = BlockBase & {
  type: "poll";
  pollId: Nullable<string>;
  question: string;
  description: Nullable<string>;
  options: PollOption[];
  selection: PollSelection;
  requireSelection: boolean;
  showResults: PollResultVisibility;
  closesAt: Nullable<string>;
  results: Nullable<PollResults>;
};

export type RelatedLink = {
  title: string;
  href: string;
  description: Nullable<string>;
};

export type RelatedLinksBlock = BlockBase & {
  type: "relatedLinks";
  title: Nullable<string>;
  links: RelatedLink[];
};

export type Footnote = {
  referenceId: string;
  content: Inline[];
};

export type FootnotesBlock = BlockBase & {
  type: "footnotes";
  footnotes: Footnote[];
};

export type EditorialNoteKind = "correction" | "update" | "editorNote";
export type EditorialNoteBase = BlockBase & {
  type: "editorialNote";
  content: Inline[];
};

export type CorrectionBlock = EditorialNoteBase & {
  kind: "correction";
  date: string;
};

export type UpdateBlock = EditorialNoteBase & {
  kind: "update";
  date: string;
};

export type EditorNoteBlock = EditorialNoteBase & {
  kind: "editorNote";
  date: Nullable<string>;
};

export type EditorialNoteBlock = CorrectionBlock | UpdateBlock | EditorNoteBlock;
