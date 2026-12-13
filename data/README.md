# Dados públicos do clube

O ficheiro `clube.json` é a fonte estruturada para projectos, marcos de evolução, conquistas, metas e avisos.

## Estados
- Projectos: `proposal`, `active`, `completed`, `paused`.
- Marcos: `current`, `planned`, `future`.
- Conquistas: apenas `verified`, com data, categoria, descrição e fonte HTTPS.
- Avisos: `published` ou `archived`.

## Regras
- Não converter metas ou propostas em factos realizados.
- Não publicar conquistas sem prova verificável.
- Não adicionar dados pessoais de estudantes.
- Manter IDs estáveis e únicos.
- A página mantém conteúdo HTML de fallback se o JSON não carregar.
- O JavaScript constrói os elementos com APIs DOM e `textContent`; não inserir conteúdo externo com `innerHTML`.

As alterações são revistas pela Direcção antes de serem integradas na branch principal.
