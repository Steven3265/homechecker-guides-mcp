import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { requireGet, sendJson } from '../src/http-json.js';

// The AI Catalog for this host (Agent Resource Discovery, ARD): where a
// client that knows only mcp.homechecker.com.au finds the server card and the
// agent skills. Served at /.well-known/ard.json and, for clients that still
// read the earlier path, /.well-known/ai-catalog.json (vercel.json).
//
// Registries that crawl this host (Pesky Humans and others) score an entry on
// whether it names and describes itself and carries sample questions, so each
// entry does. The names, descriptions and questions are the same as
// homechecker.com.au/.well-known/ard.json (portal repo,
// app/.well-known/ai-catalog.json/route.ts), so the two hosts read as one set:
// change them in both places. No dates or version numbers here; the server
// card and the SKILL.md files own those.
const SKILL_BASE = 'https://mcp.homechecker.com.au/skills';
const PUBLISHER = 'Homechecker by Moyne Ross';
const REPO = 'https://github.com/Steven3265/homechecker-guides-mcp';

const skills = [
  {
    slug: 'australian-homebuyer-due-diligence',
    displayName: 'Australian Homebuyer Due Diligence',
    description: 'Structure sourced Australian residential-property due diligence before an offer, auction or contract becomes binding.',
    queries: [
      'what should I check before buying a house in Australia',
      'build me a pre-purchase checklist for a 1970s house in Victoria',
      'what due diligence should I do before an auction',
      'what checks should I complete before my property contract becomes binding',
    ],
  },
  {
    slug: 'australian-property-documents',
    displayName: 'Australian Property Documents',
    description: 'Explain Australian residential sale and strata documents with jurisdiction-aware Homechecker guidance.',
    queries: [
      'what should I look for in a Section 32 in Victoria',
      'how do I read a NSW contract for sale before buying',
      'what is Queensland seller disclosure for a home buyer',
      'what should I check in owners corporation or strata records',
    ],
  },
  {
    slug: 'australian-building-risk-reader',
    displayName: 'Australian Building Risk Reader',
    description: 'Reason carefully about common Australian residential building risks by era, construction and symptom without remote diagnosis.',
    queries: [
      'what are common red flags in a 1960s Australian house',
      'when are cracks in a house worth investigating',
      'what should I know before buying a weatherboard house',
      'what building risks should I check in an apartment',
    ],
  },
  {
    slug: 'australian-home-ownership-planner',
    displayName: 'Australian Home Ownership Planner',
    description: 'Organise maintenance, records, renovation preparation and ownership planning using Homechecker guidance.',
    queries: [
      'what home maintenance prevents the big repair bills',
      'what records should I keep about my home',
      'what should I understand before planning a renovation',
      'how should I prepare my home for extreme weather',
    ],
  },
];

const BODY = {
  specVersion: '1.0',
  host: {
    displayName: 'Homechecker',
    identifier: 'homechecker.com.au',
    documentationUrl: 'https://homechecker.com.au/ai',
    logoUrl: 'https://homechecker.com.au/homechecker-favicon-32.png',
  },
  entries: [
    {
      identifier: 'urn:air:homechecker.com.au:server:homechecker-guides',
      displayName: 'Homechecker Guides',
      type: 'application/mcp-server-card+json',
      url: 'https://mcp.homechecker.com.au/mcp/server-card',
      description: 'Professionally authored Australian residential-property guidance for buyers and owners: search, cite and build sourced checklists.',
      tags: ['australia', 'residential-property', 'homebuyer', 'building', 'due-diligence', 'read-only'],
      capabilities: ['list_guides', 'search_guides', 'get_guide', 'build_buyer_checklist'],
      representativeQueries: [
        'what should I check before buying a home in Australia',
        'what should I look for in a Section 32 in Victoria',
        'what are common red flags in an older Australian house',
        'build me a sourced pre-purchase property checklist',
        'what should I read before buying an apartment with strata',
      ],
      metadata: {
        publisher: PUBLISHER,
        jurisdiction: 'Australia',
        authentication: 'none',
        readOnly: true,
        canonicalSite: 'https://homechecker.com.au',
        openapi: 'https://mcp.homechecker.com.au/openapi.json',
        repository: REPO,
      },
    },
    ...skills.map((skill) => ({
      identifier: `urn:air:homechecker.com.au:skill:${skill.slug}`,
      displayName: skill.displayName,
      type: 'application/ai-skill+md',
      url: `${SKILL_BASE}/${skill.slug}/SKILL.md`,
      description: skill.description,
      tags: ['australia', 'residential-property', 'homechecker', 'guidance'],
      representativeQueries: skill.queries,
      metadata: {
        publisher: PUBLISHER,
        repository: `${REPO}/tree/main/skills/${skill.slug}`,
      },
    })),
  ],
};
const ETAG = `"${createHash('sha256').update(JSON.stringify(BODY)).digest('hex').slice(0, 16)}"`;

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (!requireGet(req, res)) return;
  res.setHeader('ETag', ETAG);
  if (req.headers['if-none-match'] === ETAG) {
    res.statusCode = 304;
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    res.end();
    return;
  }
  sendJson(res, 200, BODY, 'public, max-age=3600, s-maxage=3600', 'application/ai-catalog+json; charset=utf-8');
}
