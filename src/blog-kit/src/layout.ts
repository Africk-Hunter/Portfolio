import type { Placement } from './options';
import { layoutOf } from './registry';
import type { BlogBlock } from './types';
import type { CustomBlockDef } from './config';

export const STICKERS = ['leaf', 'sky', 'link', 'indigo', 'vault'] as const;

export const slugify = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Wide layout: full-width blocks span the page; the rest zigzag right and left of their heading rail. */
export function placeBlocks(blocks: BlogBlock[], custom: Record<string, CustomBlockDef> = {}): Placement[] {
  let contentRight = false;
  return blocks.map((block) => {
    if (block.placement) {
      if (block.placement === 'right') contentRight = true;
      if (block.placement === 'left') contentRight = false;
      return block.placement;
    }
    if (layoutOf(block, custom) === 'full') return 'full';
    contentRight = !contentRight;
    return contentRight ? 'right' : 'left';
  });
}

/** Where the branch between two sections starts and ends, in grid columns. */
const contentStart = (placement: Placement): number => placement === 'right' ? 3 : 0;

export function flowEnds(placements: Placement[], index: number): [number, number] {
  const previous = placements[index - 1];
  const current = placements[index];
  if (index === 0) return [9.5, contentStart(current) + 2.5];
  if (previous === 'full' && current === 'left') return [10, 9.5];
  return [contentStart(previous) + 1.5, contentStart(current) + 2.5];
}
