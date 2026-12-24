#!/usr/bin/env python3
"""The standard layer list of the MOT CAD spec (record שורה 169, appendix 11.3) as text: reference/cad/Layer-List_*.xlsx -> reference/cad/layers.tsv
(sheet, layer, Hebrew description, English description, linetype, colour). A layer is a row whose 7th cell is a name of fields joined by dashes.
Then every pattern of the design value plan_layer_roles is checked against the list: a pattern that names no layer of the list is a mistake. Exit 1 on one.
The same for a surveyor's drawing: the layer key of the planning administration's survey spec (reference/cad/mifratML*.xlsx, from Guy 24.12.2026) -> reference/cad/survey_layers.tsv
(category, layer = its letter and its code, description, mandatory, geometry, blocks, linetype, note) and reference/cad/survey_block_fields.tsv (layer, block, field, visible),
and the design value survey_layer_roles against it.
  python3 tools/cad_layers.py"""
import glob, json, os, re, sys
import openpyxl
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rows():
    f = sorted(glob.glob(os.path.join(ROOT, 'reference', 'cad', 'Layer-List_*.xlsx')))[-1]; out = []
    for ws in openpyxl.load_workbook(f, read_only=True, data_only=True).worksheets:
        for r in ws.iter_rows(values_only=True):
            r = list(r[:8]) + [None] * 8; name = r[6]
            if isinstance(name, str) and re.fullmatch(r'[A-Z0-9]+(-[A-Za-z0-9.]+)+', name.strip()):   # a row with no Hebrew description is a layer too; the last field may be in small letters (…-Num)
                out.append((ws.title.strip(), name.strip(), ' '.join(str(r[0] or '').split()), ' '.join(str(r[1] or '').split()), str(r[2] or '').strip(), '' if r[5] is None else str(r[5]).strip()))
    return os.path.basename(f), out


def survey():
    """the survey key: (rows of the layers sheet, rows of the block-fields sheet). A layer is a row with a letter and a four-digit code; its category is written once, on the first row of the group"""
    f = sorted(glob.glob(os.path.join(ROOT, 'reference', 'cad', 'mifratML*.xlsx')))[-1]; wb = openpyxl.load_workbook(f, read_only=True, data_only=True); out, cat = [], ''; t = lambda v: '' if v is None else ' '.join(str(v).split())
    for r in wb.worksheets[0].iter_rows(values_only=True):
        r = list(r[:9]) + [None] * 9
        if re.fullmatch('[A-Z]', t(r[2])) and re.fullmatch(r'\d{4}', t(r[1])): cat = t(r[0]) or cat; out.append((cat, t(r[2]) + t(r[1]), *(t(v) for v in r[3:9])))
    F = [tuple(t(v) for v in r[:4]) for r in list(wb.worksheets[1].iter_rows(values_only=True))[1:] if r[0] is not None]
    return os.path.basename(f), out, F


def check(key, names, src):
    """every pattern of a roles value names a layer of the list, 'לא בשימוש' is its last entry, and no layer gets two roles -> the number of mistakes"""
    roles = json.load(open(os.path.join(ROOT, 'reference', 'design', 'values.json'), encoding='utf8'))['values'].get(key, {}).get('value', {}); bad = 0
    for role, pats in roles.items():
        for pt in pats:
            hit = sorted(n for n in names if re.fullmatch(pt, n))
            if not hit: bad += 1; print(f'{key}: {role}: the pattern {pt} names no layer of {src}')
            else: print(f'{role}\t{pt}\t{len(hit)}\t{", ".join(hit[:4])}{" ..." if len(hit) > 4 else ""}')
    if roles and list(roles)[-1] != 'לא בשימוש': bad += 1; print(f"{key}: 'לא בשימוש' has to be the last entry: it is read after the roles")
    for n in sorted(names):
        hit = [r for r, pats in list(roles.items())[:-1] if any(re.fullmatch(pt, n) for pt in pats)]
        if len(hit) > 1: bad += 1; print(f'{key}: the layer {n} is given two roles: {hit}')
    return bad


if __name__ == '__main__':
    src, R = rows(); p = os.path.join(ROOT, 'reference', 'cad', 'layers.tsv'); tsv = lambda head, X: head + ''.join('\t'.join(x) + '\n' for x in X)
    open(p, 'w', encoding='utf8', newline='').write(tsv(f'# {src}: {len(R)} rows\nsheet\tlayer\the\ten\tlinetype\tcolor\n', R))
    names = {x[1] for x in R}; bad = check('plan_layer_roles', names, src); print(f'{len(R)} rows, {len(names)} layers -> {os.path.relpath(p, ROOT)}')
    src, S, F = survey(); p = os.path.join(ROOT, 'reference', 'cad', 'survey_layers.tsv')
    open(p, 'w', encoding='utf8', newline='').write(tsv(f'# {src}: {len(S)} layers\ncategory\tlayer\the\tmandatory\tgeometry\tblocks\tlinetype\tnote\n', S))
    open(os.path.join(ROOT, 'reference', 'cad', 'survey_block_fields.tsv'), 'w', encoding='utf8', newline='').write(tsv(f'# {src}: {len(F)} fields\nlayer\tblock\tfield\tvisible\n', F))
    bad += check('survey_layer_roles', {x[1] for x in S}, src); print(f'{len(S)} layers, {len(F)} block fields -> {os.path.relpath(p, ROOT)}'); sys.exit(1 if bad else 0)
