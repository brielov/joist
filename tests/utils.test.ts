import { expect, test } from "bun:test";
import {
  audio,
  doc,
  editorialNote,
  estimateReadingTime,
  findDanglingReferences,
  findDuplicateBlockIds,
  footnotes,
  generateHeadingAnchors,
  getAssetUrls,
  getContentStats,
  getExcerpt,
  getPlainText,
  getReferences,
  getRequiredEmbedProviders,
  getTableOfContents,
  heading,
  image,
  map,
  p,
  poll,
  reference,
  table,
  text,
  tweet,
  youtube,
} from "../src/index.ts";

test("extracts table of contents and generates unique heading anchors", () => {
  const article = doc([
    heading(2, [text("Main Story")], { blockId: "h1" }),
    heading(2, [text("Main Story")], { blockId: "h2" }),
    heading(3, [text("Details")], { anchor: "custom" }),
  ]);

  const anchored = generateHeadingAnchors(article);

  expect(getTableOfContents(anchored)).toEqual([
    { level: 2, text: "Main Story", anchor: "main-story", blockId: "h1" },
    { level: 2, text: "Main Story", anchor: "main-story-2", blockId: "h2" },
    { level: 3, text: "Details", anchor: "custom", blockId: null },
  ]);
});

test("extracts text, excerpts, reading time, and stats", () => {
  const article = doc([
    heading(1, [text("Headline")]),
    p([text("One two three four five.")]),
    table({ rows: [{ cells: [{ content: [text("Table words")] }] }] }),
    editorialNote("update", [text("Updated note")], { date: "2026-06-27T10:00:00Z" }),
    poll({
      question: "Who won the debate?",
      options: [
        { id: "garcia", label: "Maria Garcia" },
        { id: "lee", label: "Thomas Lee" },
      ],
    }),
    map({
      title: "Polling places",
      caption: [text("Map caption")],
      features: [
        {
          kind: "point",
          position: { latitude: 40.7128, longitude: -74.006 },
          label: "City Hall",
          description: [text("Open until 7 p.m.")],
        },
      ],
    }),
    youtube({ videoId: "abc" }),
  ]);

  expect(getPlainText(article)).toBe(
    "Headline\n\nOne two three four five.\n\nWho won the debate?\nMaria Garcia\nThomas Lee",
  );
  expect(getPlainText(article, { includeTables: true, includeEditorialNotes: true })).toContain(
    "Table words",
  );
  expect(getPlainText(article, { includeMaps: true })).toContain("City Hall");
  expect(getExcerpt(article, { includeLeadHeading: false, maxWords: 3 })).toBe("One two three");
  expect(estimateReadingTime(article, { wordsPerMinute: 100 })).toMatchObject({
    words: 14,
    minutes: 1,
    mediaCount: 2,
  });
  expect(getContentStats(article)).toMatchObject({
    blocks: 7,
    headings: 1,
    embeds: 1,
    tables: 1,
    maps: 1,
    polls: 1,
  });
});

test("extracts references and reports dangling references", () => {
  const article = doc([
    p([text("Claim", [reference("a"), reference("missing")])]),
    footnotes([["a", [text("Source")]]]),
  ]);

  expect(getReferences(article).references.map((item) => item.referenceId)).toEqual([
    "a",
    "missing",
  ]);
  expect(findDanglingReferences(article).map((item) => item.referenceId)).toEqual(["missing"]);
});

test("finds duplicate block ids and extracts providers and asset urls", () => {
  const article = doc([
    p([text("A")], { blockId: "dup" }),
    image({ blockId: "dup", src: "/lead.jpg", alt: "Lead" }),
    audio({ src: "/clip.mp3" }),
    tweet({ tweetId: "123" }),
    youtube({ videoId: "abc" }),
  ]);

  expect(findDuplicateBlockIds(article)).toEqual(["dup"]);
  expect(getRequiredEmbedProviders(article).sort()).toEqual(["x", "youtube"]);
  expect(getAssetUrls(article).sort()).toEqual(["/clip.mp3", "/lead.jpg"]);
});
