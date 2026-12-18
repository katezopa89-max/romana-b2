const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const months=[
["Месяц 1 · Пуффендуй · A0–A1","Алфавит, произношение, приветствия, знакомство, числа, род, артикли, местоимения, a fi."],
["Месяц 2 · Пуффендуй → Когтевран","Семья, дом, город, покупки, еда, время, настоящее время, вопросы и предлоги."],
["Месяц 3 · Когтевран · A1–A2","Прошедшее время Perfectul compus, будущее, поездки, здоровье и бытовые диалоги."],
["Месяц 4 · Когтевран","Здоровье, университет, аренда жилья, путешествия, личный опыт и планы."],
["Месяц 5 · Гриффиндор · A2–B1","Образование, карьера, экология, цифровая жизнь, культура и аргументация."],
["Месяц 6 · Гриффиндор → Слизерин","Condițional, Conjunctiv, сложные предложения, пассивные и безличные конструкции."],
["Месяц 7 · Слизерин · B1–B2","Формальный стиль, официальные письма, аргументированные эссе и перефразирование."],
["Месяц 8 · Кубок факультетов · B2","Медиа, презентации, описание графиков и интегрированная практика B2."]
];
const monthRanges=[[0,11],[12,23],[24,31],[32,37],[38,43],[44,47],[48,51],[52,55]];
let selectedMonth=null;
let state;
try{state=JSON.parse(localStorage.getItem("romanaB2")||"{}");}catch(error){state={};}
state.completed=Array.isArray(state.completed)?state.completed:[];
state.streak=Number(state.streak)||0;
state.best=typeof state.best==="number"?state.best:null;
state.reminderEnabled=!!state.reminderEnabled;
state.skillScores=state.skillScores||{vocab:{correct:0,total:0},grammar:{correct:0,total:0},listening:{correct:0,total:0},output:{correct:0,total:0}};
state.drafts=state.drafts||{};
state.lessonResults=state.lessonResults||{};

function save(){localStorage.setItem("romanaB2",JSON.stringify(state));renderStats();window.dispatchEvent(new CustomEvent("romana:state-changed",{detail:state}))}
function localDateKey(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function markStudyDay(){const today=localDateKey();if(state.lastStudyDate===today)return;const y=new Date();y.setDate(y.getDate()-1);state.streak=state.lastStudyDate===localDateKey(y)?(state.streak||0)+1:1;state.lastStudyDate=today;save()}
function renderStats(){
 const n=state.completed.length;
 $("#doneCount").textContent=n;
 const levelLabel=$("#level");if(levelLabel)levelLabel.textContent=n>=56?"B2 · Пройдено":n>=48?"B1–B2 · Продвинутый":n>=38?"B1 · Уверенность":n>=32?"A2 · Переход":n>=24?"A1–A2 · Основы":"A0 · Начало";
 $("#bestScore").textContent=state.best===null?"—":state.best+"%";
 const p=Math.round(n/lessons.length*100);
 $("#progressText").textContent=p+"%";
 $("#progressBar").style.width=p+"%";
 $("#streak").textContent=state.streak||0;
 const flame=$("#cauldronCount");if(flame)flame.textContent=state.streak||0;
 const note=$("#cauldronNote");
 if(note)note.textContent=state.streak?"Котёл кипит уже "+state.streak+" "+(state.streak===1?"день":state.streak<5?"дня":"дней")+". Не дай зелью остыть.":"Зажги котёл первым занятием. Даже 10 минут считаются.";
 const widget=$("#cauldronWidget");
 if(widget){
  const house=n>=48?"slytherin":n>=38?"gryffindor":n>=32?"ravenclaw":"hufflepuff";
  widget.dataset.house=house;
  const names={hufflepuff:"Пуффендуй",ravenclaw:"Когтевран",gryffindor:"Гриффиндор",slytherin:"Слизерин"};
  const label=$("#cauldronHouse");if(label)label.textContent=names[house];
 }
 const metrics=[["vocab","skillVocab"],["grammar","skillGrammar"],["listening","skillListening"],["output","skillOutput"]];
 metrics.forEach(([key,id])=>{
  const s=state.skillScores[key]||{correct:0,total:0};
  const value=s.total?Math.round(s.correct/s.total*100):0;
  const bar=$("#"+id),label=$("#"+id+"Text");
  if(bar)bar.style.width=value+"%";
  if(label)label.textContent=value+"%";
 });
}
function switchTab(name){$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));$$(".panel").forEach(p=>p.classList.toggle("active",p.id===name))}
$$(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
$("#months").innerHTML=months.map((m,i)=>`<button class="month ${i===0?"current":""}" data-month="${i}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join("");
$$(".month").forEach(b=>b.addEventListener("click",()=>{selectedMonth=+b.dataset.month;switchTab("course");const search=$("#lessonSearch");if(search)search.value="";applyLessonFilters();$("#lessonLibrary").scrollIntoView({behavior:"smooth",block:"start"});}));
$("#showAllLessons").onclick=()=>{selectedMonth=null;const search=$("#lessonSearch");if(search)search.value="";applyLessonFilters();$("#lessonLibrary").scrollIntoView({behavior:"smooth",block:"start"});};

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
,{id:"lesson9",title:"Un băiat, o fată",subtitle:"Род существительных и неопределённый артикль",goal:"Определять род существительных и использовать un / o.",vocab:[["un băiat","один мальчик","ун бэят"],["o fată","одна девочка","о фатэ"],["un profesor","один преподаватель","ун професор"],["o profesoară","одна преподавательница","о професоарэ"],["un student","один студент","ун студент"],["o studentă","одна студентка","о студентэ"],["un oraș","один город","ун ораш"],["o carte","одна книга","о карте"]],grammar:"В румынском три грамматических рода: мужской, женский и средний. Пока запоминай существительное вместе с артиклем. <b>un</b> ставится перед существительным мужского и среднего рода в единственном числе: un băiat, un oraș. <b>o</b> — перед существительным женского рода: o fată, o carte. Это неопределённый артикль: речь об одном предмете, который ещё не уточняли.",examples:[["Am un frate.","У меня есть брат."],["Am o soră.","У меня есть сестра."],["Este un oraș frumos.","Это красивый город."],["Am o carte.","У меня есть книга."]],listen:`— Ai un frate?
— Nu, am o soră.
— Ai și o carte în română?
— Da, am o carte nouă.`,translation:`— У тебя есть брат?
— Нет, у меня есть сестра.
— У тебя также есть книга на румынском?
— Да, у меня новая книга.`,pron:"Ай ун фрате? · Ам о сорэ · О карте ноуэ.",questions:[["Какой артикль нужен: ___ fată?",["un","o","doi"],1,"Fată — существительное женского рода: o fată."],["Как сказать «один город»?",["o oraș","un oraș","o orașul"],1,"Oraș — мужской род: un oraș."]]},
{id:"lesson10",title:"Un băiat, doi băieți",subtitle:"Единственное и множественное число",goal:"Образовывать простые формы множественного числа и согласовывать их с числительными.",vocab:[["băiat / băieți","мальчик / мальчики","бэят / бэець"],["fată / fete","девочка / девочки","фатэ / фете"],["student / studenți","студент / студенты","студент / студенць"],["carte / cărți","книга / книги","карте / кэрць"],["oraș / orașe","город / города","ораш / ораше"],["copil / copii","ребёнок / дети","копил / копий"],["prieteni","друзья","приетень"],["oameni","люди","оамень"]],grammar:"Множественное число в румынском образуется разными способами: <b>băiat → băieți</b>, <b>fată → fete</b>, <b>carte → cărți</b>, <b>oraș → orașe</b>. Единого правила для всех слов нет, поэтому учи пару форм вместе. Для двух предметов: <b>doi</b> с мужским родом и <b>două</b> с женским/средним: doi băieți, două fete.",examples:[["Am doi frați.","У меня два брата."],["Am două cărți.","У меня две книги."],["În oraș sunt multe cafenele.","В городе много кафе."],["Copiii sunt acasă.","Дети дома."]],listen:`— Câți studenți sunt aici?
— Sunt doi studenți și trei studente.
— Aveți cărți?
— Da, avem două cărți.`,translation:`— Сколько студентов здесь?
— Здесь два студента и три студентки.
— У вас есть книги?
— Да, у нас две книги.`,pron:"Кыць студенць сунт аичь? · Дой студенць · Доуэ кэрць.",questions:[["Выбери форму множественного числа: carte → ...",["carți","cărți","carte"],1,"Правильно: carte → cărți."],["Как сказать «две девочки»?",["doi fete","două fete","două fată"],1,"Fete — женский род, поэтому două fete."]]},
{id:"lesson11",title:"O casă mare",subtitle:"Прилагательные и согласование",goal:"Описывать людей и предметы простыми прилагательными.",vocab:[["mare","большой / большая","маре"],["mic / mică","маленький / маленькая","мик / микэ"],["frumos / frumoasă","красивый / красивая","фрумос / фрумоасэ"],["nou / nouă","новый / новая","ноу / ноуэ"],["bun / bună","хороший / хорошая","бун / бунэ"],["interesant / interesantă","интересный / интересная","интересант / интересантэ"],["casă","дом","касэ"],["cameră","комната","камера"]],grammar:"Прилагательное обычно стоит после существительного и согласуется с ним в роде и числе: <b>un băiat bun</b> — хороший мальчик; <b>o fată bună</b> — хорошая девочка. Часто женская форма оканчивается на -ă: frumos → frumoasă, mic → mică. Во множественном числе окончания тоже меняются: băieți frumoși, fete frumoase. Это базовые модели — встречаются и исключения.",examples:[["Am o casă mare.","У меня большой дом."],["Camera este mică.","Комната маленькая."],["El este un student bun.","Он хороший студент."],["Ea are o carte interesantă.","У неё интересная книга."]],listen:`— Cum este casa ta?
— Casa mea este mică, dar frumoasă.
— Ai o cameră mare?
— Nu, camera mea este mică.`,translation:`— Какой у тебя дом?
— Мой дом маленький, но красивый.
— У тебя большая комната?
— Нет, моя комната маленькая.`,pron:"Кум есте каса та? · Микэ, дар фрумоасэ.",questions:[["Выбери правильное: o fată ...",["bun","bună","buni"],1,"Fată — женский род: bună."],["Перевод «маленькая комната»",["cameră mică","cameră mic","mică cameră"],0,"Cameră mică — оба слова женского рода."]]},
{id:"lesson12",title:"Ce fac în fiecare zi",subtitle:"Настоящее время: повседневные глаголы",goal:"Рассказывать о простых ежедневных действиях в настоящем времени.",vocab:[["a avea","иметь","а авя"],["am","я имею","ам"],["a merge","идти / ехать","а мердже"],["merg","я иду / еду","мерг"],["a face","делать","а фаче"],["fac","я делаю","фак"],["a mânca","есть","а мынка"],["mănânc","я ем","мынанк"],["a bea","пить","а бя"],["beau","я пью","бяу"]],grammar:"Инфинитивы часто записываются с <b>a</b>: a lucra — работать, a învăța — учить(ся). В настоящем времени окончания меняются. Запомни готовые формы из урока: eu lucrez — я работаю; eu învăț — я учусь; eu merg — я иду; eu fac — я делаю; eu mănânc — я ем. Не пытайся вывести все формы по одному шаблону: у глаголов есть разные модели спряжения.",examples:[["Dimineața beau apă.","Утром я пью воду."],["Merg la universitate.","Я иду в университет."],["Învăț limba română.","Я изучаю румынский язык."],["Seara citesc o carte.","Вечером я читаю книгу."]],listen:`— Ce faci dimineața?
— Beau apă și merg la universitate.
— Înveți română în fiecare zi?
— Da, învăț în fiecare seară.`,translation:`— Что ты делаешь утром?
— Пью воду и иду в университет.
— Ты учишь румынский каждый день?
— Да, учу каждый вечер.`,pron:"Че фачь диминяца? · Бяу апэ ши мерг ла университате.",questions:[["Выбери перевод «merg»",["я ем","я иду / еду","я читаю"],1,"Merg — я иду или еду."],["Как сказать «я пью воду»?",["Beau apă","Mănânc apă","Fac apă"],0,"Beau — форма «я пью», apă — вода."]]},
{id:"lesson13",title:"Nu, nu înțeleg",subtitle:"Отрицание и простые вопросы",goal:"Строить отрицательные предложения и задавать вопросы с da / nu.",vocab:[["nu","не; нет","ну"],["da","да","да"],["înțeleg","я понимаю","ынцелег"],["nu înțeleg","я не понимаю","ну ынцелег"],["știu","я знаю","штиу"],["nu știu","я не знаю","ну штиу"],["vorbești?","ты говоришь?","ворбешть"],["unde?","где?","унде"]],grammar:"В простом отрицательном предложении <b>nu</b> ставится перед глаголом: <b>Înțeleg</b> — понимаю; <b>Nu înțeleg</b> — не понимаю. Вопрос часто можно образовать интонацией: <b>Vorbești română?</b> — Ты говоришь по-румынски? Ответы: <b>Da</b> — да, <b>Nu</b> — нет. Вопросительные слова: cine — кто, ce — что, unde — где, când — когда, de ce — почему.",examples:[["Nu vorbesc engleză.","Я не говорю по-английски."],["Nu știu.","Я не знаю."],["Înțelegi română?","Ты понимаешь румынский?"],["Unde locuiești?","Где ты живёшь?"]],listen:`— Înțelegi română?
— Puțin. Nu înțeleg tot.
— Vorbești engleză?
— Nu, vorbesc rusă.`,translation:`— Ты понимаешь румынский?
— Немного. Я не всё понимаю.
— Ты говоришь по-английски?
— Нет, я говорю по-русски.`,pron:"Ынцеледж ромынэ? · Пуцин · Ну ынцелег тот.",questions:[["Как сказать «я не знаю»?",["Știu nu","Nu știu","Nu sunt"],1,"Nu ставится перед глаголом: Nu știu."],["Что означает «Unde locuiești?»",["Как тебя зовут?","Где ты живёшь?","Что ты делаешь?"],1,"Unde — где, locuiești — ты живёшь."]]},
{id:"lesson14",title:"La ce oră?",subtitle:"Время, дни недели и распорядок дня",goal:"Назвать время и рассказать, когда происходят ежедневные дела.",vocab:[["astăzi","сегодня","эстэзи"],["mâine","завтра","мыне"],["ieri","вчера","йерь"],["dimineața","утром","диминяца"],["după-amiază","днём, после полудня","дупэ-амязэ"],["seara","вечером","сяра"],["luni","понедельник","лунь"],["marți","вторник","марць"],["la ora opt","в восемь часов","ла ора опт"],["la prânz","в полдень","ла прынз"]],grammar:"Чтобы спросить время, скажи <b>Cât este ceasul?</b> или <b>Cât e ceasul?</b> — Который час? Время события часто вводится предлогом <b>la</b>: la ora opt — в восемь часов. Части дня: dimineața — утром, după-amiază — днём, seara — вечером. Дни недели в румынском обычно пишутся со строчной буквы.",examples:[["Mă trezesc la ora șapte.","Я просыпаюсь в семь."],["Cursul începe la ora opt.","Занятие начинается в восемь."],["Seara învăț română.","Вечером я учу румынский."],["Astăzi este luni.","Сегодня понедельник."]],listen:`— La ce oră începe cursul?
— La ora nouă, dimineața.
— Ce faci seara?
— Seara citesc și învăț română.`,translation:`— Во сколько начинается занятие?
— В девять утра.
— Что ты делаешь вечером?
— Вечером я читаю и учу румынский.`,pron:"Ла че орэ ынчепе курсул? · Ла ора ноуэ · Сяра.",questions:[["Как сказать «в восемь часов»?",["ora opt","la ora opt","în opt"],1,"Для времени события: la ora opt."],["Что означает «mâine»?",["вчера","сегодня","завтра"],2,"Mâine — завтра."]]},
{id:"lesson15",title:"La cafenea",subtitle:"Еда, напитки и заказ в кафе",goal:"Назвать базовые продукты и вежливо сделать простой заказ.",vocab:[["apă","вода","апэ"],["cafea","кофе","кафя"],["ceai","чай","чай"],["lapte","молоко","лапте"],["pâine","хлеб","пыне"],["brânză","сыр","брынзэ"],["supă","суп","супэ"],["meniul","меню","мениул"],["Aș dori...","Я бы хотел(а)...","аш дори"],["nota, vă rog","счёт, пожалуйста","нота вэ рог"]],grammar:"Для вежливого заказа пригодится конструкция <b>Aș dori…</b> — Я бы хотел(а)… Например: Aș dori un ceai, vă rog. — Я бы хотела чай, пожалуйста. <b>Vă rog</b> делает просьбу вежливой. <b>Cu</b> — с, <b>fără</b> — без: cafea cu lapte — кофе с молоком; ceai fără zahăr — чай без сахара.",examples:[["Aș dori o cafea, vă rog.","Я бы хотела кофе, пожалуйста."],["Un ceai fără zahăr.","Чай без сахара."],["Aveți apă minerală?","У вас есть минеральная вода?"],["Nota, vă rog!","Счёт, пожалуйста!"]],listen:`— Bună ziua! Ce doriți?
— Aș dori un ceai și o supă, vă rog.
— Doriți și apă?
— Da, o apă minerală. Mulțumesc!`,translation:`— Добрый день! Что желаете?
— Я бы хотела чай и суп, пожалуйста.
— Желаете также воду?
— Да, минеральную воду. Спасибо!`,pron:"Че дориць? · Аш дори ун чай ши о супэ · Мулцумеск.",questions:[["Как вежливо сказать «Я бы хотела чай»?",["Vreau ceai!","Aș dori un ceai, vă rog.","Sunt ceai."],1,"Aș dori… — вежливая просьба: я бы хотел(а)…"],["Что означает «fără zahăr»?",["с молоком","без сахара","очень горячий"],1,"Fără — без, zahăr — сахар."]]},
{id:"lesson16",title:"Unde este gara?",subtitle:"Город, места и как спросить дорогу",goal:"Спросить, где находится нужное место, и понять простые указания.",vocab:[["oraș","город","ораш"],["stradă","улица","страдэ"],["gară","вокзал","гарэ"],["stație","остановка","стацие"],["farmacie","аптека","фармачие"],["spital","больница","спитал"],["magazin","магазин","магазин"],["în stânga","слева","ын стынга"],["în dreapta","справа","ын дряпта"],["aproape","близко","апроапе"],["departe","далеко","департе"]],grammar:"Чтобы спросить, где находится место: <b>Unde este…?</b> — Где находится…? Ответ: <b>Este aici</b> — Это здесь; <b>Este aproape</b> — Это близко. Направления: <b>în stânga</b> — слева, <b>în dreapta</b> — справа, <b>înainte</b> — прямо. <b>Lângă</b> означает «рядом с».",examples:[["Unde este farmacia?","Где аптека?"],["Gara este în centru.","Вокзал находится в центре."],["Spitalul este aproape.","Больница близко."],["Mergeți înainte, apoi la dreapta.","Идите прямо, затем направо."]],listen:`— Bună ziua! Unde este gara?
— Mergeți înainte și apoi la stânga.
— Este departe?
— Nu, este aproape. Mulțumesc!`,translation:`— Добрый день! Где находится вокзал?
— Идите прямо, а затем налево.
— Это далеко?
— Нет, близко. Спасибо!`,pron:"Унде есте гара? · Мерджь ынainte ши апой ла стынга · есте апроапе.",questions:[["Как сказать «Где аптека?»",["Unde este farmacia?","Cine este farmacia?","Ce este farmacia?"],0,"Unde — где: Unde este farmacia?"],["Что означает «în dreapta»?",["слева","справа","прямо"],1,"În dreapta — справа."]]}

,{id:"lesson17",title:"Casa mea",subtitle:"Дом, комнаты и предметы",goal:"Назвать комнаты и простые предметы дома, описать своё жильё.",vocab:[["casă","дом","касэ"],["apartament","квартира","апартамент"],["cameră","комната","камера"],["bucătărie","кухня","букэтэрие"],["baie","ванная","байе"],["dormitor","спальня","дормитор"],["masă","стол","масэ"],["scaun","стул","скаун"],["pat","кровать","пат"],["fereastră","окно","ферастрэ"]],grammar:"Чтобы сказать, где находится предмет, используй <b>în</b> — в/внутри, <b>pe</b> — на, <b>sub</b> — под, <b>lângă</b> — рядом с. Например: Cartea este pe masă — Книга на столе. В описании жилья пригодится <b>are</b> — имеет/есть: Apartamentul are două camere — В квартире две комнаты.",examples:[["Locuiesc într-un apartament.","Я живу в квартире."],["Cartea este pe masă.","Книга на столе."],["Bucătăria este mică.","Кухня маленькая."],["Apartamentul are două camere.","В квартире две комнаты."]],listen:`— Unde este cartea?
— Este pe masă, lângă fereastră.
— Și unde este telefonul?
— Este în dormitor.`,translation:`— Где книга?
— Она на столе, рядом с окном.
— А где телефон?
— Он в спальне.`,pron:"Унде есте карта? · есте пе масэ · ын дормитор.",questions:[["Как сказать «на столе»?",["sub masă","pe masă","în masă"],1,"Pe masă — на столе."],["Что означает «bucătărie»?",["спальня","кухня","ванная"],1,"Bucătărie — кухня."]]},
{id:"lesson18",title:"Al meu, a mea",subtitle:"Притяжательные местоимения",goal:"Говорить о своих и чужих вещах: мой, твой, его, её.",vocab:[["al meu","мой (м. р.)","ал меу"],["a mea","моя (ж. р.)","а мя"],["al tău","твой (м. р.)","ал тэу"],["a ta","твоя (ж. р.)","а та"],["al lui","его","ал луи"],["a ei","её","а ей"],["nostru / noastră","наш / наша","ностру / ноастрэ"],["lor","их","лор"]],grammar:"В румынском притяжательная форма согласуется с предметом, которым владеют. <b>Telefonul meu</b> — мой телефон; <b>cartea mea</b> — моя книга. Если существительное уже имеет определённый артикль, притяжательное слово обычно ставится после него: prietenul meu — мой друг. Формы al meu / a mea часто употребляются самостоятельно: Acesta este al meu — Это моё.",examples:[["Aceasta este cartea mea.","Это моя книга."],["Acesta este telefonul meu.","Это мой телефон."],["Unde este geanta ta?","Где твоя сумка?"],["Prietenii noștri sunt aici.","Наши друзья здесь."]],listen:`— Este acesta telefonul tău?
— Nu, telefonul meu este pe masă.
— Și cartea aceasta?
— Cartea aceasta este a mea.`,translation:`— Это твой телефон?
— Нет, мой телефон на столе.
— А эта книга?
— Эта книга моя.`,pron:"Есте телефонул тэу? · телефонул меу · картеа мя.",questions:[["«Моя книга»",["cartea meu","cartea mea","carte al meu"],1,"Cartea — женский род: mea."],["«Мой телефон»",["telefonul meu","telefonul mea","telefon mea"],0,"Telefonul — мужской род: meu."]]},
{id:"lesson19",title:"Cumpărături",subtitle:"Магазин, цены и покупки",goal:"Спросить цену, назвать количество и вежливо купить нужное.",vocab:[["magazin","магазин","магазин"],["piață","рынок","пяцэ"],["cât costă?","сколько стоит?","кыт костэ"],["ieftin","дешёвый","йефтин"],["scump","дорогой","скумп"],["bani","деньги","бань"],["preț","цена","прец"],["vreau","я хочу","вреау"],["un kilogram","один килограмм","ун килограм"],["altceva","что-нибудь ещё","алтчева"]],grammar:"Для вопроса о цене используй <b>Cât costă?</b> — Сколько стоит? Если спрашиваешь о нескольких предметах: <b>Cât costă acestea?</b> — Сколько стоят эти? Вежливая просьба: <b>Aș vrea…</b> — Я бы хотел(а)…; <b>Vă rog</b> — пожалуйста. Слова <b>ieftin</b> и <b>scump</b> означают «дешёвый» и «дорогой».",examples:[["Cât costă pâinea?","Сколько стоит хлеб?"],["Aș vrea un kilogram de mere.","Я бы хотела килограмм яблок."],["Este prea scump.","Это слишком дорого."],["Mai doriți altceva?","Желаете что-нибудь ещё?"]],listen:`— Bună ziua! Cât costă merele?
— Zece lei kilogramul.
— Aș vrea un kilogram, vă rog.
— Poftiți. Altceva?
— Nu, mulțumesc.`,translation:`— Добрый день! Сколько стоят яблоки?
— Десять леев за килограмм.
— Я бы хотела килограмм, пожалуйста.
— Пожалуйста. Что-нибудь ещё?
— Нет, спасибо.`,pron:"Кыт костэ мареле? · Аш вря ун килограм · пофтиць.",questions:[["Как спросить «Сколько стоит?»",["Cât costă?","Unde este?","Cine este?"],0,"Cât costă? — Сколько стоит?"],["Что означает «ieftin»?",["дорогой","дешёвый","свежий"],1,"Ieftin — дешёвый."]]},
{id:"lesson20",title:"Cum este vremea?",subtitle:"Погода и времена года",goal:"Описывать погоду и говорить о любимом времени года.",vocab:[["vreme","погода","време"],["soare","солнце","соаре"],["ploaie","дождь","плоае"],["zăpadă","снег","зэпадэ"],["vânt","ветер","вынт"],["cald","тепло / жарко","калд"],["frig","холод","фриг"],["primăvară","весна","примэвэрэ"],["vară","лето","варэ"],["toamnă / iarnă","осень / зима","тоамнэ / ярнэ"]],grammar:"Погоду можно описать конструкцией <b>Este + прилагательное</b>: Este cald — тепло; Este frig — холодно. Для природных явлений часто используется <b>Este soare</b> — солнечно; <b>Plouă</b> — идёт дождь; <b>Ninge</b> — идёт снег. Вопрос: <b>Cum este vremea?</b> — Какая погода?",examples:[["Astăzi este frig.","Сегодня холодно."],["Vara este cald.","Летом тепло / жарко."],["Afară plouă.","На улице идёт дождь."],["Iarna ninge.","Зимой идёт снег."]],listen:`— Cum este vremea astăzi?
— Este frig și bate vântul.
— Plouă?
— Nu, dar cerul este înnorat.`,translation:`— Какая сегодня погода?
— Холодно и дует ветер.
— Идёт дождь?
— Нет, но небо облачное.`,pron:"Кум есте время эстэзи? · есте фриг · плоуа? · нынорат.",questions:[["Как сказать «идёт дождь»?",["Ninge","Plouă","Este soare"],1,"Plouă — идёт дождь."],["Что означает «iarnă»?",["весна","осень","зима"],2,"Iarnă — зима."]]},
{id:"lesson21",title:"Corpul și sănătatea",subtitle:"Части тела и простые фразы о самочувствии",goal:"Назвать основные части тела и объяснить, что болит или что нужно.",vocab:[["cap","голова","кап"],["ochi","глаз","окь"],["mână","рука / кисть","мынэ"],["picior","нога","пичор"],["spate","спина","спате"],["stomac","живот / желудок","стомак"],["mă doare","у меня болит","мэ доаре"],["medic","врач","медик"],["farmacie","аптека","фармачие"],["ajutor","помощь","ажутор"]],grammar:"Полезная конструкция <b>Mă doare…</b> — У меня болит…: Mă doare capul — У меня болит голова. С множественным числом используется <b>Mă dor…</b>: Mă dor picioarele — У меня болят ноги. Чтобы сказать, что тебе нехорошо: <b>Nu mă simt bine</b> — Я плохо себя чувствую. Это языковой урок, а не медицинская консультация.",examples:[["Mă doare capul.","У меня болит голова."],["Mă dor picioarele.","У меня болят ноги."],["Nu mă simt bine.","Я плохо себя чувствую."],["Unde este farmacia?","Где аптека?"]],listen:`— Bună ziua. Nu mă simt bine.
— Ce vă doare?
— Mă doare capul.
— Doriți să vorbiți cu un medic?
— Da, vă rog.`,translation:`— Добрый день. Я плохо себя чувствую.
— Что у вас болит?
— У меня болит голова.
— Вы хотите поговорить с врачом?
— Да, пожалуйста.`,pron:"Ну мэ симт бине · че вэ доаре? · мэ доаре капул.",questions:[["Как сказать «У меня болят ноги»?",["Mă doare picioarele","Mă dor picioarele","Sunt picioarele"],1,"С множественным числом: mă dor."],["Что означает «Nu mă simt bine»?",["Я не знаю","Я плохо себя чувствую","Я не говорю"],1,"Nu mă simt bine — я плохо себя чувствую."]]},
{id:"lesson22",title:"Pot să...?",subtitle:"Могу, хочу и нужно: модальные конструкции",goal:"Выражать возможность, желание и необходимость.",vocab:[["pot","я могу","пот"],["poți","ты можешь","поць"],["vreau","я хочу","вреау"],["vrei","ты хочешь","врей"],["trebuie","нужно / должен","требуе"],["pot să citesc","я могу читать","пот сэ читеск"],["vreau să învăț","я хочу учиться","вреау сэ ынвэц"],["trebuie să plec","мне нужно уйти","требуе сэ плек"]],grammar:"После <b>pot</b> (могу), <b>vreau</b> (хочу) и <b>trebuie</b> (нужно) часто используется конструкция <b>să + форма глагола</b>: Pot să citesc — Я могу читать; Vreau să învăț — Я хочу учиться; Trebuie să plec — Мне нужно уйти. Пока запоминай эти готовые модели целиком.",examples:[["Pot să vorbesc română.","Я могу говорить по-румынски."],["Vreau să beau apă.","Я хочу выпить воды."],["Trebuie să învăț.","Мне нужно заниматься."],["Poți să mă ajuți?","Ты можешь мне помочь?"]],listen:`— Poți să mă ajuți?
— Da, sigur. Ce trebuie să fac?
— Trebuie să citesc acest text.
— Bine, pot să te ajut.`,translation:`— Ты можешь мне помочь?
— Да, конечно. Что нужно сделать?
— Мне нужно прочитать этот текст.
— Хорошо, я могу тебе помочь.`,pron:"Поць сэ мэ ажуць? · да, сигур · требуе сэ читеск.",questions:[["Как сказать «Я хочу учиться»?",["Vreau să învăț","Pot să învăț","Trebuie învăț"],0,"Vreau să învăț — я хочу учиться."],["Что означает «trebuie»?",["могу","хочу","нужно"],2,"Trebuie — нужно / должен."]]},
{id:"lesson23",title:"În weekend",subtitle:"Свободное время, хобби и приглашения",goal:"Рассказать о хобби и принять или отклонить простое приглашение.",vocab:[["timp liber","свободное время","тимп либер"],["hobby","хобби","хобби"],["a citi","читать","а чит"],["a asculta muzică","слушать музыку","а аскулта музикэ"],["a călători","путешествовать","а кэлэтори"],["a găti","готовить","а гэти"],["îmi place","мне нравится","ымь плаче"],["îmi plac","мне нравятся","ымь плак"],["Hai să...","Давай...","хай сэ"],["cu plăcere","с удовольствием","ку плэчере"]],grammar:"С глаголом «нравиться» есть две модели: <b>Îmi place</b> + действие в начальной форме или существительное в единственном числе: Îmi place să citesc — Мне нравится читать; Îmi place muzica — Мне нравится музыка. <b>Îmi plac</b> употребляется с существительным во множественном числе: Îmi plac cărțile — Мне нравятся книги. Приглашение: <b>Hai să…</b> — Давай…",examples:[["Îmi place să citesc.","Мне нравится читать."],["Îmi plac filmele.","Мне нравятся фильмы."],["Hai să mergem la cafenea!","Давай пойдём в кафе!"],["Cu plăcere!","С удовольствием!"]],listen:`— Ce faci în weekend?
— Îmi place să citesc și să ascult muzică.
— Hai să mergem la cinema!
— Cu plăcere! La ce oră?`,translation:`— Что ты делаешь на выходных?
— Мне нравится читать и слушать музыку.
— Давай пойдём в кино!
— С удовольствием! Во сколько?`,pron:"Че фачь ын уикенд? · ымь плаче сэ читеск · хай сэ мерджем.",questions:[["Что выбрать: Îmi ___ cărțile?",["place","plac","plăcea"],1,"Cărțile — множественное число, поэтому plac."],["Как перевести «Hai să mergem!»?",["Давай пойдём!","Я не хочу идти","Где мы?"],0,"Hai să… — давай сделаем что-либо."]]},
{id:"lesson24",title:"Misiunea A1",subtitle:"Итоговое испытание Пуффендуя",goal:"Повторить ключевую лексику и грамматику блока A0–A1 и проверить понимание короткого диалога.",vocab:[["mă numesc","меня зовут","мэ нумеск"],["sunt din","я из","сунт дин"],["învăț","я учу(сь)","ынвэц"],["am","у меня есть","ам"],["îmi place","мне нравится","ымь плаче"],["pot să","я могу","пот сэ"],["trebuie să","мне нужно","требуе сэ"],["la ora","в ... часов","ла ора"]],grammar:"Это повторение, а не новая тема. Перед испытанием вспомни: <b>a fi</b> — sunt/ești/este; возраст — <b>Am … ani</b>; отрицание — <b>nu + глагол</b>; неопределённый артикль — <b>un/o</b>; прилагательное согласуется с существительным; время события — <b>la ora…</b>; возможность и желание — <b>pot să / vreau să</b>.",examples:[["Mă numesc Ana și sunt din Rusia.","Меня зовут Ана, и я из России."],["Am douăzeci de ani și sunt studentă.","Мне двадцать лет, и я студентка."],["Învăț română în fiecare zi.","Я учу румынский каждый день."],["Îmi place să citesc și pot să vorbesc puțin.","Мне нравится читать, и я могу немного говорить."]],listen:`— Bună! Cum te numești și de unde ești?
— Mă numesc Ana și sunt din Rusia.
— Ce faci în fiecare zi?
— Studiez medicina și învăț limba română.
— Îți place să înveți română?
— Da! Vreau să vorbesc bine și pot să exersez în fiecare zi.`,translation:`— Привет! Как тебя зовут и откуда ты?
— Меня зовут Ана, я из России.
— Что ты делаешь каждый день?
— Изучаю медицину и учу румынский язык.
— Тебе нравится учить румынский?
— Да! Я хочу хорошо говорить и могу практиковаться каждый день.`,pron:"Кум тэ нумешть ши де унде ешть? · ынвэц лимба ромынэ · пот сэ ексерсез.",questions:[["Выбери правильное: Eu ___ din Rusia.",["este","sunt","ești"],1,"С eu используется sunt."],["Как сказать «Мне нужно учиться»?",["Pot să învăț","Trebuie să învăț","Îmi place învăț"],1,"Trebuie să — нужно."],["Выбери правильную форму: două ...",["băieți","fete","băiat"],1,"Două fete — две девочки."]]}

,{id:"lesson25",title:"Ce am făcut ieri?",subtitle:"Прошедшее время Perfectul compus · 1",goal:"Рассказывать о завершённых действиях в прошлом.",vocab:[["ieri","вчера","йерь"],["am lucrat","я работал(а)","ам лукра́т"],["am învățat","я учил(а)","ам ынвэца́т"],["am vizitat","я посетил(а)","ам визита́т"],["am cumpărat","я купил(а)","ам кумпэра́т"],["am ascultat","я слушал(а)","ам аскульта́т"]],grammar:"Perfectul compus — основное разговорное прошедшее время. Формула: <b>форма a avea + причастие</b>. Для «я»: <b>am + participiu</b> — am lucrat (я работал), am învățat (я учил). Для «ты»: ai lucrat; для «он/она»: a lucrat. Причастия часто оканчиваются на -t или -ut, но есть исключения.",examples:[["Ieri am învățat română.","Вчера я учил(а) румынский."],["Am vizitat un muzeu.","Я посетил(а) музей."],["Am cumpărat pâine.","Я купил(а) хлеб."],["Ai lucrat ieri?","Ты работал(а) вчера?"]],listen:"— Ce ai făcut ieri?\n— Am mers la universitate și am învățat.\n— Ai cumpărat ceva?\n— Da, am cumpărat pâine și apă.",translation:"— Что ты делал(а) вчера?\n— Я ходил(а) в университет и занимался(ась).\n— Ты что-нибудь купил(а)?\n— Да, купил(а) хлеб и воду.",pron:"Че ай фэкут йерь? · ам мерс ла университате · ам ынвэца́т.",questions:[["Выбери форму «я учил(а)»",["ai învățat","am învățat","a învățat"],1,"Для eu используется am + причастие."],["Что означает «ieri»?",["завтра","сегодня","вчера"],2,"Ieri — вчера."]]},
{id:"lesson26",title:"Am fost, am avut, am făcut",subtitle:"Прошедшее время · неправильные формы",goal:"Использовать частые неправильные причастия.",vocab:[["am fost","я был(а)","ам фост"],["am avut","у меня было","ам авут"],["am făcut","я сделал(а)","ам фэкут"],["am mers","я ходил(а)","ам мерс"],["am văzut","я увидел(а)","ам вэзут"],["am spus","я сказал(а)","ам спус"],["am citit","я прочитал(а)","ам читит"],["am scris","я написал(а)","ам скрис"]],grammar:"У частых глаголов особые причастия: <b>a fi → fost</b>, <b>a avea → avut</b>, <b>a face → făcut</b>, <b>a merge → mers</b>, <b>a vedea → văzut</b>, <b>a spune → spus</b>, <b>a citi → citit</b>, <b>a scrie → scris</b>. Учи их сразу в сочетании с am: am fost, am avut, am făcut.",examples:[["Am fost la bibliotecă.","Я был(а) в библиотеке."],["Am avut mult de lucru.","У меня было много работы."],["Am făcut tema.","Я сделал(а) домашнее задание."],["Am văzut un film.","Я посмотрел(а) фильм."]],listen:"— Unde ai fost sâmbătă?\n— Am fost la muzeu. Am văzut o expoziție.\n— Ți-a plăcut?\n— Da! După aceea am mers la o cafenea.",translation:"— Где ты был(а) в субботу?\n— Я был(а) в музее. Посмотрел(а) выставку.\n— Тебе понравилось?\n— Да! После этого я пошёл / пошла в кафе.",pron:"Унде ай фост сымбэтэ? · ам вэзут о експози́цие · ам мерс.",questions:[["Причастие глагола «a merge»",["mergat","mers","merge"],1,"A merge → mers: am mers."],["Как сказать «я сделал(а)»?",["am facut","am făcut","a făcut"],1,"Правильно: am făcut."]]},
{id:"lesson27",title:"Ce ai făcut în weekend?",subtitle:"Вопросы и рассказ о выходных",goal:"Поддерживать разговор о прошедших событиях.",vocab:[["ce ai făcut?","что ты делал(а)?","че ай фэкут"],["unde ai fost?","где ты был(а)?","унде ай фост"],["cu cine?","с кем?","ку чине"],["apoi","потом","апой"],["după aceea","после этого","дупэ ачея"],["mai întâi","сначала","май ынтый"],["la sfârșit","в конце","ла сфыршит"]],grammar:"Вопрос о прошлом строится с формой вспомогательного глагола: <b>Ce ai făcut?</b> — Что ты сделал(а)? <b>Unde ai fost?</b> — Где ты был(а)? <b>Cu cine ai mers?</b> — С кем ты ходил(а)? Для последовательности событий используй mai întâi — сначала, apoi — потом, după aceea — после этого, la sfârșit — в конце.",examples:[["Ce ai făcut în weekend?","Что ты делал(а) на выходных?"],["Am mers la film cu prietenii.","Я ходил(а) в кино с друзьями."],["Mai întâi am luat masa, apoi am plecat.","Сначала мы поели, потом ушли."],["La sfârșit am ajuns acasă.","В конце мы добрались домой."]],listen:"— Ce ai făcut în weekend?\n— Sâmbătă am vizitat orașul cu prietenii.\n— Și duminică?\n— Mai întâi am citit, apoi am mers la bunici.",translation:"— Что ты делал(а) на выходных?\n— В субботу я осматривал(а) город с друзьями.\n— А в воскресенье?\n— Сначала я читал(а), потом поехал(а) к бабушке и дедушке.",pron:"Че ай фэкут ын уикенд? · май ынтый · апой.",questions:[["Как спросить «Где ты был(а)?»",["Unde ești?","Unde ai fost?","Ce faci?"],1,"Unde ai fost? — Где ты был(а)?"],["Что означает «după aceea»?",["до этого","после этого","вместе"],1,"După aceea — после этого."]]},
{id:"lesson28",title:"Mâine o să călătoresc",subtitle:"Будущее время с o să",goal:"Говорить о планах и предстоящих действиях.",vocab:[["mâine","завтра","мыне"],["săptămâna viitoare","на следующей неделе","сэптэмына виитоаре"],["o să merg","я пойду / поеду","о сэ мерг"],["o să învăț","я буду учиться","о сэ ынвэц"],["o să vizitez","я посещу","о сэ визитез"],["o să cumpăr","я куплю","о сэ кумпэр"],["plan","план","план"],["vacanță","каникулы / отпуск","ваканцэ"]],grammar:"Разговорное будущее часто строится как <b>o să + форма глагола</b>: <b>O să merg</b> — я пойду; <b>O să învăț</b> — я буду учиться; <b>O să vizitez</b> — я посещу. Для разных лиц меняется глагол: o să merg, o să mergi, o să meargă. Другой вариант будущего — voi + infinitiv, его разберём позже.",examples:[["Mâine o să învăț română.","Завтра я буду учить румынский."],["O să vizităm Bucureștiul.","Мы посетим Бухарест."],["Ce o să faci în vacanță?","Что ты будешь делать на каникулах?"],["O să merg la medic.","Я пойду к врачу."]],listen:"— Ce o să faci mâine?\n— O să merg la bibliotecă și o să învăț.\n— O să ai timp seara?\n— Da, o să ne vedem la cafenea.",translation:"— Что ты будешь делать завтра?\n— Я пойду в библиотеку и буду заниматься.\n— У тебя будет время вечером?\n— Да, мы увидимся в кафе.",pron:"Че о сэ фачь мыне? · о сэ мерг ла библиотекэ · о сэ ынвэц.",questions:[["Как сказать «Я буду учиться»?",["O să învăț","Am învățat","Sunt învăț"],0,"O să + глагол — будущее время."],["Что означает «săptămâna viitoare»?",["на прошлой неделе","на следующей неделе","каждый день"],1,"Săptămâna viitoare — на следующей неделе."]]},
{id:"lesson29",title:"La gară și la aeroport",subtitle:"Транспорт и покупка билетов",goal:"Спросить расписание, купить билет и понять простые объявления.",vocab:[["tren","поезд","трен"],["autobuz","автобус","аутобуз"],["avion","самолёт","авион"],["bilet","билет","билет"],["dus","в одну сторону","дус"],["dus-întors","туда и обратно","дус ынторс"],["plecare","отправление","плекаре"],["sosire","прибытие","сосире"],["peron","платформа","перон"],["întârziere","задержка","ынтырзие́ре"]],grammar:"В кассе пригодятся фразы: <b>Aș dori un bilet până la…</b> — Я хотел(а) бы билет до…; <b>La ce oră pleacă trenul?</b> — Во сколько отправляется поезд?; <b>La ce peron?</b> — С какой платформы? На табло ищи plecare — отправление и sosire — прибытие.",examples:[["Aș dori un bilet dus-întors.","Я хотел(а) бы билет туда и обратно."],["La ce oră pleacă autobuzul?","Во сколько отправляется автобус?"],["Trenul are o întârziere de zece minute.","Поезд задерживается на десять минут."],["Unde este peronul trei?","Где третья платформа?"]],listen:"— Un bilet până la Brașov, vă rog.\n— Dus sau dus-întors?\n— Dus-întors. La ce oră pleacă trenul?\n— La ora zece, de la peronul doi.",translation:"— Один билет до Брашова, пожалуйста.\n— В одну сторону или туда и обратно?\n— Туда и обратно. Во сколько отправляется поезд?\n— В десять часов, со второй платформы.",pron:"Ун билет пынэ ла Брашов · дус сау дус ынторс? · ла че орэ плекэ тренул?",questions:[["Что означает «dus-întors»?",["в одну сторону","туда и обратно","без билета"],1,"Dus-întors — туда и обратно."],["Как спросить «Во сколько отправляется поезд?»",["Cât costă trenul?","La ce oră pleacă trenul?","Unde este trenul?"],1,"La ce oră pleacă trenul?"]]},
{id:"lesson30",title:"Am rezervat o cameră",subtitle:"Отель, жильё и бронирование",goal:"Заселиться в отель и задать вопросы о номере.",vocab:[["hotel","отель","хотел"],["cameră single","одноместный номер","камера сингл"],["cameră dublă","двухместный номер","камера дублэ"],["rezervare","бронирование","резерваре"],["pașaport","паспорт","пашапорт"],["cheie","ключ","кейе"],["mic dejun","завтрак","мик дежун"],["etaj","этаж","етаж"],["liber","свободный","либер"],["ocupat","занятый","окупат"]],grammar:"Сообщить о бронировании: <b>Am o rezervare pe numele…</b> — У меня бронь на имя… <b>Micul dejun este inclus?</b> — Завтрак включён? <b>La ce etaj este camera?</b> — На каком этаже номер? <b>Am rezervat</b> — я забронировал(а), это Perfectul compus.",examples:[["Am o rezervare pe numele Popescu.","У меня бронь на имя Попеску."],["Micul dejun este inclus?","Завтрак включён?"],["Camera este la etajul doi.","Номер на втором этаже."],["Cheia este la recepție.","Ключ на стойке регистрации."]],listen:"— Bună seara! Aveți o rezervare?\n— Da, am rezervat o cameră dublă pe numele Ionescu.\n— Pentru câte nopți?\n— Pentru trei nopți. Micul dejun este inclus?\n— Da, este inclus.",translation:"— Добрый вечер! У вас есть бронирование?\n— Да, я забронировал(а) двухместный номер на имя Ионеску.\n— На сколько ночей?\n— На три ночи. Завтрак включён?\n— Да, включён.",pron:"Авэць о резерваре? · ам резерват о камера дублэ · пентру кыте но́пць?",questions:[["Как сказать «У меня есть бронирование»?",["Am o rezervare","Sunt rezervare","Vreau rezervat"],0,"Am o rezervare — у меня есть бронирование."],["Что означает «mic dejun»?",["ужин","завтрак","обед"],1,"Mic dejun — завтрак."]]},
{id:"lesson31",title:"Mai mare decât...",subtitle:"Сравнительная степень прилагательных",goal:"Сравнивать предметы, места и впечатления.",vocab:[["mai mare","больше","май маре"],["mai mic","меньше","май мик"],["mai bun","лучше","май бун"],["mai rău","хуже","май рэу"],["mai frumos","красивее","май фрумос"],["decât","чем","декыт"],["la fel de","такой же ... как","ла фел де"],["cel mai","самый","чел май"]],grammar:"Сравнительная степень: <b>mai + прилагательное + decât</b>: mai mare decât — больше, чем; mai interesant decât — интереснее, чем. Равенство: <b>la fel de… ca</b> — такой же… как. Превосходная степень: <b>cel mai / cea mai</b> + прилагательное: cel mai mare — самый большой (м. р.), cea mai mare — самая большая (ж. р.).",examples:[["Bucureștiul este mai mare decât Brașovul.","Бухарест больше Брашова."],["Cartea este mai interesantă decât filmul.","Книга интереснее фильма."],["Camera mea este la fel de mare ca a ta.","Моя комната такая же большая, как твоя."],["Este cea mai frumoasă zi.","Это самый красивый день."]],listen:"— Care oraș îți place mai mult?\n— Brașovul. Este mai mic decât Bucureștiul, dar foarte frumos.\n— Și care este cel mai interesant loc?\n— Centrul vechi, desigur.",translation:"— Какой город тебе нравится больше?\n— Брашов. Он меньше Бухареста, но очень красивый.\n— А какое место самое интересное?\n— Старый центр, конечно.",pron:"Каре ораш ыць плаче май мулт? · есте май мик · чел май интересант лок.",questions:[["Как сказать «больше, чем»?",["mai mare decât","cel mai mare","la fel de mare"],0,"Mai mare decât — больше, чем."],["Что означает «cel mai frumos»?",["красивее","самый красивый","такой же красивый"],1,"Cel mai + прилагательное — превосходная степень."]]},
{id:"lesson32",title:"Planuri și amintiri",subtitle:"Связный рассказ о прошлом и будущем",goal:"Объединять прошлые события и планы в короткий рассказ.",vocab:[["mai întâi","сначала","май ынтый"],["apoi","затем","апой"],["pentru că","потому что","пентру кэ"],["dar","но","дар"],["de aceea","поэтому","де ачея"],["în cele din urmă","в конце концов","ын челе дин урмэ"],["experiență","опыт","експериенцэ"],["amintire","воспоминание","аминтире"]],grammar:"Чтобы рассказ звучал связно, используй союзы: <b>și</b> — и, <b>dar</b> — но, <b>pentru că</b> — потому что, <b>de aceea</b> — поэтому. Для последовательности: <b>mai întâi</b> — сначала, <b>apoi</b> — затем, <b>în cele din urmă</b> — в конце концов. Комбинируй Perfectul compus для завершённых событий и <b>o să</b> для будущих планов.",examples:[["Ieri am vizitat muzeul, apoi am mers la cafenea.","Вчера я посетил(а) музей, затем пошёл / пошла в кафе."],["Mi-a plăcut orașul pentru că este frumos.","Мне понравился город, потому что он красивый."],["Săptămâna viitoare o să călătoresc.","На следующей неделе я буду путешествовать."],["Am avut o experiență minunată și o să revin.","У меня был замечательный опыт, и я вернусь."]],listen:"— Cum a fost excursia ta?\n— A fost minunată! Mai întâi am vizitat centrul orașului, apoi am mers la muzeu.\n— De ce ți-a plăcut atât de mult?\n— Pentru că oamenii au fost amabili.\n— O să te întorci?\n— Da, o să revin vara viitoare.",translation:"— Как прошла твоя поездка?\n— Замечательно! Сначала я осмотрел(а) центр города, затем пошёл / пошла в музей.\n— Почему тебе так понравилось?\n— Потому что люди были добрыми.\n— Ты вернёшься?\n— Да, вернусь следующим летом.",pron:"Кум а фост екскурсия та? · май ынтый · апой · о сэ ревин.",questions:[["Как переводится «pentru că»?",["поэтому","потому что","несмотря на"],1,"Pentru că — потому что."],["Какая конструкция выражает будущее?",["am mers","o să merg","am fost"],1,"O să + глагол — будущее время."]]}

];
if(Array.isArray(window.ADVANCED_LESSONS))lessons.push(...window.ADVANCED_LESSONS);
if(window.LESSON_DETAILS)lessons.forEach(l=>{if(window.LESSON_DETAILS[l.id])Object.assign(l,window.LESSON_DETAILS[l.id]);});
lessons.forEach((l,i)=>{
 l.questions=Array.isArray(l.questions)?l.questions:[];
 const words=l.vocab||[];
 for(let k=0;l.questions.length<8&&k<words.length;k++){
  const w=words[k],others=words.filter((_,j)=>j!==k).slice(0,2);
  if(others.length<2)continue;
  const options=[w[1],others[0][1],others[1][1]];
  const correct=0;
  l.questions.push(['Как переводится «'+w[0]+'»?',options,correct,w[0]+' означает «'+w[1]+'».']);
 }
 l.homework=l.homework||[
  'Повтори новые слова: закрой перевод и попробуй вспомнить значение каждого выражения.',
  'Перечитай грамматическое объяснение и составь три собственных примера.',
  'Прослушай диалог сначала без текста, затем с транскрипцией; повтори каждую реплику.',
  'Напиши 5–7 предложений по теме урока, используя не менее пяти новых слов.',
  'Перескажи диалог вслух своими словами и запиши себя на диктофон.'
 ];
 l.reviewWords=l.reviewWords||words.slice(0,Math.min(8,words.length)).map(x=>x[0]);
});
function applyLessonFilters(){
 const host=$("#lessonLibrary");if(!host)return;
 const q=($("#lessonSearch")?.value||"").trim().toLowerCase();
 let shown=0;
 host.querySelectorAll(".lesson-tile").forEach(tile=>{
  const ix=+tile.dataset.lesson,range=selectedMonth===null?null:monthRanges[selectedMonth];
  const monthMatch=!range||(ix>=range[0]&&ix<=range[1]);
  const match=monthMatch&&(!q||tile.dataset.search.includes(q));
  tile.hidden=!match;if(match)shown++;
 });
 host.querySelectorAll(".faculty-divider").forEach(div=>{
  let next=div.nextElementSibling,visible=false;
  while(next&&!next.classList.contains("faculty-divider")){if(!next.hidden)visible=true;next=next.nextElementSibling;}
  div.hidden=!visible;
 });
 const count=$("#lessonSearchCount");
 if(count)count.textContent=selectedMonth===null?(q?"Найдено уроков: "+shown:"Доступно уроков: "+lessons.length):months[selectedMonth][0]+" · уроков: "+shown;
}
function renderLessonCards(){
 const host=$("#lessonLibrary");if(!host)return;
 let lastHouse="";
 host.innerHTML=lessons.map((l,i)=>{
  const house=l.house||(i<24?"Пуффендуй":"Когтевран");
  const level=l.level||(i<24?"A0–A1":"A1–A2");
  const divider=house!==lastHouse?'<div class="faculty-divider"><span>'+({ "Пуффендуй":"🦡","Когтевран":"🦅","Гриффиндор":"🦁","Слизерин":"🐍"}[house]||"✦")+'</span><b>'+house+' · '+level+'</b><small>Уроки '+String(i+1).padStart(2,"0")+'–'+String(Math.min(i+1+lessons.filter(x=>(x.house||house)===house).length-1,lessons.length)).padStart(2,"0")+'</small></div>':"";
  lastHouse=house;
  return divider+'<button class="lesson-tile" data-lesson="'+i+'" data-search="'+(String(i+1)+" "+l.title+" "+l.subtitle+" "+level).toLowerCase().replace(/"/g,"&quot;")+'"><span class="lesson-tile-num">'+String(i+1).padStart(2,"0")+'</span><span class="lesson-tile-body"><b>'+l.title+'</b><small>'+level+' · '+l.subtitle+'</small></span><span class="lesson-tile-status">'+(state.completed.includes(l.id)?"✓":"↗")+'</span></button>';
 }).join("");
 host.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(+b.dataset.lesson));
 const search=$("#lessonSearch");
 if(search&&!search.dataset.bound){
  search.dataset.bound="1";
  search.addEventListener("input",()=>applyLessonFilters());
 }
 const count=$("#lessonSearchCount");if(count)count.textContent="Доступно уроков: "+lessons.length;
}
function openLesson(i){activeLesson=lessons[i];dialog.showModal();renderLesson(activeLesson);}
function getNextLessonIndex(){return lessons.findIndex(l=>!state.completed.includes(l.id));}
function renderNextLesson(){
 const i=getNextLessonIndex(),card=$("#nextLessonCard"),button=$("#startLesson");
 if(!card||!button)return;
 $("#nextLessonProgress").textContent=Math.min(state.completed.length,lessons.length)+" / "+lessons.length;
 if(i<0){$("#nextLessonEyebrow").textContent="АКАДЕМИЯ ПРОЙДЕНА";$("#nextLessonTitle").textContent="Поздравляем! Путь к B2 завершён";$("#nextLessonDescription").textContent="Все уроки отмечены как пройденные. Можно повторять материалы и тренировать экзаменационные задания.";button.textContent="Повторить первый урок";button.dataset.lessonIndex="0";card.classList.add("is-finished");}
 else{const l=lessons[i];$("#nextLessonEyebrow").textContent=state.completed.length?"СЛЕДУЮЩИЙ УРОК":"ТВОЙ ПЕРВЫЙ ШАГ";$("#nextLessonTitle").textContent="Урок "+(i+1)+" · "+l.title;$("#nextLessonDescription").textContent=l.subtitle+" · "+l.goal;button.textContent=state.completed.length?"Продолжить обучение":"Начать урок";button.dataset.lessonIndex=String(i);card.classList.remove("is-finished");}
}
$("#startLesson").onclick=()=>{const i=getNextLessonIndex();openLesson(i<0?0:i);};
$("#closeDialog").onclick=()=>dialog.close();
function recordSkill(category,correct){
 state.skillScores=state.skillScores||{};
 const score=state.skillScores[category]||(state.skillScores[category]={correct:0,total:0});
 score.total++;if(correct)score.correct++;
 save();
}
function renderLesson(l){
 const lessonIndex=lessons.indexOf(l);
 const detail=l;
 const professorByLesson={
  24:{name:"Северус Снейп",role:"Зельеварение · прошедшее время",emoji:"🧪",line:"Внимание. Сегодня разбираем прошедшее время."},
  25:{name:"Северус Снейп",role:"Зельеварение · неправильные формы",emoji:"🧪",line:"Исключения нужно запомнить: am fost, am avut, am făcut."},
  26:{name:"Северус Снейп",role:"Зельеварение · вопросы о прошлом",emoji:"🧪",line:"Отвечайте полными предложениями. Unde ai fost?"},
  27:{name:"Ремус Люпин",role:"Защита от тёмных искусств",emoji:"🌙",line:"Не бойтесь пробовать. Давайте построим фразы о планах."},
  28:{name:"Минерва Макгонагалл",role:"Трансфигурация · путешествия",emoji:"📚",line:"Точность важна даже при покупке билета."},
  29:{name:"Филиус Флитвик",role:"Заклинания · бронирование",emoji:"✨",line:"Сегодня превратим новые слова в уверенный разговор."},
  30:{name:"Северус Снейп",role:"Зельеварение · сравнения",emoji:"🧪",line:"Запомните mai, decât и согласование."},
  31:{name:"Альбус Дамблдор",role:"Директор школы · связная речь",emoji:"🪄",line:"Сегодня расскажем о прошлом и будущем."}
 };
 const teacher=professorByLesson[lessonIndex]||(l.house==="Слизерин"?{name:"Северус Снейп",role:"Куратор факультета · продвинутый румынский",emoji:"🧪",line:"Точность формулировок — не украшение, а обязанность."}:l.house==="Гриффиндор"?{name:"Ремус Люпин",role:"Практика речи и аргументации",emoji:"🌙",line:"Смелее формулируйте мысль. Ошибки — часть обучения."}:l.house==="Когтевран"?{name:"Минерва Макгонагалл",role:"Грамматика и анализ текста",emoji:"📚",line:"Сначала поймите правило, затем примените его."}:null);
 const curatorCard='<div class="snape-curator"><span class="snape-seal">🧪</span><div><b>Куратор курса: Северус Снейп</b><p>«Я буду проверять ваши ответы. Не заставляйте меня повторять очевидное».</p></div></div>';
 const teacherCard=teacher?'<div class="professor-card"><div class="professor-icon">'+teacher.emoji+'</div><div><p class="eyebrow">ВАШ ПРЕПОДАВАТЕЛЬ</p><h3>'+teacher.name+'</h3><p class="professor-role">'+teacher.role+'</p><p class="professor-line">«'+teacher.line+'»</p><button class="audio-btn" type="button" data-professor-audio>🔊 Послушать замечание профессора</button><p class="small muted">Низкий, спокойный, немного театральный системный голос — не копия голоса актёра.</p></div></div>':"";
 const allVocab=[...(l.vocab||[]),...(l.extraVocab||[])];
 const vocab=allVocab.map(v=>'<div class="word"><b>'+v[0]+'</b> — '+v[1]+' <span class="muted">('+v[2]+')</span> <button class="audio-btn" data-say="'+v[0]+'">🔊</button></div>').join("");
 const examples=l.examples.map(e=>'<p><b>'+e[0]+'</b> — '+e[1]+' <button class="audio-btn" data-say="'+e[0]+'">🔊</button></p>').join("");
 const questions=l.questions.map((q,i)=>'<div class="lesson-step quiz-question"><h4>'+ (i+1)+'. '+q[0]+'</h4>'+q[1].map((a,k)=>'<button class="answer" data-q="'+i+'" data-a="'+k+'">'+a+'</button>').join("")+'<p class="muted quiz-feedback" id="quiz-'+i+'"></p></div>').join("");
 const vocabPractice=allVocab.slice(0,Math.min(8,allVocab.length)).map((v,i)=>{
  const distractors=allVocab.filter((x,k)=>k!==i).map(x=>x[1]).slice(0,2);
  const choices=[v[1],...distractors].sort(()=>Math.random()-.5);
  const answer=choices.indexOf(v[1]);
  return '<div class="lesson-step"><p><b>'+ (i+1)+'. '+v[0]+'</b> — выбери перевод</p>'+choices.map((choice,k)=>'<button class="answer" data-vocab-q="'+i+'" data-vocab-a="'+k+'" data-vocab-correct="'+answer+'">'+choice+'</button>').join("")+'<p class="muted" id="vocab-feedback-'+i+'"></p></div>';
 }).join("");
 const translationPractice=l.examples.slice(0,Math.min(3,l.examples.length)).map((e,i)=>'<div class="lesson-step"><p><b>Переведи на русский:</b> '+e[0]+'</p><details><summary>Показать ответ и свериться</summary><p>'+e[1]+'</p></details></div>').join("");
 const writingPrompt='Напиши 5–7 предложений по теме «'+l.title+'». Используй не менее пяти слов из словаря и две грамматические конструкции урока.';
 const level=l.level||"A0–A1";
 $("#lessonTitle").textContent=String(lessonIndex+1).padStart(2,"0")+". "+l.title;
 $("#lessonContent").innerHTML=curatorCard+teacherCard+
 '<div class="lesson-step"><p class="eyebrow">УРОВЕНЬ '+level+' · ЦЕЛЬ ЗАНЯТИЯ</p><p>'+l.goal+'</p><p class="muted">Полный учебный маршрут на 120 минут: 10 мин повторение · 25 мин объяснение · 15 мин лексика · 20 мин аудирование · 20 мин упражнения · 15 мин письмо и речь · 15 мин разбор ошибок.</p><p class="muted">Не спеши: сначала пойми правило, затем выполни задания без подсказки и только после этого открой ответы.</p></div>'+
 '<div class="lesson-step"><h3>1. Слова и выражения</h3><p class="muted">Прослушай каждое слово, повтори вслух и попробуй вспомнить перевод до нажатия на подсказку.</p>'+vocab+'</div>'+
 '<div class="lesson-step"><h3>2. Грамматика простыми словами</h3><p>'+l.grammar+'</p></div>'+
 '<div class="lesson-step"><h3>3. Примеры в контексте</h3>'+examples+'</div>'+
 '<div class="lesson-step"><h3>4. Аудирование</h3><p class="muted">Сначала прослушай диалог без текста. Затем открой транскрипцию, проверь понимание и повтори реплики вслух. Голоса синтезируются браузером и могут отличаться на разных устройствах.</p><button class="primary" id="playListening">▶ Прослушать диалог</button><details><summary>Открыть транскрипцию, произношение и перевод</summary><p><b>Текст на румынском:</b></p><p>'+l.listen.replace(/\n/g,"<br>")+'</p><p><b>Приблизительное произношение:</b> '+l.pron+'</p><p><b>Перевод:</b></p><p>'+l.translation.replace(/\n/g,"<br>")+'</p></details></div>'+
 '<div class="lesson-step"><h3>5. Проверка понимания и грамматики</h3><p class="muted">Выбери ответ. После ошибки прочитай объяснение и попробуй ещё раз.</p>'+questions+'</div>'+
 '<div class="lesson-step"><h3>6. Словарный тренажёр</h3><p class="muted">Дополнительные задания по словам этого урока.</p>'+vocabPractice+'</div>'+
 '<div class="lesson-step"><h3>7. Перевод предложений</h3><p class="muted">Сначала переведи самостоятельно, затем открой эталонный вариант.</p>'+translationPractice+'</div>'+
 '<div class="lesson-step"><h3>8. Письмо</h3><p>'+writingPrompt+'</p><textarea id="lessonWriting" rows="6" placeholder="Напиши свой ответ на румынском..."></textarea><p class="muted">Черновик автоматически сохраняется на этом устройстве и синхронизируется с аккаунтом при входе.</p><button class="secondary" id="markOutput">Отметить письменную и устную практику</button><p class="muted" id="outputFeedback"></p><details><summary>Чек-лист самопроверки</summary><ul><li>Я ответила на тему, а не ушла в сторону.</li><li>Я использовала лексику урока.</li><li>Я проверила род, число и форму глагола.</li><li>Я связала предложения словами și, dar, pentru că или другими подходящими союзами.</li><li>Я перечитала текст и исправила очевидные ошибки.</li></ul></details></div>'+
 '<div class="lesson-step"><h3>9. Говорение</h3><p>Прочитай диалог вслух по ролям. Затем закрой транскрипцию и перескажи его своими словами в 4–6 предложениях.</p><button class="secondary" id="playExamples">🔊 Прослушать примеры</button><p class="muted">Задача: говорить целыми фразами, не останавливаясь после каждого слова. Если забыла слово — попробуй объяснить его другими словами.</p></div>'+
 '<div class="lesson-step"><h3>10. Итог урока</h3><p>Перед завершением проверь, что можешь:</p><ul><li>объяснить основное грамматическое правило;</li><li>вспомнить большую часть новых слов;</li><li>понять общий смысл диалога;</li><li>составить собственные фразы по теме.</li></ul></div>'+
 '<div class="dialog-actions"><button class="primary" id="completeLesson">Отметить урок как пройденный</button></div>';

 if(detail.alphabet){
  const alphabetRows=detail.alphabet.map(x=>'<tr><td><b>'+x[0]+'</b></td><td>'+x[1]+'</td><td>'+x[2]+'</td></tr>').join("");
  const soundRows=detail.specialSounds.map(x=>'<div class="lesson-step"><h4>'+x[0]+'</h4><p>'+x[1]+'</p><p><b>Пример:</b> '+x[2]+'</p></div>').join("");
  const basicRows=detail.readingBasics.map(x=>'<div class="lesson-step"><h4>'+x[0]+'</h4><p>'+x[1]+'</p></div>').join("");
  const ruleRows=detail.readingRules.map(x=>'<tr><td><b>'+x[0]+'</b></td><td>'+x[1]+'</td><td>'+x[2]+'</td></tr>').join("");
  const syllables=detail.syllablePractice.map(x=>'<div class="lesson-step"><h4>'+x[0]+'</h4><p>'+x[1]+'</p><button class="audio-btn" data-say="'+x[0]+'">🔊 Прослушать</button></div>').join("");
  const decoding=detail.decodingWords.map(x=>'<tr><td><b>'+x[0]+'</b></td><td>'+x[1]+'</td><td>'+x[2]+'</td><td><button class="audio-btn" data-say="'+x[0].replace(/-/g,"")+'">🔊</button></td></tr>').join("");
  const verbRows=detail.grammarTable.map(x=>'<tr><td>'+x[0]+'</td><td><b>'+x[1]+'</b></td><td>'+x[2]+'</td></tr>').join("");
  const explanations=detail.explanations.map(x=>'<div class="lesson-step"><h4>'+x[0]+'</h4><p>'+x[1]+'</p></div>').join("");
  const practice=detail.practice.map((p,i)=>'<div class="lesson-step"><h4>'+p.title+'</h4>'+p.items.map((item,k)=>'<p>'+(k+1)+'. '+item+'</p>').join("")+'<details><summary>Открыть ответы</summary><ol>'+p.answers.map(v=>'<li>'+v+'</li>').join("")+'</ol></details></div>').join("");
  const test=detail.finalTest.map((q,i)=>'<div class="lesson-step quiz-question"><h4>'+(i+1)+'. '+q[0]+'</h4>'+q[1].map((v,k)=>'<button class="answer" data-final-q="'+i+'" data-final-a="'+k+'">'+v+'</button>').join("")+'<p class="muted" id="final-feedback-'+i+'"></p></div>').join("");
  const readingTasks=detail.reading.tasks.map(t=>'<li>'+t+'</li>').join("");
  const homework=detail.homework.map(t=>'<li>'+t+'</li>').join("");
  const review=detail.reviewWords.join(' · ');
  const listenSteps=detail.listeningSteps.map(t=>'<li>'+t+'</li>').join("");
  $("#lessonContent").innerHTML =
   '<div class="lesson-step"><p class="eyebrow">УРОВЕНЬ A0 · 120 МИНУТ</p><h3>Маршрут занятия</h3><p>Сегодня мы не начинаем с заучивания слов. Сначала разберёмся, как читать румынские буквы и соединять их в слоги. Лишь после этого перейдём к словам, приветствиям и первым предложениям.</p><ol>'+detail.learningOrder.map(x=>'<li>'+x+'</li>').join("")+'</ol></div>'+
   '<div class="lesson-step"><h3>Часть 1. Как устроено чтение по-румынски</h3>'+basicRows+'</div>'+
   '<div class="lesson-step"><h3>Часть 2. Алфавит — 31 буква</h3><p>Сначала прочитай названия букв. Не нужно заучивать их все за один раз: важно научиться узнавать букву в слове. Подсказки русскими буквами приблизительны.</p><div class="table-wrap"><table><thead><tr><th>Буква</th><th>Название</th><th>Звуковой ориентир</th></tr></thead><tbody>'+alphabetRows+'</tbody></table></div></div>'+
   '<div class="lesson-step"><h3>Часть 3. Гласные и пять букв с диакритикой</h3><p>Гласные: A, Ă, Â, E, I, Î, O, U. Особые буквы не декоративные: значок меняет звук и смысл слова.</p>'+soundRows+'</div>'+
   '<div class="lesson-step"><h3>Часть 4. Подробные правила чтения</h3><p>Это главная часть первого занятия. Сверяйся с таблицей и произноси каждый пример вслух.</p><div class="table-wrap"><table><thead><tr><th>Буква / сочетание</th><th>Как читается</th><th>Примеры</th></tr></thead><tbody>'+ruleRows+'</tbody></table></div><p><b>Самое важное:</b> C перед E/I читается как «ч», G перед E/I — как «дж». Чтобы получить твёрдые «к» и «г» перед E/I, добавляют H: CHE/CHI и GHE/GHI.</p></div>'+
   '<div class="lesson-step"><h3>Часть 5. Учимся складывать буквы в слоги</h3><p>Не пытайся читать длинное слово целиком. Сначала проговори части, затем соедини их без паузы.</p>'+syllables+'</div>'+
   '<div class="lesson-step"><h3>Часть 6. Первые слова — пока только для тренировки чтения</h3><p>Сначала попробуй прочитать румынскую запись, не глядя на подсказку. Затем открой произношение и значение. Ударный слог в подсказке выделен заглавными буквами.</p><div class="table-wrap"><table><thead><tr><th>По слогам</th><th>Подсказка</th><th>Значение</th><th>Аудио</th></tr></thead><tbody>'+decoding+'</tbody></table></div></div>'+
   '<div class="lesson-step"><h3>Часть 7. Теперь словарь и первые фразы</h3><p>Теперь, когда ты знаешь, как читать буквы и сочетания, можно учить первые слова. Слушай, повторяй и обращай внимание на ударение.</p>'+vocab+'</div>'+
   '<div class="lesson-step"><h3>Часть 8. Самая первая грамматика: a fi — быть</h3><p>'+l.grammar+'</p><div class="table-wrap"><table><thead><tr><th>Лицо</th><th>Форма</th><th>Перевод</th></tr></thead><tbody>'+verbRows+'</tbody></table></div>'+explanations+'</div>'+
   '<div class="lesson-step"><h3>Часть 9. Примеры в контексте</h3>'+examples+'</div>'+
   '<div class="lesson-step human-audio-test"><h3>Проба настоящих голосов носителей</h3><p>Это короткие оригинальные записи людей, говорящих по-румынски. Здесь пока отдельные фразы, а не диалог: проверяем, насколько естественнее звучит живой голос.</p><div class="human-audio-sample"><b>Bună ziua</b> — добрый день · произношение: «бу́нэ зи́уа»<audio controls preload="none" src="https://upload.wikimedia.org/wikipedia/commons/9/90/LL-Q7913_%28ron%29-Andreea_Teodoraa-bun%C4%83_ziua.wav"></audio><small>Запись: Andreea Teodoraa · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-Andreea_Teodoraa-bun%C4%83_ziua.wav" target="_blank" rel="noopener">источник и лицензия CC BY-SA 4.0</a>.</small></div><div class="human-audio-sample"><b>Mulțumesc</b> — спасибо · произношение: «мулцу́меск»<audio controls preload="none" src="https://upload.wikimedia.org/wikipedia/commons/4/4f/LL-Q7913_%28ron%29-Papaeta-mul%C8%9Bumesc.wav"></audio><small>Запись: Papaeta · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-Papaeta-mul%C8%9Bumesc.wav" target="_blank" rel="noopener">источник и лицензия CC0 1.0</a>.</small></div><div class="human-audio-sample"><b>Apa</b> — вода · произношение: «а́па»<audio controls preload="none" src="https://upload.wikimedia.org/wikipedia/commons/7/7d/LL-Q7913_%28ron%29-KlaudiuMihaila-Apa.wav"></audio><small>Запись: KlaudiuMihaila · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-KlaudiuMihaila-Apa.wav" target="_blank" rel="noopener">источник и лицензия CC BY-SA 4.0</a>.</small></div><p class="muted small">Сначала послушай, не читая текст. Затем повтори фразу и сравни своё произношение. Записи воспроизводятся с Wikimedia Commons; интернет нужен.</p></div><div class="lesson-step"><h3>Часть 10. Аудирование с профессором</h3><p>Сначала прослушай румынский диалог без текста. Румынские реплики озвучиваются доступным голосом ro-RO, если он установлен в устройстве. Отдельная русская реплика преподавателя использует системный голос ru-RU с низкой подачей — это оригинальная стилизация, не голос актёра из фильма.</p><button class="primary" id="playListening">▶ Слушать диалог</button> <button class="secondary" id="playExamples">🔊 Повторить фразы</button> <button class="secondary" id="playProfessorIntro">🧪 Реплика профессора</button> <button class="secondary" id="playSnapeVoiceTest">🎙 Проверить голос Снейпа</button><p id="snapeVoiceStatus" class="muted small" aria-live="polite">Тест: низкий тембр, медленный темп, румынская речь.</p><details><summary>Открыть транскрипцию, произношение и перевод</summary><p><b>Румынский текст:</b></p><p>'+l.listen.replace(/\n/g,"<br>")+'</p><p><b>Подсказка произношения:</b> '+l.pron+'</p><p><b>Перевод:</b></p><p>'+l.translation.replace(/\n/g,"<br>")+'</p><ol>'+listenSteps+'</ol></details></div>'+
   '<div class="lesson-step"><h3>Часть 11. Чтение с пониманием</h3><p><b>'+detail.reading.text+'</b> <button class="audio-btn" data-say="'+detail.reading.text.replace(/"/g,"&quot;")+'">🔊</button></p><details><summary>Показать перевод и задания</summary><p>'+detail.reading.translation+'</p><ol>'+readingTasks+'</ol></details></div>'+
   '<div class="lesson-step"><h3>Часть 12. Практика</h3><p>Выполни задания без подсказок, а затем открой ответы.</p>'+practice+'</div>'+
   '<div class="lesson-step"><h3>Часть 13. Итоговый тест — 8 вопросов</h3>'+test+'<p id="final-score" class="muted"></p></div>'+
   '<div class="lesson-step"><h3>Часть 14. Письмо и самостоятельная речь</h3><p>Напиши 5–7 простых предложений о себе. Можно пользоваться таблицей a fi.</p><textarea id="lessonWriting" rows="6" placeholder="Mă numesc..."></textarea><p><button class="secondary" id="markOutput">Отметить практику</button></p><p id="outputFeedback" class="muted"></p></div>'+
   '<div class="lesson-step"><h3>Домашнее задание</h3><ol>'+homework+'</ol></div>'+
   '<div class="lesson-step"><h3>Накопительный словарь · день 1</h3><p>'+review+'</p></div>'+
   '<div class="lesson-step"><button class="primary" id="completeLesson">Завершить урок</button></div>';
  $("#lessonContent").innerHTML +=
   '<div class="lesson-step"><h3>Дополнительное аудирование · настоящие голоса</h3><p>Это короткие записи носителей румынского языка из Wikimedia Commons. Это разные люди, а не один голос преподавателя. Сначала прослушай запись, затем произнеси фразу сама.</p>'+
   '<div class="native-audio-sample"><b>Bună ziua! — Добрый день</b><audio controls preload="none" src="https://commons.wikimedia.org/wiki/Special:Redirect/file/LL-Q7913%20(ron)-Andreea%20Teodoraa-bun%C4%83%20ziua.wav"></audio><small>Запись: Andreea Teodoraa · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-Andreea_Teodoraa-bună_ziua.wav" target="_blank" rel="noopener">источник</a> · CC BY-SA 4.0</small></div>'+
   '<div class="native-audio-sample"><b>Mulțumesc! — Спасибо</b><audio controls preload="none" src="https://commons.wikimedia.org/wiki/Special:Redirect/file/LL-Q7913%20(ron)-Papaeta-mul%C8%9Bumesc.wav"></audio><small>Запись: Papaeta · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-Papaeta-mulțumesc.wav" target="_blank" rel="noopener">источник</a> · CC0 1.0</small></div>'+
   '<div class="native-audio-sample"><b>Apă — Вода</b><audio controls preload="none" src="https://commons.wikimedia.org/wiki/Special:Redirect/file/LL-Q7913%20(ron)-KlaudiuMihaila-Apa.wav"></audio><small>Запись: KlaudiuMihaila · <a href="https://commons.wikimedia.org/wiki/File:LL-Q7913_(ron)-KlaudiuMihaila-Apa.wav" target="_blank" rel="noopener">источник</a> · CC BY-SA 4.0</small></div>'+
   '<p class="small muted">Аудиофайлы воспроизводятся с Wikimedia Commons. Записи используются на условиях указанных лицензий; авторство и ссылки сохранены.</p></div>';
  // Подписи ячеек нужны для карточного отображения таблиц на телефонах.
  $("#lessonContent").querySelectorAll(".table-wrap table").forEach(table=>{
   const labels=Array.from(table.querySelectorAll("thead th")).map(th=>th.textContent.trim());
   table.classList.add("responsive-table");
   table.querySelectorAll("tbody tr").forEach(row=>{
    Array.from(row.cells).forEach((cell,index)=>{if(labels[index])cell.setAttribute("data-label",labels[index]);});
   });
  });
  $("#lessonContent").querySelectorAll("[data-final-q]").forEach(b=>b.onclick=()=>{
   const qi=+b.dataset.finalQ,ai=+b.dataset.finalA,q=detail.finalTest[qi],ok=ai===q[2];
   const group=$("#lessonContent").querySelectorAll('[data-final-q="'+qi+'"]');
   group.forEach(x=>{x.classList.remove("correct","wrong");if(+x.dataset.finalA===q[2])x.classList.add("correct");});
   $("#final-feedback-"+qi).textContent=(ok?"Верно! ":"Не совсем. ")+q[3];
   const done=new Set(Array.from($("#lessonContent").querySelectorAll('[data-final-q]')).filter(x=>x.classList.contains("correct")).map(x=>x.dataset.finalQ));
   $("#final-score").textContent="Правильных ответов: "+detail.finalTest.filter((_,k)=>done.has(String(k))).length+" из 8.";
   recordSkill("grammar",ok);if(ok)markStudyDay();
  });
 }
 if(!detail.alphabet){
  const readText=(detail.examples||[]).map(x=>x[0]).join(' ');
  const readTranslation=(detail.examples||[]).map(x=>x[1]).join(' ');
  const homework=(detail.homework||[]).map(x=>'<li>'+x+'</li>').join("");
  const review=(detail.reviewWords||[]).join(' · ');
  $("#lessonContent").innerHTML +=
   '<div class="lesson-step"><h3>Чтение и понимание текста</h3><p><b>'+readText+'</b></p><button class="audio-btn" data-say="'+readText.replace(/"/g,"&quot;")+'">🔊 Прослушать текст</button><details><summary>Открыть перевод и задания</summary><p>'+readTranslation+'</p><ol><li>Найди в тексте три новых слова.</li><li>Определи, какая грамматическая конструкция повторяется.</li><li>Перескажи содержание своими словами.</li></ol></details></div>'+
   '<div class="lesson-step"><h3>Домашнее задание</h3><ol>'+homework+'</ol></div>'+
   '<div class="lesson-step"><h3>Накопительный словарь</h3><p>Ключевые слова этого занятия: '+review+'. На следующем уроке вернись к ним перед изучением новой темы.</p></div>';
 }
 const writing=$("#lessonWriting");
 writing.value=state.drafts[l.id]||"";
 writing.addEventListener("input",()=>{state.drafts[l.id]=writing.value;localStorage.setItem("romanaB2",JSON.stringify(state));window.dispatchEvent(new CustomEvent("romana:state-changed",{detail:state}));});
 $("#playListening").onclick=()=>playCharacterDialogue(l.listen,Math.max(0,lessonIndex));
 const professorButton=$("#playProfessorIntro");if(professorButton)professorButton.onclick=()=>sayProfessorIntro();
 const snapeTestButton=$("#playSnapeVoiceTest");if(snapeTestButton)snapeTestButton.onclick=playSnapeVoiceTest;
 $("#playExamples").onclick=()=>playCharacterDialogue(l.examples.map(x=>x[0]).join("\n"),Math.max(0,lessonIndex));
 $("#lessonContent").querySelectorAll("[data-professor-audio]").forEach(b=>b.onclick=()=>sayProfessorIntro(teacher?.line||"Так. Начнём. Внимательность — основа успеха."));
 $("#markOutput").onclick=()=>{if(writing.value.trim().length<30){$("#outputFeedback").textContent="Добавь несколько полных предложений, затем отметь практику.";return;}recordSkill("output",true);$("#outputFeedback").textContent="Практика отмечена. Отличная работа!";markStudyDay();};
 $("#lessonContent").querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));
 $("#lessonContent").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{
  const qi=+b.dataset.q,ai=+b.dataset.a,q=l.questions[qi],ok=ai===q[2],group=$("#lessonContent").querySelectorAll('[data-q="'+qi+'"]');
  group.forEach(x=>{x.classList.remove("correct","wrong");if(+x.dataset.a===q[2])x.classList.add("correct");});
  $("#quiz-"+qi).textContent=(ok?"Верно! ":"Попробуй ещё раз. ")+q[3]+"\nСнейп: "+(ok?"Хм. Правильный ответ. Продолжайте.":"Чёрт побери! Перечитайте правило и попробуйте снова.");
  recordSkill("grammar",ok);
  if(ok){markStudyDay();state.best=Math.max(state.best||0,100);save();}
 });
 $("#lessonContent").querySelectorAll("[data-vocab-q]").forEach(b=>b.onclick=()=>{
  const qi=+b.dataset.vocabQ,group=$("#lessonContent").querySelectorAll('[data-vocab-q="'+qi+'"]');
  const ok=+b.dataset.vocabA===+b.dataset.vocabCorrect;
  group.forEach(x=>{x.disabled=true;if(+x.dataset.vocabA===+x.dataset.vocabCorrect)x.classList.add("correct");else if(x===b&&!ok)x.classList.add("wrong");});
  $("#vocab-feedback-"+qi).textContent=ok?"Верно! Отлично запомнила слово.":"Не совсем. Посмотри правильный вариант и повтори слово вслух.";
  recordSkill("vocab",ok);if(ok)markStudyDay();
 });
 $("#completeLesson").onclick=()=>{
  if(!state.completed.includes(l.id))state.completed.push(l.id);
  markStudyDay();save();renderLessonCards();renderNextLesson();dialog.close();
 };
}
function sayProfessorIntro(line="Так. Начнём с самого начала. Сначала научитесь читать. Только потом приступайте к словам. Не торопитесь."){
 if(!("speechSynthesis"in window)){alert("Озвучивание не поддерживается этим браузером.");return;}
 speechSynthesis.cancel();
 const speak=()=>{
  const voices=speechSynthesis.getVoices(),russian=voices.filter(v=>/^ru(-|_)/i.test(v.lang));
  const u=new SpeechSynthesisUtterance(line);u.lang="ru-RU";
  if(russian.length)u.voice=russian.find(v=>/google|microsoft|yandex/i.test(v.name))||russian[0];
  u.pitch=0.62;u.rate=0.8;u.volume=1;speechSynthesis.speak(u);
 };
 if(speechSynthesis.getVoices().length)speak();
 else{let used=false;const ready=()=>{if(used)return;used=true;speechSynthesis.removeEventListener("voiceschanged",ready);speak();};speechSynthesis.addEventListener("voiceschanged",ready);setTimeout(ready,900);}
}
function playSnapeVoiceTest(){
  if(!("speechSynthesis"in window)){alert("Озвучивание не поддерживается этим браузером.");return;}
  speechSynthesis.cancel();
  const phrase="Bună ziua. Astăzi vom studia cu atenție. Ascultați cu grijă și nu vă grăbiți.";
  const speak=()=>{
   const voices=speechSynthesis.getVoices(),romanian=voices.filter(v=>/^ro(-|_)/i.test(v.lang));
   const u=new SpeechSynthesisUtterance(phrase);u.lang="ro-RO";
   if(romanian.length){u.voice=romanian.find(v=>/google|microsoft|natural|premium/i.test(v.name))||romanian[0];}
   u.pitch=0.42;u.rate=0.76;u.volume=1;
   const status=$("#snapeVoiceStatus");
   if(status)status.textContent=romanian.length?"Голос устройства: "+u.voice.name+" ("+u.voice.lang+"). Подача Снейпа: низкая высота 0,42 · медленный темп 0,76.":"На устройстве не найден отдельный румынский голос. Браузер использует системный голос ro-RO; тембр может не измениться.";
   speechSynthesis.speak(u);
  };
  if(speechSynthesis.getVoices().length)speak();
  else{let used=false;const ready=()=>{if(used)return;used=true;speechSynthesis.removeEventListener("voiceschanged",ready);speak();};speechSynthesis.addEventListener("voiceschanged",ready);setTimeout(ready,1200);}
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
  const pairs=[[6,1],[0,1],[6,1],[6,7],[8,9],[10,11],[12,6],[7,8],[6,10],[9,11],[2,3],[4,5],[13,14],[15,16],[6,8],[7,12],[10,9]];
  const ravenclawPairs=[[6,14],[6,1],[6,13],[12,14],[8,15],[10,14],[6,8],[7,13]]; const pair=lessonIndex>=24&&lessonIndex<=31?ravenclawPairs[lessonIndex-24]:pairs[lessonIndex%pairs.length];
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
   u.pitch=character.name==="Северус Снейп"?0.42:character.pitch;
   u.rate=character.name==="Северус Снейп"?0.76:character.rate;
   u.volume=1;speechSynthesis.speak(u);
  });
}
$$(".practice-item").forEach(b=>b.onclick=()=>runGame(b.dataset.game));
function runGame(type){
 let area=$("#gameArea");

 if(type==="examB2"){
  const bank=[
   ["Alege forma corectă: Este important ___ regulile.",["înțeleg","să înțelegem","înțeles"],1,"После este important нужна конструкция să + conjunctiv."],
   ["Alege varianta condițională: Dacă aș avea timp, ___ mai mult.",["călătoresc","aș călători","am călătorit"],1,"Dacă aș avea... aș călători — гипотетическое условие."],
   ["Ce înseamnă «cu toate că»?",["поскольку","несмотря на то что","поэтому"],1,"Cu toate că выражает уступку."],
   ["Alege conectorul potrivit: ___, rezultatele s-au îmbunătățit.",["Prin urmare","Deși","Înainte"],0,"Prin urmare — следовательно."],
   ["Как официально начать письмо?",["Salut, ce faci?","Stimată doamnă,","Hei!"],1,"Официальное обращение — Stimată doamnă."],
   ["Что означает «a evidenția»?",["подчёркивать, выделять","откладывать","сомневаться"],0,"A evidenția — выделять, подчёркивать."],
   ["Alege forma pasivă la trecut: Documentul ___ ieri.",["a fost publicat","va publica","publică"],0,"A fost + participiu — пассив в прошедшем."],
   ["Как перевести «în opinia mea»?",["в итоге","по моему мнению","в отличие от"],1,"În opinia mea — по моему мнению."],
   ["Alege conectorul de concesie: ___ era obosit, a continuat.",["Deși","Deoarece","Prin urmare"],0,"Deși — хотя."],
   ["Что лучше включить в аргументативное эссе?",["только личное мнение без объяснения","тезис, довод, пример и вывод","список отдельных слов"],1,"B2 требует развитой и логичной аргументации."],
   ["Alege corect: Procentul a crescut ___ 10%.",["de la","cu","la"],1,"Cu указывает величину изменения: вырос на 10%."],
   ["Как точнее передать «согласно статье»?",["potrivit articolului","înainte de articol","fără articol"],0,"Potrivit articolului — согласно статье."]
  ];
  let step=0,score=0;
  function showB2(){
   if(step>=bank.length){
    const percent=Math.round(score/bank.length*100);
    state.best=Math.max(state.best||0,percent);save();
    area.innerHTML='<p class="eyebrow">ИСПЫТАНИЕ СЛИЗЕРИНА · B2</p><h3>Результат: '+score+' из '+bank.length+' ('+percent+'%)</h3><p>'+(percent>=80?'Отлично! Ты уверенно справилась с этим тренировочным блоком.':'Это диагностическая попытка. Разбери пояснения и повтори соответствующие уроки.')+'</p><p class="muted">Это авторский тренировочный тест, а не официальный экзамен или сертификат CEFR.</p><button class="primary" id="b2Again">Пройти ещё раз</button>';
    $("#b2Again").onclick=()=>runGame("examB2");return;
   }
   const q=bank[step];
   area.innerHTML='<p class="eyebrow">ПРОБНЫЙ B2 · ВОПРОС '+(step+1)+' ИЗ '+bank.length+'</p><h3>'+q[0]+'</h3>'+q[1].map((x,i)=>'<button class="answer" data-b2="'+i+'">'+x+'</button>').join("")+'<p id="b2Feedback" class="muted"></p>';
   area.querySelectorAll("[data-b2]").forEach(b=>b.onclick=()=>{
    const chosen=+b.dataset.b2,correct=chosen===q[2];
    area.querySelectorAll("[data-b2]").forEach(x=>{x.disabled=true;if(+x.dataset.b2===q[2])x.classList.add("correct");});
    if(correct)score++;
    $("#b2Feedback").textContent=(correct?"Верно! ":"Не совсем. ")+q[3];
    const next=document.createElement("button");next.className="primary";next.textContent=step===bank.length-1?"Узнать результат":"Следующий вопрос";
    next.onclick=()=>{step++;showB2();};area.appendChild(next);
    recordSkill("grammar",correct);
   });
  }
  showB2();return;
 }
 if(type==="examA2"){
  const bank=[
   ["Вчера я учил(а) румынский.",["Ieri am învățat română.","Ieri o să învăț română.","Ieri învăț."],0,"Am învățat — прошедшее время."],
   ["Tu ___ fost la muzeu.",["am","ai","a"],1,"Для tu используется ai: ai fost."],
   ["Причастие глагола a merge:",["mergat","mers","merge"],1,"A merge → mers: am mers."],
   ["Как сказать «я сделал(а)»?",["am facut","am făcut","a făcut"],1,"Правильно: am făcut."],
   ["Что означает «O să merg mâine»?",["Я ходил(а) вчера","Я пойду завтра","Я сейчас иду"],1,"O să + глагол выражает будущее."],
   ["«На следующей неделе» — это:",["săptămâna trecută","săptămâna viitoare","în fiecare zi"],1,"Săptămâna viitoare — на следующей неделе."],
   ["Билет туда и обратно:",["un bilet dus-întors","un bilet de muzeu","o cameră dublă"],0,"Dus-întors — туда и обратно."],
   ["Что означает «La ce oră pleacă trenul?»",["Где поезд?","Во сколько отправляется поезд?","Сколько стоит билет?"],1,"La ce oră pleacă trenul?"],
   ["«У меня есть бронирование»",["Sunt o rezervare","Am o rezervare","O să rezervare"],1,"Am o rezervare."],
   ["«Больше, чем»",["cel mai mare","mai mare decât","la fel de mare"],1,"Mai + прилагательное + decât."],
   ["Что означает «pentru că»?",["поэтому","потому что","после этого"],1,"Pentru că — потому что."],
   ["Выбери правильное будущее:",["Am vizitat mâine.","O să vizitez mâine.","Ieri vizitez."],1,"O să vizitez — я посещу."]
  ];
  let step=0,score=0;
  function showA2(){
   if(step>=bank.length){const percent=Math.round(score/bank.length*100);state.best=Math.max(state.best||0,percent);save();area.innerHTML='<p class="eyebrow">КОНТРОЛЬНАЯ КОГТЕВРАНА · A1–A2</p><h3>Результат: '+score+' из '+bank.length+' ('+percent+'%)</h3><p>'+(percent>=80?'Отлично! Преподаватели Когтеврана довольны.':'Хорошая попытка. Снейп велел повторить ошибки — и, пожалуй, он прав.')+'</p><p class="muted">Порог прохождения — 80%. Это тренировочный тест, не официальный сертификат CEFR.</p><button class="primary" id="a2Again">Пересдать экзамен</button>';$("#a2Again").onclick=()=>runGame("examA2");return;}
   const q=bank[step];area.innerHTML='<p class="eyebrow">ЭКЗАМЕН A1–A2 · ВОПРОС '+(step+1)+' ИЗ '+bank.length+'</p><h3>'+q[0]+'</h3>'+q[1].map((x,i)=>'<button class="answer" data-a2="'+i+'">'+x+'</button>').join("")+'<p id="a2Feedback" class="muted"></p>';
   area.querySelectorAll("[data-a2]").forEach(b=>b.onclick=()=>{const chosen=+b.dataset.a2,correct=chosen===q[2];area.querySelectorAll("[data-a2]").forEach(x=>{x.disabled=true;if(+x.dataset.a2===q[2])x.classList.add("correct")});if(correct)score++;$("#a2Feedback").textContent=(correct?"Верно! ":"Не совсем. ")+q[3];recordSkill("grammar",correct);const next=document.createElement("button");next.className="primary";next.textContent=step===bank.length-1?"Узнать результат":"Следующий вопрос";next.onclick=()=>{step++;showA2()};area.appendChild(next);});
  }
  showA2();return;
 }
 if(type==="listeningA2"){
  const script="— Severus, ce ai făcut ieri?\\n— Am corectat temele și am citit trei eseuri.\\n— Ce o să faci mâine?\\n— O să pregătesc un test. Sper că elevii vor fi atenți.\\n— Desigur, domnule profesor!";
  area.innerHTML='<p class="eyebrow">АУДИРОВАНИЕ · КОГТЕВРАН</p><h3>Разговор после урока</h3><p class="muted">Сначала прослушай диалог без текста. Затем ответь на вопросы и открой транскрипцию.</p><button class="primary" id="playA2Listening">▶ Слушать диалог</button><div class="lesson-step"><h4>Вопрос 1. Что профессор делал вчера?</h4><button class="answer" data-lq="0">Готовил тест</button><button class="answer" data-lq="1">Проверял работы и читал эссе</button><p class="muted" id="lf1"></p></div><div class="lesson-step"><h4>Вопрос 2. Что он будет делать завтра?</h4><button class="answer" data-lq="2">Готовить тест</button><button class="answer" data-lq="3">Ехать в город</button><p class="muted" id="lf2"></p></div><details><summary>Показать транскрипцию и перевод</summary><p>'+script.replace(/\\n/g,"<br>")+'</p><p><b>Перевод:</b> — Северус, что ты делал вчера? — Я проверял работы и прочитал три эссе. — Что ты будешь делать завтра? — Я подготовлю тест. Надеюсь, ученики будут внимательны. — Конечно, профессор!</p></details>';
  $("#playA2Listening").onclick=()=>playCharacterDialogue(script,24);
  area.querySelectorAll("[data-lq]").forEach(b=>b.onclick=()=>{const n=+b.dataset.lq,correct=(n===1||n===2);const group=b.parentElement.querySelectorAll("[data-lq]");group.forEach(x=>{x.disabled=true;if(+x.dataset.lq===(n<2?1:2))x.classList.add("correct")});$("#"+(n<2?"lf1":"lf2")).textContent=correct?"Верно!":"Не совсем. Открой транскрипцию и послушай ещё раз.";recordSkill("listening",correct);});
  return;
 }
 if(type==="exam"){
  const bank=[
   ["Как сказать «Меня зовут Мария»?",["Mă numesc Maria","Sunt Maria ani","Am Maria"],0,"Mă numesc… — Меня зовут…"],
   ["Выбери правильную форму: Tu ___ student.",["sunt","ești","este"],1,"С tu используется ești."],
   ["Как сказать «Мне 20 лет»?",["Sunt douăzeci ani","Am douăzeci de ani","Este douăzeci"],1,"Возраст: Am + число + de ani."],
   ["Какой артикль нужен: ___ carte?",["un","o","doi"],1,"Carte — женский род: o carte."],
   ["Выбери правильную форму: o fată ...",["bun","bună","buni"],1,"Fată — женский род: bună."],
   ["Что означает «Nu înțeleg»?",["Я понимаю","Я не понимаю","Я не знаю"],1,"Nu перед глаголом образует отрицание."],
   ["Как сказать «Я пью воду»?",["Beau apă","Mănânc apă","Fac apă"],0,"Beau — я пью."],
   ["Что означает «Cât costă?»",["Где находится?","Сколько стоит?","Который час?"],1,"Cât costă? — Сколько стоит?"],
   ["Как сказать «Мне нравится читать»?",["Îmi place să citesc","Îmi plac să citesc","Vreau citesc"],0,"Îmi place să + глагол."],
   ["Выбери перевод «Trebuie să învăț»",["Я могу учиться","Мне нужно учиться","Я люблю учиться"],1,"Trebuie să — нужно."]
  ];
  let step=0,score=0;
  function showExam(){
   if(step>=bank.length){
    const percent=Math.round(score/bank.length*100);
    state.best=Math.max(state.best||0,percent);save();
    area.innerHTML='<p class="eyebrow">ИСПЫТАНИЕ ЗАВЕРШЕНО</p><h3>Результат: '+score+' из '+bank.length+' ('+percent+'%)</h3><p>'+(percent>=80?'Отличная работа! Ты уверенно повторила основы.':'Неплохо! Посмотри ошибки и попробуй ещё раз.')+'</p><p class="muted">Ориентир для успешного прохождения этой тренировочной версии — 80%. Это учебная проверка, не официальный сертификат CEFR.</p><button class="primary" id="examAgain">Пройти ещё раз</button>';
    $("#examAgain").onclick=()=>runGame("exam");return;
   }
   const q=bank[step];
   area.innerHTML='<p class="eyebrow">ИСПЫТАНИЕ A1 · ВОПРОС '+(step+1)+' ИЗ '+bank.length+'</p><h3>'+q[0]+'</h3>'+q[1].map((x,i)=>'<button class="answer" data-exam="'+i+'">'+x+'</button>').join("")+'<p id="examFeedback" class="muted"></p>';
   area.querySelectorAll("[data-exam]").forEach(b=>b.onclick=()=>{
    const chosen=+b.dataset.exam,correct=chosen===q[2];
    area.querySelectorAll("[data-exam]").forEach(x=>{x.disabled=true;if(+x.dataset.exam===q[2])x.classList.add("correct");});
    if(correct)score++;
    $("#examFeedback").textContent=(correct?"Верно! ":"Не совсем. ")+q[3];recordSkill("grammar",correct);
    const next=document.createElement("button");next.className="primary";next.textContent=step===bank.length-1?"Узнать результат":"Следующий вопрос";next.onclick=()=>{step++;showExam();};area.appendChild(next);
   });
  }
  showExam();return;
 }
 let data={
 words:["Как переводится «Mulțumesc»?",["Пожалуйста","Спасибо","Извините"],1,"Mulțumesc — спасибо."],
 grammar:["Выбери правильное: Eu ___ studentă.",["este","sunt","ești"],1,"Eu sunt — я есть / я являюсь."],
 dialog:["Что означает «Cum te cheamă?»?",["Как тебя зовут?","Сколько тебе лет?","Откуда ты?"],0,"Cum te cheamă? — Как тебя зовут."],
 wizard:["Гермиона спрашивает: «Cum te numești?» Что ответить?",["Mă numesc Ana.","Bună seara!","La revedere!"],0,"Mă numesc Ana — Меня зовут Ана. Это оригинальный учебный диалог."]
 }[type];
 area.innerHTML='<p class="eyebrow">МИНИ-ЗАДАНИЕ</p><h3>'+data[0]+'</h3>'+data[1].map((x,i)=>'<button class="answer" data-i="'+i+'">'+x+'</button>').join("")+'<p id="gameFeedback" class="muted"></p>';
 area.querySelectorAll("button").forEach(b=>b.onclick=()=>{let ok=+b.dataset.i===data[2];area.querySelectorAll("button").forEach(x=>x.classList.remove("correct","wrong"));b.classList.add(ok?"correct":"wrong");$("#gameFeedback").textContent=(ok?"Верно! ":"Не совсем. ")+data[3];if(ok){markStudyDay();state.best=Math.max(state.best||0,100);save();}});
}

function setupReminder(){
 const timeInput=$("#reminderTime"),button=$("#reminderToggle"),status=$("#reminderStatus");
 if(!timeInput||!button||!status)return;
 timeInput.value=state.reminderTime||"19:00";
 function paint(){button.textContent=state.reminderEnabled?"Выключить напоминание":"Включить напоминание";status.textContent=state.reminderEnabled?"Снейп будет напоминать в "+(state.reminderTime||"19:00")+" (пока приложение открыто).":"Выбери время и включи ежедневное напоминание."}
 paint();
 button.onclick=async()=>{
  state.reminderTime=timeInput.value||"19:00";
  if(!state.reminderEnabled){
   if(!("Notification"in window)){status.textContent="Этот браузер не поддерживает уведомления. Используй напоминание внутри приложения.";return;}
   const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
   if(permission!=="granted"){status.textContent="Разреши уведомления в настройках браузера, чтобы Снейп мог напоминать.";return;}
   state.reminderEnabled=true;
  }else state.reminderEnabled=false;
  save();paint();
 };
}
function checkStudyReminder(){
 if(!state.reminderEnabled||!state.reminderTime||!("Notification"in window)||Notification.permission!=="granted")return;
 const now=new Date(),today=localDateKey(),hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
 if(hm>=state.reminderTime&&state.reminderSentDate!==today&&state.lastStudyDate!==today){
  new Notification("Урок румынского. Немедленно.",{body:"Чёрт побери, пора заниматься. Даже 10 минут лучше, чем ничего. — Профессор Снейп"});
  state.reminderSentDate=today;localStorage.setItem("romanaB2",JSON.stringify(state));
 }
}

renderStats();
renderLessonCards();
renderNextLesson();
setupReminder();
setInterval(checkStudyReminder,30000);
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
