import { readFile } from 'node:fs/promises';

const path = new URL('../workflows/internly.json', import.meta.url);
const workflow = JSON.parse(await readFile(path, 'utf8'));
const nodes = new Map(workflow.nodes.map((node) => [node.name, node]));
const required = [
  'Run manually',
  'Edit search preferences',
  'Build search queries',
  'Search the web',
  'Prepare and batch pages',
  'Loop over batches',
  'Extract listings with Gemini',
  'Wait (Gemini rate limit)',
  'Validate filter and deduplicate',
  'Create downloadable CSV',
];

for (const name of required) {
  if (!nodes.has(name)) throw new Error(`Missing required workflow node: ${name}`);
}

for (const [source, outputs] of Object.entries(workflow.connections)) {
  if (!nodes.has(source)) throw new Error(`Connection source does not exist: ${source}`);
  for (const output of outputs.main ?? []) {
    for (const edge of output) {
      if (!nodes.has(edge.node)) throw new Error(`Connection target does not exist: ${edge.node}`);
    }
  }
}

const search = nodes.get('Search the web');
if (search.type !== '@tavily/n8n-nodes-tavily.tavily' || !search.credentials?.tavilyApi) {
  throw new Error('Search the web must use a Tavily API credential.');
}
const portals = search.parameters.options?.include_domains ?? [];
for (const domain of ['internshala.com', 'indeed.com', 'linkedin.com']) {
  if (!portals.includes(domain)) throw new Error(`Portal allowlist is missing ${domain}.`);
}

const gemini = nodes.get('Extract listings with Gemini');
if (gemini.type !== '@n8n/n8n-nodes-langchain.googleGemini' || !gemini.credentials?.googlePalmApi) {
  throw new Error('Extract listings with Gemini must use a Google Gemini credential.');
}

const batchLoop = nodes.get('Loop over batches');
if (batchLoop.type !== 'n8n-nodes-base.splitInBatches') {
  throw new Error('Gemini extraction must be processed through a batch loop.');
}

const validator = nodes.get('Validate filter and deduplicate').parameters.jsCode;
for (const token of ['canonicalKey', 'seenKeys', 'relevance_score', "status: 'Near match'"]) {
  if (!validator.includes(token)) throw new Error(`Validation code is missing expected behavior: ${token}`);
}

const csv = nodes.get('Create downloadable CSV').parameters.jsCode;
for (const token of ['prepareBinaryData', 'stipend_status', 'link_type', 'rowsExported']) {
  if (!csv.includes(token)) throw new Error(`CSV export is missing expected behavior: ${token}`);
}

console.log(`Valid workflow: ${workflow.nodes.length} nodes, ${Object.keys(workflow.connections).length} connected nodes.`);
