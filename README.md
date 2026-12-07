# Internly

**Discover, structure, and export internship opportunities with n8n, Tavily, and Google Gemini.**

![Internly workflow in n8n](webpreview.png)

Internly turns a search across selected job portals into a structured internship shortlist. Tavily finds relevant pages, Gemini extracts listing details, and the workflow filters and deduplicates results before creating a CSV file.

## Workflow

1. Set search preferences for fields such as location, work mode, skills, stipend, and result count.
2. Search the configured job portals with Tavily.
3. Extract listing details with Google Gemini into a consistent schema.
4. Apply the configured filters and remove duplicate results in the current run.
5. Download the generated CSV from the n8n execution.

The default search allowlist includes Internshala, Wellfound, Indeed, Naukri, Foundit, Cutshort, Hirist, and Handshake. Update the **Search the web** node to change the portals.

## Set up in n8n

### Requirements

- An n8n instance
- The Tavily community node: `@tavily/n8n-nodes-tavily`
- Tavily and Google Gemini API keys

### Configure

1. Import [`workflows/internly.json`](workflows/internly.json) into n8n. Install the Tavily community node if n8n requests it.
2. Create a **Tavily API** credential (`tavilyApi`) and add it to **Search the web**.
3. Create a **Google Gemini (PaLM) API** credential (`googlePalmApi`) and add it to **Extract listing with Gemini**.
4. Edit **Edit search preferences** to set your search criteria and CSV filename.
5. Run the workflow manually. In the completed execution, open **Create downloadable CSV** and download the `data` output.

API keys are stored in n8n credentials. The workflow does not require API keys in container environment variables or `$env` expressions. The workflow export contains credential references, not secret values; select credentials again when importing into another n8n instance.

## CSV output

The export includes:

`title`, `company`, `description`, `location`, `work_mode`, `stipend_amount`, `stipend_currency`, `stipend_period`, `duration`, `experience_level`, `required_skills`, `application_url`, `source_url`, `deadline`, `relevance_score`, `match_reasons`, `missing_skills`, `evidence_notes`, `discovered_at`, and `status`.

## Development

Validate the workflow export locally with Node.js 18 or newer:

```sh
npm run validate:workflow
```

Additional project and data-quality notes are in [`NOTES.txt`](NOTES.txt).
