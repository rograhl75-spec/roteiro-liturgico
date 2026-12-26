"""Paginação: sem páginas em branco e sem orações quebradas entre páginas."""
import sys, docx, copy, re
from docx.oxml.ns import qn
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls
W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
def pPr(p):
    x = p.find(qn('w:pPr'))
    if x is None: x = OxmlElement('w:pPr'); p.insert(0, x)
    return x
def flag(p, tag, on=True):
    x = pPr(p)
    for e in x.findall(qn(tag)): x.remove(e)
    if on: x.append(OxmlElement(tag))
def minusculo(p):
    """Parágrafo vazio de 1 pt, sem espaço antes/depois."""
    x = pPr(p)
    for tag in ('w:spacing',):
        for e in x.findall(qn(tag)): x.remove(e)
    sp = OxmlElement('w:spacing'); sp.set(qn('w:before'), '0'); sp.set(qn('w:after'), '0'); sp.set(qn('w:line'), '20'); sp.set(qn('w:lineRule'), 'exact'); x.append(sp)
    rpr = x.find(qn('w:rPr'))
    if rpr is None: rpr = OxmlElement('w:rPr'); x.append(rpr)
    for e in rpr.findall(qn('w:sz')): rpr.remove(e)
    s = OxmlElement('w:sz'); s.set(qn('w:val'), '2'); rpr.append(s)
    for r in p.findall(qn('w:r')):
        rr = r.find(qn('w:rPr'))
        if rr is None: rr = OxmlElement('w:rPr'); r.insert(0, rr)
        for e in rr.findall(qn('w:sz')): rr.remove(e)
        s = OxmlElement('w:sz'); s.set(qn('w:val'), '2'); rr.append(s)
def vazio(p):
    return not ''.join(p.itertext()).strip() and not p.findall('.//' + qn('w:drawing'))
def tem_quebra(p):
    return any(br.get(qn('w:type')) == 'page' for br in p.iter(qn('w:br')))
def processar(arq):
    d = docx.Document(arq)
    body = d.element.body
    # 1. linhas das tabelas não se partem entre páginas; rubricas ficam com a linha seguinte
    texto = lambda el: ''.join(t.text or '' for t in el.iter(qn('w:t'))).strip()
    # 0. canto longo numa linha só (ex.: Te Deum, papel | letra): uma linha por estrofe, cada estrofe inteira na página
    for tbl in list(body.iter(qn('w:tbl'))):
        for tr in list(tbl.findall(qn('w:tr'))):
            tcs = tr.findall(qn('w:tc'))
            if len(tcs) != 2: continue
            ps_ = tcs[1].findall(qn('w:p'))
            if len(ps_) <= 25 or not any(vazio(p) for p in ps_): continue
            blocos, atual = [], []
            for p in ps_:
                if vazio(p):
                    if atual: blocos.append(atual); atual = []
                else: atual.append(p)
            if atual: blocos.append(atual)
            if len(blocos) < 2: continue
            ultimo = tr
            for bloco in blocos[1:]:
                novo = copy.deepcopy(tr)
                ntc = novo.findall(qn('w:tc'))
                for x in ntc[0].findall(qn('w:p'))[1:]: ntc[0].remove(x)
                for r in ntc[0].findall(qn('w:p'))[0].findall(qn('w:r')): r.getparent().remove(r)
                for x in ntc[1].findall(qn('w:p')): ntc[1].remove(x)
                for k, p in enumerate(bloco):
                    q = copy.deepcopy(p)
                    if k == 0:   # espaço antes da estrofe, no lugar da linha vazia
                        pp = pPr(q); sp = pp.find(qn('w:spacing'))
                        if sp is None: sp = OxmlElement('w:spacing'); pp.append(sp)
                        sp.set(qn('w:before'), '120')
                    ntc[1].append(q)
                ultimo.addnext(novo); ultimo = novo
            for p in ps_:
                if p not in blocos[0]: tcs[1].remove(p)
    for tbl in body.iter(qn('w:tbl')):
        trs = tbl.findall(qn('w:tr'))
        # bênção final: de «Inclinai-vos para receber a bênção» até o fim (despedida e canto final) fica numa página só
        ini_bencao = next((k for k, tr in enumerate(trs) if 'Inclinai-vos para receber a bênção' in texto(tr)), None)
        for i, tr in enumerate(trs):
            trPr = tr.find(qn('w:trPr'))
            if trPr is None: trPr = OxmlElement('w:trPr'); tr.insert(0 if tr.find(qn('w:tblPrEx')) is None else 1, trPr)
            # linha longa demais para uma página (ex.: ladainha): pode quebrar entre as invocações,
            # mas cada invocação fica inteira; as demais linhas nunca se partem
            longa = max((len(tc.findall(qn('w:p'))) for tc in tr.findall(qn('w:tc'))), default=0) > 25
            if longa:
                for cs in trPr.findall(qn('w:cantSplit')): trPr.remove(cs)
                for p in tr.iter(qn('w:p')): flag(p, 'w:keepLines')
                # estrofe/bloco (parágrafos seguidos, sem linha vazia) fica inteira na mesma página
                for tc in tr.findall(qn('w:tc')):
                    ps_ = tc.findall(qn('w:p'))
                    for j, p in enumerate(ps_):
                        flag(p, 'w:keepNext', j + 1 < len(ps_) and not vazio(p) and not vazio(ps_[j + 1]))
            elif trPr.find(qn('w:cantSplit')) is None: trPr.append(OxmlElement('w:cantSplit'))
            tcs = tr.findall(qn('w:tc'))
            unica = len(tcs) == 1
            # orientação (linha única) ou papel «Sacerdote | Oremos.» → manter com a próxima
            txt = ''.join(tr.itertext()).strip()
            titulo = txt.split('\n')[0] if False else txt
            # a fala fica com a resposta do povo que vem logo depois («Todos: Amém», «Todos: Enviai…», «Todos: Rogai por nós»)
            prox_papel = ''.join(t.text or '' for t in trs[i + 1].findall(qn('w:tc'))[0].iter(qn('w:t'))).strip() if i + 1 < len(trs) and trs[i + 1].findall(qn('w:tc')) else ''
            resposta = (prox_papel == 'Todos' and not unica and not longa) or (ini_bencao is not None and i >= ini_bencao)
            if (unica or resposta or txt.endswith(':') or txt.endswith('Oremos.') or (txt.startswith(('Sacerdote', 'Diácono')) and re.search(r'(Prefácio|Oração da Coleta|Bênção Solene)[^\n]*\(pág\. \d+\)', txt))) and i + 1 < len(trs):
                for p in tr.iter(qn('w:p')): flag(p, 'w:keepNext')
    # 2. quebras de página entre tabelas (preces): um parágrafo mínimo com «quebra antes»
    filhos = list(body)
    for i, el in enumerate(filhos):
        if el.tag != qn('w:p'): continue
        if tem_quebra(el) and vazio(el):
            for br in list(el.iter(qn('w:br'))):
                if br.get(qn('w:type')) == 'page': br.getparent().remove(br)
            flag(el, 'w:pageBreakBefore'); minusculo(el)
            ant = el.getprevious()
            if ant is not None and ant.tag == qn('w:p') and vazio(ant) and not tem_quebra(ant): body.remove(ant)
    # 2b. quebra de página sem tabela depois (sobra de horário removido) → apagar
    for el in list(body):
        if el.tag == qn('w:p') and el.find('.//' + qn('w:pageBreakBefore')) is not None:
            nxt = el.getnext()
            while nxt is not None and nxt.tag == qn('w:p') and vazio(nxt): nxt = nxt.getnext()
            if nxt is None or nxt.tag != qn('w:tbl'): body.remove(el)
    # 3. parágrafos vazios soltos: mínimos (evita «página extra»); títulos das partes ficam com a tabela
    for el in list(body):
        if el.tag != qn('w:p'): continue
        if vazio(el) and el.find('.//' + qn('w:pageBreakBefore')) is None: minusculo(el)
        elif not vazio(el): flag(el, 'w:keepNext')
    # 4. rodapé: só «página N» (o total de páginas pode aparecer desatualizado em alguns visualizadores)
    for sec in d.sections:
        for ft in (sec.footer, sec.first_page_footer, sec.even_page_footer):
            try: el = ft._element
            except Exception: continue
            for fs in list(el.iter(qn('w:fldSimple'))):
                if 'NUMPAGES' in (fs.get(qn('w:instr')) or ''):
                    ant = fs.getprevious()
                    if ant is not None and ant.tag == qn('w:r') and ''.join(ant.itertext()).strip() == 'de': ant.getparent().remove(ant)
                    fs.getparent().remove(fs)
            # «de» que sobrou no fim da linha (sem o total de páginas depois)
            for r in list(el.iter(qn('w:r'))):
                if ''.join(t.text or '' for t in r.iter(qn('w:t'))).strip() == 'de' and r.getnext() is None:
                    r.getparent().remove(r)
    # 5. preces: entrelinha 1,15 para cada horário caber numa página
    if '/PRECES' in arq or arq.split('/')[-1].startswith('PRECES'):
        for t in d.tables:
            for r in t.rows:
                for c in r.cells:
                    for p in c.paragraphs: p.paragraph_format.line_spacing = 1.15
    numerar(arq, d)
    d.save(arq)
def numerar(arq, d=None):
    """Garante o rodapé «Paróquia Nossa Senhora Auxiliadora — página N» (campo PAGE) em todas as seções."""
    salvar = d is None
    if d is None: d = docx.Document(arq)
    mudou = False
    for sec in d.sections:
        fts = [sec.footer] + ([sec.first_page_footer] if sec.different_first_page_header_footer else [])
        for ft in fts:
            el = ft._element
            if any('PAGE' in (f.get(qn('w:instr')) or '').split() for f in el.iter(qn('w:fldSimple'))) or \
               any((i.text or '').strip().startswith('PAGE') for i in el.iter(qn('w:instrText'))):
                continue
            ft.is_linked_to_previous = False; el = ft._element
            for x in list(el): el.remove(x)
            el.append(parse_xml(RODAPE))
            mudou = True
    if mudou and salvar: d.save(arq)
    return mudou
RODAPE = ('<w:p %s><w:pPr><w:pStyle w:val="Footer"/><w:jc w:val="center"/></w:pPr>'
          '<w:r><w:rPr><w:rFonts w:ascii="Garamond" w:hAnsi="Garamond" w:cs="Garamond" w:eastAsia="Garamond"/><w:color w:val="64748B"/><w:sz w:val="18"/></w:rPr>'
          '<w:t xml:space="preserve">Paróquia Nossa Senhora Auxiliadora — página </w:t></w:r>'
          '<w:fldSimple w:instr="PAGE"><w:r><w:rPr><w:rFonts w:ascii="Garamond" w:hAnsi="Garamond" w:cs="Garamond" w:eastAsia="Garamond"/><w:color w:val="64748B"/><w:sz w:val="18"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple></w:p>') % nsdecls('w')
def cartao(arq):
    """Cartões de ritos (A5): rubrica fica com o que segue; a oração fica inteira com o seu ℟;
    nenhum parágrafo se parte entre páginas."""
    d = docx.Document(arq)
    ps = [p for p in d.paragraphs if p.text.strip()]
    def tipo(p):
        t = p.text.strip()
        if t.startswith('℟'): return 'resp'
        r0 = p.runs[0] if p.runs else None
        if r0 is not None and r0.font.italic: return 'rubrica'
        if r0 is not None and r0.font.bold and r0.font.color is not None and r0.font.color.rgb is not None and len(r0.text.strip()) <= 14 and r0.text.strip().endswith(('.', ':')):
            return 'fala'   # começa com o papel (S., D./L., Comentarista:)
        return 'cont'       # continuação da fala anterior
    inicio = next((i for i, p in enumerate(ps) if p.text.strip().startswith('Momento')), -1)
    for i, p in enumerate(ps):
        flag(p._p, 'w:keepLines')
        if i <= inicio or i == len(ps) - 1: flag(p._p, 'w:keepNext', False); continue
        t, prox = tipo(p), tipo(ps[i + 1])
        manter = t == 'rubrica' or p.text.strip().endswith('Oremos.') or prox in ('cont', 'resp')
        flag(p._p, 'w:keepNext', manter)
    numerar(arq, d)
    d.save(arq)
def leituras(arq):
    """Leituras da semana: títulos, número do versículo e saudação inicial ficam com o texto que segue;
    o último versículo fica com «Palavra do Senhor/da Salvação»; nenhum parágrafo se parte entre páginas."""
    d = docx.Document(arq)
    ps = [p for p in d.paragraphs if p.text.strip()]
    TITULOS = ('PRIMEIRA LEITURA', 'SEGUNDA LEITURA', 'EVANGELHO', 'Salmo responsorial', 'Aclamação ao Evangelho', 'Leituras:', 'SEQUÊNCIA', 'Sequência')
    dia = re.compile(r'^(Segunda|Terça|Quarta|Quinta|Sexta)-feira|^(Sábado|Domingo)\b')
    def titulo(t):
        return (t.startswith(TITULOS) or dia.match(t) or re.match(r'^(Leitura|Início|Proclamação|Final|Fim) d', t)
                or re.match(r'^\d+[a-z]?$|^[a-z]$', t) or t.startswith(('R.', 'V.')) or (len(t) <= 40 and t.endswith((':', ','))))
    em_lista = False   # referências logo abaixo de «Leituras:» e a antífona abaixo de «EVANGELHO»
    for i, p in enumerate(ps):
        t = p.text.strip()
        flag(p._p, 'w:keepLines')
        prox = ps[i + 1].text.strip() if i + 1 < len(ps) else ''
        # do cabeçalho do dia (ou da parte: «PRIMEIRA LEITURA», «EVANGELHO»…) até o título da leitura, tudo junto
        if t.startswith(('Leituras:', 'PRIMEIRA LEITURA', 'SEGUNDA LEITURA', 'EVANGELHO')) or dia.match(t): em_lista = True
        elif re.match(r'^(Leitura|Início|Proclamação|Final|Fim) d', t): em_lista = False
        manter = (titulo(t) or em_lista or prox.startswith(('Palavra do Senhor', 'Palavra da Salvação'))) \
            and not t.startswith(('Palavra do Senhor', 'Palavra da Salvação')) and i + 1 < len(ps)
        flag(p._p, 'w:keepNext', bool(manter))
    # parágrafo vazio no meio de um bloco não quebra a corrente: segue o parágrafo de antes
    ant = None
    for p in d.paragraphs:
        if p.text.strip(): ant = p; continue
        if ant is not None: flag(p._p, 'w:keepNext', ant._p.find('.//' + qn('w:keepNext')) is not None)
    # parágrafos vazios no fim do documento: mínimos (não criam página em branco)
    for el in reversed(list(d.element.body)):
        if el.tag == qn('w:sectPr'): continue
        if el.tag == qn('w:p') and vazio(el): minusculo(el); continue
        break
    numerar(arq, d)
    d.save(arq)
def rodape(arq):
    """Só corrige o rodapé («página N», sem «de» sobrando)."""
    d = docx.Document(arq); mudou = False
    for sec in d.sections:
        for ft in (sec.footer, sec.first_page_footer, sec.even_page_footer):
            try: el = ft._element
            except Exception: continue
            for r in list(el.iter(qn('w:r'))):
                if ''.join(t.text or '' for t in r.iter(qn('w:t'))).strip() == 'de' and r.getnext() is None:
                    r.getparent().remove(r); mudou = True
    if mudou: d.save(arq)
    return mudou

if __name__ == '__main__':
    modo = sys.argv[1]
    for a in sys.argv[2:]:
        {'cartao': cartao, 'rodape': rodape, 'numerar': numerar, 'leituras': leituras}.get(modo, processar)(a); print('ok', a.split('/')[-1])
