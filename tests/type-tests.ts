import {
  type Block,
  type CustomBlockRegistry,
  type Document,
  type MapBlock,
  type MapLineFeature,
  type MapPolygonFeature,
  chart,
  doc,
  editorialNote,
  iframe,
  heading,
  inlineCode,
  link,
  list,
  map,
  p,
  poll,
  table,
  text,
  tweet,
  youtube,
} from "../src/index.ts";

type NewsletterBlock = {
  type: "newsletterSignup";
  listId: string;
  headline: string | null;
};

type AppBlocks = {
  newsletterSignup: NewsletterBlock;
};

type RegistryCheck = AppBlocks extends CustomBlockRegistry ? true : never;
const registryCheck: RegistryCheck = true;
void registryCheck;

const article: Document<AppBlocks> = doc<AppBlocks>([
  heading(2, [text("Local news")]),
  p([text("Read more", [link("/more")]), inlineCode("JOIST")]),
  { type: "newsletterSignup", listId: "daily", headline: null },
]);

function renderBlock(block: Block<AppBlocks>): string {
  switch (block.type) {
    case "paragraph":
      return block.content.map((span) => (span.type === "text" ? span.text : "")).join("");
    case "heading":
      return String(block.level);
    case "newsletterSignup":
      return block.listId;
    default:
      return block.type;
  }
}

article.blocks.map(renderBlock);

tweet({ tweetId: "1" });
youtube({ videoId: "1" });
iframe({ url: "https://example.com/embed" });
chart({ kind: "line", labels: ["Jan"], series: [{ name: "Views", values: [10] }] });
chart({ kind: "donut", data: [{ label: "A", value: 10 }] });
chart({ kind: "scatter", series: [{ name: "Samples", points: [{ x: 1, y: 2 }] }] });
map({
  features: [
    { kind: "point", position: { latitude: 40.7128, longitude: -74.006 } },
    {
      kind: "line",
      path: [
        { latitude: 40.7128, longitude: -74.006 },
        { latitude: 40.7306, longitude: -73.9352 },
      ],
    },
    {
      kind: "polygon",
      rings: [
        [
          { latitude: 40.72, longitude: -74.01 },
          { latitude: 40.72, longitude: -74 },
          { latitude: 40.71, longitude: -74 },
        ],
      ],
    },
  ],
});
list("ordered", [[text("first")]], { start: 3 });
table({ rows: [{ cells: [{ content: [text("Cell")], align: "right", colspan: 2 }] }] });
poll({
  pollId: "daily-question",
  question: "Who won?",
  options: [{ id: "a", label: "A" }],
  selection: { kind: "single" },
  showResults: "afterClose",
});
poll({
  question: "Choose up to two",
  options: [{ id: "a", label: "A" }],
  selection: { kind: "multiple", maxSelections: 2 },
});

// @ts-expect-error invalid heading level
heading(7, [text("No")]);

// @ts-expect-error known provider embeds require provider-specific builders
iframe({ provider: "youtube", url: "https://example.com" });

// @ts-expect-error invalid chart kind
chart({ kind: "heatmap", labels: [], series: [] });

// @ts-expect-error pie charts use data, not series
chart({ kind: "pie", labels: ["A"], series: [{ name: "A", values: [1] }] });

// @ts-expect-error pie charts do not have axes
chart({ kind: "pie", data: [{ label: "A", value: 1 }], xAxis: { label: "Nope" } });

// @ts-expect-error scatter charts use points, not labels
chart({ kind: "scatter", labels: ["A"], series: [{ name: "A", values: [1] }] });

// @ts-expect-error invalid map feature kind
map({ features: [{ kind: "heatmap", data: [] }] });

// @ts-expect-error map point features require a position
map({ features: [{ kind: "point", path: [] }] });

// @ts-expect-error map line features use path, not position
map({ features: [{ kind: "line", position: { latitude: 0, longitude: 0 } }] });

const invalidLineFeature: MapLineFeature = {
  kind: "line",
  id: null,
  label: null,
  description: null,
  properties: {},
  // @ts-expect-error map line features need at least two positions in the wire format
  path: [{ latitude: 0, longitude: 0 }],
};
void invalidLineFeature;

const invalidPolygonFeature: MapPolygonFeature = {
  kind: "polygon",
  id: null,
  label: null,
  description: null,
  properties: {},
  rings: [
    // @ts-expect-error map polygon rings need at least three positions in the wire format
    [
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 1 },
    ],
  ],
};
void invalidPolygonFeature;

const invalidMapBlock: MapBlock = {
  type: "map",
  blockId: null,
  title: null,
  caption: null,
  center: null,
  zoom: null,
  bounds: null,
  // @ts-expect-error map blocks need at least one feature in the wire format
  features: [],
  source: null,
};
void invalidMapBlock;

// @ts-expect-error bullet lists do not have ordered-list start values
list("bullet", [[text("item")]], { start: 2 });

// @ts-expect-error corrections require a date
editorialNote("correction", [text("Corrected")]);

// @ts-expect-error table cells require inline content
table({ rows: [{ cells: [{ text: "Cell" }] }] });

poll({
  question: "No",
  options: [{ id: "a", label: "A" }],
  // @ts-expect-error single-choice polls do not have max selections
  selection: { kind: "single", maxSelections: 1 },
});

// @ts-expect-error multiple-choice polls must declare max selections, even when null
poll({ question: "No", options: [{ id: "a", label: "A" }], selection: { kind: "multiple" } });

// @ts-expect-error invalid poll result visibility
poll({ question: "No", options: [{ id: "a", label: "A" }], showResults: "afterShare" });

// @ts-expect-error custom block not included in the registry
doc<AppBlocks>([{ type: "quiz", question: "Yes?" }]);

// @ts-expect-error custom block missing required custom field
doc<AppBlocks>([{ type: "newsletterSignup" }]);
