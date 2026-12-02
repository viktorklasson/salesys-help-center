import { ArrowLeft, ChevronDown } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import React from 'react';

import type { Endpoint } from '@/payload-types';
import config from '@/payload.config';
import { CmsIcon } from '../../components/CmsIcon/CmsIcon';
import { CodeBlock } from '../../components/CodeBlock/CodeBlock';
import { FormattedText } from '../../components/FormattedText/FormattedText';
import { SectionHeading } from '../../components/SectionHeading/SectionHeading';
import {
  getApiCategory,
  groupEndpoints,
  hasComments,
  splitComment,
  stripComments,
  toCurl,
  toLines,
} from '@/lib/apiReference';
import { SITE_NAME, apiCategoryTitle, seoMetadata } from '@/lib/seo';
import { endpointAnchor, slugify } from '@/lib/slugify';
import './page.css';

// Always render with the latest content from the CMS
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const PARAMETER_LOCATION = {
  path: 'sökväg',
  query: 'query',
  header: 'header',
  body: 'body',
} as const;

type Parameter = NonNullable<Endpoint['parameters']>[number];

/** Path, query and header parameters */
const ParameterList = ({ params }: { params?: Parameter[] }) => {
  if (!params?.length) return null;

  return (
    <div className="parameters">
      <h3 className="details-heading">Parametrar</h3>
      <dl>
        {params.map((param) => (
          <div key={param.id}>
            <dt>
              {param.type && <span className="param-type">{param.type}</span>}
              <code>{param.name}</code>
              <span className="param-in">({PARAMETER_LOCATION[param.in]}):</span>
              {param.description && <dd>{param.description}</dd>}
              {param.required && <span className="param-required">(obligatorisk)</span>}
            </dt>
          </div>
        ))}
      </dl>
    </div>
  );
};

/** A placeholder value that shows the type, e.g. "string", ["ObjectId"] or {} */
const placeholderFor = (type: string | null | undefined): string => {
  const base = (type ?? '').split(' ')[0];
  if (base.endsWith('[]')) return `[${placeholderFor(base.slice(0, -2))}]`;
  if (base === 'object') return '{}';
  if (base === 'boolean') return 'true';
  if (base === 'integer' || base === 'number') return '0';
  return `"${base || 'string'}"`;
};

/** Body fields as JSON, with each field's description as a comment beside it */
function BodySchema({ params }: { params?: Parameter[] }) {
  if (!params?.length) {
    return null;
  }

  const lines = params.map((param, i) => ({
    code: `  "${param.name}": ${placeholderFor(param.type)}${i < params.length - 1 ? ',' : ''}`,
    comment: [param.required && 'Obligatorisk.', param.description].filter(Boolean).join(' '),
  }));
  const allOptional = params.every((param) => !param.required);

  // Same style as bodies written in the CMS: each comment on its own line above the field,
  // with a blank line between commented fields. The copy button copies it without the comments.
  return (
    <div>
      <h3 className="details-heading">Body</h3>
      <CodeBlock copyText={`{\n${lines.map((line) => line.code).join('\n')}\n}`}>
        {'{\n'}
        {allOptional && (
          <span className="code-comment">
            {'  // Alla fält är valfria - skicka ett, några eller alla.\n'}
          </span>
        )}
        {lines.map((line, i) => (
          <React.Fragment key={params[i].id}>
            {line.comment && (
              <>
                {(i > 0 || allOptional) && '\n'}
                <span className="code-comment">{`  // ${line.comment}`}</span>
                {'\n'}
              </>
            )}
            {line.code}
            {'\n'}
          </React.Fragment>
        ))}
        {'}'}
      </CodeBlock>
    </div>
  );
}

/** JSON with // comments, the comments shown in grey. The copy button copies it without them. */
function CommentedJson({ text }: { text: string }) {
  return (
    <CodeBlock copyText={stripComments(text.trim())}>
      {toLines(text.trim()).map((line, i) => {
        const [code, comment] = splitComment(line);
        return (
          <React.Fragment key={i}>
            {i > 0 && '\n'}
            {code}
            {comment && <span className="code-comment">{comment}</span>}
          </React.Fragment>
        );
      })}
    </CodeBlock>
  );
}

/** Highlights <placeholders> in a path */
const PathText = ({ path }: { path: string }) => (
  <>
    {path.split(/(<[^>]+>)/).map((part, i) =>
      i % 2 ? (
        <span className="path-param" key={i}>
          {part}
        </span>
      ) : (
        part
      ),
    )}
  </>
);

const Method = ({ method }: { method: Endpoint['method'] }) => (
  <span className={`method method--${method.toLowerCase()}`}>{method}</span>
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getApiCategory((await params).slug);
  if (!category) {
    return { title: SITE_NAME };
  }
  return seoMetadata(category.meta, {
    title: apiCategoryTitle(category.name),
    description: category.description,
  });
}

export default async function Page({ params }: Props) {
  const category = await getApiCategory((await params).slug);
  if (!category) notFound();

  const payload = await getPayload({ config });
  const { docs: endpoints } = await payload.find({
    collection: 'endpoints',
    where: { category: { equals: category.id } },
    sort: 'order',
    limit: 0,
    // 1 so images and files in descriptions come with their URL
    depth: 1,
  });
  return (
    <div className="page">
      <div className="glow" />
      <div className="container">
        <Link className="back" href="/api-reference">
          <ArrowLeft size={16} /> API-referens
        </Link>

        <header className="page-header api-category-header">
          <div className="page-title-container">
            <CmsIcon
              className="api-category-icon"
              name={category.icon}
              size={48}
              strokeWidth={1.5}
            />
            <h1>{category.name}</h1>
          </div>
          <p className="lead">{category.description}</p>
          <p className="api-category-meta">
            <code>/api/{category.slug}</code>
            <span>{endpoints.length} endpoints</span>
          </p>
        </header>

        {endpoints.length === 0 ? (
          <p className="api-empty">Det finns ingen API-dokumentation i den här kategorin ännu.</p>
        ) : (
          groupEndpoints(endpoints).map(([group, items]) => (
            <section className="endpoint-group" key={group}>
              <SectionHeading id={slugify(group)}>{group}</SectionHeading>
              <ul className="endpoint-rows">
                {items.map((endpoint) => {
                  // A command written in the CMS wins over the generated one
                  const curl = endpoint.curlExample?.trim() || toCurl(endpoint);
                  return (
                    <li
                      className={endpoint.deprecated ? 'is-deprecated' : undefined}
                      // Readable and stable, e.g. "get-api-dial-calls-v1". Same as the endpoint's stored url.
                      id={endpointAnchor(endpoint.method, endpoint.path)}
                      key={endpoint.id}
                    >
                      <details>
                        {/* One compact row; the details open on click */}
                        <summary>
                          <Method method={endpoint.method} />
                          <span className="row-summary">
                            {endpoint.summary}
                            {endpoint.deprecated && <span className="badge">Utfasad</span>}
                            {/* Clicking a link inside <summary> follows it instead of toggling the row */}
                            <a
                              aria-label="Länk till endpointen"
                              className="anchor-link"
                              href={`#${endpointAnchor(endpoint.method, endpoint.path)}`}
                            >
                              #
                            </a>
                          </span>
                          <code className="row-path">
                            <PathText path={endpoint.path} />
                          </code>
                          <ChevronDown className="row-chevron" size={18} />
                        </summary>

                        <div className="endpoint-details">
                          <code className="details-path">
                            <PathText path={endpoint.path} />
                          </code>
                          <FormattedText data={endpoint.description} />

                          <ParameterList
                            params={endpoint.parameters?.filter((param) => param.in !== 'body')}
                          />
                          {endpoint.parameters?.some((param) => param.in === 'body') ? (
                            <BodySchema
                              params={endpoint.parameters.filter((param) => param.in === 'body')}
                            />
                          ) : (
                            // A body written with comments in the CMS is shown as-is
                            endpoint.method !== 'GET' &&
                            hasComments(endpoint.requestBody) && (
                              <div>
                                <h3 className="details-heading">Body</h3>
                                <CommentedJson text={endpoint.requestBody!} />
                              </div>
                            )
                          )}

                          <div>
                            <h3 className="details-heading">cURL-exempel</h3>
                            <CodeBlock copyText={curl}>{curl}</CodeBlock>
                          </div>
                          {/* Only when something is known about the response */}
                          {endpoint.responseExample && (
                            <div>
                              <h3 className="details-heading">Exempelrespons</h3>
                              <CodeBlock>{endpoint.responseExample}</CodeBlock>
                            </div>
                          )}
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
