# joist

Joist is a dependency-free, type-safe block document spec for news publishing
bodies. It stores articles as plain JSON and gives renderers exact TypeScript
unions without requiring casts.

## Install

joist is not published to npm. Install it directly from GitHub and pin to a
tag:

```sh
bun add github:brielov/joist#v0.2.0
```

You can also track `main`, but pinning to a tag is recommended:

```sh
bun add github:brielov/joist
```

> Requires Bun. There is no Node fallback by design.

## Usage

```ts
import { doc, heading, link, p, text, youtube } from "joist";

const article = doc([
  heading(1, [text("Election night")], { anchor: "election-night" }),
  p([text("Follow the results", [link("https://example.com/results")])]),
  youtube({ videoId: "abc123", startSeconds: 30 }),
]);
```

Nullable fields are intentional. The wire format avoids `undefined`; fields that
may be absent from the story content use `null` when empty, which maps cleanly to
LLM structured output schemas.

Known-provider embeds use provider-specific identifiers instead of full URLs:

```ts
import { iframe, spotify, tweet, youtube } from "joist";

tweet({ tweetId: "1800000000000000000" });
youtube({ videoId: "abc123" });
spotify({ kind: "track", spotifyId: "4uLU6hMCjMI75M1A2tKUQC" });
iframe({ url: "https://example.com/embed", aspectRatio: "16 / 9" });
```

## Custom blocks

```ts
import type { Block, CustomBlockRegistry, Document } from "joist";

type NewsletterSignupBlock = {
  type: "newsletterSignup";
  blockId: string | null;
  listId: string;
  headline: string | null;
};

type AppBlocks = {
  newsletterSignup: NewsletterSignupBlock;
};

function render(block: Block<AppBlocks>) {
  if (block.type === "newsletterSignup") return block.listId;
  return block.type;
}

const article: Document<AppBlocks> = {
  type: "document",
  version: 1,
  blocks: [{ type: "newsletterSignup", blockId: null, listId: "daily", headline: null }],
};
```

## AI SDK / Zod schemas

Joist does not ship a schema library. If your app uses AI SDK with Zod, define
the schema in app code and use `satisfies z.ZodType<Document<AppBlocks>>` to keep
it aligned with your Joist document type.

```ts
import { generateText, Output } from "ai";
import type { Document } from "joist";
import { z } from "zod";

type NewsletterSignupBlock = {
  type: "newsletterSignup";
  blockId: string | null;
  listId: string;
  headline: string | null;
};

type AppBlocks = {
  newsletterSignup: NewsletterSignupBlock;
};

type AppDocument = Document<AppBlocks>;

const inlineSchema = z
  .object({
    type: z.literal("text").describe("Ordinary text span."),
    text: z.string().describe("Exact text content."),
    marks: z.array(z.never()).describe("Formatting marks. Use an empty array when none apply."),
  })
  .strict();

const newsletterSignupSchema = z
  .object({
    type: z.literal("newsletterSignup").describe("Newsletter signup block."),
    blockId: z.string().nullable().describe("Stable block identifier. Use null when unavailable."),
    listId: z.string().describe("Newsletter list identifier."),
    headline: z
      .string()
      .nullable()
      .describe("Optional signup headline. Use null when unavailable."),
  })
  .strict();

const schema = z
  .object({
    type: z.literal("document").describe("Joist document marker."),
    version: z.literal(1).describe("Joist document format version."),
    blocks: z
      .array(
        z.union([
          z
            .object({
              type: z.literal("paragraph").describe("Paragraph block."),
              blockId: z
                .string()
                .nullable()
                .describe("Stable block identifier. Use null when unavailable."),
              content: z.array(inlineSchema).describe("Paragraph inline content."),
            })
            .strict(),
          newsletterSignupSchema,
        ]),
      )
      .describe("Article body blocks in display order."),
  })
  .strict() satisfies z.ZodType<AppDocument>;

const { output } = await generateText({
  model: "openai/gpt-5.4",
  output: Output.object({ schema }),
  prompt: "Write a local news article body.",
});
```

That example intentionally scopes the LLM schema to only the blocks you want the
model to emit. Your renderer can still accept the wider `Document<AppBlocks>`
type if hand-authored content uses more block kinds.

## Utilities

Joist includes body-level utilities that work before rendering:

```ts
import {
  estimateReadingTime,
  generateHeadingAnchors,
  getAssetUrls,
  getPlainText,
  getTableOfContents,
} from "joist";

const anchored = generateHeadingAnchors(article);
const toc = getTableOfContents(anchored);
const text = getPlainText(article);
const readingTime = estimateReadingTime(article);
const assets = getAssetUrls(article);
```

Other helpers include `getExcerpt`, `countWords`, `getContentStats`,
`getReferences`, `findDanglingReferences`, `findDuplicateBlockIds`,
`walkBlocks`, `walkInline`, `getRequiredEmbedProviders`, and `slugifyHeading`.

## Charts

Charts use different typed shapes for different chart families:

```ts
import { chart } from "joist";

chart({
  kind: "bar",
  labels: ["Jan", "Feb"],
  series: [{ name: "Views", values: [10, 12] }],
});

chart({
  kind: "pie",
  data: [
    { label: "Desktop", value: 60 },
    { label: "Mobile", value: 40 },
  ],
});

chart({
  kind: "scatter",
  series: [{ name: "Samples", points: [{ x: 1, y: 2 }] }],
});
```

The builder rejects empty chart data and cartesian series whose value counts do
not match the label count.

## Maps

Maps store portable geometry data, not provider configuration. Renderers decide
how to draw the base map and layers.

```ts
import { map } from "joist";

map({
  title: "Parade route",
  center: { latitude: 40.7128, longitude: -74.006 },
  zoom: 12,
  features: [
    {
      kind: "point",
      position: { latitude: 40.7128, longitude: -74.006 },
      label: "Start",
    },
    {
      kind: "line",
      path: [
        { latitude: 40.7128, longitude: -74.006 },
        { latitude: 40.7306, longitude: -73.9352 },
      ],
      label: "Route",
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
      label: "Viewing area",
    },
  ],
});
```

Point, line, and polygon features cover locations, routes, and areas. Feature
`properties` can carry app-specific JSON metadata without tying the document to
a proprietary map API. Polygon rings close implicitly. Use `bounds` when the
initial viewport should fit the geography; renderers should prefer `bounds`
over `center`/`zoom` when both are present.

## Polls

Polls describe the portable article-body shape, not the voting transport. Use
`pollId` when a renderer needs a stable remote identifier for live submission or
result fetching; use `blockId` for document/render identity.

```ts
import { poll } from "joist";

poll({
  pollId: "debate-winner",
  question: "Who won the debate?",
  description: "Vote based on tonight's televised debate.",
  options: [
    { id: "garcia", label: "Maria Garcia" },
    { id: "lee", label: "Thomas Lee" },
    { id: "undecided", label: "Undecided" },
  ],
  selection: { kind: "single" },
  showResults: "afterClose",
  closesAt: "2026-06-28T00:00:00Z",
});

poll({
  question: "Which issues matter most?",
  options: [
    { id: "housing", label: "Housing" },
    { id: "schools", label: "Schools" },
    { id: "transit", label: "Transit" },
  ],
  selection: { kind: "multiple", maxSelections: 2 },
  results: {
    totalVotes: 120,
    options: [
      { optionId: "housing", votes: 60 },
      { optionId: "schools", votes: 40 },
      { optionId: "transit", votes: 20 },
    ],
  },
});
```

`selection` is a tagged union so single-choice polls cannot accidentally carry
multi-choice limits. Result entries reference option ids instead of array
indexes so renderers can reorder or hydrate options safely.

Other kind-specific blocks follow the same pattern:

- Known embeds use provider-specific IDs; only `iframe`/`generic` embeds use URLs.
- Ordered lists may set `start`; bullet lists cannot.
- Corrections and updates require a `date`; general editor notes may use `null`.

## Development

```bash
bun run typecheck
bun test
```
