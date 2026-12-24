"""Corrige quadros desalinhados no Word: em cada linha, a soma das colunas ocupadas
(gridSpan) deve ser igual ao número de colunas da grade da tabela.
  python3 grade.py ARQ.docx ...   (sem argumento extra: corrige; com --ver: só lista)
"""
import sys, docx
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def corrigir(caminho, so_ver=False):
    d = docx.Document(caminho); n = 0
    for ti, t in enumerate(d.tables):
        grade = t._tbl.tblGrid.findall(qn('w:gridCol'))
        ncol = len(grade)
        larg = [int(g.get(qn('w:w')) or 0) for g in grade]
        for ri, tr in enumerate(t._tbl.tr_lst):
            tcs = tr.tc_lst
            spans = [int(tc.tcPr.find(qn('w:gridSpan')).get(qn('w:val'))) if tc.tcPr is not None and tc.tcPr.find(qn('w:gridSpan')) is not None else 1 for tc in tcs]
            if sum(spans) == ncol: continue
            n += 1
            if so_ver: print(f'  {caminho.split("/")[-1]}: tabela {ti}, linha {ri}: ocupa {sum(spans)} de {ncol} colunas'); continue
            # célula única: ocupa a grade toda; várias: a última absorve a diferença
            if len(tcs) == 1: spans = [ncol]
            else: spans[-1] = max(1, ncol - sum(spans[:-1]))
            col = 0
            for tc, s in zip(tcs, spans):
                pr = tc.get_or_add_tcPr()
                gs = pr.find(qn('w:gridSpan'))
                if s == 1:
                    if gs is not None: pr.remove(gs)
                else:
                    if gs is None:
                        gs = OxmlElement('w:gridSpan'); w = pr.find(qn('w:tcW'))
                        (w.addnext(gs) if w is not None else pr.insert(0, gs))
                    gs.set(qn('w:val'), str(s))
                w = pr.find(qn('w:tcW'))
                if w is not None: w.set(qn('w:w'), str(sum(larg[col:col + s]))); w.set(qn('w:type'), 'dxa')
                col += s
    if n and not so_ver: d.save(caminho)
    return n

if __name__ == '__main__':
    so_ver = '--ver' in sys.argv
    for arq in [a for a in sys.argv[1:] if a != '--ver']:
        n = corrigir(arq, so_ver)
        if n: print(('a corrigir' if so_ver else 'corrigido'), n, arq.split('/')[-1])
