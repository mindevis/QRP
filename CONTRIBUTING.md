# Как подключиться к разработке qRP

Репозиторий: [github.com/mindevis/QRP](https://github.com/mindevis/QRP). Та же инструкция на журнале: [mindevis.github.io/QRP/develop.html](https://mindevis.github.io/QRP/develop.html).

Игровая логика — TypeScript. `fxmanifest.lua` остаётся: FiveM загружает ресурс только через него, а `client_script` и `server_script` указывают на собранный JavaScript. После правки исходников нужна сборка. Новые файлы `.lua` для логики не добавляются.

## Что поставить

1. [Git](https://git-scm.com/).
2. [Node.js 22](https://nodejs.org/). Сборка базы целится в эту версию.
3. [PostgreSQL](https://www.postgresql.org/). Локальная база из `server.cfg`: пользователь `qrp`, пароль `qrp`, база `qrp`, адрес `127.0.0.1:5432`.
4. Сервер FiveM (FXServer) со сборкой игры **b3889**. В `server.cfg` это `sv_enforceGameBuild 3889`.
5. Клиент FiveM той же сборки, чтобы зайти на свой сервер.

Токен языковой модели в репозиторий не кладётся. Его вписывают в админке, раздел «ИИ», уже на запущенном сервере. Туда же — адрес и имя модели. Подойдёт сервер, совместимый с OpenAI, или Ollama.

## Поднять сервер

Короткий путь — рецепт txAdmin из `recipe.yaml`. Он забирает этот репозиторий, стандартные ресурсы CitizenFX, pma-voice и bob74_ipl и кладёт `server.cfg` на место.

Ручной путь:

```bash
git clone https://github.com/mindevis/QRP.git
cd QRP
npm install
npm run build
```

Дальше папка `resources/[qrp]` должна лежать в ресурсах FXServer. Рядом нужны ресурсы из рецепта: `[cfx-default]`, `pma-voice`, `bob74_ipl`. Файл `server.cfg` из корня репозитория уже содержит `ensure [qrp]` и строку базы:

```
set qrp_database_url "postgresql://qrp:qrp@127.0.0.1:5432/qrp"
```

При старте `qrp-database` сам создаёт таблицы. Файл `resources/[qrp]/qrp-database/sql/schema.sql` — справочная схема, руками его выполнять не нужно, если ресурс подключился к базе.

В консоли сервера должно появиться `[qrp-database] connected`.

## Права администратора

Админка открывается на **F9**, меню персонажа — на **F1**. Право называется `qrp.admin`. В `server.cfg` оно уже выдано группе `group.admin`.

В txAdmin мастер сервера попадает в эту группу через `{{addPrincipalsMaster}}`. На своём сервере без мастера добавьте идентификатор в `permissions.cfg`:

```
add_principal identifier.fivem:ВАШ_ID group.admin
```

Идентификатор виден в консоли сервера в момент входа.

## Как устроен код

- Исходники модуля: `resources/[qrp]/<модуль>/src`.
- Интерфейс: `resources/[qrp]/<модуль>/nui/src`, собирается в `nui/app.js`.
- Общий вид: `resources/[qrp]/qrp-core/nui/theme.css`. Цвет акцента `#e07a3d`, шрифты Sora и Manrope, фон `#070708`.
- С базой из других модулей не ходят. Просят ядро, ядро зовёт `qrp-database`.
- `qrp-radio` и `qrp-news` стартуют выключенными. Файл трека в репозиторий не входит. Пустой плейлист прячет форму радио. Если радио скрыто, а новости включены, журнал встаёт на место радио.
- Кабинка причёсок остаётся в комнате снимка `{x:402.91, y:-996.36, z:-99}`. Редактор персонажа стоит в гардеробе Майкла, пока точку не сменят в админке.

После правки TypeScript снова выполните `npm run build` и перезапустите затронутый ресурс или сервер. В игру попадает собранный JavaScript, не исходник.

## Куда писать

Вопрос или предложение без описания уязвимости — [Issues](https://github.com/mindevis/QRP/issues).

Уязвимость — только через [закрытый security advisory](https://github.com/mindevis/QRP/security/advisories/new). В issue и в pull request подробности дыры не пишут. Это правило из [SECURITY.md](SECURITY.md).
