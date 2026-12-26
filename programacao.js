/* ==========================================================================
   PROGRAMAÇÃO SEMANAL — PARÓQUIA NOSSA SENHORA AUXILIADORA
   Cada semana é descrita apenas por dados (array `semanas`); o HTML é gerado
   por `montarSemana()`, igual para todas as semanas.
   ========================================================================== */
(() => {
  const CORES = {
    verde: 'Verde',
    branco: 'Branca',
    vermelho: 'Vermelha',
    roxo: 'Roxa',
    rosa: 'Rósea'
  };

  const ROTULOS_MISSAL = [
    ['ritos', 'Ritos Iniciais (Ordinário)'],
    ['gloria', 'Hino de Louvor (Glória)'],
    ['coleta', 'Oração da Coleta'],
    ['creio', 'Profissão de Fé (Creio)'],
    ['oferendas', 'Oração sobre as Oferendas'],
    ['prefacio', 'Prefácio'],
    ['eucaristica', 'Oração Eucarística'],
    ['rito_comunhao', 'Rito da Comunhão'],
    ['comunhao', 'Oração depois da Comunhão'],
    ['bencao', 'Bênção Solene']
  ];

  /* Tipos de linha da escala: [hora, local, responsável, tipo, descrição].
     Sem tipo = missa/celebração. Nunca publicar telefones nem valores de espórtulas. */
  const GRUPOS_ESCALA = [
    ['missa', '⛪ Missas e celebrações'],
    ['confissao', '🕊️ Confissões e direção espiritual'],
    ['casamento', '💍 Casamentos']
  ];
  const ICONES_ATENDIMENTO = { confissao: '🕊️', casamento: '💍' };
  const tipoDaLinha = (linha) => linha[3] || 'missa';

  /* Roteiros próprios de um horário (regra 14 de docs/REGRAS_ROTEIROS.md): cada Missa da escala
     ganha o botão do roteiro que vale para ela. "missas": [{ data, hora, local }] no roteiro. */
  let roteiroDaMissa = {};
  let celebracaoDaPalavra = {};
  const horaChave = (hora) => String(hora).toLowerCase().replace(/\s/g, '').replace(/^(\d)h/, '0$1h');
  function mapearRoteirosPorMissa(semana) {
    roteiroDaMissa = {};
    celebracaoDaPalavra = {};
    const documentos = window.roteirosData || {};
    const prefixo = `roteiro_${semana.legacyWeek}`;
    for (const [chave, doc] of Object.entries(documentos)) {
      if (chave !== prefixo && !chave.startsWith(`${prefixo}_`)) continue;
      const extra = chave === prefixo ? '' : chave.slice(prefixo.length + 1);
      const palavra = /celebra[çc][ãa]o da palavra/i.test(`${doc.titulo || ''} ${doc.botao || ''}`);
      for (const missa of doc.missas || []) {
        roteiroDaMissa[`${missa.data} ${horaChave(missa.hora)}`] = extra;
        if (palavra) celebracaoDaPalavra[`${missa.data} ${horaChave(missa.hora)}`] = true;
      }
    }
  }
  function botaoRoteiroDaMissa(data, hora) {
    const extra = roteiroDaMissa[`${data} ${horaChave(hora)}`];
    if (extra === undefined) return '';
    return extra
      ? `<button type="button" class="missa-roteiro missa-roteiro-proprio" data-action="open-active-roteiro" data-roteiro-key="${extra}">⭐ Roteiro próprio desta ${celebracaoDaPalavra[`${data} ${horaChave(hora)}`] ? 'celebração' : 'Missa'}</button>`
      : '<button type="button" class="missa-roteiro" data-action="open-active-roteiro">📖 Roteiro das demais Missas</button>';
  }

  function blocosEscala(dia, dias) {
    const ancorados = new Set([dia.data]);
    return GRUPOS_ESCALA.map(([tipo, titulo]) => {
      const linhas = dias.flatMap((item) => item.escala
        .filter((linha) => tipoDaLinha(linha) === tipo)
        .map((linha) => [item, linha]));
      if (!linhas.length) return '';
      return `<div class="presidency-box presidency-${tipo}"><div class="presidency-title">${titulo}</div>
                <table class="escala-table"><tbody>${linhas.map(([item, [hora, local, responsavel, , descricao]]) => {
                  const ancora = ancorados.has(item.data) ? '' : ` id="dia-${item.data}" data-date="${item.data}"`;
                  ancorados.add(item.data);
                  const texto = tipo === 'missa' ? `${responsavel}${botaoRoteiroDaMissa(item.data, hora) ? `<br>${botaoRoteiroDaMissa(item.data, hora)}` : ''}` : `${responsavel}<span class="p-desc">${descricao}</span>`;
                  return `<tr${ancora}><td><span class="p-dia">${item.dia}</span> <span class="p-hora">${hora}</span></td><td class="p-loc">${local}</td><td class="p-cel">${texto}</td></tr>`;
                }).join('')}</tbody></table></div>`;
    }).join('');
  }

  /* Equipe de liturgia. Dia com uma missa: "equipe": { comentarista, leitor, projecao }.
     Dia com várias missas (ex.: fim de semana): "equipes": [{ hora, local, comentarista, leitor, leitor2, preces, liturgia, projecao }].
     No fim de semana há dois leitores (1ª e 2ª leitura); o salmista é do ministério de música e não é publicado.
     Comentarista é o termo da IGMR (n. 105b) para quem faz as monições. */
  const FUNCOES_EQUIPE = [
    ['comentarista', '🎙️ Comentarista'],
    ['leitor', '📖 Leitor(a)'],
    ['leitor2', '📖 2ª Leitura'],
    ['preces', '🙏 Preces'],
    ['liturgia', '⛪ Liturgia'],
    ['projecao', '📽️ Projeção (multimídia)']
  ];
  const preenchido = (valor) => String(valor || '').trim();

  function blocoEquipe(dias) {
    const equipes = dias.flatMap((item) => (item.equipes || (item.equipe ? [item.equipe] : []))
      .map((equipe) => [item, equipe, FUNCOES_EQUIPE.filter(([chave]) => preenchido(equipe[chave]))])
      .filter(([, , funcoes]) => funcoes.length));
    if (!equipes.length) return '';
    const comDia = dias.length > 1;
    return `<div class="presidency-box presidency-equipe"><div class="presidency-title">🙋 Escala da liturgia</div>
                <table class="escala-table"><tbody>${equipes.map(([item, equipe, funcoes]) => {
                  const cabecalho = equipe.hora
                    ? `<tr class="equipe-missa"><td colspan="2">${comDia ? `<span class="p-dia">${item.dia}</span> ` : ''}<span class="p-hora">${escapar(equipe.hora)}</span>${equipe.local ? ` <span class="p-loc">${escapar(equipe.local)}</span>` : ''}</td></tr>`
                    : '';
                  const prefixo = comDia && !equipe.hora ? `<span class="p-dia">${item.dia}</span> ` : '';
                  const doisLeitores = preenchido(equipe.leitor2);
                  return cabecalho + funcoes.map(([chave, rotulo]) =>
                    `<tr><td class="p-loc">${prefixo}${chave === 'leitor' && doisLeitores ? '📖 1ª Leitura' : rotulo}</td><td class="p-cel">${escapar(equipe[chave])}</td></tr>`).join('');
                }).join('')}</tbody></table></div>`;
  }

  /* Datas dos sacramentos (dados/sacramentos.json → window.sacramentosData).
     A agenda completa fica numa aba própria; cada semana mostra só os sacramentos que caem nela. */
  const DIAS_ABREV = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const diaSemana = (iso) => DIAS_ABREV[new Date(`${iso}T12:00:00`).getDay()];
  function tabelaSacramentos(itens) {
    return `<table class="liturgy-table"><thead><tr><th scope="col">Quando</th><th scope="col">Celebração</th></tr></thead>
            <tbody>${itens.map((i) => `<tr><td><strong>${dataCurta(i.data)}</strong> (${diaSemana(i.data)})<br>${escapar(i.hora)}</td>`
              + `<td><strong>${escapar(i.sacramento)}</strong>${i.obs ? ` — ${escapar(i.obs)}` : ''}${i.presidente ? ` · preside: ${escapar(i.presidente)}` : ''}`
              + `${i.celebracao ? `<br><small>${escapar(i.celebracao)}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
  }
  function quadroSacramentos(semana) {
    const inicio = semana.dias[0].data;
    const fim = semana.fimDeSemana.dias[semana.fimDeSemana.dias.length - 1].data;
    const itens = (window.sacramentosData || []).filter((i) => i.data >= inicio && i.data <= fim);
    if (!itens.length) return '';
    return `<div class="card card-sacramentos"><h2>📅 Sacramentos nesta semana — ${escapar(itens[0].local)}</h2>${tabelaSacramentos(itens)}</div>`;
  }
  /* Termos de posse de coordenações (dados/termos-posse.json → window.termosPosseData — regra 19):
     aparecem na semana da posse, com o PDF do termo para impressão. */
  function quadroTermosPosse(semana) {
    const inicio = semana.dias[0].data;
    const fim = semana.fimDeSemana.dias[semana.fimDeSemana.dias.length - 1].data;
    const itens = (window.termosPosseData || []).filter((t) => t.data >= inicio && t.data <= fim);
    if (!itens.length) return '';
    return `<div class="card card-sacramentos"><h2>✍️ Termos de posse nesta semana</h2>
            <p class="source-note">Assinatura depois da Oração depois da Comunhão: a âmbula com o Santíssimo permanece sobre o altar e, diante dele, uma mesa com as vias do termo.</p>
            <table class="liturgy-table"><thead><tr><th scope="col">Quando</th><th scope="col">Coordenação</th></tr></thead>
            <tbody>${itens.map((t) => `<tr><td><strong>${dataCurta(t.data)}</strong> (${diaSemana(t.data)})<br>${escapar(t.hora)}${t.local ? `<br><small>${escapar(t.local)}</small>` : ''}</td>`
              + `<td><strong>${escapar(t.coordenacao)}</strong>${t.empossados ? `<br><small>${escapar(t.empossados)}</small>` : ''}`
              + `${t.arquivo ? `<div class="action-row"><a class="action-btn" href="${enderecoArquivo(t.arquivo)}" target="_blank" rel="noopener noreferrer">📄 Termo de posse (impressão${t.vias ? ` — ${t.vias} vias` : ''})</a></div>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function abaSacramentos() {
    const itens = window.sacramentosData || [];
    if (!itens.length) return [];
    const anos = [...new Set(itens.map((i) => i.data.slice(0, 4)))].join(' e ');
    return [{
      id: 'sacramentos', aba: true,
      shortTitle: `📅 Sacramentos ${anos}`,
      fullTitle: `Sacramentos ${anos} — Crisma e Primeira Eucaristia (${itens[0].local})`,
      programacaoHtml: `<div class="card card-sacramentos"><h2>📅 Sacramentos ${anos} — ${escapar(itens[0].local)}</h2>
            <p class="source-note">Datas da catequese. Na semana de cada celebração, ela aparece também na escala do dia e na programação da semana.</p>
            ${tabelaSacramentos(itens)}</div>`
    }];
  }

  function resumoAtendimentos(semana) {
    const linhas = semana.dias.concat(semana.fimDeSemana.dias).flatMap((dia) => dia.escala
      .filter((linha) => tipoDaLinha(linha) !== 'missa')
      .map((linha) => [dia, linha]));
    if (!linhas.length) return '';
    return `<div class="card card-atendimentos"><h2>Confissões, direção espiritual e casamentos da semana</h2>
            <table class="liturgy-table"><thead><tr><th scope="col">Dia</th><th scope="col">Horário</th><th scope="col">Atendimento</th><th scope="col">Local</th><th scope="col">Responsável</th></tr></thead>
            <tbody>${linhas.map(([dia, [hora, local, responsavel, tipo, descricao]]) =>
              `<tr><td><a href="#dia-${dia.data}">${dataCurta(dia.data)} (${dia.dia})</a></td><td>${hora}</td><td>${ICONES_ATENDIMENTO[tipo]} ${descricao}</td><td>${local}</td><td><strong>${responsavel}</strong></td></tr>`).join('')}</tbody></table></div>`;
  }

  const MISSAL_PADRAO = { ritos: '430', rito_comunhao: '569' };

  /* Ícones litúrgicos sem emoji equivalente (desenhados em SVG). Uso: "icone": "ostensorio"
     no botão do dia e no documento (roteiros). */
  const ICONES = {
    ostensorio: '<svg class="icone-liturgico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.4 9.0L20.7 9.0M17.0 11.1L20.0 12.3M15.8 12.8L18.2 15.2M8.2 12.8L5.8 15.2M7.0 11.1L4.0 12.3M6.6 9.0L3.3 9.0M7.0 6.9L4.0 5.7M8.2 5.2L5.8 2.8M9.9 4.0L8.7 1.0M12.0 3.6L12.0 0.3M14.1 4.0L15.3 1.0M15.8 5.2L18.2 2.8M17.0 6.9L20.0 5.7" stroke="#f2c94c" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="9" r="4.4" fill="#f2c94c"/><circle cx="12" cy="9" r="2.7" fill="#fffdf2"/><path d="M11.1 13.2h1.8l.5 5.3h-2.8z" fill="#f2c94c"/><circle cx="12" cy="15.4" r="1.1" fill="#f2c94c"/><path d="M7.6 22.6h8.8l-1.7-3.6h-5.4z" fill="#f2c94c"/></svg>'
  };
  window.IconesLiturgicos = ICONES;
  const icone = (nome) => (nome && ICONES[nome]) || '';

  const escapar = (texto) => String(texto)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const dataCurta = (iso) => `${iso.slice(8)}/${iso.slice(5, 7)}`;
  const enderecoArquivo = (caminho) => `./${caminho.split('/').map(encodeURIComponent).join('/')}`;
  const nomeArquivo = (caminho) => caminho.split('/').pop();

  const tabela = (titulo, cabecalho, linhas) => `<div><div class="table-caption">${titulo}</div>
          <table class="liturgy-table">${cabecalho.length ? `<thead><tr>${cabecalho.map((texto) => `<th scope="col">${texto}</th>`).join('')}</tr></thead>` : ''}
          <tbody>${linhas.map((linha) => `<tr>${linha.map((texto) => `<td>${texto}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  // Aclamações sem citação bíblica (ex.: antífonas do Advento) abrem o texto pelo rótulo «Ver aclamação».
  const referenciaClicavel = (referencia, chave) =>
    `<button type="button" class="clickable-ref" data-action="open-reading" data-reading-key="${chave}">${escapar(referencia || 'Ver aclamação')}</button>`;

  function tabelaMissal(dia) {
    const missal = { ...MISSAL_PADRAO, ...dia.missal };
    const linhas = ROTULOS_MISSAL
      .filter(([chave]) => missal[chave])
      .map(([chave, rotulo]) => [rotulo, escapar(missal[chave])]);
    linhas.push(['Cor Litúrgica', CORES[dia.cor]]);
    return tabela('📌 Missal Romano', ['Parte / Oração Presidencial', 'Página'], linhas);
  }

  function tabelaLeituras(dia) {
    return tabela('📖 Liturgia da Palavra', ['Momento', 'Ref. Bíblica', 'Lec. / Pág.'],
      dia.leituras.map(([momento, referencia, chave, pagina]) =>
        [momento, referenciaClicavel(referencia, chave), pagina || (momento.startsWith('Aclamação') ? '—' : '<span class="pagina-pendente">a confirmar</span>')]));
  }

  function blocoAntifonas(chave) {
    const antifonas = chave && window.antifonasData && window.antifonasData[chave];
    if (!antifonas) return '';
    const comQuebras = (texto) => escapar(texto).replace(/\n/g, '<br>');
    return `<div class="tables-grid tables-grid-antifonas">
                ${tabela('🎵 Antífonas e Aclamação', [], antifonas.items.map((item) => [
                  `<strong>${item.label}</strong><br>${(item.options || [item]).map((opcao, index) =>
                    `${index ? '<br><br><strong>Ou:</strong> ' : ''}<small>${escapar(opcao.reference)}</small><br>${comQuebras(opcao.text)}`).join('')}`
                ]))}
                ${tabela('📺 Citações para a transmissão', [], antifonas.citations.map((item) => [
                  `<strong>${item.label.toUpperCase()}</strong><br>${comQuebras(item.text)}`
                ]))}
              </div>`;
  }

  function cartaoDia(dia) {
    const dias = dia.dias || [dia];
    const botoes = (dia.botoes || []).map(({ tipo, chave, rotulo, arquivo, icone: nomeIcone }) => tipo === 'link'
      ? `<a class="action-btn" href="${enderecoArquivo(arquivo)}" target="_blank" rel="noopener noreferrer">${icone(nomeIcone)}${rotulo}</a>`
      : `<button type="button" class="action-btn" data-action="open-active-${tipo}" data-${tipo}-key="${chave}">${icone(nomeIcone)}${rotulo}</button>`).join('');
    return `<div class="card" id="dia-${dia.data}" data-date="${dia.data}">
              <div class="card-header"><h2>${dia.titulo}</h2>
                <span class="color-badge badge-${dia.cor}">${CORES[dia.cor]}${dia.grau ? ` (${dia.grau})` : ''}</span></div>
              <p><strong>Celebração:</strong> ${dia.celebracao}</p>
              ${blocosEscala(dia, dias)}
              ${blocoEquipe(dias)}
              ${dia.nota ? `<p class="source-note">${dia.nota}</p>` : ''}
              ${botoes ? `<div class="action-row">${botoes}</div>` : ''}
              <div class="tables-grid">
                ${tabelaMissal(dia)}
                ${tabelaLeituras(dia)}
              </div>
              ${blocoAntifonas(dia.antifonas)}
            </div>`;
  }

  function montarSemana(semana) {
    mapearRoteirosPorMissa(semana);
    const todosOsDias = semana.dias.concat(semana.fimDeSemana.dias);
    const fimDeSemana = { ...semana.fimDeSemana, data: semana.fimDeSemana.dias[0].data };
    const navegacao = `<nav class="day-nav" aria-label="Dias de ${semana.periodo}">${todosOsDias.map((dia) =>
      `<a class="action-btn secondary" href="#dia-${dia.data}">${dataCurta(dia.data)}</a>`).join(' ')}</nav>`;
    const documentos = `<div class="card"><h2>Documentos originais</h2>
            <ul class="document-list">${semana.documentos.map((nome) =>
              `<li><a href="${enderecoArquivo(nome)}" target="_blank" rel="noopener noreferrer">${nomeArquivo(nome)}</a></li>`).join('')}</ul>
          </div>`;

    const selecaoLeituras = semana.dias.concat([fimDeSemana]).map((dia) => ({
      titulo: dia.selecaoTitulo,
      itens: dia.leituras.map(([momento, referencia, chave]) => [`${momento} (${referencia})`, chave])
        .concat(dia.antifonas ? [['🎵 Antífonas e Citações', dia.antifonas]] : [])
    }));

    return {
      legacyWeek: semana.legacyWeek,
      id: semana.id,
      inicio: semana.dias[0].data,
      fim: semana.fimDeSemana.dias[semana.fimDeSemana.dias.length - 1].data,
      shortTitle: semana.shortTitle,
      fullTitle: semana.fullTitle,
      roteiroLabel: semana.roteiroLabel,
      precesLabel: semana.precesLabel,
      roteiroExtras: semana.roteiroExtras || [],
      precesExtras: semana.precesExtras || [],
      celebracoes: Array.isArray(semana.celebracoes) ? semana.celebracoes : [],
      selecaoLeituras,
      programacaoHtml: navegacao +
        (semana.nota ? `<p class="source-note">${semana.nota}</p>` : '') +
        resumoAtendimentos(semana) +
        semana.dias.concat([fimDeSemana]).map(cartaoDia).join('') +
        quadroSacramentos(semana) +
        quadroTermosPosse(semana) +
        documentos
    };
  }

  /* Os dados das semanas vêm de semanas.js, gerado automaticamente por
     ferramentas/montar-site.js a partir das pastas semanas/<segunda-feira>/semana.json. */
  const semanas = Array.isArray(window.semanasData) ? window.semanasData : [];
  window.programacaoData = { weeks: semanas.map(montarSemana), abas: abaSacramentos() };
})();
