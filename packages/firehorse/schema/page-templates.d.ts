export type PageTemplateKey =
  | "home" | "collection" | "service" | "article" | "about" | "contact" | "faq"
  | "howto" | "booking" | "form" | "course" | "legal" | "private" | "not-found";

export type JsonLdNode = Record<string, unknown>;

export interface PageTemplate {
  key: PageTemplateKey; label: string; description: string; pageType: string; ogType: string;
  index: boolean; graph: string[]; mainEntity: string | null; breadcrumbs: boolean;
  requires?: string[]; potentialAction?: string;
}

export interface SiteIdentity {
  name: string; origin: string; orgId: string; websiteId: string;
  defaultImage: { url: string; alt: string; width?: number; height?: number };
  locale?: string; titleTemplate?: string; twitter?: string;
}

export interface PageInput {
  path: string; title: string; description: string; absoluteTitle?: boolean;
  image?: { url: string; alt?: string; width?: number; height?: number };
  publishedTime?: string; modifiedTime?: string; authors?: string[];
  breadcrumbs?: { name: string; path: string }[];
  items?: { name: string; path?: string; description?: string }[];
  faq?: { q: string; a: string }[];
  steps?: { name: string; text: string }[];
  entities?: JsonLdNode[];
  index?: boolean;
  og?: Record<string, unknown>; twitter?: Record<string, unknown>; jsonld?: JsonLdNode;
}

export interface ResolvedPage {
  template: PageTemplateKey; title: string | { absolute: string }; description: string; canonical: string;
  robots: { index: boolean; follow: boolean };
  openGraph: Record<string, unknown> & { url: string; type: string; images: { url: string }[] };
  twitter: Record<string, unknown> & { card: string };
  jsonld: { "@context": string; "@graph": JsonLdNode[] };
  missing: string[];
}

export const pageTemplates: { version: number; defaults: Record<string, unknown>; templates: PageTemplate[] };
export function pageTemplate(key: PageTemplateKey): PageTemplate;
export function resolvePage(input: { site: SiteIdentity; template: PageTemplateKey; page: PageInput }): ResolvedPage;
