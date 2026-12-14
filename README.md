# Eiffel's Gambit — Clube de Xadrez

Website institucional do clube de xadrez do Liceu n.º 1002 Eiffel do Dande.

## Elegibilidade e contactos

- O clube destina-se exclusivamente aos estudantes do Liceu Eiffel do Dande.
- O único número telefónico oficial publicado é **+244 958 122 510**; dúvidas e propostas devem ser encaminhadas para este contacto.
- Comunidade oficial no WhatsApp: https://chat.whatsapp.com/D4eD8jRgpBu5eTJE7klrcd?s=cl\&p=i\&iam=2

## Arquitectura do site

O conteúdo está separado em páginas HTML próprias, ligadas por uma navegação superior comum e menu lateral complementar:

- `index.html` — página inicial e visão geral.
- `clube.html` — identidade, missão e valores.
- `evolucao.html` — percurso e marcos do clube.
- `projetos.html` — iniciativas, actividades e propostas. A formação de xadrez estratégico é apresentada aqui como um projecto, sem página autónoma.
- `conquistas.html` — resultados e reconhecimentos confirmados.
- `metas.html` — objectivos e visão de desenvolvimento.
- `avisos.html` — comunicados oficiais.
- `contacto.html` — contactos e localização.

## Identidade e interface

- Preto profundo, branco e verde-petróleo, conforme o logótipo oficial fornecido.
- Símbolo vetorial original com sinal de exclamação, cavalo de xadrez e Torre Eiffel.
- Tipografia editorial com Bodoni Moda nos títulos e DM Sans nos textos funcionais.
- Folha de estilos única e sistema comum de espaçamento e botões.
- Navegação superior persistente, menu lateral complementar acessível e responsivo, com estrutura comum entre páginas.

## Conteúdo e integridade

O conteúdo editorial é mantido em `data/clube.json`, separado da interface.
Projectos, marcos, metas e avisos têm estados explícitos.
Conquistas só podem ser publicadas com data, categoria e fonte HTTPS verificável.
Propostas de actualização entram por Issues e passam por revisão; não são publicadas automaticamente.
O HTML mantém conteúdo inicial de fallback se o ficheiro de dados não carregar.

## Funcionalidades

- Layout responsivo para telemóveis e computadores.
- Navegação lateral com teclado, foco contido, Escape e bloqueio de scroll.
- Aviso de privacidade e preferência local, sem cookies de publicidade ou rastreamento.
- Ligações telefónicas directas.
- Respeito pela preferência de movimento reduzido.

## Execução

Site estático em HTML, CSS e JavaScript. Pode ser servido por qualquer servidor HTTP ou publicado com GitHub Pages.

## Qualidade e segurança

GitHub Actions valida todas as páginas, navegação, âncoras internas e externas, estrutura dos dados, acessibilidade e ficheiros locais.
O conteúdo externo é inserido com `textContent` e APIs DOM, sem injectar HTML.
Não há tokens GitHub, contas fictícias, sincronização simulada ou serviços de análise.
