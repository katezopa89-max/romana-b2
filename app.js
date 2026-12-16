const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const months=[
["Месяц 1 · Пуффендуй · A0–A1","Алфавит, произношение, приветствия, знакомство, числа, род, артикли, местоимения, a fi."],
["Месяц 2 · Пуффендуй → Когтевран","Семья, дом, город, покупки, еда, время, настоящее время, вопросы и предлоги."],
["Месяц 3 · Когтевран · A1–A2","Прошедшее время Perfectul compus, будущее, поездки, здоровье и бытовые диалоги."],
["Месяц 4 · Когтевран","Сложные предложения, сравнения, союзы, рассказы о прошлом, длинные тексты."],
["Месяц 5 · Гриффиндор · A2–B1","Аргументация, общество, образование, работа, культура, экология и связная речь."],
["Месяц 6 · Гриффиндор → Слизерин","Subjunctiv, Condițional, сложные тексты, естественное аудирование и эссе."],
["Месяц 7 · Слизерин · B1–B2","Пять экзаменационных навыков, письма, аргументированные ответы, устные выступления."],
["Месяц 8 · Кубок факультетов · B2","Полные пробники, работа над ошибками, повторение и тренировка тайминга."]
];
let state=JSON.parse(localStorage.getItem("romanaB2")||'{"completed":[],"best":null,"streak":0}');
function save(){localStorage.setItem("romanaB2",JSON.stringify(state));renderStats()}
function renderStats(){let n=state.completed.length;$("#doneCount").textContent=n;$("#bestScore").textContent=state.best===null?"—":state.best+"%";let p=Math.round(n/240*100);$("#progressText").textContent=p+"%";$("#progressBar").style.width=p+"%";$("#streak").textContent=state.streak||0}
function switchTab(name){$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));$$(".panel").forEach(p=>p.classList.toggle("active",p.id===name))}
$$(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
$("#months").innerHTML=months.map((m,i)=>`<button class="month ${i===0?"current":""}" data-month="${i}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join("");
$(".month").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.month;if(i===0){switchTab("course");$("#lessonLibrary").scrollIntoView({behavior:"smooth",block:"start"});}else alert(months[i][0]+"\n\nПлан блока: "+months[i][1]+"\n\nПодробные занятия будут добавляться последовательно.");}));

const dialog=$("#lessonDialog");
let activeLesson=null;
const lessons=[
{id:"lesson1",title:"Salut! Bună ziua!",subtitle:"Приветствия и первое знакомство",goal:"Научиться здороваться, прощаться и представляться.",vocab:[["Salut!","Привет!","салют"],["Bună ziua!","Добрый день!","буна зиуа"],["Bună dimineața!","Доброе утро!","буна диминяца"],["Bună seara!","Добрый вечер!","буна сяра"],["La revedere!","До свидания!","ла реведере"],["Mulțumesc!","Спасибо!","мулцумеск"],["Te rog.","Пожалуйста (просьба).","те рог"],["Mă numesc Ana.","Меня зовут Ана.","мэ нумеск ана"]],grammar:"В румынском приветствие зависит от ситуации. <b>Salut!</b> — неформально, <b>Bună ziua!</b> — вежливо. Чтобы представиться, используй конструкцию <b>Mă numesc…</b> (Меня зовут…) или <b>Sunt…</b> (Я…).",examples:[["Bună! Mă numesc Ana.","Привет! Меня зовут Ана."],["Bună ziua! Sunt studentă.","Добрый день! Я студентка."],["La revedere și mulțumesc!","До свидания и спасибо!"]],listen:`— Bună!\n— Bună ziua! Cum te numești?\n— Mă numesc Ana. Dar tu?\n— Eu sunt Mihai. Încântat!\n— Încântată!`,translation:`— Привет!\n— Добрый день! Как тебя зовут?\n— Меня зовут Ана. А тебя?\n— Я Михай. Очень приятно!\n— Мне тоже приятно!`,pron:"Кум тэ нумешть? · Мэ нумеск Ана · Ынкынтат(э)",questions:[["Как сказать «Добрый день»?",["Bună ziua!","La revedere!","Mulțumesc!"],0,"Bună ziua! — Добрый день."],["Что означает «Mă numesc Ana»?",["Я студентка","Меня зовут Ана","До свидания"],1,"Mă numesc Ana — Меня зовут Ана."]]},
{id:"lesson2",title:"Alfabetul românesc",subtitle:"Алфавит и особые буквы",goal:"Познакомиться с румынским алфавитом и научиться узнавать пять особых букв.",vocab:[["ă","звук, похожий на короткое «э/а»","э"],["â / î","особый центральный гласный","ы (приблизительно)"],["ș","ш","ш"],["ț","ц","ц"],["ce","че","че"],["ci","чи","чи"],["ge","дже","дже"],["gi","джи","джи"]],grammar:"В румынском 31 буква. Особенно важно различать <b>ș</b> (ш) и <b>ț</b> (ц). Буквы <b>ă, â, î</b> обозначают отдельные звуки. Не заменяй диакритические знаки: <b>ș</b> и <b>s</b> — разные буквы. Сочетания <b>ce/ci</b> обычно читаются как «че/чи», <b>ge/gi</b> — как «дже/джи».",examples:[["șase","шесть"],["țară","страна"],["în","в"],["ceai","чай"]],listen:`șase · școală · țară · cinci · ceai · George`,translation:`шесть · школа · страна · пять · чай · Джордже`,pron:"шасе · шкоалэ · цара · чинчь · чай · Джордже",questions:[["Какая буква передаёт звук «ш»?",["ț","ș","ă"],1,"Ș читается примерно как русское «ш»."],["Как читается сочетание «ci»?",["чи","ци","ки"],0,"Ci обычно читается как «чи»." ]]},
{id:"lesson3",title:"Eu, tu, el, ea",subtitle:"Личные местоимения и глагол a fi",goal:"Использовать местоимения и сказать, кто ты и кто другой человек.",vocab:[["eu","я","еу"],["tu","ты","ту"],["el","он","ел"],["ea","она","я"],["noi","мы","ной"],["voi","вы","вой"],["ei","они (муж./смеш.)","ей"],["ele","они (жен.)","эле"]],grammar:"Глагол <b>a fi</b> — «быть». Его формы в настоящем времени: <b>eu sunt</b> — я есть; <b>tu ești</b> — ты есть; <b>el/ea este</b> — он/она есть; <b>noi suntem</b> — мы есть; <b>voi sunteți</b> — вы есть; <b>ei/ele sunt</b> — они есть. Местоимение часто можно опустить, потому что форма глагола подсказывает лицо.",examples:[["Eu sunt Ana.","Я Ана."],["Tu ești student.","Ты студент."],["Ea este profesoară.","Она преподавательница."],["Noi suntem aici.","Мы здесь."]],listen:`— Cine ești?\n— Eu sunt Ana.\n— El este Mihai?\n— Da, el este Mihai.`,translation:`— Кто ты?\n— Я Ана.\n— Он Михай?\n— Да, это Михай.`,pron:"Чине ешть? · Еу сунт Ана · Ел есте Михай?",questions:[["Выбери форму: Tu ___ student.",["sunt","ești","suntem"],1,"С tu используется ești."],["Как переводится «noi suntem»?",["мы есть","они есть","вы есть"],0,"Noi suntem — мы есть."]]},
{id:"lesson4",title:"Cum te cheamă?",subtitle:"Как тебя зовут? Вопросы и ответы",goal:"Задавать простые вопросы о имени и самочувствии.",vocab:[["Cum?","Как?","кум"],["Cine?","Кто?","чине"],["Ce?","Что?","че"],["Unde?","Где?","унде"],["De unde?","Откуда?","де унде"],["bine","хорошо","бине"],["foarte bine","очень хорошо","фоарте бине"],["încântat(ă)","приятно познакомиться","ынкынтат(э)"]],grammar:"Вопросительное слово обычно стоит в начале: <b>Cum te cheamă?</b> — Как тебя зовут? <b>De unde ești?</b> — Откуда ты? <b>Ce faci?</b> — Как дела? В ответ можно сказать <b>Sunt din Rusia</b> — Я из России; <b>Sunt bine</b> — У меня всё хорошо.",examples:[["Cum te cheamă?","Как тебя зовут?"],["De unde ești?","Откуда ты?"],["Ce faci?","Как дела?"],["Sunt bine, mulțumesc.","Хорошо, спасибо."]],listen:`— Bună! Cum te cheamă?\n— Mă numesc Irina. De unde ești?\n— Sunt din Rusia. Dar tu?\n— Sunt din România.`,translation:`— Привет! Как тебя зовут?\n— Меня зовут Ирина. Откуда ты?\n— Я из России. А ты?\n— Я из Румынии.`,pron:"Кум тэ кямэ? · Де унде ешть? · Сунт дин Русия.",questions:[["«De unde ești?» означает…",["Как тебя зовут?","Откуда ты?","Где ты?"],1,"De unde ești? — Откуда ты?"],["Как сказать «У меня всё хорошо»?",["Sunt bine","Mă numesc","La revedere"],0,"Sunt bine — У меня всё хорошо."]]},
{id:"lesson5",title:"Numerele 0–20",subtitle:"Числа, возраст и телефон",goal:"Считать от 0 до 20 и сообщать возраст.",vocab:[["zero","ноль","зеро"],["unu / una","один / одна","уну / уна"],["doi / două","два / две","дой / доуэ"],["trei","три","трей"],["patru","четыре","патру"],["cinci","пять","чинчь"],["șase","шесть","шасе"],["șapte","семь","шапте"],["opt","восемь","опт"],["nouă","девять","ноуэ"],["zece","десять","зече"],["unsprezece","одиннадцать","унспрезече"],["douăzeci","двадцать","доуэзечь"]],grammar:"Форма числительного 1 и 2 зависит от рода существительного: <b>un băiat</b> — один мальчик, <b>o fată</b> — одна девочка; <b>doi băieți</b> — два мальчика, <b>două fete</b> — две девочки. Возраст выражается конструкцией <b>Am … ani</b> — мне … лет (буквально «имею … лет»).",examples:[["Am douăzeci de ani.","Мне двадцать лет."],["Am un frate.","У меня есть один брат."],["Am două surori.","У меня две сестры."]],listen:`— Câți ani ai?\n— Am nouăsprezece ani. Tu?\n— Am douăzeci de ani.`,translation:`— Сколько тебе лет?\n— Мне девятнадцать лет. А тебе?\n— Мне двадцать лет.`,pron:"Кыць ань ай? · Ам ноуэспрезече ань · Ам доуэзечь де ань.",questions:[["Как сказать «мне 20 лет»?",["Sunt douăzeci ani","Am douăzeci de ani","Este douăzeci"],1,"Возраст: Am + число + de ani."],["Какая форма «две»?",["doi","două","douăzeci"],1,"Două — форма женского рода."]]},
{id:"lesson6",title:"Țări și limbi",subtitle:"Страны, национальности и языки",goal:"Сказать, откуда ты и на каком языке говоришь.",vocab:[["țară","страна","цара"],["oraș","город","ораш"],["Rusia","Россия","Русия"],["România","Румыния","Ромыня"],["Republica Moldova","Республика Молдова","Република Молдова"],["limbă","язык","лимбэ"],["română","румынский язык","ромынэ"],["rusă","русский язык","русэ"],["vorbesc","я говорю","ворбеск"]],grammar:"Чтобы назвать происхождение, используй <b>Sunt din + страна</b>: Sunt din Rusia. Чтобы сказать, на каком языке говоришь: <b>Vorbesc + язык</b>: Vorbesc rusă. Для «я изучаю» используется <b>învăț</b>: Învăț limba română. Названия языков обычно пишутся со строчной буквы.",examples:[["Sunt din Rusia.","Я из России."],["Vorbesc rusă.","Я говорю по-русски."],["Învăț limba română.","Я изучаю румынский язык."]],listen:`— De unde ești?\n— Sunt din Rusia.\n— Ce limbi vorbești?\n— Vorbesc rusă și învăț română.`,translation:`— Откуда ты?\n— Я из России.\n— На каких языках ты говоришь?\n— Я говорю по-русски и изучаю румынский.`,pron:"Се лимбь ворбешть? · Ворбеск русэ ши ынвэц ромынэ.",questions:[["Как сказать «Я из России»?",["Sunt din Rusia","Vorbesc Rusia","Am Rusia"],0,"Sunt din Rusia — Я из России."],["«Vorbesc română» — это…",["Я изучаю румынский","Я говорю по-румынски","Я из Румынии"],1,"Vorbesc — говорю."]]},
{id:"lesson7",title:"Familia mea",subtitle:"Семья и притяжательные слова",goal:"Назвать членов семьи и коротко рассказать о близких.",vocab:[["familie","семья","фамилие"],["mamă","мама","мамэ"],["tată","папа","татэ"],["frate","брат","фрате"],["soră","сестра","сорэ"],["părinți","родители","пэринць"],["bunică","бабушка","буникэ"],["bunic","дедушка","буник"],["copil","ребёнок","копил"]],grammar:"Притяжательные слова: <b>meu</b> — мой (муж. род), <b>mea</b> — моя (жен. род), <b>tău</b> — твой, <b>ta</b> — твоя. Обычно они стоят после существительного: <b>fratele meu</b> — мой брат, <b>sora mea</b> — моя сестра. Запоминай сочетание вместе с существительным.",examples:[["Aceasta este mama mea.","Это моя мама."],["Acesta este fratele meu.","Это мой брат."],["Familia mea este mică.","Моя семья небольшая."]],listen:`— Ai frați sau surori?\n— Da, am o soră.\n— Cum o cheamă?\n— O cheamă Maria.`,translation:`— У тебя есть братья или сёстры?\n— Да, у меня есть сестра.\n— Как её зовут?\n— Её зовут Мария.`,pron:"Ай фраць сау сорь? · Ам о сорэ · О кямэ Мария.",questions:[["Как будет «моя сестра»?",["fratele meu","sora mea","sora ta"],1,"Sora — женский род, поэтому mea."],["Что означает «părinți»?",["дети","родители","дедушка и бабушка"],1,"Părinți — родители."]]},
{id:"lesson8",title:"Eu sunt studentă",subtitle:"Профессии и рассказ о себе",goal:"Составить короткий рассказ о себе из 5–6 предложений.",vocab:[["student / studentă","студент / студентка","студент / студентэ"],["profesor / profesoară","преподаватель / преподавательница","професор / професоарэ"],["medic","врач","медик"],["elev / elevă","ученик / ученица","элев / элевэ"],["lucrez","я работаю","лукрез"],["studiez","я учусь","студиес"],["locuiesc","я живу","локуеск"],["îmi place","мне нравится","ымь плаче"]],grammar:"Некоторые названия профессий имеют формы мужского и женского рода: <b>student — studentă</b>, <b>profesor — profesoară</b>, <b>elev — elevă</b>. Глаголы «я работаю/учусь/живу» в примерах: <b>lucrez, studiez, locuiesc</b>. Конструкция <b>Îmi place</b> означает «мне нравится» и часто используется с существительным в единственном числе.",examples:[["Sunt studentă.","Я студентка."],["Studiez medicina.","Я изучаю медицину."],["Locuiesc în Rusia.","Я живу в России."],["Îmi place limba română.","Мне нравится румынский язык."]],listen:`Bună! Mă numesc Elena. Sunt studentă și studiez medicina. Locuiesc în Rusia. Vorbesc rusă și învăț limba română. Îmi place să citesc.`,translation:`Привет! Меня зовут Елена. Я студентка и изучаю медицину. Я живу в России. Я говорю по-русски и учу румынский язык. Мне нравится читать.`,pron:"Мэ нумеск Елена. Сунт студентэ ши студиес медичина. Локуеск ын Русия. Ворбеск русэ ши ынвэц лимба ромынэ.",questions:[["Как сказать «Я студентка»?",["Sunt studentă","Am studentă","Este student"],0,"Sunt studentă — Я студентка."],["Что означает «Locuiesc în Rusia»?",["Я учусь в России","Я живу в России","Я говорю по-русски"],1,"Locuiesc — я живу."]]}
];
function renderLessonCards(){const host=$("#lessonLibrary");if(!host)return;host.innerHTML=lessons.map((l,i)=>'<button class="lesson-tile" data-lesson="'+i+'"><span class="lesson-tile-num">'+String(i+1).padStart(2,"0")+'</span><span class="lesson-tile-body"><b>'+l.title+'</b><small>'+l.subtitle+'</small></span><span class="lesson-tile-status">'+(state.completed.includes(l.id)?"✓":"↗")+'</span></button>').join("");host.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(+b.dataset.lesson));}
function openLesson(i){activeLesson=lessons[i];dialog.showModal();renderLesson(activeLesson);}
$("#startLesson").onclick=()=>openLesson(0);
$("#closeDialog").onclick=()=>dialog.close();
function renderLesson(l){const vocab=l.vocab.map(v=>'<div class="word"><b>'+v[0]+'</b> — '+v[1]+' <span class="muted">('+v[2]+')</span> <button class="audio-btn" data-say="'+v[0]+'">🔊</button></div>').join("");
const examples=l.examples.map(e=>'<p><b>'+e[0]+'</b> — '+e[1]+' <button class="audio-btn" data-say="'+e[0]+'">🔊</button></p>').join("");
const questions=l.questions.map((q,i)=>'<div class="lesson-step quiz-question"><h4>'+(i+1)+'. '+q[0]+'</h4>'+q[1].map((a,k)=>'<button class="answer" data-q="'+i+'" data-a="'+k+'">'+a+'</button>').join("")+'<p class="muted quiz-feedback" id="quiz-'+i+'"></p></div>').join("");
$("#lessonTitle").textContent=l.title;
$("#lessonContent").innerHTML='<p class="muted">'+l.subtitle+'</p><div class="lesson-step"><p class="eyebrow">ЦЕЛЬ ЗАНЯТИЯ</p><p>'+l.goal+'</p><p class="muted">План на 120 минут: 15 мин повторение · 25 мин грамматика · 20 мин слова · 20 мин аудирование · 20 мин упражнения · 20 мин речь и письмо.</p></div><div class="lesson-step"><h3>1. Слова и выражения</h3>'+vocab+'</div><div class="lesson-step"><h3>2. Грамматика простыми словами</h3><p>'+l.grammar+'</p></div><div class="lesson-step"><h3>3. Примеры</h3>'+examples+'</div><div class="lesson-step"><h3>4. Аудирование</h3><p class="muted">Сначала прослушай, не читая текст. Затем открой транскрипцию и проверь себя. Озвучивание использует голос, доступный в твоём браузере, а не гарантированно запись носителя.</p><button class="primary" id="playListening">▶ Прослушать румынский текст</button><details><summary>Показать транскрипцию и перевод</summary><p><b>Текст:</b></p><p>'+l.listen.replace(/\n/g,"<br>")+'</p><p><b>Приблизительное произношение:</b> '+l.pron+'</p><p><b>Перевод:</b></p><p>'+l.translation.replace(/\n/g,"<br>")+'</p></details></div><div class="lesson-step"><h3>5. Проверь себя</h3>'+questions+'</div><div class="lesson-step"><h3>6. Говорение и письмо</h3><p>Прочитай примеры вслух. Затем составь 3 собственных предложения по теме урока и произнеси их без подсказки.</p><textarea id="lessonWriting" rows="3" placeholder="Напиши свои предложения на румынском..."></textarea><p class="muted">Подсказка: сначала попробуй самостоятельно, затем сравни с примерами выше.</p></div><div class="dialog-actions"><button class="primary" id="completeLesson">Отметить урок как пройденный</button></div>';
$("#playListening").onclick=()=>playCharacterDialogue(l.listen,Math.max(0,lessons.indexOf(l)));
$("#lessonContent").querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));
$("#lessonContent").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const qi=+b.dataset.q,ai=+b.dataset.a,q=l.questions[qi],ok=ai===q[2],group=$("#lessonContent").querySelectorAll('[data-q="'+qi+'"]');group.forEach(x=>{x.classList.remove("correct","wrong");if(+x.dataset.a===q[2])x.classList.add("correct")});$("#quiz-"+qi).textContent=(ok?"Верно! ":"Попробуй ещё раз. ")+q[3];if(ok){state.best=Math.max(state.best||0,100);save();}});
$("#completeLesson").onclick=()=>{if(!state.completed.includes(l.id))state.completed.push(l.id);save();renderLessonCards();dialog.close();$("#startLesson").textContent=state.completed.includes("lesson1")?"Урок 1 пройден ✓":"Начать урок";};
}
function say(t){if("speechSynthesis"in window){let u=new SpeechSynthesisUtterance(t);u.lang="ro-RO";speechSynthesis.speak(u)}else alert("Озвучивание не поддерживается этим браузером.");}
function playCharacterDialogue(script,lessonIndex=0){
 if(!("speechSynthesis"in window)){alert("Озвучивание не поддерживается этим браузером.");return;}
 speechSynthesis.cancel();
 // Оригинальные голосовые образы персонажей: это не копии голосов актёров.
 const characters=[
  {name:"Том Реддл",pitch:0.78,rate:0.86},
  {name:"Драко Малфой",pitch:1.04,rate:0.94},
  {name:"Теодор Нотт",pitch:0.88,rate:0.9},
  {name:"Блейз Забини",pitch:0.96,rate:0.98},
  {name:"Пэнси Паркинсон",pitch:1.2,rate:0.96},
  {name:"Астория Гринграсс",pitch:1.12,rate:0.88},
  {name:"Северус Снейп",pitch:0.72,rate:0.82},
  {name:"Альбус Дамблдор",pitch:0.82,rate:0.78},
  {name:"Минерва Макгонагалл",pitch:1.08,rate:0.84},
  {name:"Рубеус Хагрид",pitch:0.68,rate:0.78},
  {name:"Филиус Флитвик",pitch:1.3,rate:0.9},
  {name:"Помона Спраут",pitch:0.98,rate:0.82},
  {name:"Ремус Люпин",pitch:0.9,rate:0.86},
  {name:"Гермиона Грейнджер",pitch:1.16,rate:0.93},
  {name:"Гарри Поттер",pitch:0.98,rate:0.96},
  {name:"Рон Уизли",pitch:0.84,rate:0.92},
  {name:"Луна Лавгуд",pitch:1.28,rate:0.84}
 ];
 // В первых аудированиях — Том и Драко; затем появляются Снейп и преподаватели Хогвартса.
 const pairs=[[0,1],[0,1],[6,1],[6,7],[8,9],[10,11],[12,6],[7,8],[6,10],[9,11],[2,3],[4,5],[13,14],[15,16],[6,8],[7,12],[10,9]];
 const pair=pairs[lessonIndex%pairs.length];
 const cast=pair.map(i=>characters[i]);
 const lines=script.split(/\\n|\n/).map(x=>x.replace(/^\\s*[—–-]\\s*/,"").trim()).filter(Boolean);
 const voices=speechSynthesis.getVoices();
 const roVoices=voices.filter(v=>/^ro(-|_)/i.test(v.lang));
 const content=document.createElement("p");
 content.className="muted character-cast";
 content.textContent="Сегодня в аудировании: "+cast[0].name+" и "+cast[1].name+" · оригинальные стилизованные голоса";
 const playButton=$("#playListening");
 if(playButton&&playButton.parentElement&&!playButton.parentElement.querySelector(".character-cast"))playButton.insertAdjacentElement("afterend",content);
 lines.forEach((line,i)=>{
  const u=new SpeechSynthesisUtterance(line);
  u.lang="ro-RO";
  if(roVoices.length)u.voice=roVoices[i%roVoices.length];
  const character=cast[i%2];
  u.pitch=character.pitch;
  u.rate=character.rate;
  speechSynthesis.speak(u);
 });
}
$$(".practice-item").forEach(b=>b.onclick=()=>runGame(b.dataset.game));
function runGame(type){let area=$("#gameArea");let data={
words:["Как переводится «Mulțumesc»?",["Пожалуйста","Спасибо","Извините"],1,"Mulțumesc — спасибо."],
grammar:["Выбери правильное: Eu ___ studentă.",["este","sunt","ești"],1,"Eu sunt — я есть / я являюсь."],
dialog:["Что означает «Cum te cheamă?»?",["Как тебя зовут?","Сколько тебе лет?","Откуда ты?"],0,"Cum te cheamă? — Как тебя зовут?"],
exam:["Выбери перевод слова «apă».",["хлеб","вода","молоко"],1,"Apă — вода."],
wizard:["Гермиона спрашивает: «Cum te numești?» Что ответить?",["Mă numesc Ana.","Bună seara!","La revedere!"],0,"Mă numesc Ana — Меня зовут Ана. Это оригинальный учебный диалог."]
}[type];
area.innerHTML=`<p class="eyebrow">МИНИ-ЗАДАНИЕ</p><h3>${data[0]}</h3>${data[1].map((x,i)=>`<button class="answer" data-i="${i}">${x}</button>`).join("")}<p id="gameFeedback" class="muted"></p>`;
area.querySelectorAll("button").forEach(b=>b.onclick=()=>{let ok=+b.dataset.i===data[2];area.querySelectorAll("button").forEach(x=>x.classList.remove("correct","wrong"));b.classList.add(ok?"correct":"wrong");$("#gameFeedback").textContent=(ok?"Верно! ":"Не совсем. ")+data[3];if(ok){state.best=Math.max(state.best||0,100);save();}});
}
renderStats();
renderLessonCards();
if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js");

/* Распределяющая шляпа: учебная мини-диагностика, результат не влияет на доступ к урокам */
const hatQuestions=[
{q:"Что тебе интереснее всего в изучении языка?",a:["Надёжно освоить основы","Разобраться, почему всё устроено именно так","Смело говорить, даже если ошибаюсь","Дойти до сложного уровня и мастерства"]},
{q:"Как ты обычно подходишь к трудной задаче?",a:["Делаю понемногу, но регулярно","Ищу закономерности и объяснения","Пробую несколько вариантов","Составляю стратегию и иду к цели"]},
{q:"Какое качество тебе ближе?",a:["Терпение","Любознательность","Смелость","Решительность"]}
];
const houseResults=[
{name:"Пуффендуй",emoji:"🦡",color:"huffle",desc:"Твой путь начинается с крепкой базы. Терпение и регулярность помогут освоить A0–A1."},
{name:"Когтевран",emoji:"🦅",color:"raven",desc:"Тебе подойдёт путь исследователя: грамматика, закономерности и чтение на A1–A2."},
{name:"Гриффиндор",emoji:"🦁",color:"gryff",desc:"Твой девиз — практика без страха ошибок. Разговоры и самостоятельная речь на A2–B1."},
{name:"Слизерин",emoji:"🐍",color:"slyth",desc:"Ты нацелена на результат: сложные тексты, аргументация и подготовка к B2."}
];
$("#sortingHat").onclick=()=>{
 let step=0,score=[0,0,0,0];const out=$("#sortingResult");out.hidden=false;
 function show(){if(step>=hatQuestions.length){const ix=score.indexOf(Math.max(...score));const r=houseResults[ix];out.innerHTML='<div style="font-size:42px">'+r.emoji+'</div><p class="eyebrow">ШЛЯПА СДЕЛАЛА СВОЙ ВЫБОР</p><h2>'+r.name+'</h2><p>'+r.desc+'</p><p class="muted">Это игровое распределение. Все четыре факультета и все уроки доступны независимо от результата.</p><button class="primary" id="hatAgain">Пройти ещё раз</button>';$("#hatAgain").onclick=()=>{step=0;score=[0,0,0,0];show()};out.scrollIntoView({behavior:"smooth",block:"center"});return;}
 const q=hatQuestions[step];out.innerHTML='<p class="eyebrow">ВОПРОС '+(step+1)+' ИЗ '+hatQuestions.length+'</p><h3>'+q.q+'</h3>'+q.a.map((a,i)=>'<button class="answer" data-house="'+i+'">'+a+'</button>').join('');out.querySelectorAll("button").forEach(b=>b.onclick=()=>{score[+b.dataset.house]++;step++;show()});}
 show();out.scrollIntoView({behavior:"smooth",block:"center"});
};
