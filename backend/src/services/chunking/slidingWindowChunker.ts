import { Chunk } from "../../types/index.js";
import { randomUUID } from "node:crypto";

export class SlidingWindowChunker {
  private chunkSize: number;
  private overlap: number;
  private separator: string;

  constructor(chunkSize: number = 600, overlap: number = 120, separator: string = "\n") {
    if (chunkSize <= 0) {
      throw new Error("chunkSize must be positive");
    }
    if (overlap < 0 || overlap >= chunkSize) {
      throw new Error("overlap must be non-negative and smaller than chunkSize");
    }
    this.chunkSize = chunkSize;
    this.overlap = overlap;
    this.separator = separator;
  }

  chunk(
    content: string,
    documentId: string,
    source: string,
    metadata: Record<string, any> = {}
  ): Chunk[] {
    if (!content || content.length === 0) {
      return [];
    }

    const chunks: Chunk[] = [];
    let currentIndex = 0;
    let chunkIndex = 0;

    while (currentIndex < content.length) {
      const startIndex = currentIndex;
      const endIndex = Math.min(startIndex + this.chunkSize, content.length);
      let chunkContent = content.substring(startIndex, endIndex);
      let advanceTo = endIndex;

      // Try to break at a sentence/line boundary if possible
      if (endIndex < content.length) {
        const lastNewline = chunkContent.lastIndexOf(this.separator);
        if (lastNewline > this.chunkSize * 0.7) {
          const chunkEnd = startIndex + lastNewline;
          chunkContent = content.substring(startIndex, chunkEnd);
          advanceTo = chunkEnd + this.separator.length;
        }
      }

      const trimmed = chunkContent.trim();
      if (trimmed.length > 0) {
        chunks.push({
          id: randomUUID(),
          content: trimmed,
          documentId,
          chunkIndex,
          source,
          metadata,
        });
        chunkIndex++;
      }

      if (endIndex >= content.length) {
        break;
      }

      // Guarantee forward progress even when overlap is large relative to a boundary break
      currentIndex = Math.max(advanceTo - this.overlap, startIndex + 1);

      if (chunks.length > 10000) break; // Safety limit
    }

    return chunks;
  }
}
