<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application architecture
- Keep demo records and sample query mappings in a dedicated typed data module; future API results must use an explicit distinct source discriminator.
- Use a shared dashboard shell around route outlets and reusable chart, query, and table components so all analytics pages remain consistent.
- Preset selections show labeled precomputed sample results; live answers come only from the separate FastAPI backend (backend/) when VITE_API_BASE_URL is set, and the Groq key stays server-side.
