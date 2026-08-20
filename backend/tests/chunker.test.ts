import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SlidingWindowChunker } from "../src/services/chunking/slidingWindowChunker.js";

describe("SlidingWindowChunker", () => {
  it("terminates cleanly at EOF instead of looping over tail overlap", () => {
    const chunker = new SlidingWindowChunker(20, 5, "\n");
    const text = "abcdefghij".repeat(5); // 50 chars
    const chunks = chunker.chunk(text, "doc-1", "test.txt");

    assert.ok(chunks.length >= 3 && chunks.length <= 5, `unexpected chunk count ${chunks.length}`);
    assert.ok(chunks[chunks.length - 1].content.endsWith("abcdefghij"));
  });

  it("rejects invalid chunkSize or overlap values", () => {
    assert.throws(() => new SlidingWindowChunker(0, 0), /chunkSize/);
    assert.throws(() => new SlidingWindowChunker(10, 10), /overlap/);
    assert.throws(() => new SlidingWindowChunker(10, -1), /overlap/);
  });
});
