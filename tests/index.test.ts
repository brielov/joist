import { expect, test } from "bun:test";
import {
  chart,
  doc,
  editorialNote,
  footnotes,
  heading,
  link,
  list,
  map,
  p,
  poll,
  reference,
  table,
  text,
  tweet,
  youtube,
} from "../src/index.ts";

test("builders produce serializable article documents", () => {
  const article = doc([
    heading(1, [text("Election night")], { anchor: "election-night" }),
    p([text("Follow the results", [link("https://example.com/results")])]),
    youtube({ videoId: "abc" }),
  ]);

  expect(article).toEqual({
    type: "document",
    version: 1,
    blocks: [
      {
        type: "heading",
        blockId: null,
        level: 1,
        anchor: "election-night",
        content: [{ type: "text", text: "Election night", marks: [] }],
      },
      {
        type: "paragraph",
        blockId: null,
        content: [
          {
            type: "text",
            text: "Follow the results",
            marks: [
              {
                type: "link",
                href: "https://example.com/results",
                title: null,
                target: null,
              },
            ],
          },
        ],
      },
      {
        type: "embed",
        blockId: null,
        provider: "youtube",
        videoId: "abc",
        startSeconds: null,
        title: null,
        caption: null,
      },
    ],
  });
  expect(JSON.parse(JSON.stringify(article))).toEqual(article);
});

test("tables and charts use renderer-neutral data", () => {
  const bar = chart({
    kind: "bar",
    labels: ["A", "B"],
    series: [{ name: "Votes", values: [10, 12] }],
    yAxis: { label: "Votes" },
  });
  const pie = chart({
    kind: "pie",
    data: [
      { label: "A", value: 10 },
      { label: "B", value: 12 },
    ],
  });
  const scatter = chart({
    kind: "scatter",
    series: [{ name: "Samples", points: [{ x: 1, y: 2 }] }],
  });

  const article = doc([
    table({
      header: { cells: [{ content: [text("Candidate")] }, { content: [text("Votes")] }] },
      rows: [{ cells: [{ content: [text("A")] }, { content: [text("10")] }] }],
      source: "Board of Elections",
    }),
    bar,
    pie,
    scatter,
  ]);

  expect(article.blocks[0]?.type).toBe("table");
  expect(article.blocks[1]?.type).toBe("chart");
  expect(bar).toMatchObject({ kind: "bar", labels: ["A", "B"] });
  expect(pie.kind).toBe("pie");
  expect(pie.data[0]).toEqual({ label: "A", value: 10 });
  expect(scatter.kind).toBe("scatter");
  expect(scatter.series[0]?.points[0]).toEqual({ x: 1, y: 2 });
  expect(() =>
    chart({ kind: "line", labels: ["A"], series: [{ name: "Broken", values: [1, 2] }] }),
  ).toThrow(RangeError);
});

test("maps use renderer-neutral geometry data", () => {
  const block = map({
    title: "Parade route",
    center: { latitude: 40.7128, longitude: -74.006 },
    zoom: 12,
    bounds: { north: 40.8, south: 40.7, east: -73.9, west: -74.1 },
    caption: [text("Route and viewing areas")],
    source: "City GIS",
    features: [
      {
        kind: "point",
        position: { latitude: 40.7128, longitude: -74.006 },
        label: "Start",
        description: [text("City Hall")],
      },
      {
        kind: "line",
        path: [
          { latitude: 40.7128, longitude: -74.006 },
          { latitude: 40.7306, longitude: -73.9352 },
        ],
        label: "Route",
        properties: { distance: "5 km" },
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

  expect(block).toEqual({
    type: "map",
    blockId: null,
    title: "Parade route",
    caption: [text("Route and viewing areas")],
    center: { latitude: 40.7128, longitude: -74.006 },
    zoom: 12,
    bounds: { north: 40.8, south: 40.7, east: -73.9, west: -74.1 },
    features: [
      {
        kind: "point",
        id: null,
        label: "Start",
        description: [text("City Hall")],
        properties: {},
        position: { latitude: 40.7128, longitude: -74.006 },
      },
      {
        kind: "line",
        id: null,
        label: "Route",
        description: null,
        properties: { distance: "5 km" },
        path: [
          { latitude: 40.7128, longitude: -74.006 },
          { latitude: 40.7306, longitude: -73.9352 },
        ],
      },
      {
        kind: "polygon",
        id: null,
        label: "Viewing area",
        description: null,
        properties: {},
        rings: [
          [
            { latitude: 40.72, longitude: -74.01 },
            { latitude: 40.72, longitude: -74 },
            { latitude: 40.71, longitude: -74 },
          ],
        ],
      },
    ],
    source: "City GIS",
  });
  expect(JSON.parse(JSON.stringify(block))).toEqual(block);

  expect(() => map({ features: [] })).toThrow(RangeError);
  expect(() =>
    map({ features: [{ kind: "point", position: { latitude: 91, longitude: 0 } }] }),
  ).toThrow(RangeError);
  expect(() =>
    map({ features: [{ kind: "line", path: [{ latitude: 0, longitude: 0 }] }] }),
  ).toThrow(RangeError);
  expect(() =>
    map({
      features: [
        {
          kind: "polygon",
          rings: [
            [
              { latitude: 0, longitude: 0 },
              { latitude: 0, longitude: 1 },
            ],
          ],
        },
      ],
    }),
  ).toThrow(RangeError);
  expect(() =>
    map({
      features: [
        {
          kind: "polygon",
          rings: [
            [
              { latitude: 0, longitude: 0 },
              { latitude: 0, longitude: 1 },
              { latitude: 0, longitude: 1 },
            ],
          ],
        },
      ],
    }),
  ).toThrow(RangeError);

  expect(
    map({
      features: [
        {
          kind: "polygon",
          rings: [
            [
              { latitude: 0, longitude: 0 },
              { latitude: 0, longitude: 1 },
              { latitude: 1, longitude: 1 },
              { latitude: 0, longitude: 0 },
            ],
          ],
        },
      ],
    }).features[0],
  ).toMatchObject({
    kind: "polygon",
    rings: [
      [
        { latitude: 0, longitude: 0 },
        { latitude: 0, longitude: 1 },
        { latitude: 1, longitude: 1 },
      ],
    ],
  });
});

test("polls use stable option ids and renderer-neutral settings", () => {
  expect(
    poll({
      pollId: "debate-winner",
      question: "Who won the debate?",
      description: "Vote based on tonight's televised debate.",
      options: [
        { id: "garcia", label: "Maria Garcia" },
        { id: "lee", label: "Thomas Lee" },
        { id: "undecided", label: "Undecided" },
      ],
      selection: { kind: "multiple", maxSelections: 2 },
      showResults: "afterClose",
      closesAt: "2026-06-28T00:00:00Z",
      results: {
        totalVotes: 12,
        options: [
          { optionId: "garcia", votes: 7 },
          { optionId: "lee", votes: 5 },
        ],
      },
    }),
  ).toEqual({
    type: "poll",
    blockId: null,
    pollId: "debate-winner",
    question: "Who won the debate?",
    description: "Vote based on tonight's televised debate.",
    options: [
      { id: "garcia", label: "Maria Garcia" },
      { id: "lee", label: "Thomas Lee" },
      { id: "undecided", label: "Undecided" },
    ],
    selection: { kind: "multiple", maxSelections: 2 },
    requireSelection: true,
    showResults: "afterClose",
    closesAt: "2026-06-28T00:00:00Z",
    results: {
      totalVotes: 12,
      options: [
        { optionId: "garcia", votes: 7 },
        { optionId: "lee", votes: 5 },
      ],
    },
  });

  expect(
    poll({
      question: "Do you support the proposal?",
      options: [{ id: "yes", label: "Yes" }],
    }),
  ).toMatchObject({
    pollId: null,
    selection: { kind: "single" },
    requireSelection: true,
    showResults: "afterVote",
    closesAt: null,
    results: null,
  });

  expect(() =>
    poll({
      question: "Duplicate?",
      options: [
        { id: "yes", label: "Yes" },
        { id: "yes", label: "Still yes" },
      ],
    }),
  ).toThrow(RangeError);

  expect(() =>
    poll({
      question: "Missing result option?",
      options: [{ id: "yes", label: "Yes" }],
      results: { totalVotes: 1, options: [{ optionId: "no", votes: 1 }] },
    }),
  ).toThrow(RangeError);

  expect(() =>
    poll({
      question: "Too many choices?",
      options: [{ id: "yes", label: "Yes" }],
      selection: { kind: "multiple", maxSelections: 2 },
    }),
  ).toThrow(RangeError);

  expect(() =>
    poll({
      question: "Repeated result?",
      options: [{ id: "yes", label: "Yes" }],
      results: {
        totalVotes: 2,
        options: [
          { optionId: "yes", votes: 1 },
          { optionId: "yes", votes: 1 },
        ],
      },
    }),
  ).toThrow(RangeError);

  expect(() =>
    poll({
      question: "Negative result?",
      options: [{ id: "yes", label: "Yes" }],
      results: { totalVotes: 1, options: [{ optionId: "yes", votes: -1 }] },
    }),
  ).toThrow(RangeError);
});

test("provider embeds use provider-specific identifiers", () => {
  expect(tweet({ tweetId: "123" })).toEqual({
    type: "embed",
    blockId: null,
    provider: "x",
    tweetId: "123",
    title: null,
    caption: null,
  });
  expect(youtube({ videoId: "abc", startSeconds: 30 })).toEqual({
    type: "embed",
    blockId: null,
    provider: "youtube",
    videoId: "abc",
    startSeconds: 30,
    title: null,
    caption: null,
  });
});

test("nested lists, references, footnotes, and editorial notes are structured", () => {
  const nested = list("bullet", [
    {
      content: [text("Parent")],
      children: [list("ordered", [[text("Child")]])],
    },
  ]);

  const notes = footnotes([["n1", [text("Source note")]]]);
  const correction = editorialNote("correction", [text("Corrected at 10:00")], {
    date: "2026-06-27T10:00:00Z",
  });
  const paragraph = p([text("Claim", [reference("n1")])]);

  expect(nested.items[0]?.children?.[0]?.kind).toBe("ordered");
  expect(notes.footnotes[0]).toEqual({ referenceId: "n1", content: [text("Source note")] });
  expect(correction.kind).toBe("correction");
  expect(paragraph.content[0]?.type).toBe("text");
});
