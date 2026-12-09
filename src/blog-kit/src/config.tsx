// Everything site-specific the kit needs, passed once through <BlogProvider>. Every field is optional.
//
//   <BlogProvider config={{ posts: POSTS, basePath: '/blog', Link: RouterLink, art: { myLogo: MyLogo } }}>
//
// The kit never imports a router. Give it a Link component (React Router, Next, TanStack...) and,
// for the index card animation, a navigate function; without them it uses plain <a> and location.

import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type { BlogBlock, BlogPost } from './types';
import type { Labels, NodeColor } from './options';

export interface BlogLinkProps {
  href: string;
  className?: string;
  children?: ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  style?: React.CSSProperties;
}

/** What a custom block renderer gets besides its block. */
export interface BlockCtx { L: Labels; color: NodeColor }

export interface CustomBlockDef {
  /** Draws the block body (under the heading and intro). */
  render: (block: BlogBlock & Record<string, unknown>, ctx: BlockCtx) => ReactNode;
  /** 'full' spans the page in the wide layout; 'rail' sits beside its heading. Default 'rail'. */
  layout?: 'full' | 'rail';
}

/** A drawing: an SVG (or any element) sized by its container. `view` is an optional viewBox crop. */
export type ArtComponent = ComponentType<{ view?: string; label?: string }>;

export interface CtaBranch { label: string; kind: string; href: string; main?: boolean }

/** The closing call to action under every post: a small tree whose branches are buttons. */
export interface BlogCta {
  title: string;
  /** The root node's label. */
  root: string;
  /** Up to three buttons. `kind` is the small tag on each (e.g. "Start", "Docs"). */
  branches: CtaBranch[];
  /** One fine-print line under it. */
  fine?: string;
}

export interface BlogConfig {
  posts: BlogPost[];
  /** Where the blog lives. Default '/blog'. */
  basePath: string;
  Link: ComponentType<BlogLinkProps>;
  /** Used by the index card's open animation. Default: location.assign. */
  navigate: (href: string) => void;
  /** Extra or replacement drawings, by key. Merged over the built-in ones. */
  art: Record<string, ArtComponent>;
  /** Your own block types. */
  blocks: Record<string, CustomBlockDef>;
  /** Site-wide label overrides (translations, wording). Blocks can still override per block. */
  labels: Partial<Labels>;
  /** Closing call to action on post pages; omit for none. */
  cta?: BlogCta;
  /** Index page hero. */
  index: { kicker: string; title: string; sub: string };
  /** Locale for dates. Default 'en-US'. */
  locale: string;
  /** Wrap the page in your own header and footer. */
  Shell: ComponentType<{ children: ReactNode }>;
  /** Per-post card drawings on the index page, keyed by slug. Missing slugs get a generated tree. */
  cardArt: Record<string, ComponentType>;
}

const PlainLink: React.FC<BlogLinkProps> = ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a>;
const Passthrough: React.FC<{ children: ReactNode }> = ({ children }) => <>{children}</>;

export const DEFAULT_CONFIG: BlogConfig = {
  posts: [],
  basePath: '/blog',
  Link: PlainLink,
  navigate: (href) => { window.location.assign(href); },
  art: {},
  blocks: {},
  labels: {},
  index: { kicker: 'The blog', title: 'Notes and guides.', sub: 'Practical writing from the team.' },
  locale: 'en-US',
  Shell: Passthrough,
  cardArt: {},
};

const Ctx = createContext<BlogConfig>(DEFAULT_CONFIG);

export const BlogProvider: React.FC<{ config: Partial<BlogConfig>; children: ReactNode }> = ({ config, children }) => (
  <Ctx.Provider value={{ ...DEFAULT_CONFIG, ...config, index: { ...DEFAULT_CONFIG.index, ...config.index } }}>{children}</Ctx.Provider>
);

export const useBlog = (): BlogConfig => useContext(Ctx);

/** `/blog/<slug>` for the configured base path. */
export const postHref = (basePath: string, slug: string): string => `${basePath.replace(/\/+$/, '')}/${slug}`;
