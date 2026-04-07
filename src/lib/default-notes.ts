/** Default CS note sheet: CPU caching (assignment demo). */
export const DEFAULT_NOTES = `CPU Caching — Study Notes

1. Motivation: Main memory (DRAM) is much slower than the CPU. To bridge the gap, modern processors use small, fast SRAM caches closer to the core.

2. Locality: Programs tend to reuse data and instructions that are near each other in time (temporal locality) and space (spatial locality). Caches exploit both.

3. Hierarchy: Typical levels are L1 (smallest, fastest), L2, sometimes L3 (larger, slower than L1). Lower levels are inclusive or exclusive depending on design.

4. Mapping: Direct-mapped caches map each memory block to exactly one line. Set-associative caches reduce conflict misses by allowing a block in a small set of lines. Fully associative is flexible but expensive to search.

5. Miss types: Compulsory (cold start), capacity (working set too large for cache), conflict (mapping collisions in set-associative/direct-mapped caches).

6. Write policies: Write-through updates memory immediately; write-back buffers dirty lines and writes back later, reducing traffic but complicating coherence.

7. Coherence: In multiprocessors, multiple caches must observe a consistent view of memory. Protocols like MESI track line states (Modified, Exclusive, Shared, Invalid) to maintain correctness.
`;
