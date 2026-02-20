## Packages
@electric-sql/pglite | In-browser Postgres WASM
@codemirror/lang-sql | SQL language support for CodeMirror
@uiw/react-codemirror | React component for CodeMirror
framer-motion | Smooth animations for unlocking levels and transitions
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes efficiently
idb | Promise-based wrapper for IndexedDB to store progress
lucide-react | Beautiful icons

## Notes
The app uses PGLite for client-side SQL execution.
Progress (unlocked levels, scores) is stored in IndexedDB using 'idb'.
Challenges are static data but loaded via a hook to simulate an API structure.
