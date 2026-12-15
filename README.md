# Fire Safety Law AI Agent (Educational Preliminary Retrieval Aid)

An English-language educational web application designed as a **preliminary retrieval aid** for cross-jurisdiction fire safety regulations (Hong Kong, Mainland China, and International) and case studies.

> **Disclaimer:** This platform is strictly for public education and knowledge sharing. It does **not** constitute legal advice or professional fire engineering advice. Always consult a qualified statutory professional (e.g., Authorized Person [AP], Registered Structural Engineer [RSE], or Registered Fire Engineer [RFE]) for compliance and life-safety decisions.

## Key Features
- **Guided Clarification**: Prompts users to specify Jurisdiction, Building Era (e.g., Pre-1987 Cap. 572 vs. Post-2011), and Fire Engineering Topic.
- **Pre- vs. Post-Amendment Comparison**: Displays historical and current requirements side-by-side for older buildings and redevelopment projects.
- **Structured Tables & Mandatory Citations**: Preserves regulatory tables cleanly and attaches verbatim quotes and official source URLs to every clause and case.
- **Case Library with Applicability Boundaries**: Includes Hong Kong, Mainland China, and International cases with explicit boundary explanations.
- **GitHub Pages Ready (Zero Server Secrets)**: Works 100% client-side with optional browser-only BYOK (Bring Your Own Key) AI synthesis using a strict *Cite-or-Abstain* prompt.

## How to Publish on GitHub Pages
1. Open this repository on GitHub and go to **Settings** &rarr; **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. Your live site will be available at `https://tensoresonance.github.io/fire-safety-law-ai/`.

## How to Add More Regulations & Cases
- Edit `data/codes.json` to add new statutory clauses (including `pre_amendment`, `post_amendment`, `table_data`, `verbatim_quote`, and `source_url`).
- Edit `data/cases.json` to add new case studies (including `applicability_boundary`, `linked_clauses`, `verbatim_citation`, and `source_url`).
