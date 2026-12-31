'use strict';

const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const assets = [
    "index.html",
    "styles.css",
    "app.js",
    "programacao.js",
    "semanas.js",
    "leituras.js",
    "antifonas.js",
    "roteiros.js",
    "lecionario.js",
    "compartilhar.js",
    "vendor/pdf-lib.min.js",
    "vendor/pdf.min.js",
    "vendor/pdf.worker.min.js",
    "manifest.json",
    "sw.js",
    "icone.png",
    "icone.svg",
    "Selo Auxiliadora 60 anos_Ano 3.png",
    "semanas/2026-12-28/Leituras 28 dezembro 2026 a 3 janeiro 2027.docx",
    "semanas/2026-12-28/EPIFANIA DO SENHOR - 2 E 3 JANEIRO 2027.docx",
    "semanas/2026-12-28/EPIFANIA DO SENHOR - DOMINGO 18H30 - 3 JANEIRO 2027.docx",
    "semanas/2026-12-28/EPIFANIA DO SENHOR - CELEBRAÇÃO DA PALAVRA - SÁBADO 19H00 CAPELA - 2 JANEIRO 2027.docx",
    "semanas/2026-12-28/PRECES - EPIFANIA DO SENHOR - 2 E 3 JANEIRO 2027.docx",
    "semanas/2026-12-28/7º DIA NA OITAVA DO NATAL - TE DEUM - 31 DEZEMBRO 2026.docx",
    "semanas/2026-12-28/SANTA MARIA MÃE DE DEUS - SOLENIDADE - 1 JANEIRO 2027.docx",
    "semanas/2026-12-28/PRECES - 7º DIA NA OITAVA DO NATAL - 31 DEZEMBRO 2026.docx",
    "semanas/2026-12-28/PRECES - SANTA MARIA MÃE DE DEUS - 1 JANEIRO 2027.docx",
    "semanas/2026-12-28/RITO - TE DEUM, EXPOSIÇÃO E BÊNÇÃO DO SANTÍSSIMO - 31 DEZEMBRO 2026.docx",
    "semanas/2026-12-28/RITO - ANÚNCIO DA PÁSCOA E DAS FESTAS MÓVEIS 2027 - 2 E 3 JANEIRO 2027.docx",
    "semanas/2026-12-28/EPIFANIA DO SENHOR - SÁBADO 18H30 - 2 JANEIRO 2027.docx",
    "semanas/2026-12-28/pdf/7º DIA NA OITAVA DO NATAL - TE DEUM - 31 DEZEMBRO 2026.pdf",
    "semanas/2026-12-28/pdf/SANTA MARIA MÃE DE DEUS - SOLENIDADE - 1 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/PRECES - 7º DIA NA OITAVA DO NATAL - 31 DEZEMBRO 2026.pdf",
    "semanas/2026-12-28/pdf/PRECES - SANTA MARIA MÃE DE DEUS - 1 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/EPIFANIA DO SENHOR - 2 E 3 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/PRECES - EPIFANIA DO SENHOR - 2 E 3 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/RITO - TE DEUM, EXPOSIÇÃO E BÊNÇÃO DO SANTÍSSIMO - 31 DEZEMBRO 2026.pdf",
    "semanas/2026-12-28/pdf/RITO - ANÚNCIO DA PÁSCOA E DAS FESTAS MÓVEIS 2027 - 2 E 3 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/EPIFANIA DO SENHOR - SÁBADO 18H30 - 2 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/EPIFANIA DO SENHOR - DOMINGO 18H30 - 3 JANEIRO 2027.pdf",
    "semanas/2026-12-28/pdf/EPIFANIA DO SENHOR - CELEBRAÇÃO DA PALAVRA - SÁBADO 19H00 CAPELA - 2 JANEIRO 2027.pdf",
    "semanas/2027-01-04/Leituras 4 a 10 janeiro 2027.docx",
    "semanas/2027-01-04/BATISMO DO SENHOR - 9 E 10 JANEIRO 2027 - ANO B.docx",
    "semanas/2027-01-04/PRECES - BATISMO DO SENHOR - 9 E 10 JANEIRO 2027.docx",
    "semanas/2027-01-04/pdf/BATISMO DO SENHOR - 9 E 10 JANEIRO 2027 - ANO B.pdf",
    "semanas/2027-01-04/pdf/PRECES - BATISMO DO SENHOR - 9 E 10 JANEIRO 2027.pdf",
    "semanas/2027-01-11/Leituras 11 a 17 janeiro 2027.docx",
    "semanas/2027-01-11/2º DOMINGO TEMPO COMUM - 16 E 17 JANEIRO 2027 - ANO B.docx",
    "semanas/2027-01-11/PRECES - 2º DOMINGO TEMPO COMUM - 16 E 17 JANEIRO 2027.docx",
    "semanas/2027-01-11/pdf/2º DOMINGO TEMPO COMUM - 16 E 17 JANEIRO 2027 - ANO B.pdf",
    "semanas/2027-01-11/pdf/PRECES - 2º DOMINGO TEMPO COMUM - 16 E 17 JANEIRO 2027.pdf"
];

function sha256(content) {
    return createHash('sha256').update(content).digest('hex');
}

function buildVersion(root = __dirname) {
    const contents = new Map(assets.map(file => [file, fs.readFileSync(path.join(root, file))]));
    const html = contents.get('index.html').toString('utf8').replace(
        /<meta\b[^>]*\bname\s*=\s*(?:"app-version"|'app-version'|app-version(?=\s|\/?>))[^>]*>/gi,
        ''
    );
    if (!/<head\b[^>]*>/i.test(html)) {
        throw new Error('index.html precisa conter uma tag <head>.');
    }

    // The version hashes the HTML without its version tag, avoiding a circular hash.
    contents.set('index.html', Buffer.from(html));
    const files = Object.fromEntries(assets.map(file => [`./${file}`, sha256(contents.get(file))]));
    const version = sha256(JSON.stringify(files));
    const publishedHtml = html.replace(
        /<head\b[^>]*>/i,
        head => `${head}<meta name="app-version" content="${version}">`
    );
    files['./index.html'] = sha256(publishedHtml);
    const metadata = { version, files };

    fs.writeFileSync(path.join(root, 'index.html'), publishedHtml);
    fs.writeFileSync(path.join(root, 'version.json'), `${JSON.stringify(metadata, null, 2)}\n`);
    return metadata;
}

if (require.main === module) {
    try {
        const { version } = buildVersion();
        console.log(`Metadados de publicação gerados: ${version}`);
    } catch (error) {
        console.error(`Falha ao gerar metadados: ${error.message}`);
        process.exitCode = 1;
    }
}

module.exports = { assets, buildVersion };
