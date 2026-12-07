# Internly

> Students lack a reliable, personalized way to discover and evaluate internships scattered across the web. This can make it harder to find relevant roles and identify which skills to build, especially for first-time applicants and students with limited placement support.

Internly automates internship discovery and screening in n8n. Tavily searches job portals, while Gemini extracts listing details and evaluates them against your preferences. The workflow ranks relevant opportunities and exports a CSV shortlist with matching and missing skills.

> Spend less time searching. Let Internly find, filter, and rank opportunities for you.

![Internly workflow running in n8n](webpreview.png)

## How it works

1. **Set preferences** — choose fields of interest, locations, work modes, skills, stipend minimum, and result limits.
2. **Build focused searches** — create several targeted queries from the selected fields.
3. **Search job portals** — Tavily searches Internshala, Unstop, Wellfound, Cutshort, Foundit, Naukri, Hirist, Indeed, and LinkedIn.
4. **Prepare extraction batches** — deduplicate source pages, condense relevant page text, and group pages for Gemini.
5. **Extract with Gemini** — process each batch sequentially, with retries and a configurable pause between calls.
6. **Validate and rank** — check listing details, remove duplicates, score candidates from 0 to 100, and return matches with near-matches when needed to meet the minimum result target.
7. **Export CSV** — download the shortlist from the completed n8n execution.

The score weights domain fit (35%), skills (30%), experience level (10%), work mode (10%), location (5%), and stipend (10%). Adjust these weights in **Validate filter and deduplicate** if you want a different ranking balance.

## Requirements

- n8n
- Tavily community node: `@tavily/n8n-nodes-tavily`
- Tavily API key
- Google Gemini API key

## Set up

1. Import [`workflows/internly.json`](workflows/internly.json) into n8n. Install the Tavily community node if n8n requests it.
2. Create a **Tavily API** credential (`tavilyApi`) and assign it to **Search the web**.
3. Create a **Google Gemini (PaLM) API** credential (`googlePalmApi`) and assign it to **Extract listings with Gemini**.
4. Edit **Edit search preferences** to configure the search and extraction limits.
5. Run the workflow manually. Open **Create downloadable CSV** in the completed execution and download the `data` output.

The workflow uses n8n credentials and does not require API keys in container environment variables or `$env` expressions. Exports contain credential references, not secret values. When importing into another n8n instance, select credentials created on that instance.

## Preferences

The default preferences target data science, AI/ML, and data analytics internships in India. They accept remote, hybrid, and on-site work; set a ₹5,000 monthly minimum; and include Power BI, Python, SQL, machine learning, and analytics skills.

Adjust these controls in **Edit search preferences**:

| Preference | Purpose |
| --- | --- |
| `domains`, `locations`, `workModes` | Focus the searches and filtering |
| `skills`, `experienceLevel` | Guide extraction and relevance scoring |
| `minimumStipend` | Filter known stipends below this monthly amount |
| `minResults`, `maxResults` | Set the target shortlist size and upper limit |
| `maxPagesToExtract` | Cap source pages sent to Gemini |
| `pagesPerGeminiCall`, `maxCharsPerPage` | Control extraction batch size and page text |
| `secondsBetweenGeminiCalls` | Set the pause between Gemini batches |
| `csvFileName` | Name the downloadable CSV |

## CSV fields

`rank`, `title`, `company`, `description`, `location`, `work_mode`, `stipend`, `stipend_status`, `duration`, `experience_level`, `required_skills`, `matching_skills`, `missing_skills`, `relevance_score`, `match_reasons`, `application_url`, `source_url`, `link_type`, `deadline`, `validation_status`, `status`, `filter_notes`, `evidence_notes`, and `discovered_at`.

## Validate the workflow export

Requires Node.js 18 or newer.

```sh
npm run validate:workflow
```

See [`NOTES.txt`](NOTES.txt) for data-quality and implementation details.
