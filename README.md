# Caderno PC-TO

Caderno de estudos para o concurso da Polícia Civil do Tocantins, cargo Oficial Investigador de Polícia (banca Cebraspe). Site estático: HTML, CSS e JavaScript.

Abra `index.html` direto no navegador (funciona offline) ou use a versão publicada no GitHub Pages.

## Provisório até o edital sair

Montado em 18/12/2026, antes do edital novo. A base é o último concurso (Edital 002/01-2014, Agente e Escrivão: 80 questões, 40 de conhecimentos básicos e 40 específicas) e o que já se sabe de 2026: banca Cebraspe, cargo de Oficial Investigador criado pela Lei estadual 4.653/2025, prova objetiva com 80 questões e redação.

- 15 matérias, 132 tópicos e 1726 questões no banco (itens de certo ou errado no estilo Cebraspe e questões de 5 alternativas), cada tópico com aula, pegadinhas de provas anteriores e mapa mental. As matérias seguem o padrão das provas de investigador do Cebraspe (a PC-MA 2026 é o modelo mais próximo), com Raciocínio Lógico, Contabilidade, Estatística, Criminologia e Medicina Legal além das de 2014.
- 4 simulados fixos (400 questões): dois de certo ou errado (120 itens, erro anula acerto) e dois de múltipla escolha (80 questões), com gabarito comentado. Os textos de Português vêm com texto de apoio, como na prova.
- A aba Simulado explica como o Cebraspe cobra, com exemplos.
- O Estatuto cobrado em 2014 era a Lei 1.654/2006; hoje vale a Lei 3.461/2019, e o caderno usa ela.
- Onde a fonte não foi conferida em texto oficial, a questão avisa, e a aula marca "(conferir)".
- Quando o edital sair: ajustar `dados/edital.js` (matérias, pesos e plano) e trocar `PROVA=null` pela data em `js/app.js`.

## Mapas mentais

A aba **Mapas** tem um mapa mental por matéria, feito a partir das aulas do caderno: cada tópico vira um ramo com o essencial e o ponto-chave, e tocar no nome do tópico abre a aula. Os dados ficam em `dados/mapas.js` e o desenho em `js/mapas.js` (só HTML e CSS, sem biblioteca). `mapas-mentais.pdf` é a versão para imprimir em A4.

## Tela acesa

O botão **Tela acesa** no cabeçalho impede que o iPad ou o celular apague e bloqueie a tela sozinho enquanto o caderno está aberto (vem ligado). A tela só bloqueia quando você aperta o botão de bloquear do aparelho, sai do caderno ou desliga a opção. A escolha fica salva só no aparelho. Usa a Screen Wake Lock API e, onde ela não funciona (app na tela de início antes do iOS 18.4, arquivo aberto direto no aparelho), um vídeo mudo e invisível em repetição (`js/telaacesa.js`). O Safari só liga depois do primeiro toque na página.

## Progresso online (Supabase)

Com `js/config.js` vazio, o caderno salva só no aparelho (localStorage). Preenchido, aparece o botão **☁ Entrar** no topo: com e-mail e senha, o progresso é salvo na nuvem e somado entre aparelhos. O aparelho continua guardando uma cópia, então funciona sem internet e sincroniza quando a conexão volta.

1. No Supabase, abra **SQL Editor**, cole o conteúdo de `supabase/progresso.sql` e rode (uma vez só; serve para os três cadernos; se a tabela já existia, rodar de novo só acrescenta o caderno-pcto).
2. Em **Project Settings > API Keys**, copie a **Publishable key** (ou a `anon` key, na aba de chaves antigas). O endereço do projeto (`https://xxxx.supabase.co`) aparece no botão **Connect**, no topo do painel, ou em **Project Settings > Data API**.
3. No GitHub, edite `js/config.js` e cole o endereço em `url` e a chave em `chave`. Nunca use a secret key nem a `service_role`.
4. Em **Authentication > URL Configuration**: Site URL `https://lpsadm0-sys.github.io/Caderno-pcto/` e, em Redirect URLs, adicione `https://lpsadm0-sys.github.io/**`. Assim os links de confirmação e de senha nova voltam para o caderno.

O código da sincronização está em `js/nuvem.js`. Cada conta grava uma linha por caderno na tabela `progresso`, e só o dono lê e grava a própria linha.
