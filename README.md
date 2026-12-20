# PrediCasa · Front-end

Tela do PrediCasa, que classifica a faixa de aluguel de um imóvel (econômico, médio ou alto). É só HTML, CSS e JavaScript, sem framework.

A previsão é feita pela API do back-end, que fica em outro repositório: [predicasa](https://github.com/henriquexaud/predicasa). Lá estão o notebook, o modelo e os testes.

![Tela do PrediCasa](tela.png)

A tela é só preto, branco e cinza e se ajusta ao celular. Acima do formulário há três exemplos prontos, um para cada faixa (estúdio em Porto Alegre, dois quartos em São Paulo e alto padrão em São Paulo). Conferi os três no modelo: cada um continua na mesma faixa mesmo mudando área, condomínio ou IPTU em 20%.

## Arquivos

- `index.html`: o formulário, os exemplos e a área do resultado;
- `style.css`: o visual;
- `script.js`: lê o formulário, chama a API e mostra a faixa prevista.

## Como rodar

1. Suba a API seguindo o README do [predicasa](https://github.com/henriquexaud/predicasa). Ela fica em `http://127.0.0.1:5000`.
2. Em outro terminal, dentro desta pasta:

```bash
python3 -m http.server 8000
```

3. Abra http://127.0.0.1:8000 no navegador.

Abra pelo endereço acima, e não clicando duas vezes no `index.html`. A API só aceita chamadas vindas de `http://127.0.0.1:8000` ou `http://localhost:8000`.

## Como conversa com a API

O `script.js` usa duas rotas:

- `GET /api/health`: mostra qual modelo está em uso e a acurácia dele;
- `POST /api/predict`: envia os dados do imóvel e recebe a faixa e o intervalo de aluguel.

O endereço da API fica na constante `API_URL`, no topo do `script.js`.

## Segurança

- A página tem uma `Content-Security-Policy` que só deixa carregar arquivos dela mesma e conversar com a API.
- O resultado é escrito com `textContent`, então nada que venha da API é interpretado como HTML.
- A validação de verdade é feita na API. Os limites do formulário só ajudam quem está digitando.
