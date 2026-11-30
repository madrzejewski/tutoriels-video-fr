import { urlset } from '../lib/sitemap';
import { categoryEntries } from '../lib/sitemap-data';

export async function GET() {
  return urlset(await categoryEntries());
}
