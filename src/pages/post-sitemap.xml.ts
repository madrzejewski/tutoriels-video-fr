import { urlset } from '../lib/sitemap';
import { postEntries } from '../lib/sitemap-data';

export async function GET() {
  return urlset(await postEntries());
}
