# HCM 7 — map only (full book is private)

HCM 7th Edition is copyrighted. This public repo holds **only the index**, never the book text, equations or tables (spec section 2, Guy 07.12.2026).

## Private copy (the source)
- Google Drive, folder `מוקוסאי הנדסה/מסמכי הגדרות`: `HCM7_text_mathml.zip` (id `1yHG49Yv5Ihn_LnN6HUQV8dn26cutJvZM`, sha256 `e951fd4d…154212`).
  All 38 chapters (Vol 1–4) as XHTML: every equation in MathML, every table as an HTML table. Figure images are NOT in it.
- Full EPUB with figures (69 MB, sha256 `9c3ad9ee…721818`): same folder, sub-folder `HCM7 - מקור פרטי (EPUB מלא בחלקים)` (id 1Yxx20QEVE3jyxRKWCfRamSt3EJXDcYmG), 12 parts of 6 MB + README; rebuild with `cat HCM7_epub_6m.part* > hcm7.epub`.
- The PDF (4,520 pages, sha256 `7427cd41…c0716`) is a calibre conversion of that EPUB (`ebook-convert hcm7.epub hcm7.pdf`); not stored.
- `pdf_page` in the map = page in that PDF (calibre conversion; the book's printed page numbers are not in it). Cite HCM by chapter/section/Equation/Exhibit number.

## Files here
- `map.jsonl` — 38 chapters, 4,106 section headings, 1,118 equations, 1,284 exhibits: `type, ch, id, title (exhibits/sections), section path, file (in the zip), anchor, pdf_page, lhs (equation left-hand symbol)`.
- `gaps.jsonl` — every equation/exhibit of the chapters the engines use (12–15, 19–23, 26–28, 31–34) vs the Israeli guidelines (doc `1053c04a7445`, HCM 7 ישראל, מרץ 2026):
  - `chapter_not_in_il` — the Israeli doc has no chapter for it (Ch 21 AWSC, 23 ramp terminals, all Vol 4 supplemental chapters) → certain gap, use the private copy.
  - `referenced_in_il` — the Israeli doc cites this Equation/Exhibit number.
  - `symbol_in_il` — the equation's left-hand symbol appears in the matching Israeli chapter (`il_pages`); hint only.
  - `unverified_in_il` — in a covered chapter but not confirmed in the Israeli text (its formulas are mostly images). Treat as missing until checked on the Israeli page image.

Chapter crosswalk (Israeli guideline chapter → HCM 7): 2→12, 3→13, 4→14, 5→15, 6→19, 7→20, 8→22.

## Use
1. Find: `python3 tools/hcm7.py - --find "critical headway"` (searches map.jsonl).
2. Download the private zip (Drive connector `download_file_content` on the id above) to a local path.
3. Read: `python3 tools/hcm7.py <zip> "Equation 20-67" "Exhibit 22-14"` → linear formula + where-list, or table rows.
4. Israeli values first (spec section 11): an HCM default is used only where the Israeli guidelines give no value.
5. Output goes to the conversation, engine code or project files — never commit extracted text here.

Rebuild the map (after a new private copy): `hcm_map.py` / `hcm_gaps.py` — kept in this folder.
