Română B2 — PWA + подготовка к нативной сборке + авторизация.

Текущая веб-версия:
https://katezopa89-max.github.io/romana-b2/

Возможности:
- адаптивный курс с уроками и практикой;
- локальный прогресс;
- волшебный котёл серии занятий;
- PWA manifest и service worker;
- интерфейс личного кабинета: email/password, Google OAuth, сброс пароля;
- подготовлена схема облачного профиля Supabase;
- Capacitor config для последующей сборки Android/iOS.

ПОДКЛЮЧЕНИЕ SUPABASE:
1. Создать проект на https://supabase.com/.
2. В SQL Editor выполнить содержимое supabase-schema.sql.
3. В Project Settings → API скопировать Project URL и publishable/anon key.
4. В supabase-config.js заменить YOUR-PROJECT и YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY.
   Это публичный ключ клиента. Никогда не вставлять service_role key.
5. В Authentication → URL Configuration добавить:
   https://katezopa89-max.github.io/romana-b2/
6. В Authentication → Providers включить Email.
7. Для Google OAuth включить Google provider и указать Client ID/Secret, созданные в Google Cloud Console; callback URL взять из Supabase provider settings.
8. После настройки email signup может потребовать подтверждение почты.

APPLE:
Apple Sign In пока не включён. Добавим позже после настройки Apple Developer credentials.

NATIVE APP:
Проект содержит Capacitor scaffolding. Для Android нужны Node.js, Android Studio и Android SDK.
Для iOS/iPadOS нужна macOS с Xcode и Apple Developer account для публикации.
Capacitor-платформы ещё не сгенерированы и сборки APK/IPA пока нет.

БЕЗОПАСНОСТЬ:
- Не хранить service_role key в клиентском приложении.
- RLS policies в SQL ограничивают чтение и изменение профиля владельцем аккаунта.
- Не использовать один пароль от важных личных сервисов.
