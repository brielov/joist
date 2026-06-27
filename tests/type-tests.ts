import {
  type Block,
  type CustomBlockRegistry,
  type Document,
  chart,
  doc,
  editorialNote,
  iframe,
  heading,
  inlineCode,
  link,
  list,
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
