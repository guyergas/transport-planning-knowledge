#!/usr/bin/env python3
"""The standard layer list of the MOT CAD spec (record שורה 169, appendix 11.3) as text: reference/cad/Layer-List_*.xlsx -> reference/cad/layers.tsv
(sheet, layer, Hebrew description, English description, linetype, colour). A layer is a row whose 7th cell is a name of fields joined by dashes.
Then every pattern of the design value plan_layer_roles is checked against the list: a pattern that names no layer of the list is a mistake. Exit 1 on one.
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


if __name__ == '__main__':
    src, R = rows(); p = os.path.join(ROOT, 'reference', 'cad', 'layers.tsv')
    open(p, 'w', encoding='utf8', newline='').write(f'# {src}: {len(R)} rows\nsheet\tlayer\the\ten\tlinetype\tcolor\n' + ''.join('\t'.join(x) + '\n' for x in R))
    names = {x[1] for x in R}; roles = json.load(open(os.path.join(ROOT, 'reference', 'design', 'values.json'), encoding='utf8'))['values'].get('plan_layer_roles', {}).get('value', {}); bad = 0
    for role, pats in roles.items():
        for pt in pats:
            hit = sorted(n for n in names if re.fullmatch(pt, n))
            if not hit: bad += 1; print(f'plan_layer_roles: {role}: the pattern {pt} names no layer of {src}')
            else: print(f'{role}\t{pt}\t{len(hit)}\t{", ".join(hit[:4])}{" ..." if len(hit) > 4 else ""}')
    if roles and list(roles)[-1] != 'לא בשימוש': bad += 1; print("plan_layer_roles: 'לא בשימוש' has to be the last entry: it is read after the roles")
    for n in sorted(names):
        hit = [r for r, pats in list(roles.items())[:-1] if any(re.fullmatch(pt, n) for pt in pats)]
        if len(hit) > 1: bad += 1; print(f'plan_layer_roles: the layer {n} is given two roles: {hit}')
    print(f'{len(R)} rows, {len(names)} layers -> {os.path.relpath(p, ROOT)}'); sys.exit(1 if bad else 0)
