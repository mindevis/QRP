# qRP

qRP — ролевой сервер для FiveM. Игровая логика написана на TypeScript и разложена по модулям. С базой говорит только ядро.

Журнал: [mindevis.github.io/QRP](https://mindevis.github.io/QRP/). Код: [github.com/mindevis/QRP](https://github.com/mindevis/QRP).

Сейчас в игре есть загрузка, вход, выбор и создание персонажа, меню F1 и админка F9. Каталоги причёсок, бровей, бород и веснушек снимаются в кабинке. Модуль `qrp-ai` ходит в свою языковую модель (совместимую с OpenAI или в Ollama) и по снимку предлагает названия, а в редакторе помогает собрать лицо. RAG проверяется отдельно и отдельным модулем ещё не оформлен.

Кто хочет подключиться к разработке: окружение описано в [CONTRIBUTING.md](CONTRIBUTING.md) и на [странице журнала](https://mindevis.github.io/QRP/develop.html). Вопросы без деталей уязвимостей — в [Issues](https://github.com/mindevis/QRP/issues). Уязвимости — через [security advisory](https://github.com/mindevis/QRP/security/advisories/new), как написано в [SECURITY.md](SECURITY.md).

qRP is a FiveM roleplay server. Game logic is TypeScript, split into modules, and only the core talks to PostgreSQL. The setup for a local server is in CONTRIBUTING.md.

## Модули

| Модуль | Что делает |
| --- | --- |
| qrp-core | Общая тема, масштаб интерфейса, доступ к базе и к модели |
| qrp-database | PostgreSQL. Схему поднимает сам при старте |
| qrp-auth | Экран загрузки и вход. Выключить нельзя |
| qrp-characters | Выбор, создание и внешность |
| qrp-menu | Меню персонажа, клавиша F1 |
| qrp-admin | Админка, клавиша F9. Каталоги внешности |
| qrp-ai | Адрес, токен и модель. Названия и лицо |
| qrp-items | Предметы, которые добавил администратор |
| qrp-vehicles | Каталог машин игры |
| qrp-interiors | Каталог интерьеров и точка редактора |
| qrp-commands | Команды сервера |
| qrp-radio | qRP FM. Выключено, пока у трека нет файла |
| qrp-news | Журнал на загрузке. По умолчанию выключен |

## Сборка

Нужны Node.js 22 и зависимости из `package.json`.

```bash
npm install
npm run build
```

Сборка пишет `dist` и `nui/app.js`, на которые смотрит `fxmanifest.lua`. Новые скрипты на Lua не добавляются.
