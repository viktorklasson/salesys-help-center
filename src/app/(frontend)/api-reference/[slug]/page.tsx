import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import React from 'react';

import type { ApiType, Endpoint } from '@/payload-types';
import config from '@/payload.config';
import { CmsIcon } from '../../components/CmsIcon/CmsIcon';
import { CodeBlock } from '../../components/CodeBlock/CodeBlock';
import { FormattedText } from '../../components/FormattedText/FormattedText';
import { SectionHeading } from '../../components/SectionHeading/SectionHeading';
import {
  baseTypeName,
  getApiCategory,
  groupEndpoints,
  toCurl,
  typesUsedBy,
} from '@/lib/apiReference';
import { PARAMETER_LOCATION, SITE_NAME } from '@/lib/constants';
import { apiCategoryTitle, pageMetadata } from '@/lib/seo';
import { endpointAnchor, slugify } from '@/lib/slugify';
import type { ApiTypesByName, EndpointParameter, ParameterRowProps } from '@/types/apiReference';
import type { SlugPageProps } from '@/types/pages';
import './page.css';

export const dynamic = 'force-dynamic';

function typePopoverId(typeName: string) {
  return `type-${typeName}`;
}

function TypeName({ type, apiType }: { type: string; apiType?: ApiType }) {
  if (apiType?.link) {
    return (
      <Link className="param-type param-type--link" href={apiType.link}>
        {type}
      </Link>
    );
  }
  if (apiType) {
    return (
      <button
        className="param-type param-type--link"
        popoverTarget={typePopoverId(apiType.name)}
        type="button"
      >
        {type}
      </button>
    );
  }
  return <span className="param-type">{type}</span>;
}

function ParameterRow({ name, type, location, description, required, apiType }: ParameterRowProps) {
  return (
    <div>
      <dt>
        {type && <TypeName apiType={apiType} type={type} />}
        <code>{name}</code>
        {location && <span className="param-in">({location}):</span>}
        {description && <dd>{description}</dd>}
        {required && <span className="param-required">(obligatorisk)</span>}
      </dt>
    </div>
  );
}

function ParameterList({
  params,
  typesByName,
}: {
  params?: EndpointParameter[] | null;
  typesByName: ApiTypesByName;
}) {
  if (!params?.length) {
    return null;
  }

  return (
    <div className="parameters">
      <h3 className="details-heading">Parametrar</h3>
      <dl>
        {params.map((param) => (
          <ParameterRow
            description={param.description}
            key={param.id}
            location={PARAMETER_LOCATION[param.in]}
            name={param.name}
            required={param.required}
            type={param.type}
            apiType={typesByName.get(baseTypeName(param.type))}
          />
        ))}
      </dl>
    </div>
  );
}

/** Rendered once per page; type names on any endpoint open them with popoverTarget */
function TypePopovers({ types, typesByName }: { types: ApiType[]; typesByName: ApiTypesByName }) {
  return types.map((type) => (
    <div
      className="type-popover parameters"
      id={typePopoverId(type.name)}
      key={type.id}
      popover="auto"
    >
      <header className="type-popover-header">
        <h3>
          <code>{type.name}</code>
        </h3>
        <button
          aria-label="Stäng"
          className="type-popover-close"
          popoverTarget={typePopoverId(type.name)}
          popoverTargetAction="hide"
          type="button"
        >
          <X size={18} />
        </button>
      </header>
      {type.description && <p className="type-popover-description">{type.description}</p>}
      <dl>
        {(type.fields ?? []).map((field) => (
          <ParameterRow
            description={field.description}
            key={field.id}
            name={field.name}
            required={field.required}
            type={field.type}
            apiType={typesByName.get(baseTypeName(field.type))}
          />
        ))}
      </dl>
    </div>
  ));
}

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

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const category = await getApiCategory((await params).slug);
  if (!category) {
    return { title: SITE_NAME };
  }
  return pageMetadata({
    title: apiCategoryTitle(category.name),
    description: category.description,
  });
}

export default async function Page({ params }: SlugPageProps) {
  const category = await getApiCategory((await params).slug);
  if (!category) notFound();

  const payload = await getPayload({ config });
  const [{ docs: endpoints }, { docs: apiTypes }] = await Promise.all([
    payload.find({
      collection: 'endpoints',
      where: { category: { equals: category.id } },
      sort: 'order',
      limit: 0,
      // 1 so images and files in descriptions come with their URL
      depth: 1,
    }),
    payload.find({ collection: 'api-types', limit: 0, depth: 0 }),
  ]);
  const typesByName: ApiTypesByName = new Map(apiTypes.map((type) => [type.name, type]));
  return (
    <div className="page">
      <div className="glow" />
      <div className="container">
        <Link className="back" href="/api-reference">
          <ArrowLeft size={16} /> API-referens
        </Link>

        <header className="page-header api-category-header">
          <div className="page-title-container">
            <CmsIcon className="api-category-icon" name={category.icon} size={48} />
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
                  const endpointId = endpointAnchor(endpoint.method, endpoint.path);
                  return (
                    <li
                      className={endpoint.deprecated ? 'is-deprecated' : undefined}
                      // Readable and stable, e.g. "get-api-dial-calls-v1". Same as the endpoint's stored url.
                      id={endpointId}
                      key={endpoint.id}
                    >
                      <details>
                        <summary>
                          <Method method={endpoint.method} />
                          <span className="row-summary">
                            {endpoint.summary}
                            {endpoint.deprecated && <span className="badge">Utfasad</span>}
                            {/* Clicking a link inside <summary> follows it instead of toggling the row */}
                            <a
                              aria-label="Länk till endpointen"
                              className="anchor-link"
                              href={`#${endpointId}`}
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

                          <ParameterList params={endpoint.parameters} typesByName={typesByName} />

                          <div>
                            <h3 className="details-heading">cURL-exempel</h3>
                            <CodeBlock copyText={curl}>{curl}</CodeBlock>
                          </div>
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
      <TypePopovers
        types={typesUsedBy(
          endpoints.flatMap((endpoint) => endpoint.parameters ?? []),
          typesByName,
        ).filter((type) => !type.link)}
        typesByName={typesByName}
      />
    </div>
  );
}
