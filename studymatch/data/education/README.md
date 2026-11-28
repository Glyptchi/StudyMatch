# Education reference catalogue

Official public PDDikti exports published in the Kemdiktisaintek data portal, for academic year **2024** (publication **2025**). Source pages, original file hashes, and counts are in `source.json`.

The catalogue contains **4,303 campuses** and **34,685 campus/programme/level combinations**. It includes S2, S2 Terapan, S3, diploma, professional, and specialist programmes. Duplicate campus/code/level rows are removed. This is a dated snapshot, not a real-time guarantee that a programme is still active or recruiting.

Only campus codes, names, provinces, and programme codes/names/levels are retained. Addresses, contacts, and unrelated fields from the source are excluded.

`catalog.json` is imported only by `lib/education-catalog.ts` (`server-only`). The browser calls `/api/education/universities?level=S2&q=indonesia` for at most 25 search results and `/api/education/programs?level=S2&university=001002` for the selected campus. GET responses use a one-day HTTP cache. The catalogue is not bundled in browser JavaScript or copied into localStorage. Profile records store selected codes and display names, ready to use as references in a future database.

## Search ordering

University search first orders by exact name, curated alias, generated initials, and name prefix. `priorities.json` supplies a small, editable starting order for familiar campuses and their aliases (UI, UGM, ITB, etc.). This is product curation, not an official reputation ranking or measured user popularity. Remaining ties use the number of programmes for the selected level, then Indonesian alphabetical order. Programme counts describe this snapshot only, not student numbers. Searches still exclude campuses without programmes for the selected level.

Requests carry `EDUCATION_CATALOG_VERSION` from `lib/education-options.ts`; bump it after catalogue/ranking changes so browser HTTP caches refresh.

## Refreshing the catalogue

Download the public XLSX exports linked by `source.json` and run from the app directory:

```sh
python3 scripts/import-education-catalog.py --universities /path/to/Perguruan-Tinggi.xlsx --programs /path/to/Program-Studi.xlsx
```

The importer uses only Python's standard library. Update the source year/links in the script when moving to a newer release, then regenerate and review the counts and hashes. Deploying the updated snapshot replaces the catalogue; it does not make external requests while visitors fill in a profile. A future live data provider can preserve the same two endpoint contracts.
