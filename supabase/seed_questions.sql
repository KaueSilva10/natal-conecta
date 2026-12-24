-- ============================================================================
-- NATAL CONECTA - 70 Perguntas do Quiz Bíblico Natalino
-- ============================================================================
-- Cada partida sorteia automaticamente 13 perguntas deste banco!
-- O Administrador também pode cadastrar novas perguntas ou editar pelo painel.
-- ============================================================================

insert into public.quiz_questions
  (question, option_a, option_b, option_c, option_d, correct_option, category, difficulty, biblical_reference, explanation)
values
  -- 1 a 10: Anunciação e Maria
  (
    'Qual foi o anjo enviado por Deus para anunciar a Maria que ela seria a mãe de Jesus?',
    'Arcanjo Miguel', 'Arcanjo Gabriel', 'Arcanjo Rafael', 'Anjo Uriel',
    'B', 'Maria', 'facil', 'Lucas 1:26-27',
    'O anjo Gabriel foi enviado por Deus a uma cidade da Galileia chamada Nazaré.'
  ),
  (
    'Em qual cidade vivia Maria quando recebeu a visita do anjo Gabriel?',
    'Belém', 'Jerusalém', 'Nazaré', 'Cafarnaum',
    'C', 'Maria', 'facil', 'Lucas 1:26',
    'Maria vivia em Nazaré, na região da Galileia, antes de viajar para Belém.'
  ),
  (
    'Qual foi a resposta de Maria ao anjo Gabriel após ouvir o anúncio do nascimento de Jesus?',
    'Não sou digna disso', 'Eis aqui a serva do Senhor; cumpra-se em mim segundo a tua palavra', 'Deixe-me perguntar a José primeiro', 'Por que eu entre tantas mulheres?',
    'B', 'Maria', 'facil', 'Lucas 1:38',
    'Maria respondeu com fé e entrega total: "Eis aqui a serva do Senhor".'
  ),
  (
    'Quem era a parenta de Maria que também estava grávida milagrosamente na velhice?',
    'Ana', 'Isabel', 'Marta', 'Raquel',
    'B', 'Maria', 'facil', 'Lucas 1:36',
    'Isabel, esposa do sacerdote Zacarias, estava no sexto mês de gestação de João Batista.'
  ),
  (
    'O que aconteceu no ventre de Isabel quando ela ouviu a saudação de Maria?',
    'Nada de especial', 'A criança saltou de alegria', 'Isabel adormeceu em visão', 'O bebê chorou',
    'B', 'Maria', 'facil', 'Lucas 1:41',
    'Ao ouvir a saudação de Maria, João Batista saltou de alegria no ventre de Isabel.'
  ),
  (
    'Como ficou conhecido o cântico de louvor entoado por Maria na casa de Isabel?',
    'Benedictus', 'Magnificat', 'Nunc Dimittis', 'Gloria in Excelsis',
    'B', 'Maria', 'media', 'Lucas 1:46-55',
    'O cântico começa com "A minha alma engrandece ao Senhor" — em latim, Magnificat.'
  ),
  (
    'Quanto tempo Maria permaneceu na casa de sua parenta Isabel antes de voltar para casa?',
    'Cerca de uma semana', 'Cerca de um mês', 'Cerca de três meses', 'Cerca de seis meses',
    'C', 'Maria', 'media', 'Lucas 1:56',
    'Maria ficou com Isabel cerca de três meses, provavelmente até perto do nascimento de João Batista.'
  ),
  (
    'Qual profeta do Antigo Testamento escreveu que "a virgem conceberá e dará à luz um filho"?',
    'Jeremias', 'Isaías', 'Ezequiel', 'Daniel',
    'B', 'Profecias', 'media', 'Isaías 7:14',
    'Isaías profetizou séculos antes o nascimento virginal e o nome Emanuel.'
  ),
  (
    'O que significa o nome "Emanuel", anunciado pelo profeta Isaías e citado em Mateus?',
    'Deus é amor', 'Deus salva', 'Deus conosco', 'Luz do mundo',
    'C', 'Jesus', 'facil', 'Mateus 1:23',
    'Emanuel, traduzido do hebraico, significa "Deus conosco".'
  ),
  (
    'O que significa o nome "Jesus" (Yeshua), explicado pelo anjo a José?',
    'Rei eterno', 'O Senhor salva', 'Príncipe da Paz', 'Estrela da Manhã',
    'B', 'Jesus', 'media', 'Mateus 1:21',
    'O anjo disse: "Lhe porás o nome de Jesus, porque ele salvará o seu povo dos seus pecados."'
  ),

  -- 11 a 20: São José
  (
    'Qual era a profissão de São José, pai adotivo de Jesus?',
    'Pescador', 'Pastor de ovelhas', 'Carpinteiro', 'Cobrador de impostos',
    'C', 'São José', 'facil', 'Mateus 13:55',
    'José era carpinteiro (artesão) e ensinou o ofício a Jesus em Nazaré.'
  ),
  (
    'De qual grande rei de Israel São José era descendente?',
    'Rei Saul', 'Rei Davi', 'Rei Josias', 'Rei Acabe',
    'B', 'São José', 'facil', 'Lucas 2:4',
    'José pertencia à casa e à linhagem do rei Davi, por isso precisou ir até Belém.'
  ),
  (
    'Como Deus falou com José para dizer que não tivesse medo de receber Maria como esposa?',
    'Por meio de uma sarça ardente', 'Por meio de um anjo em sonho', 'Através de um profeta no templo', 'Por uma voz no trovão',
    'B', 'São José', 'facil', 'Mateus 1:20',
    'Um anjo do Senhor apareceu a José em sonho revelando que o menino fora gerado pelo Espírito Santo.'
  ),
  (
    'Antes do aviso do anjo, qual era a intenção de José ao saber da gravidez de Maria?',
    'Denunciá-la em praça pública', 'Deixá-la secretamente, sem expô-la', 'Fugir para o Egito sozinho', 'Pedir conselho a Herodes',
    'B', 'São José', 'media', 'Mateus 1:19',
    'Sendo José um homem justo e não querendo difamá-la, resolveu deixá-la em segredo.'
  ),
  (
    'Quem era o pai de São José segundo o Evangelho de Mateus?',
    'Zacarias', 'Jacó', 'Simeão', 'Joaquim',
    'B', 'São José', 'dificil', 'Mateus 1:16',
    'Na genealogia de Mateus 1:16, consta que Jacó gerou José, marido de Maria.'
  ),
  (
    'Para qual país o anjo ordenou em sonho que José fugisse com Maria e o Menino Jesus?',
    'Síria', 'Babilônia', 'Egito', 'Grécia',
    'C', 'São José', 'facil', 'Mateus 2:13',
    'José levantou-se de noite, tomou o menino e sua mãe, e partiu para o Egito.'
  ),
  (
    'Por que José precisou fugir com a Sagrada Família para o Egito?',
    'Por causa de uma grande fome em Belém', 'Porque o rei Herodes queria matar o Menino Jesus', 'Por ordem do imperador romano', 'Para visitar parentes de Maria',
    'B', 'São José', 'facil', 'Mateus 2:13',
    'Herodes procurou o menino para matá-lo, mas Deus avisou José em sonho.'
  ),
  (
    'Quantas vezes a Bíblia relata um anjo aparecendo em sonho especificamente a José na infância de Jesus?',
    'Uma vez', 'Duas vezes', 'Três vezes', 'Quatro vezes',
    'D', 'São José', 'dificil', 'Mateus 1:20; 2:13; 2:19; 2:22',
    'Foram 4 avisos em sonho: receber Maria, fugir ao Egito, voltar do Egito e ir para a Galileia.'
  ),
  (
    'Ao voltar do Egito, por que José decidiu morar em Nazaré em vez de ficar na Judeia?',
    'Porque Nazaré ficava na beira do mar', 'Porque temeu Arquelau, filho de Herodes, que reinava na Judeia', 'Porque Belém havia sido destruída', 'Porque perdeu sua oficina em Belém',
    'B', 'São José', 'dificil', 'Mateus 2:22-23',
    'Ouvindo que Arquelau reinava na Judeia no lugar de seu pai Herodes, foi avisado em sonho e retirou-se para a Galileia.'
  ),
  (
    'Qual palavra a Bíblia usa em Mateus 1:19 para descrever o caráter de São José?',
    'Guerreiro', 'Justo', 'Sábio', 'Rico',
    'B', 'São José', 'facil', 'Mateus 1:19',
    'A Escritura descreve José como um homem justo, fiel e obediente a Deus.'
  ),

  -- 21 a 32: O Nascimento em Belém e o Censo
  (
    'Em qual cidade Jesus nasceu?',
    'Nazaré', 'Jerusalém', 'Belém', 'Jericó',
    'C', 'Belém e Viagem', 'facil', 'Lucas 2:4-7',
    'Jesus nasceu em Belém da Judeia, cumprindo a profecia de Miqueias.'
  ),
  (
    'Qual imperador romano decretou o recenseamento que levou José e Maria até Belém?',
    'Nero', 'Júlio César', 'César Augusto', 'Tibério',
    'C', 'Belém e Viagem', 'media', 'Lucas 2:1',
    'Naqueles dias saiu um decreto de César Augusto ordenando o recenseamento de todo o império.'
  ),
  (
    'Quem era o governador da Síria na época desse recenseamento?',
    'Pôncio Pilatos', 'Quirino', 'Félix', 'Festo',
    'B', 'Belém e Viagem', 'dificil', 'Lucas 2:2',
    'Lucas registra historicamente que este primeiro recenseamento ocorreu quando Quirino governava a Síria.'
  ),
  (
    'Onde Maria deitou o Menino Jesus logo após o nascimento?',
    'Em um berço de cedro', 'Em uma manjedoura', 'Em um tapete persa', 'Em um cesto de vime',
    'B', 'Jesus', 'facil', 'Lucas 2:7',
    'Maria o enfaixou e o deitou em uma manjedoura, pois não havia lugar para eles na hospedaria.'
  ),
  (
    'O que era exatamente uma "manjedoura" na época de Jesus?',
    'Uma tenda de viagem', 'O cocho onde se colocava alimento para os animais', 'Um tipo de carroça puxada por bois', 'Uma cama de palha dos pastores',
    'B', 'Belém e Viagem', 'facil', 'Lucas 2:7',
    'A manjedoura era o recipiente/cocho de pedra ou madeira usado para alimentar animais.'
  ),
  (
    'Por que Jesus foi colocado em uma manjedoura?',
    'Porque José gostava de animais', 'Porque não havia lugar para eles na hospedaria', 'Porque era costume real', 'Porque estava nevando forte',
    'B', 'Belém e Viagem', 'facil', 'Lucas 2:7',
    'Belém estava lotada por causa do censo, e não havia vaga na hospedaria.'
  ),
  (
    'O que significa o nome "Belém" (Beit Lechem) em hebraico?',
    'Cidade da Paz', 'Casa do Pão', 'Terra Prometida', 'Monte Santo',
    'B', 'Belém e Viagem', 'media', 'Miqueias 5:2 / João 6:35',
    'Belém significa "Casa do Pão" — um símbolo lindo, pois Jesus é o Pão da Vida!'
  ),
  (
    'Qual profeta do Antigo Testamento predisse que o Messias nasceria em Belém?',
    'Amós', 'Miqueias', 'Jonas', 'Habacuque',
    'B', 'Profecias', 'media', 'Miqueias 5:2',
    'Miqueias 5:2 diz: "E tu, Belém Efrata... de ti me sairá o que há de reinar em Israel."'
  ),
  (
    'Qual era a distância aproximada da viagem de Nazaré até Belém que José e Maria percorreram?',
    'Cerca de 15 km', 'Cerca de 40 km', 'Cerca de 140 km', 'Cerca de 500 km',
    'C', 'Belém e Viagem', 'dificil', 'Lucas 2:4',
    'O trajeto montanhoso entre Nazaré (Galileia) e Belém (Judeia) tinha entre 130 e 150 km.'
  ),
  (
    'A Bíblia diz explicitamente que Maria foi para Belém montada em um jumentinho?',
    'Sim, em Lucas 2:4', 'Sim, em Mateus 1:25', 'Não, a Bíblia não menciona o meio de transporte', 'Sim, menciona dois camelos',
    'C', 'Belém e Viagem', 'media', 'Lucas 2:4-5',
    'O jumentinho faz parte da tradição cristã popular, mas os Evangelhos não citam o animal da viagem.'
  ),
  (
    'Quais dos quatro Evangelhos narram a história do nascimento de Jesus?',
    'Todos os quatro', 'Apenas Mateus e Lucas', 'Apenas Marcos e João', 'Apenas Lucas e João',
    'B', 'História do Natal', 'media', 'Mateus 1-2; Lucas 1-2',
    'Mateus foca em José e nos Magos; Lucas foca em Maria, na manjedoura e nos pastores.'
  ),
  (
    'Com o que Maria envolveu o recém-nascido Jesus antes de deitá-lo na manjedoura?',
    'Um manto púrpura', 'Pele de cordeiro', 'Faixas de pano', 'Linho dourado',
    'C', 'Jesus', 'facil', 'Lucas 2:7',
    'Lucas conta que ela o envolveu em faixas (panos) — esse foi inclusive o sinal dado aos pastores.'
  ),

  -- 33 a 42: Os Pastores e os Anjos
  (
    'Quem foram as primeiras pessoas a receberem dos anjos o anúncio do nascimento de Jesus?',
    'Os sacerdotes do Templo', 'Os Reis Magos', 'Os pastores nos campos', 'Os soldados romanos',
    'C', 'Pastores e Anjos', 'facil', 'Lucas 2:8-11',
    'Pastores vigiavam seus rebanhos durante a noite nos campos próximos a Belém.'
  ),
  (
    'Em que período do dia o anjo do Senhor apareceu aos pastores?',
    'Ao meio-dia', 'De madrugada, após o nascer do sol', 'Durante a noite', 'No pôr do sol',
    'C', 'Pastores e Anjos', 'facil', 'Lucas 2:8',
    'Eles guardavam seus rebanhos durante as vigílias da noite quando a glória do Senhor os envolveu.'
  ),
  (
    'Qual foi a primeira reação dos pastores ao verem o anjo e a glória do Senhor?',
    'Começaram a cantar', 'Ficaram tomados de grande temor (medo)', 'Correram para o templo', 'Caíram em sono profundo',
    'B', 'Pastores e Anjos', 'facil', 'Lucas 2:9-10',
    'Eles ficaram muito assustados, mas o anjo logo disse: "Não temais!"'
  ),
  (
    'Qual foi o cântico da multidão de anjos que apareceu no céu aos pastores?',
    'Santo, Santo, Santo é o Senhor', 'Glória a Deus nas alturas, e paz na terra aos homens de boa vontade', 'Aleluia, o Rei chegou', 'Hosana nas alturas',
    'B', 'Pastores e Anjos', 'facil', 'Lucas 2:14',
    'Uma multidão da milícia celestial louvou a Deus anunciando glória nas alturas e paz na terra.'
  ),
  (
    'Qual sinal o anjo deu aos pastores para reconhecerem o Salvador em Belém?',
    'Uma coroa brilhante na cabeça', 'Um menino envolto em faixas e deitado numa manjedoura', 'Uma casa cercada de guardas', 'Um bebê chorando no templo',
    'B', 'Pastores e Anjos', 'facil', 'Lucas 2:12',
    'O sinal era a humildade: "Encontrareis uma criança envolta em panos e deitada numa manjedoura."'
  ),
  (
    'O que os pastores fizeram depois de visitar Jesus, Maria e José?',
    'Guardaram segredo de todos', 'Divulgaram o que lhes fora dito e voltaram glorificando a Deus', 'Viajaram com os Magos', 'Mudaram-se para Nazaré',
    'B', 'Pastores e Anjos', 'media', 'Lucas 2:17-20',
    'Eles contaram a todos a boa notícia e voltaram louvando a Deus por tudo que viram e ouviram.'
  ),
  (
    'Como o anjo descreveu o Menino nascido em Belém ao falar com os pastores?',
    'Um grande profeta e guerreiro', 'O Salvador, que é Cristo, o Senhor', 'O novo governador da Judeia', 'O mestre da lei',
    'B', 'Pastores e Anjos', 'media', 'Lucas 2:11',
    'Lucas 2:11 proclama três títulos grandiosos: Salvador, Cristo (Messias) e Senhor.'
  ),
  (
    'O que Maria fazia com todas as palavras e acontecimentos relatados pelos pastores?',
    'Escreveu um pergaminho', 'Guardava todas essas coisas, meditando-as em seu coração', 'Contou ao rei Herodes', 'Mandou uma carta a Nazaré',
    'B', 'Maria', 'media', 'Lucas 2:19',
    'Lucas destaca a postura contemplativa de Maria: guardava e meditava tudo em seu coração.'
  ),
  (
    'Em que região ficavam os campos onde os pastores estavam na noite do nascimento?',
    'Na Galileia', 'Na Samaria', 'Nos arredores de Belém, na Judeia', 'No deserto do Sinai',
    'C', 'Pastores e Anjos', 'facil', 'Lucas 2:8',
    'Havia pastores naquela mesma região de Belém, vigiando os rebanhos à noite.'
  ),
  (
    'Segundo a Bíblia, os anjos "cantaram" ou "disseram/louvaram" aos pastores?',
    'Tocaram harpas de ouro', 'O texto diz que "louvavam a Deus, dizendo"', 'Tocaram trombetas de prata', 'Falaram em silêncio',
    'B', 'Pastores e Anjos', 'dificil', 'Lucas 2:13-14',
    'O texto de Lucas 2:13 usa "louvando a Deus e dizendo", embora a tradição associe ao canto celestial.'
  ),

  -- 43 a 54: Os Magos do Oriente, a Estrela e Herodes
  (
    'De qual direção vieram os Magos (sábios) para adorar o Menino Jesus?',
    'Do Ocidente', 'Do Oriente', 'Do Norte', 'Do Sul',
    'B', 'Reis Magos', 'facil', 'Mateus 2:1',
    'Mateus relata que magos vieram do Oriente até Jerusalém perguntando pelo rei recém-nascido.'
  ),
  (
    'O que guiou os Magos do Oriente até encontrarem Jesus?',
    'Um mapa antigo', 'Uma estrela', 'Uma nuvem de fogo', 'Um pássaro branco',
    'B', 'Reis Magos', 'facil', 'Mateus 2:2 e 2:9',
    'Eles disseram: "Vimos a sua estrela no Oriente e viemos adorá-lo."'
  ),
  (
    'Quais foram os três presentes que os Magos ofereceram ao Menino Jesus?',
    'Ouro, prata e bronze', 'Ouro, incenso e mirra', 'Prata, azeite e trigo', 'Ouro, vinho e especiarias',
    'B', 'Reis Magos', 'facil', 'Mateus 2:11',
    'Ouro (realeza), incenso (divindade) e mirra (humanidade e sacrifício).'
  ),
  (
    'A Bíblia diz que eram exatamente TRÊS Magos?',
    'Sim, cita 3 homens', 'Não, a Bíblia menciona 3 presentes, mas não diz quantos Magos eram', 'Sim, diz que eram 12 sábios', 'Sim, cita apenas 2 reis',
    'B', 'Reis Magos', 'media', 'Mateus 2:1-11',
    'A tradição fala em três por causa dos três presentes, mas o Evangelho não informa o número exato!'
  ),
  (
    'A Bíblia menciona os nomes tradicionais Baltazar, Gaspar e Belchior?',
    'Sim, em Mateus 2:5', 'Sim, em Lucas 2:20', 'Não, esses nomes vieram da tradição cristã posterior', 'Apenas o nome Gaspar aparece',
    'C', 'Reis Magos', 'media', 'Mateus 2:1-12',
    'Os nomes Belchior, Gaspar e Baltazar surgiram séculos depois na tradição cristã.'
  ),
  (
    'Onde os Magos encontraram Jesus e Maria quando chegaram com seus presentes?',
    'Dentro de uma casa', 'Ainda na manjedoura', 'No templo de Jerusalém', 'Na beira do rio Jordão',
    'A', 'Reis Magos', 'media', 'Mateus 2:11',
    'Mateus 2:11 diz: "Entrando na casa, viram o menino com Maria, sua mãe." Eles chegaram algum tempo depois!'
  ),
  (
    'Para qual cidade os Magos foram PRIMEIRO perguntar onde havia nascido o Rei dos Judeus?',
    'Nazaré', 'Belém', 'Jerusalém', 'Damasco',
    'C', 'Reis Magos', 'media', 'Mateus 2:1-2',
    'Eles foram primeiro à capital, Jerusalém, onde estava o palácio do rei Herodes.'
  ),
  (
    'Quem era o rei da Judeia que ficou perturbado ao saber do nascimento de Jesus?',
    'Herodes, o Grande', 'Davi', 'Salomão', 'Nabucodonosor',
    'A', 'Reis Magos', 'facil', 'Mateus 2:1-3',
    'O rei Herodes e toda Jerusalém ficaram perturbados com a notícia do novo rei.'
  ),
  (
    'A quem Herodes consultou para descobrir em qual cidade o Cristo deveria nascer?',
    'Aos soldados romanos', 'Aos chefes dos sacerdotes e escribas do povo', 'Aos pastores de Belém', 'A São José',
    'B', 'Reis Magos', 'media', 'Mateus 2:4-5',
    'Os sacerdotes e escribas citaram a profecia de Miqueias apontando Belém da Judeia.'
  ),
  (
    'Como os Magos souberam que não deveriam voltar para avisar o rei Herodes?',
    'Por uma carta de José', 'Por um aviso divino em sonho', 'Porque a estrela apagou', 'Por um mensageiro dos pastores',
    'B', 'Reis Magos', 'facil', 'Mateus 2:12',
    'Avisados em sonho para não voltarem a Herodes, retornaram à sua terra por outro caminho.'
  ),
  (
    'Na simbologia cristã dos presentes dos Magos, o que a MIRRA representava?',
    'A riqueza terrena', 'A realeza eterna', 'A humanidade e o sofrimento/sepultamento de Jesus', 'A sabedoria de Salomão',
    'C', 'Reis Magos', 'dificil', 'Mateus 2:11 / João 19:39',
    'A mirra era uma resina aromática usada em unções e sepultamentos, prefigurando a entrega de Cristo.'
  ),
  (
    'Qual presente dos Magos simboliza tradicionalmente a DIVINDADE e o sacerdócio de Jesus?',
    'Ouro', 'Incenso', 'Mirra', 'Bálsamo',
    'B', 'Reis Magos', 'media', 'Mateus 2:11',
    'O incenso era queimado no Templo em adoração a Deus, apontando para a divindade de Jesus.'
  ),

  -- 55 a 63: Apresentação no Templo, Simeão, Ana e João Batista
  (
    'Com quantos dias de vida o Menino Jesus foi circuncidado e recebeu oficialmente o seu nome?',
    'No 3º dia', 'No 7º dia', 'No 8º dia', 'No 40º dia',
    'C', 'Jesus', 'media', 'Lucas 2:21',
    'Conforme a lei de Moisés, ao oitavo dia o menino foi circuncidado e chamado Jesus.'
  ),
  (
    'Qual sacrifício de oferta José e Maria levaram ao Templo ao apresentar o Menino Jesus?',
    'Um cordeiro de um ano', 'Um par de rolas ou dois pombinhos', 'Um bezerro', 'Dez moedas de ouro',
    'B', 'Belém e Viagem', 'dificil', 'Lucas 2:24',
    'A oferta de duas rolas ou pombinhos era prevista na Lei (Levítico 12:8) para famílias humildes.'
  ),
  (
    'Quem era o homem justo e piedoso que tomou o Menino Jesus nos braços no Templo?',
    'Zacarias', 'Simeão', 'Nicodemos', 'Gamaliel',
    'B', 'História do Natal', 'media', 'Lucas 2:25-28',
    'O Espírito Santo havia revelado a Simeão que ele não morreria antes de ver o Cristo do Senhor.'
  ),
  (
    'Quem era a profetisa idosa de 84 anos que louvou a Deus ao ver o Menino Jesus no Templo?',
    'Débora', 'Ana', 'Miriã', 'Ester',
    'B', 'História do Natal', 'media', 'Lucas 2:36-38',
    'Ana, filha de Fanuel, não deixava o Templo e passou a falar do menino a todos que esperavam a redenção.'
  ),
  (
    'O que Simeão profetizou especificamente para Maria sobre o futuro?',
    'Que ela seria rainha em Jerusalém', 'Que uma espada traspassaria a sua própria alma', 'Que ela viveria no Egito', 'Que ela escreveria um livro',
    'B', 'Maria', 'dificil', 'Lucas 2:35',
    'Simeão anunciou tanto a glória de Cristo quanto a dor que Maria enfrentaria aos pés da cruz.'
  ),
  (
    'Quem era o pai de João Batista, que ficou mudo temporariamente por duvidar do anjo Gabriel?',
    'Simeão', 'Zacarias', 'José', 'Eli',
    'B', 'História do Natal', 'media', 'Lucas 1:18-20',
    'Zacarias era sacerdote e recuperou a fala somente quando confirmou que o nome do filho seria João.'
  ),
  (
    'Quantos meses João Batista era mais velho do que Jesus?',
    '1 mês', '3 meses', '6 meses', '12 meses',
    'C', 'História do Natal', 'facil', 'Lucas 1:26 e 1:36',
    'Quando Gabriel visitou Maria, Isabel já estava no sexto mês de gestação de João Batista.'
  ),
  (
    'Em que cidade o Menino Jesus cresceu, fortalecendo-se e enchendo-se de sabedoria?',
    'Belém', 'Nazaré', 'Jerusalém', 'Betânia',
    'B', 'Jesus', 'facil', 'Lucas 2:39-40',
    'Depois de cumprir tudo segundo a Lei, voltaram para a Galileia, para a sua cidade de Nazaré.'
  ),
  (
    'A qual tribo de Israel pertenciam o rei Davi e São José?',
    'Tribo de Levi', 'Tribo de Benjamim', 'Tribo de Judá', 'Tribo de Rúben',
    'C', 'Profecias', 'media', 'Hebreus 7:14 / Mateus 1',
    'Jesus nasceu da tribo de Judá, cumprindo a profecia do "Leão da Tribo de Judá".'
  ),

  -- 64 a 70: Profecias, Genealogia e Curiosidades Bíblicas do Natal
  (
    'Qual versículo famoso de Isaías chama o menino que nasceria de "Maravilhoso Conselheiro, Deus Forte, Pai da Eternidade, Príncipe da Paz"?',
    'Isaías 1:1', 'Isaías 9:6', 'Isaías 40:3', 'Isaías 60:1',
    'B', 'Profecias', 'media', 'Isaías 9:6',
    'Isaías 9:6 é uma das profecias messiânicas mais celebradas no Natal em todo o mundo.'
  ),
  (
    'No Evangelho de João, como o nascimento/encarnação de Jesus é descrito poeticamente?',
    'O Verbo se fez carne e habitou entre nós', 'Um anjo desceu das nuvens', 'A estrela virou homem', 'O rei chegou em um cavalo branco',
    'A', 'Jesus', 'facil', 'João 1:14',
    'João 1:14 resume o mistério do Natal: "E o Verbo se fez carne e habitou entre nós, cheio de graça e de verdade."'
  ),
  (
    'A Bíblia informa a data exata (25 de dezembro) em que Jesus nasceu?',
    'Sim, em Lucas 2:1', 'Sim, em Mateus 2:1', 'Não, a Bíblia não menciona o dia nem o mês exato', 'Sim, no livro de Atos',
    'C', 'História do Natal', 'facil', 'Lucas 2',
    'A Bíblia não registra a data exata; 25 de dezembro foi escolhido pela Igreja para celebrar a luz de Cristo.'
  ),
  (
    'Qual profecia de Oséias Mateus cita ao narrar a volta de José, Maria e Jesus do Egito?',
    'Do Egito chamei o meu Filho', 'O deserto florescerá', 'A paz reinará em Sião', 'Eis que envio o meu mensageiro',
    'A', 'Profecias', 'dificil', 'Mateus 2:15 / Oséias 11:1',
    'Mateus 2:15 conecta a saída do Egito à profecia de Oséias: "Do Egito chamei o meu Filho."'
  ),
  (
    'Em Números 24:17, Balaão profetizou qual símbolo celeste associado ao Messias vindo de Jacó?',
    'Uma lua cheia', 'Uma estrela procederá de Jacó', 'Um eclipse solar', 'Um arco-íris eterno',
    'B', 'Profecias', 'dificil', 'Números 24:17',
    '"Uma estrela procederá de Jacó, e um cetro subirá de Israel" — profecia ligada à Estrela de Belém.'
  ),
  (
    'De qual grande patriarca, pai da fé, Mateus começa a genealogia de Jesus?',
    'Noé', 'Abraão', 'Moisés', 'Adão',
    'B', 'Profecias', 'media', 'Mateus 1:1-2',
    'Mateus 1:1 inicia com "Livro da genealogia de Jesus Cristo, filho de Davi, filho de Abraão".'
  ),
  (
    'Segundo Gálatas 4:4, em que momento Deus enviou seu Filho, nascido de mulher?',
    'No início dos tempos', 'Na plenitude dos tempos', 'No final do império grego', 'No dia de Pentecostes',
    'B', 'História do Natal', 'media', 'Gálatas 4:4',
    'Paulo escreve: "Mas, vindo a plenitude dos tempos, Deus enviou seu Filho, nascido de mulher."'
  );
