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
- The C++ backend in backend/ owns all DSA logic when VITE_CPP_API_URL is set; src/lib/cpp-api.ts is the only client for it, and the browser-storage path stays as an offline fallback. Why: the project is graded on real C++ data structures.
