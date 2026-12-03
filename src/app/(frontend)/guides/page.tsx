import { ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import React from 'react';

import { GUIDES_PAGE_DEFAULT_LEAD } from '@/globals/GuidesPage';
import { richTextToPlainText } from '@/lib/richTextToText';
import { pageTitle, seoMetadata } from '@/lib/seo';
import { slugify } from '@/lib/slugify';
import type { Guide } from '@/payload-types';
import config from '@/payload.config';
import { CmsIcon } from '../components/CmsIcon/CmsIcon';
import { FormattedText } from '../components/FormattedText/FormattedText';
import { SectionHeading } from '../components/SectionHeading/SectionHeading';
// Same list style as the categories on the API reference page
import '../api-reference/page.css';
import './page.css';

// Always render with the latest content from the CMS (and not at build time, which has no PAYLOAD_SECRET)
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const page = await payload.findGlobal({ slug: 'guides-page', depth: 1 });
  return seoMetadata(page.meta, {
    title: pageTitle('Guider'),
    description: richTextToPlainText(page.lead) || GUIDES_PAGE_DEFAULT_LEAD,
  });
}

type GuideListItem = Pick<Guide, 'id' | 'title' | 'slug' | 'description' | 'icon' | 'category'>;

/** Guides as rows with icon, title, description and an arrow, like the categories on /api-reference */
function GuideList({ guides }: { guides: GuideListItem[] }) {
  return (
    <ul className="endpoint-list">
      {guides.map((guide) => (
        <li key={guide.id}>
          <Link href={`/guides/${guide.slug}`}>
            <CmsIcon className="endpoint-icon" name={guide.icon} size={20} strokeWidth={1.7} />
            <span className="endpoint-name">
              <strong>{guide.title}</strong>
              <span>{guide.description}</span>
            </span>
            <ChevronRight className="endpoint-arrow" size={18} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function GuidesPage() {
  const payload = await getPayload({ config });
  const [page, categories, guides] = await Promise.all([
    payload.findGlobal({ slug: 'guides-page', depth: 1 }),
    payload.find({ collection: 'guide-categories', sort: 'order', limit: 0, depth: 0 }),
    payload.find({
      collection: 'guides',
      sort: 'order',
      limit: 0,
      depth: 0,
      // Only what the list shows, not the guide text
      select: { title: true, slug: true, description: true, icon: true, category: true },
    }),
  ]);

  // One section per category that has guides, in the categories' order
  const sections = categories.docs
    .map((category) => ({
      category,
      guides: guides.docs.filter((guide) => guide.category === category.id),
    }))
    .filter((section) => section.guides.length > 0);
  const uncategorized = guides.docs.filter(
    (guide) => !categories.docs.some((category) => category.id === guide.category),
  );

  return (
    <div className="page">
      <div className="glow" />
      <div className="container">
        <header className="page-header">
          <h1>Guider</h1>
          {page.lead?.root?.children?.length ? (
            <FormattedText className="lead" data={page.lead} />
          ) : (
            <p className="lead">{GUIDES_PAGE_DEFAULT_LEAD}</p>
          )}
        </header>

        {guides.docs.length === 0 && <p>Det finns inga guider ännu.</p>}

        {sections.map(({ category, guides: categoryGuides }) => (
          <section className="guide-category" key={category.id}>
            <SectionHeading id={slugify(category.name)}>{category.name}</SectionHeading>
            {category.description && (
              <p className="guide-category-description">{category.description}</p>
            )}
            <GuideList guides={categoryGuides} />
          </section>
        ))}

        {/* Without categories, just the list; otherwise the rest gets a section of its own */}
        {uncategorized.length > 0 &&
          (sections.length === 0 ? (
            <GuideList guides={uncategorized} />
          ) : (
            <section className="guide-category">
              <SectionHeading id="ovriga-guider">Övriga guider</SectionHeading>
              <GuideList guides={uncategorized} />
            </section>
          ))}
      </div>
    </div>
  );
}
