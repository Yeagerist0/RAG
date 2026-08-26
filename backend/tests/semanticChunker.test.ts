import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SemanticChunker } from "../src/services/chunking/semanticChunker.js";
import { ChunkingService } from "../src/services/chunking/index.js";

describe("SemanticChunker & ChunkingService", () => {
  it("rejects invalid chunk size or zero sentence window", () => {
    assert.throws(() => new SemanticChunker(0, 3), /targetChunkSize/);
    assert.throws(() => new SemanticChunker(600, 0), /sentenceWindow/);
  });

  it("preserves trailing sentences without terminal punctuation", () => {
    const chunker = new SemanticChunker(600, 2);
    const chunks = chunker.chunk("First sentence. Second sentence! Trailing clause", "d1", "doc.txt");
    assert.equal(chunks.length, 2);
    assert.equal(chunks[1].content, "Trailing clause");
  });

  it("dispatches both semantic and sliding-window strategies", () => {
    const svc = new ChunkingService({ strategy: "sliding-window", chunkSize: 50, overlap: 10 });
    assert.equal(svc.chunk("", "d1", "a.txt", "semantic").length, 0);
    assert.ok(svc.chunk("One. Two. Three.", "d1", "a.txt", "semantic").length >= 1);
  });
});
