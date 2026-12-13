# Eiffel's Gambit — Clube de Xadrez

Website institucional do clube de xadrez do Liceu n.º 1002 Eiffel do Dande.

## Identidade
- Verde-petróleo, preto e branco, seguindo os materiais visuais do clube.
- Símbolo vetorial com o sinal de exclamação, cavalo de xadrez e Torre Eiffel.
- Tipografia editorial, contraste forte e espaçamento consistente.

## Conteúdo
- Apresentação e valores do clube.
- Percurso e evolução institucional.
- Projetos e iniciativas propostos.
- Conquistas documentadas (a publicar após validação).
- Metas e visão de desenvolvimento.
- Formação e avisos em secções próprias da navegação.
- Contactos e localização publicados nos materiais do clube.

## Funcionalidades
- Navegação lateral, acessível por botão, com suporte a teclado e foco.
- Layout responsivo para telemóveis e computadores.
- Aviso de privacidade e preferência local, sem cookies de publicidade ou rastreamento.
- Ligações telefónicas directas.
- Respeito pela preferência de movimento reduzido.

## Integridade da informação
O site distingue factos publicados, metas e propostas. Não apresenta torneios, prémios, classificações, parcerias ou resultados como realizados sem confirmação oficial. As iniciativas na secção Projetos são propostas de desenvolvimento.

## Execução
Site estático em HTML, CSS e JavaScript. Pode ser servido por qualquer servidor HTTP ou publicado com GitHub Pages.


## Conteúdo e manutenção
- O conteúdo editorial é mantido em `data/clube.json`, separado da interface.
- Projectos, marcos, metas e avisos têm estados explícitos.
- Conquistas só podem ser publicadas com data, categoria e fonte HTTPS verificável.
- Propostas de actualização entram por Issues e passam por revisão; não são publicadas automaticamente.
- O HTML mantém conteúdo de fallback se o ficheiro de dados não carregar.

## Qualidade e segurança
- GitHub Actions valida JavaScript, ficheiros locais, âncoras, estrutura dos dados e regras de acessibilidade.
- Os testes verificam IDs, estados editoriais, fontes das conquistas e navegação.
- O conteúdo externo é inserido com `textContent` e APIs DOM, sem injectar HTML.
- Não há tokens GitHub, contas fictícias, sincronização simulada ou serviços de análise.
- A navegação lateral suporta teclado, foco contido, Escape e bloqueio de scroll em dispositivos móveis.
