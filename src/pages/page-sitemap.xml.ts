import { urlset } from '../lib/sitemap';
import { pageEntries } from '../lib/sitemap-data';

export async function GET() {
  return urlset(await pageEntries());
}
