# Project Guidance

## User Preferences

- User-facing help text must be clear, intuitive, and simple
- Include only useful, non-obvious information in help content — no filler
- Place user-facing documentation at the bottom of the page, above the footer
- The User Manual should be available upfront on the home view, not only after a wallet search
- Suggestion wall posts are tamperproof and show the contributor user ID
- Everything else in the app stays as it is

## Accepted Requirements

- Permanent public suggestion wall opened from a footer button in the explorer and comparison views
- Tamperproof posts showing contributor user ID
- Anyone can read; signed-in users can post suggestions and comments
- Suggestions removable only by their original author
- Posted text and attribution can't be edited
- Clear feedback and mobile-friendly loading, empty and error states
- Everything else remains as it is

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- ConstellationGraph reads colors via cssVar('--token') at render time; audit token usage with exact-name matching because '--graph-edge' is a prefix of '--graph-edge-icp'.
- The graph legend is owned by ConstellationGraph.tsx and absolutely positioned bottom-left, so zoom controls must stay bottom-right to avoid overlap.
- The User Manual and Manage Added Tokens sections are gated on hasData and render above the footer at page bottom.
- Local visual QA of this app always logs CANISTER_ID_BACKEND errors and a ledger-api 404; these are environment artifacts, not app defects.
- Verified commands from src/frontend/: pnpm typecheck, pnpm fix, pnpm build.
- UserManual renders unconditionally in the non-comparison main (no hasData gate) and is collapsed by default via the ui/collapsible primitive; ManageTokensSection keeps its hasData gate.
- CollapsibleTrigger from ui/collapsible renders a real button, so aria-expanded plus a rotating chevron gives keyboard and screen-reader support without extra ARIA roles.
- UserManual.tsx is self-contained: a collapsible Card rendering an inline SECTIONS array of {id,title,body} objects; there is no external content/config file.
- UserManual SECTIONS entries render in array order, so a new section placed last appears in the final grid cell; data-ocid derives automatically as manual.item.<id>.
- The full check sequence (pnpm typecheck && pnpm fix && pnpm build) passes for this app with no diagnostics; biome reports 'No fixes applied'.
- Summary stats (Total Txs/In/Out, Counterparties, Daily Activity, token holdings, highlights) are computed from the full time-filtered transaction list; graph top-N cuts and depth caps only affect what is drawn. Network Breakdown is the one panel fed from the trimmed graph.
- Stats are bounded by DEFAULT_TX_LIMIT = 100 per address and the UI shows '100+' when the cap is reached.
- The public suggestion wall is SuggestionWall.tsx with hooks/useSuggestions.ts, opened from a Footer onOpenSuggestions prop rendered at both Footer sites in App.tsx; public reads use a separate anonymous HttpAgent actor while posting, commenting and removing use the signed-in useAuth actor.
- Backend suggestion state lives in suggestionStore, added by migration 20261215_000000.mo, with lib/suggestion.mo logic, mixins/suggestion-api.mo methods listSuggestions, postSuggestion, addComment and removeSuggestion, and OQL entities suggestion and suggestionComment.
- The QA review dispatch requires requirements as mappings with area and features, copied from the PM groups, not flat strings.
- Never build an HttpAgent or read import.meta.env.CANISTER_ID_BACKEND directly; the real canister id and host come only from the deploy-injected env.json, so use useActor(createActor) and useInternetIdentity() from @caffeineai/core-infrastructure (hooks/useSuggestions.ts and hooks/useAuth.ts now do).
