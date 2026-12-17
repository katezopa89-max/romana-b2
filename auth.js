/* Română B2 account and cloud progress sync.
   Requires supabase-config.js with project URL and publishable/anon key. */
(()=>{
 const $=s=>document.querySelector(s);
 const dialog=$("#accountDialog");
 if(!dialog)return;
 const config=window.ROMANA_SUPABASE_CONFIG||{};
 const configured=!!(config.url&&config.anonKey&&!config.url.includes("YOUR-PROJECT")&&!config.anonKey.includes("YOUR_SUPABASE"));
 let client=null,user=null,mode="login",syncTimer=null;
 const status=$("#authStatus"),submit=$("#authSubmit"),modeButton=$("#authMode"),signOut=$("#authSignOut"),google=$("#googleAuth");
 const say=t=>status.textContent=t;
 const localState=()=>{try{return JSON.parse(localStorage.getItem("romanaB2")||'{"completed":[],"best":null,"streak":0}')}catch{return {completed:[],best:null,streak:0}}};
 const merge=(a,b)=>{const completed=[...new Set([...(a.completed||[]),...(b.completed||[])])];const bests=[a.best,b.best].filter(x=>typeof x==="number");return {...a,...b,completed,best:bests.length?Math.max(...bests):null,streak:Math.max(a.streak||0,b.streak||0),lastStudyDate:[a.lastStudyDate,b.lastStudyDate].filter(Boolean).sort().at(-1)||null,reminderTime:a.reminderTime||b.reminderTime,reminderEnabled:a.reminderEnabled||b.reminderEnabled};};
 const paint=()=>{const label=$("#accountButtonLabel");if(label)label.textContent=user?(user.user_metadata?.full_name||user.email||"Аккаунт").split(" ")[0]:"Войти";signOut.hidden=!user;submit.hidden=!!user;modeButton.hidden=!!user;google.hidden=!!user;$("#authEmail").disabled=!!user;$("#authPassword").hidden=!!user;$("#authName").hidden=!!user||mode!=="signup";$("#forgotPassword").hidden=!!user;$("#authIntro").textContent=user?"Аккаунт подключён. Прогресс синхронизируется с облаком.":"Создай аккаунт, чтобы сохранять прогресс и открывать курс на разных устройствах.";};
 const sync=async()=>{
  if(!client||!user)return;
  const local=localState();
  const {data:row,error}=await client.from("profiles").select("progress").eq("id",user.id).maybeSingle();
  if(error){say("Вход выполнен, но облачный профиль пока не готов. Проверь SQL-настройку таблицы profiles.");return;}
  if(row?.progress){const combined=merge(row.progress,local);localStorage.setItem("romanaB2",JSON.stringify(combined));}
  const progress=localState();
  const {error:saveError}=await client.from("profiles").upsert({id:user.id,display_name:user.user_metadata?.full_name||user.email,progress,updated_at:new Date().toISOString()});
  if(saveError)say("Аккаунт работает, но не удалось сохранить прогресс: "+saveError.message);
  else say("Ты вошла! Прогресс сохранён в облаке. Можно продолжать на другом устройстве.");
 };
 const scheduleSync=()=>{if(!client||!user)return;clearTimeout(syncTimer);syncTimer=setTimeout(async()=>{const {error}=await client.from("profiles").upsert({id:user.id,display_name:user.user_metadata?.full_name||user.email,progress:localState(),updated_at:new Date().toISOString()});if(error)say("Не удалось синхронизировать прогресс. Проверь соединение.");},1200);};
 $("#accountOpen").addEventListener("click",()=>dialog.showModal());
 $("#accountClose").addEventListener("click",()=>dialog.close());
 modeButton.addEventListener("click",()=>{mode=mode==="login"?"signup":"login";submit.textContent=mode==="login"?"Войти":"Зарегистрироваться";modeButton.textContent=mode==="login"?"Создать аккаунт":"У меня уже есть аккаунт";$("#authName").hidden=mode!=="signup";$("#authPassword").autocomplete=mode==="login"?"current-password":"new-password";say(mode==="signup"?"После регистрации может прийти письмо для подтверждения адреса.":"Войди в существующий аккаунт.");});
 submit.addEventListener("click",async()=>{
  if(!client){say("Сервер авторизации ещё не подключён. Сначала создай проект Supabase и добавь его URL и публичный ключ в supabase-config.js.");return;}
  const email=$("#authEmail").value.trim(),password=$("#authPassword").value,name=$("#authName").value.trim();
  if(!email||!password){say("Введи электронную почту и пароль.");return;}
  if(password.length<8){say("Пароль должен содержать не менее 8 символов.");return;}
  submit.disabled=true;
  try{
   if(mode==="signup"){
    const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:name||email.split("@")[0]},emailRedirectTo:location.origin+location.pathname}});
    if(error)throw error;
    if(data.session){user=data.user;paint();await sync();}
    else say("Аккаунт создан. Проверь почту и подтверди адрес, затем войди в Академию.");
   }else{
    const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;paint();await sync();
   }
  }catch(e){say("Не получилось: "+e.message);}finally{submit.disabled=false;}
 });
 google.addEventListener("click",async()=>{if(!client){say("Сначала подключим проект Supabase. Затем включим Google OAuth в его настройках.");return;}const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)say("Ошибка входа через Google: "+error.message);});
 $("#forgotPassword").addEventListener("click",async()=>{if(!client){say("Сначала подключим Supabase.");return;}const email=$("#authEmail").value.trim();if(!email){say("Сначала введи свою почту.");return;}const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});say(error?"Не удалось отправить письмо: "+error.message:"Письмо для сброса пароля отправлено, проверь почту.");});
 signOut.addEventListener("click",async()=>{if(client){const {error}=await client.auth.signOut();if(error){say(error.message);return;}}user=null;paint();say("Ты вышла из аккаунта. Локальный прогресс на этом устройстве сохранён.");});
 window.addEventListener("romana:state-changed",scheduleSync);
 window.ROMANA_GET_ACCESS_TOKEN=async()=>{if(!client)return null;const {data,error}=await client.auth.getSession();if(error)throw error;return data.session?.access_token||null;};
 if(configured&&window.supabase?.createClient){
  client=window.supabase.createClient(config.url,config.anonKey);
  client.auth.getSession().then(async({data})=>{user=data.session?.user||null;paint();if(user)await sync();});
  client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;paint();});
 }else say("Личный кабинет подготовлен. Чтобы включить регистрацию и синхронизацию, нужно подключить твой проект Supabase.");
 paint();
})();
