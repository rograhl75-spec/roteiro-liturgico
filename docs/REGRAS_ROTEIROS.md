# Regras gerais dos roteiros e da programação (Paróquia N. Sra. Auxiliadora)

1. **Preces** (até 23/05/2027): formulário de 2025 (Liturgia das Horas) – introdução + 3 preces + Oração do Jubileu.
2. **Roteiros**: repetir o que foi feito em 2025, inclusive as dinâmicas descritas nos roteiros daquele ano.
3. **Acolhida**: sempre neutra – boas-vindas e avisos da Igreja, sem antecipar a liturgia do dia.
4. **Breves ritos e bênçãos** — na página, o cartão abre na tela como o roteiro (🕯️), com Imprimir, Enviar PDF e Baixar PDF
   (ferramentas/cartoes-na-pagina.py); o .docx continua disponível em «Fonte». Detalhes:
   **Breves ritos e bênçãos que não constam no Missal** (bênção da coroa do Advento, velas, bênção do presépio, ritos próprios da paróquia, Te Deum etc.):
   além de constarem no roteiro, ganham um **arquivo separado** (`RITO - <nome> - <data>.docx`) para impressão em papel duro:
   - identifica a Missa (celebração, data e horários) e o **momento** (rubrica);
   - traz o texto completo da bênção/rito com ℟. e ✠;
   - formato litúrgico, **papel A4** (todos os documentos são A4: roteiros, preces e cartões), letras grandes: texto 16 pt, rubricas 14 pt em vermelho itálico, títulos em vermelho;
   - entra no painel de aprovação e na página como botão “📄 … (impressão)”.
5. **Forma dos roteiros (aproximar dos livros litúrgicos)**:
   - somente informações do próprio dia (nada sobre outros domingos, Páscoa, Tempo Comum etc.); nenhum aviso antecipado na monição nem nas orientações (ex.: coleta do domingo seguinte);
   - uma única fonte (Garamond, serifada como os livros litúrgicos); a cruz ✠ em vermelho, com fonte que a exibe (Segoe UI Symbol);
   - «Oremos.» em linha própria, em negrito, antes da oração;
   - rubricas (o que se faz) em vermelho itálico; o que se diz em preto, sem aspas, negrito ou itálico;
   - abertura: saudação do comentarista (℟. Para sempre seja louvado) → intenções, lidas em todas as Missas → monição inicial → canto de entrada.
     As intenções têm a versão «com transmissão» (inclui as intenções deixadas nas redes sociais) e/ou «sem transmissão», conforme a regra 15;
   - a monição inicial não cita a transmissão;
   - ritos próprios (ex.: coroa do Advento) com as rubricas na ordem em que acontecem;
   - velas da coroa do Advento: a mesma dinâmica nos quatro domingos — durante o canto, a pessoa de túnica branca traz a vela acesa pelo corredor central e a coloca na coroa; colocada a vela, o sacerdote reza (sem subir ao presbitério);
   - os roteiros de 2025 são a base, mas sem notas internas («como em 2025», «dinâmica de 2025»).
5b. **Paginação dos arquivos**: nenhuma página em branco; nenhuma oração ou fala quebrada entre páginas (a linha passa inteira
   para a página seguinte e termina no ponto final); rubricas ficam junto do que vem depois; nas preces, cada horário numa página;
   nos cartões de bênção, cada oração fica inteira com o seu ℟. Rodapé apenas «página N». Ferramenta: ferramentas/docx/paginacao.py.
   Cartões de rito: além disso, **quebras de página fixas** entre blocos (ferramentas/docx/cartao_paginas.py), porque
   alguns visualizadores (Drive, celular) ignoram «manter linhas juntas»; conferido também no Google Docs.
5c. **Símbolo de música**: todo momento cantado leva, ao fim da rubrica/título, o par de ícones que a Pastoral da Música
   já usa (nota musical + violão): Entrada, procissões, Ato Penitencial, Glória, Salmo, Aclamação, Oferendas, Santo,
   «Amém» cantado, Comunhão, hinos (Te Deum, Noite Feliz…), fundo musical e Canto Final; nos cartões
   de rito, nas rubricas «canta-se…», «durante o canto…». Respostas faladas («Glória a vós, Senhor») não levam. O **Cordeiro de Deus não é cantado** na paróquia: não leva símbolo.
   Na página e no PDF aparece ♫ verde. Ferramenta: ferramentas/docx/musica.py (regra igual em lecionario.js → Musica.cantado).
5d. **Leituras na página e no PDF**: formato do Lecionário (rubrica e referência em vermelho, abertura, versículos, ℟), **sem a frase-título** em vermelho, que não se lê e confundia os leitores.
6. **Natal – Missa da Noite**: as preces são as próprias do Natal, diante do presépio (seguidas da Oração do Jubileu), e terminam com a oração conclusiva do sacerdote; a bênção do presépio é feita depois do Evangelho, no Rito da Luz (incensação, oração de bênção e aspersão).
7. **Aprovação**: nada é publicado sem aprovação no painel do Drive (ver `APROVACAO.md`).
8. **Locais (nomes padronizados)**: Missas e casamentos: «Igreja Matriz», «Capela de Pedra» (mesmo endereço) e «Capela São Domingos Sávio» (nunca «Paróquia…»/«Templo» como local). A «Igreja Velha» **não** é a Capela de Pedra: escrever sempre «Igreja Velha». **Confissões e direção espiritual: sempre na «Secretaria»**, exceto na 1ª sexta-feira do mês, das 11h30 às 13h00, na «Igreja Matriz». O importador da escala aplica isso sozinho (semana-lib.js → localPadrao/localConfissao).
9. **Privacidade**: celulares e espórtulas nunca entram na página nem no repositório.

9b. **Cores (economia de tinta, como nos roteiros do Diácono Rogério)**: sem fundos coloridos nas células e títulos; texto em preto; rubricas em vermelho; **marca-texto amarelo** no texto do Comentarista e em **todas as respostas de «Todos»** (o comentarista também responde), incluindo o rótulo da linha — as rubricas vermelhas dentro dessas linhas ficam sem amarelo. Aplicar com `python3 ferramentas/docx/cores.py <roteiro/preces>.docx` antes de `gerar-pdfs.py`. Os quadros (tabelas) ficam sempre alinhados: em cada linha, as células ocupam exatamente as colunas da tabela — conferir/corrigir com `python3 ferramentas/docx/grade.py <arquivo>.docx` (o Word desenha desalinhada a linha que declara mais colunas do que a tabela tem).

10. **Fonte litúrgica e tamanhos (todos os documentos)**: Garamond (a fonte serifada dos livros litúrgicos) em roteiros, preces, leituras, escala, antífonas e cartões. Como a Garamond tem letra menor que a Abadi, os tamanhos sobem 1–2 pt:
    - roteiros: texto 13–14 pt, rubricas e rótulos 11–12 pt;
    - preces: texto 15 pt (lidas no ambão), rubricas 13 pt — cada celebração cabe numa página;
    - leituras: 14 pt; escala: 11 pt; antífonas: 13 pt;
    - **cartões do padre (orações e bênçãos em arquivo separado): 16 pt, rubricas 14 pt** — letra grande;
    - **Adoração Solene: Garamond, mantendo os tamanhos do roteiro original** (texto 16 pt, rubricas 12–13 pt).
    Aplicar com `python3 ferramentas/docx/fontes.py <roteiro|preces|leituras|escala|antifona|cartao|manter> ARQ.docx`.

11. **Primeiro sábado do mês — Missa em ação de graças pelo ECC e pelos empreendedores da paróquia**: no fim de semana que contém o primeiro sábado do mês, a Missa de sábado do ECC ganha **roteiro próprio** (regra 14), com nos Ritos Iniciais (depois das intenções e antes da monição inicial) a acolhida do comentarista aos casais do ECC (Encontro de Casais com Cristo) e aos empreendedores da paróquia, que participam da Missa em ação de graças. Quando a Missa do ECC for transferida para outro sábado, a acolhida vai no roteiro desse fim de semana — o texto lido nunca menciona a transferência nem que é «excepcional».

12. **Nome dos arquivos (PDF impresso, enviado ou baixado da página)**: o PDF sai com o nome do próprio documento, que identifica a celebração e os dias — ex.: «CRISTO REI - 34º DOMINGO TEMPO COMUM - 21 E 22 NOVEMBRO 2026 - ANO A.pdf», «PRECES - CRISTO REI - 21 E 22 NOVEMBRO 2026.pdf», «RITO - 2ª VELA DO ADVENTO - 5 E 6 DEZEMBRO 2026.pdf». Quando houver mais de um roteiro no fim de semana (ritos diferentes nas Missas), o nome do arquivo indica também a Missa — ex.: «CRISTO REI - SÁBADO 18H30 - 21 NOVEMBRO 2026.docx» — e cada roteiro aparece na página como documento próprio. Programação, leituras e reflexões saem com o tipo e a semana no nome.

13. **Missas solenes (com incenso) — fundo musical ao teclado**: **Missa solene (incenso, «Por Cristo» e Amém cantados, fundo musical) só nas solenidades** (ex.: Imaculada Conceição, Natal, Santa Maria Mãe de Deus, Epifania, Cristo Rei). **Festas** (Sagrada Família, Batismo do Senhor, Apresentação do Senhor…) e domingos comuns têm **Missa comum**, com um só roteiro para todos os horários — a Bênção Solene do Missal pode ser usada, mas não torna a Missa solene (decisão do Diácono Rogério, 24/12/2026). já confirmado com o padre (24/12/2026): na Oração da Coleta, no início («O Senhor esteja convosco») e no final («Palavra da Salvação») do Evangelho, na Oração sobre as Oferendas, na Oração depois da Comunhão e na Bênção Solene, incluir a rubrica «Missa solene: fundo musical ao teclado durante …», com o prefixo «Missa solene:», o mesmo das rubricas de incenso. **Não** há fundo musical no Prefácio. Quando só um horário do fim de semana é solene, ele tem **roteiro próprio** (regra 14) e o roteiro das demais Missas não traz incenso nem fundo musical. Nas Missas sem incenso, não se inclui.

13b. **Incensação nas Missas solenes (Missal Romano – IGMR 49, 75, 120, 123, 132-134, 144, 150, 173-179, 276-277)**: o roteiro traz uma rubrica em **cada momento**, com o prefixo «Missa solene:» (regra 13). Na paróquia: **altar separado da parede** (incensado andando ao seu redor), **cruz processional junto do altar** (incensada antes do altar) e o **coroinha turiferário** incensa o sacerdote e o povo. Momentos:
    - **antes da procissão de entrada**: o sacerdote coloca incenso no turíbulo e o abençoa com o sinal da cruz, sem nada dizer; o turiferário, com turíbulo e naveta, vai à frente, seguido da cruz entre duas velas (IGMR 120);
    - **chegada ao altar**: inclinação e beijo; o sacerdote, assistido pelo diácono, incensa a cruz (três ductos, com inclinação profunda antes e depois) e o altar (ictos sucessivos, andando ao redor) (IGMR 49, 123, 173);
    - **imagem de Nossa Senhora Auxiliadora, no presbitério**: dois ductos, com inclinação antes e depois, **só neste momento** — imagens dos santos são incensadas uma vez, no início, depois do altar (IGMR 277); se houver outra imagem exposta (ex.: Santa Maria, Mãe de Deus, em 1º/1), também dois ductos, no mesmo momento;
    - **Evangelho**: durante a Aclamação, o sacerdote coloca o incenso; o diácono pede a bênção e leva o Evangeliário ao ambão, precedido do turiferário e de duas velas; **depois de «Glória a vós, Senhor»**, o diácono incensa o livro com três ductos (IGMR 132-134, 175);
    - **oferendas**: depois de «De coração contrito e humilde», o sacerdote incensa as oferendas (três ductos ou sinal da cruz), a cruz e o altar; o turiferário incensa o sacerdote e depois o povo (três ductos cada); a imagem não é incensada de novo; segue-se o lavabo (IGMR 75, 144, 178);
    - **consagração**: rubrica própria antes da narrativa da instituição — o turiferário coloca incenso e, ajoelhado, incensa a hóstia e depois o cálice na apresentação, com três ductos cada (IGMR 150);
    - **imagens do Senhor** (ex.: Menino Jesus no presépio): três ductos (IGMR 277).
    O modelo «MODELO - Roteiro da Missa Solene.docx» já traz essas rubricas (decisão do Diácono Rogério, 24/12/2026).

14. **Roteiros por horário (Missas diferentes no mesmo fim de semana ou no mesmo dia)**: quando uma Missa tem algo que as outras não têm — solenidade só num horário (incenso, «Por Cristo» e Amém cantados, fundo musical), acolhida de grupo (ECC, novos ministros, crismandos…), bênção, envio, rito próprio ou qualquer orientação válida só para aquele horário —, **não** se escrevem rubricas «Na Missa de sábado às 18h30…» / «Nas demais Missas…» dentro de um roteiro único. Faz-se assim:
    - **um roteiro para cada horário diferente** (ou um para o grupo de horários que tenham exatamente o mesmo conteúdo);
    - o **roteiro principal** do domingo fica para as **demais Missas** e não traz nada das outras;
    - o **cabeçalho** de cada roteiro identifica celebração, dia, horário e local — ex.: «● 2º DOMINGO DO ADVENTO – SÁBADO, 5 DE DEZEMBRO DE 2026 – 18h30 – IGREJA MATRIZ»; o **nome do arquivo** segue a regra 12 — ex.: «2º DOMINGO DO ADVENTO - SÁBADO 18H30 - 5 DEZEMBRO 2026.docx»;
    - dentro do roteiro próprio, as orientações **não levam prefixo de horário**; nas Missas solenes usa-se «Missa solene:» (regra 13), como nos roteiros das solenidades em dia de semana;
    - **não** geram roteiro próprio: o que depende de quem preside (ex.: avisos feitos pelo pároco) e as preces (cada horário já tem o seu formulário).
    - **Publicação**: na ferramenta *Montar a semana*, marcar o arquivo como «Roteiro de outra celebração», escolher o **dia** e digitar o **horário** na coluna «Horário da Missa» (ex.: `18h30`; vários: `18h30 e 19h00`). O roteiro passa a guardar as Missas a que se destina (`"missas": [{ data, hora, local }]`), e a página mostra:
      - na escala do dia, em cada Missa, o botão **«⭐ Roteiro próprio desta Missa»** (amarelo) ou **«📖 Roteiro das demais Missas»** (azul), que abre o roteiro certo;
      - no topo do roteiro, uma **faixa amarela** — «Roteiro próprio desta Missa: Sábado, 05/12 — 18h30 (Igreja Matriz)»; o roteiro principal mostra «Este roteiro vale para as demais Missas» com os horários;
      - na barra do topo, o botão identifica **a celebração** e o horário — «📖 Roteiro — Epifania do Senhor · Domingo 18h30 · Missa solene» — e o principal como «📖 Roteiro — <celebração> (demais Missas)»;
      - o botão das **preces** do fim de semana também identifica a celebração — «🙏 Preces — <celebração do domingo>» —, como os das solenidades em dia de semana («🙏 Preces — Natal – Missa da Noite»); nunca só «Preces».

15. **Transmissão (redes sociais)**: são transmitidas **somente** as Missas de **sábado às 18h30** e de **domingo às 18h30** (Igreja Matriz), **durante a semana, as solenidades**, e as **Missas dos sacramentos da catequese** (Crisma e Primeira Eucaristia, em qualquer horário — regra 17). Por isso, nas intenções:
    - **solenidade em dia de semana** (ex.: Imaculada Conceição, Natal, Santa Maria Mãe de Deus) e **roteiro próprio** de sábado ou domingo 18h30 (regra 14): somente «Missa com transmissão»;
    - **dia de semana sem solenidade** (féria, memória, festa, missa votiva — ex.: Sagrado Coração de Jesus na 1ª sexta-feira —, 7º dia da Oitava do Natal com o Te Deum em 31/12): somente «Missa sem transmissão»;
    - **roteiro do fim de semana usado em várias Missas**: as duas versões, com o horário no rótulo — «Missas com transmissão (sábado e domingo, 18h30 – Igreja Matriz):» e «Demais Missas (sem transmissão):». Se o roteiro valer só para um dos horários transmitidos (ex.: quando o outro tem roteiro próprio), o rótulo indica só esse horário.

16. **1ª sexta-feira do mês — Missas das 5h30 e 12h00 (Igreja Matriz)**: sempre têm **roteiro próprio** (um só para os dois horários, com `"missas"` das 5h30 e 12h00 — regra 14), mesmo quando não há Missa votiva:
    - **Missa votiva do Sagrado Coração de Jesus** quando as rubricas permitem (férias do Tempo Comum). No **Advento**, na **Quaresma**, nas oitavas e nos dias com memória obrigatória, festa ou solenidade, **não** se celebra a votiva: celebra-se a **Missa do dia**, com as leituras, as orações, o prefácio e a Oração Eucarística próprios do Tempo;
    - **sempre**: o presbitério é ornamentado com a **imagem do Sagrado Coração de Jesus**, e, **10 minutos antes** de cada Missa, um integrante do **Apostolado da Oração** conduz a **Ladainha do Sagrado Coração de Jesus** (texto completo no início dos Ritos Iniciais, sem marca-texto); nesse dia ela substitui o convite ao Terço Mariano;
    - a **monição inicial** traz a **intenção de oração do Papa** daquele mês (ex.: dezembro de 2026: famílias monoparentais), sem antecipar as leituras;
    - não há transmissão (regra 15): só «Missa sem transmissão»;
    - a Adoração Solene das 19h30 tem documento próprio, com o ícone do ostensório na página.

17. **Sacramentos da catequese (Crisma e Primeira Eucaristia)**: as datas ficam em `dados/sacramentos.json` (aparecem na página, no quadro «Sacramentos», e entram sozinhas na escala do dia quando a semana é montada). Cada uma dessas Missas tem **roteiro próprio** do horário (regra 14), feito a partir do roteiro do ano anterior e já no formato atual (nomes da IGMR, cores, fonte e paginação). Pontos que mudam de um ano para outro e devem ser conferidos:
    - **Missa ritual × Missa do dia**: a Missa ritual da Confirmação **não** é permitida nos **domingos da Páscoa**, na **Oitava da Páscoa** e nas solenidades (IGMR 372 e Tabela dos dias litúrgicos): nesses dias rezam-se as orações, as leituras e o **prefácio do dia** (pascal), com o rito da Confirmação depois da homilia. Em dia de semana do Tempo Pascal, pode-se usar a Missa ritual;
    - **Primeira Eucaristia** não tem Missa ritual: no domingo, Missa do domingo (orações, leituras e prefácio dos domingos do Tempo Comum);
    - a **Renovação das promessas do Batismo** substitui o Creio; despedida com **duplo aleluia** só na Oitava da Páscoa e em Pentecostes;
    - ano litúrgico (dominical A/B/C e semanal I/II), páginas do Missal e do Pontifical e quem preside; essas Missas **são transmitidas** (intenções «com transmissão» — regra 15);
    - **Crisma**, em princípio no Tempo Pascal: **leituras do dia** e **Oração Eucarística III**, também na turma adaptada;
    - **Missa com o Bispo**: nas orientações e nas rubricas, indicar **mitra, báculo e solideu** (quem os leva, entrega e recebe e em que momentos);
    - **cantos**: os ministérios escolhem; o roteiro só indica o momento e, se houver, o **canto próprio** do rito.

18. **Aclamação depois da consagração (aclamação memorial) no Advento e no Tempo do Natal**: em **todas** as Missas do **Advento** e do **Tempo do Natal** (até o Batismo do Senhor), **inclusive nas solenidades e festas** (Imaculada Conceição, Natal, Sagrada Família, Santa Maria Mãe de Deus, Epifania, Batismo do Senhor…), o sacerdote diz **«Mistério da fé e do amor!»** e todos respondem: **«Todas as vezes que comemos deste pão e bebemos deste cálice, anunciamos, Senhor, a vossa morte, enquanto esperamos a vossa vinda!»** — a aclamação que fala da vinda do Senhor. Os modelos do Advento já trazem essa forma; ao usar os modelos **Dominical** ou **Solene** nesses tempos, trocar «Mistério da fé!» / «Anunciamos, Senhor…» por ela. No restante do ano, segue a forma de cada modelo.


19. **Termos de posse de coordenações (pastorais, movimentos e serviços)** — a partir de 10/12/2026, todo termo de posse programado vai para a página e para o roteiro:
    - **Cadastro**: o termo (PDF já pronto) fica em `termos-posse/` com o nome «TERMO DE POSSE - <COORDENAÇÃO> - <DIA MÊS ANO>.pdf», e a posse é registrada em `dados/termos-posse.json` (data, hora, local, coordenação, empossados, vias, arquivo).
    - **Página**: na semana da posse (só depois que a semana for aprovada — regra 7), a programação mostra o quadro **«✍️ Termos de posse nesta semana»**, com o botão «📄 Termo de posse (impressão)».
    - **Roteiro**: a ferramenta *Montar a semana* avisa; a Missa da posse tem sempre **roteiro próprio do horário (regra 14)** — o rito da assinatura não entra no roteiro das demais Missas nem com prefixo de horário; se houver posses em duas Missas do mesmo fim de semana (ex.: 31/01/2027, Catequese às 11h00 e AUJE às 18h30), cada uma tem o seu roteiro próprio. No roteiro próprio, **depois da Oração depois da Comunhão** e antes da bênção final, incluir (sem prefixo de horário) a rubrica:
      «Terminada a distribuição da Comunhão, a âmbula com o Santíssimo Sacramento permanece sobre o altar. Após a Oração depois da Comunhão, diante do altar, prepara-se uma mesa com as vias do Termo de Posse. Os coordenadores empossados, o Pároco e as testemunhas assinam o termo diante do Santíssimo. Concluídas as assinaturas, a âmbula é reposta no tabernáculo e segue-se a bênção final.»
    - nas orientações da equipe de liturgia/sacristia: mesa com toalha, caneta e as vias já impressas;
    - convenções do termo: mandato de dois anos; vias = na Paróquia, 1 para o arquivo paroquial + 1 por coordenador; na Capela São Domingos Sávio, 3 (capela, paróquia, coordenadores).

20. **Celebração da Palavra (sem padre — presidida pelo diácono ou por ministro)**: **toda** celebração tem **roteiro próprio** (regra 14), nunca o roteiro da Missa. Ela aparece na escala quando o responsável pelo horário é o diácono («Diác. …») ou um ministro; a ferramenta *Montar a semana* avisa quando falta o roteiro. Modelo: «EPIFANIA DO SENHOR - CELEBRAÇÃO DA PALAVRA - SÁBADO 19H00 CAPELA - 2 JANEIRO 2027.docx» (feito a partir do modelo «Roteiro dias de semana – Celebração da Palavra com a distribuição da Eucaristia», já no formato atual). Como fazer:
    - **Base**: o roteiro das Missas do mesmo dia/fim de semana (mesmas leituras, monição, Glória/Creio, anúncios), trocando «Sacerdote» por **«Diácono»** (ou «Ministro») e «Missa» por «celebração»; respostas sempre de «Todos», o comentarista com o nome «Comentarista» (nunca «Animador»); intenções com o rótulo de transmissão do horário (regra 15).
    - **Ritos iniciais**: saudação, ato penitencial com «Deus todo-poderoso tenha compaixão de nós…», Kýrie, Glória (domingos fora do Advento e da Quaresma, festas e solenidades) e a **Oração da Coleta do Missal** do dia.
    - **Liturgia da Palavra**: leituras, homilia, Creio (domingos e solenidades) e **preces** do formulário do horário.
    - **Não há Liturgia Eucarística**: no lugar, **coleta fraterna** (canto de partilha, não de apresentação das oferendas; sem oração sobre as oferendas) e **louvor e ação de graças** em forma de ladainha, próprio da celebração do dia (nunca prefácio nem oração eucarística).
    - **Rito da Comunhão**: o diácono (ou MESC) traz a âmbula do sacrário para o altar; Pai-Nosso (sem «Livrai-nos» e sem «Vosso é o Reino»); abraço da paz opcional; sem fração e sem Cordeiro de Deus; «Felizes os convidados…»; comunhão; a âmbula volta ao sacrário; silêncio; **Oração depois da Comunhão do Missal**.
    - **Encerramento**: avisos, Consagração a Nossa Senhora (aniversariantes, falecidos), «Nossa Senhora Auxiliadora — Rogai por nós», bênção do diácono «Abençoe-vos Deus todo-poderoso…» (o ministro leigo diz «O Senhor nos abençoe, nos livre de todo mal e nos conduza à vida eterna») e despedida.
    - **Página**: botão «📖 Roteiro — <celebração> · <dia hora (local)> · Celebração da Palavra»; no horário da escala aparece «⭐ Roteiro próprio desta celebração», e o roteiro das demais Missas deixa de listar esse horário (cabeçalho «Demais Missas: …» sem ele).
    - **Casamentos (Matrimônio fora da Missa)**: seguem o **Ritual do Matrimônio**, **sem roteiro** — mesmo quando presididos pelo diácono. Aparecem só na escala do dia («💍 Casamentos»); a ferramenta não pede roteiro para eles (decisão do Diácono Rogério, 24/12/2026).

21. **São João Bosco (31 de janeiro) — solenidade na paróquia**: por ser o **co-padroeiro**, Dom Bosco é celebrado como **solenidade**. Em **2027**, 31/1 cai num **domingo**: **só a Missa de domingo às 18h30** (Igreja Matriz) é de Dom Bosco, **Missa solene** (Glória e Creio; incenso, «Por Cristo» e Amém cantados e fundo musical — regra 13), com **roteiro próprio** (regra 14); **as demais Missas** do fim de semana (sábado 18h30 e 19h00; domingo 9h00 e 11h00) são do **4º Domingo do Tempo Comum**, Missa comum, com o roteiro do domingo. Nas Missas das 11h00 e das 18h30 há posse de coordenações (regra 19: Catequese e AUJE). Ao montar a semana, ajustar a celebração do domingo 18h30 (a escala traz «4º Domingo do Tempo Comum») (decisão do Diácono Rogério, 24/12/2026).
