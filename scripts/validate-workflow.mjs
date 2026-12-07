import { readFile } from 'node:fs/promises';

const path = new URL('../workflows/internly.json', import.meta.url);
const workflow = JSON.parse(await readFile(path, 'utf8'));
const names = new Set(workflow.nodes.map((node) => node.name));
const required = [
  'Run manually',
  'Edit search preferences',
  'Search the web',
  'Prepare source results',
  'Extract listing with Gemini',
  'Validate filter and deduplicate',
  'Create downloadable CSV',
];

for (const name of required) {
  if (!names.has(name)) throw new Error(`Missing required workflow node: ${name}`);
}

for (const [source, outputs] of Object.entries(workflow.connections)) {
  if (!names.has(source)) throw new Error(`Connection source does not exist: ${source}`);
  for (const output of outputs.main ?? []) {
    for (const edge of output) {
      if (!names.has(edge.node)) throw new Error(`Connection target does not exist: ${edge.node}`);
    }
  }
}

const searchNode = workflow.nodes.find((node) => node.name === 'Search the web');
if (searchNode.type !== '@tavily/n8n-nodes-tavily.tavily' || !searchNode.credentials?.tavilyApi) {
  throw new Error('Search the web must use the Tavily API credential.');
}
const portalDomains = searchNode.parameters.options?.include_domains ?? [];
if (!portalDomains.includes('internshala.com') || !portalDomains.includes('indeed.com')) {
  throw new Error('Search the web must be restricted to configured job portals.');
}

const geminiNode = workflow.nodes.find((node) => node.name === 'Extract listing with Gemini');
if (geminiNode.type !== '@n8n/n8n-nodes-langchain.googleGemini' || !geminiNode.credentials?.googlePalmApi) {
  throw new Error('Extract listing with Gemini must use the Google Gemini credential.');
}

const validateNode = workflow.nodes.find((node) => node.name === 'Validate filter and deduplicate');
for (const token of ['url.match(', 'Date.parse(deadline)', 'seenKeys']) {
  if (!validateNode.parameters.jsCode.includes(token)) {
    throw new Error(`Validation code is missing expected check: ${token}`);
  }
}

const csvNode = workflow.nodes.find((node) => node.name === 'Create downloadable CSV');
for (const token of ['text/csv', 'rowsExported', 'prepareBinaryData']) {
  if (!csvNode.parameters.jsCode.includes(token)) {
    throw new Error(`CSV export code is missing expected behavior: ${token}`);
  }
}

console.log(`Valid workflow: ${workflow.nodes.length} nodes, ${Object.keys(workflow.connections).length} connected nodes.`);
