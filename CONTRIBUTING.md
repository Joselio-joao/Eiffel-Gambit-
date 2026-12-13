# Contribuir para o Eiffel's Gambit

O site é a presença institucional do clube. As actualizações devem ser verificáveis, coerentes com a identidade e aprovadas pela Direcção.

## Propor uma actualização
1. Abre uma Issue usando o formulário **Propor actualização do clube**.
2. Indica a secção, a alteração pretendida e a respectiva fonte.
3. Para conquistas, inclui data, contexto e uma ligação ou documento que permita confirmar o resultado.
4. A Direcção analisa a proposta. Uma Issue submetida não significa que a informação foi aprovada ou publicada.

## Publicar conteúdo
- Os conteúdos públicos estruturados ficam em `data/clube.json`.
- Mantém IDs estáveis e únicos.
- Usa `proposal` para iniciativas ainda não realizadas.
- Só regista uma conquista quando estiver confirmada e tiver fonte HTTPS.
- Não inventes datas, classificações, prémios, parcerias, nomes ou resultados.
- Não coloques dados pessoais de estudantes, contactos privados, palavras-passe ou tokens no repositório.

## Verificação antes de integrar
Executa:
```bash
node --check script.js
node scripts/validate-site.mjs
node --test scripts/test-quality.mjs
```

O GitHub Actions executa estas verificações em cada push para `main` e em cada pull request. A publicação continua separada da validação.
