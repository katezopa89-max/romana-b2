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
$$(".month").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.month;alert(months[i][0]+"\n\n"+months[i][1]+"\n\nМатериалы этого модуля будут открываться по мере прохождения курса.");}));
const dialog=$("#lessonDialog");
$("#startLesson").onclick=()=>{dialog.showModal();renderLesson()};
$("#closeDialog").onclick=()=>dialog.close();
function renderLesson(){$("#lessonContent").innerHTML=`
<div class="lesson-step"><h3>1. Первые приветствия</h3>
<div class="word"><b>Salut!</b> — Привет! <button onclick="say('Salut!')">🔊</button></div>
<div class="word"><b>Bună ziua!</b> — Добрый день! <button onclick="say('Bună ziua!')">🔊</button></div>
<div class="word"><b>Bună dimineața!</b> — Доброе утро! <button onclick="say('Bună dimineața!')">🔊</button></div>
<div class="word"><b>La revedere!</b> — До свидания! <button onclick="say('La revedere!')">🔊</button></div></div>
<div class="lesson-step"><h3>2. Представляемся</h3><p><b>Mă numesc Ana.</b> — Меня зовут Ана.</p><p><b>Sunt studentă.</b> — Я студентка.</p><p><b>Învăț limba română.</b> — Я учу румынский язык.</p><p class="muted">Подсказка: <i>mă numesc</i> буквально означает «я называюсь».</p></div>
<div class="lesson-step"><h3>3. Проверь себя</h3><p>Как сказать «Добрый день»?</p><button class="answer" data-correct="false">Salut!</button><button class="answer" data-correct="true">Bună ziua!</button><button class="answer" data-correct="false">La revedere!</button><p id="feedback" aria-live="polite"></p></div>
<div class="lesson-step"><h3>4. Твоя первая фраза</h3><p>Произнеси вслух: <b>Salut! Mă numesc ...</b></p><p class="muted">Впиши своё имя в конце и повтори фразу три раза.</p></div>
<div class="dialog-actions"><button class="primary" id="completeLesson">Отметить урок как пройденный</button></div>`;
$$(".answer").forEach(b=>b.onclick=()=>{$$(".answer").forEach(x=>x.classList.remove("correct","wrong"));b.classList.add(b.dataset.correct==="true"?"correct":"wrong");$("#feedback").textContent=b.dataset.correct==="true"?"Правильно! Bună ziua! — Добрый день.":"Пока не совсем. Попробуй ещё раз.";});
$("#completeLesson").onclick=()=>{if(!state.completed.includes("lesson1"))state.completed.push("lesson1");save();dialog.close();$("#startLesson").textContent="Урок пройден ✓";};}
function say(t){if("speechSynthesis"in window){let u=new SpeechSynthesisUtterance(t);u.lang="ro-RO";speechSynthesis.speak(u)}else alert("Озвучивание не поддерживается этим браузером.");}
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
