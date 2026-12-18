# Caderno PC-TO

Caderno de estudos para o concurso da Polícia Civil do Tocantins, cargo Oficial Investigador de Polícia (banca Cebraspe). Site estático: HTML, CSS e JavaScript.

Abra `index.html` direto no navegador (funciona offline) ou use a versão publicada no GitHub Pages.

## Ajustado ao edital

Ajustado em 18/12/2026 ao Edital nº 1 – PCTO, de 17/12/2026 (Cebraspe): Oficial Investigador, 323 vagas, prova objetiva com 80 questões de múltipla escolha (A a E, 1 ponto cada, sem desconto por erro, eliminado com menos de 40 pontos) e redação de até 15 linhas, as duas em 25/4/2027.

- 12 matérias na distribuição do edital, 142 tópicos e 2538 questões no banco (1297 de A a E no estilo das provas recentes do Cebraspe e 1241 itens de certo ou errado para treino). Cada tópico tem aula, pegadinhas e mapa mental.
- 3 simulados fixos de 80 questões, na ordem e na quantidade de cada matéria da prova, com gabarito comentado.
- Criminologia e Medicina Legal saíram (o edital não cobra). As leis penais especiais foram para Direito Penal, e Informática ganhou os tópicos de investigação digital.
- Onde a fonte não foi conferida em texto oficial, a questão avisa, e a aula marca "(conferir)".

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
