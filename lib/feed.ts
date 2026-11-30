import feed from "@/content/feed/feed.json";

export type FeedItem = {
  id: string;
  title: string;
  body: string;
  meta: string;
};

export type FeedSection = {
  id: string;
  title: string;
  subtitle: string;
  items: FeedItem[];
};

export function listFeedSections(): FeedSection[] {
  return feed.sections as FeedSection[];
}

export function feedPreviewItems(limit = 4): FeedItem[] {
  const out: FeedItem[] = [];
  for (const section of listFeedSections()) {
    for (const item of section.items) {
      out.push(item);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
