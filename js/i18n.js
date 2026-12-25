// Russian version of the app.
// The pages are written in English. When Russian is on, this file changes every text on the screen:
// first it looks for the whole text in the list (RU), then it tries the patterns (RULES).
// A text that is not found stays in English, so nothing breaks.
import { state } from './store.js';

const p = (n, one, few, many) => { // 1 день, 2 дня, 5 дней
  const a = Math.abs(n) % 100, b = a % 10;
  return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many;
};
const ofDays = n => `${n} ${p(n, 'дня', 'дней', 'дней')}`; // из 1 дня, из 3 дней
const unit = (n, u) => `${n} ${u === 'reps' ? p(n, 'раз', 'раза', 'раз') : UNIT[u]}`; // 1 раз, 3 раза, 5 раз
const days = n => `${n} ${p(n, 'день', 'дня', 'дней')}`;

const WEEKDAYS = { Monday: 'Понедельник', Tuesday: 'Вторник', Wednesday: 'Среда', Thursday: 'Четверг', Friday: 'Пятница', Saturday: 'Суббота', Sunday: 'Воскресенье' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_NAME = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTH_OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTH_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const month = name => MONTHS.indexOf(name);
const ANY_MONTH = MONTHS.join('|');
const UNIT = { reps: 'раз', sec: 'сек' };
const SKILL = { 'pull-ups': 'подтягивания', 'push-ups': 'отжимания', handstand: 'стойка на руках', 'l-sit': 'уголок' };

const RU = {
  // ----- bottom bar and common words
  Today: 'Сегодня', Health: 'Здоровье', Blog: 'Блог', Studies: 'Учёба', Later: 'Потом',
  Save: 'Сохранить', Delete: 'Удалить', 'Tap again to delete': 'Нажми ещё раз, чтобы удалить', Deleted: 'Удалено', Saved: 'Сохранено',
  Done: 'Готово', Now: 'Сейчас', Next: 'Дальше', Earlier: 'Раньше', Best: 'Рекорд', Write: 'Написать', Date: 'Дата', Notes: 'Заметки',
  Mon: 'Пн', Tue: 'Вт', Wed: 'Ср', Thu: 'Чт', Fri: 'Пт', Sat: 'Сб', Sun: 'Вс',
  Monday: 'Понедельник', Tuesday: 'Вторник', Wednesday: 'Среда', Thursday: 'Четверг', Friday: 'Пятница', Saturday: 'Суббота', Sunday: 'Воскресенье',
  Settings: 'Настройки', 'Your ideas are waiting': 'Твои идеи ждут', 'Add them to my app': 'Добавить в приложение', 'Added! Look at Blog and Later.': 'Добавлено! Смотри «Блог» и «Потом».',
  'from your first plan. Nothing in the app will be changed or deleted.': 'из твоего первого плана. В приложении ничего не изменится и не удалится.', 'Your device did not save this. Is private mode on?': 'Устройство не сохранило это. Может быть, включён приватный режим?',
  'Please write something here first.': 'Сначала напиши здесь что-нибудь.',
  'Please choose a date, not in the future.': 'Выбери дату, но не в будущем.', 'Please choose a date.': 'Выбери дату.',
  'Please write a real email address.': 'Напиши настоящий адрес почты.', 'The password needs 8 letters or more.': 'В пароле должно быть 8 знаков или больше.',
  'Nothing here yet.': 'Здесь пока пусто.',

  // ----- Today
  'Good morning,': 'Доброе утро,', 'Good afternoon,': 'Добрый день,', 'Good evening,': 'Добрый вечер,', 'Good night,': 'Доброй ночи,',
  'Good morning': 'Доброе утро', 'Good afternoon': 'Добрый день', 'Good evening': 'Добрый вечер', 'Good night': 'Доброй ночи', 'Hello!': 'Привет!',
  'Hello! What is your name?': 'Привет! Как тебя зовут?', 'Tell me': 'Сказать',
  'No backup yet.': 'Копии ещё нет.', 'Save one': 'Сохранить',
  Languages: 'Языки', Gym: 'Спортзал', 'videos this week': 'видео за неделю', 'days this week': 'дней за неделю',
  // ----- the schedule page
  Schedule: 'Расписание', 'See my week and month': 'Посмотреть неделю и месяц', Day: 'День', 'by day': 'за днём', Week: 'Неделя', Month: 'Месяц',
  'All habits': 'Все привычки', 'Whole day': 'Весь день', 'Week before': 'Неделя раньше', 'Week after': 'Неделя позже', 'Film this video': 'Снять это видео',
  '"Any time" means that this habit has no time in your plan yet.': '«В любое время» значит, что у этой привычки ещё нет времени в плане.', 'Add a time in Settings': 'Добавить время в Настройках',
  'My month and goals': 'Мой месяц и цели',
  'Mark as done': 'Отметить', 'Go back': 'Вернуться', 'Any time': 'В любое время',
  'Daily habits': 'Привычки дня', 'Make it a rest day': 'Сделать днём отдыха', 'Rest day is on 🌿 Turn off': 'День отдыха 🌿 Выключить',
  'Past days': 'Прошлые дни', 'Rest day': 'День отдыха', 'Free day': 'Свободный день', 'Start today': 'Начни сегодня',
  'My day': 'Мой день', 'Saigon time': 'Время Сайгона', 'No fixed times': 'Без точного времени',
  'Week review': 'Итоги недели', 'On Sunday, take a quiet moment. What went well? What do you want to change?': 'В воскресенье найди тихую минуту. Что получилось? Что хочется изменить?',
  'Change my review': 'Изменить итоги', 'Write my review': 'Написать итоги', 'Last week': 'Прошлая неделя', 'All my reviews': 'Все мои итоги',
  'What went well': 'Что получилось', 'What to change': 'Что изменить',
  'How was this week?': 'Как прошла неделя?', 'Review saved': 'Итоги сохранены', 'What went well?': 'Что получилось?', 'What do you want to change?': 'Что хочется изменить?',
  'Small things count too': 'Мелочи тоже считаются', 'One thing is enough': 'Достаточно одного',
  'Nothing is planned': 'Ничего не запланировано',

  // ----- habits and the day plan that come with the app
  'Blog time': 'Время для блога', Walk: 'Прогулка', Reading: 'Чтение', 'Slept on time': 'Сон вовремя',
  'Any language': 'Любой язык', 'By the sea': 'У моря', 'Or audiobook': 'Или аудиокнига', 'Last night': 'Прошлой ночью',
  'Wake up': 'Подъём', 'Drink some water': 'Выпей воды', Breakfast: 'Завтрак', 'Something light': 'Что-нибудь лёгкое', 'Something light, before the gym': 'Что-нибудь лёгкое, перед залом',
  'Swim and walk': 'Плавание и прогулка', 'With an audiobook': 'С аудиокнигой', Calisthenics: 'Калистеника', 'At the gym': 'В зале',
  'Film, edit or find ideas': 'Снимать, монтировать или искать идеи', Lunch: 'Обед', 'Eat slowly': 'Ешь не спеша',
  'Freelance work': 'Фриланс', '3 hours of design': '3 часа дизайна', Japanese: 'Японский', '30 minutes': '30 минут',
  'Sunset walk': 'Прогулка на закате', 'By the sea, or Crash Course': 'У моря, или Crash Course', Dinner: 'Ужин', 'And call family': 'И позвонить семье',
  'Free time': 'Свободное время', 'Guitar, or anything you like': 'Гитара или что угодно', 'Screens off': 'Экраны выключить', 'Rest your eyes': 'Дай глазам отдохнуть',
  Sleep: 'Сон', 'Good night': 'Доброй ночи', 'Filming day': 'День съёмок', 'Film 2 or 3 videos': 'Снять 2 или 3 видео',
  'Extra training, if you want': 'Тренировка по желанию', Beach: 'Пляж', 'Rest and enjoy the sea': 'Отдыхай и радуйся морю', Guitar: 'Гитара', 'Just for fun': 'Просто для удовольствия',
  'A few quiet pages': 'Несколько тихих страниц', 'Plan next week': 'План на следующую неделю', '20 minutes': '20 минут', 'Free day': 'Свободный день',

  // ----- My month
  Step: 'Шаг', 'by step': 'за шагом', 'Big goals': 'Большие цели', 'The long way': 'Долгий путь', 'Pull-ups': 'Подтягивания', Books: 'Книги',
  'Tap a day to see it or to fix it.': 'Нажми на день, чтобы посмотреть или исправить его.',
  'This month in numbers': 'Месяц в цифрах', 'gym days': 'дней в зале', 'videos posted': 'видео выложено', 'of languages': 'языков',
  'book finished': 'книга прочитана', 'books finished': 'книг прочитано', 'Week reviews': 'Итоги недель', 'Change this review': 'Изменить эти итоги',

  // ----- Health
  'A little': 'Немного', stronger: 'сильнее', 'Push-ups': 'Отжимания', Handstand: 'Стойка на руках', 'L-sit': 'Уголок',
  'No results yet.': 'Результатов пока нет.', 'Add your first one, and your chart will grow here.': 'Добавь первый, и здесь начнёт расти твой график.',
  'Change goal': 'Изменить цель', 'Set a goal': 'Поставить цель', 'reps, your best': 'раз, твой рекорд', 'sec, your best': 'сек, твой рекорд', 'no result yet': 'пока нет результата',
  'Goal reached! 🎉': 'Цель достигнута! 🎉', 'Add result': 'Добавить результат', 'Gym this week': 'Зал на этой неделе', Results: 'Результаты',
  'Show less': 'Показать меньше', Steps: 'Шаги', 'All steps done. You are amazing! 🎉': 'Все шаги пройдены. Ты молодец! 🎉', 'Undo the last step': 'Отменить последний шаг',
  'Step done. The next one is open!': 'Шаг пройден. Открыт следующий!',
  'How many seconds?': 'Сколько секунд?', 'How many reps?': 'Сколько раз?', 'Note (if you want)': 'Заметка (если хочешь)', 'For example: felt tired, new bar': 'Например: усталость, новый турник',
  'Mark this day as a gym day': 'Отметить этот день как день зала', 'Result saved. Well done!': 'Результат сохранён. Молодец!',
  'Write 0 if you do not want a goal.': 'Напиши 0, если цель не нужна.', 'Goal saved': 'Цель сохранена', Seconds: 'Секунды', Reps: 'Разы',
  'Wall plank, feet on the wall: 30 sec': 'Планка с ногами на стене: 30 сек', 'Chest to the wall handstand: 30 sec': 'Стойка грудью к стене: 30 сек',
  'Chest to the wall handstand: 60 sec': 'Стойка грудью к стене: 60 сек', 'Kick up to the wall, 5 times in a row': 'Выход в стойку у стены, 5 раз подряд',
  'Take one foot off the wall: 5 sec': 'Убрать одну ногу от стены: 5 сек', 'Take both feet off the wall: 3 sec': 'Убрать обе ноги от стены: 3 сек',
  'Free handstand: 5 sec': 'Свободная стойка: 5 сек', 'Free handstand: 15 sec': 'Свободная стойка: 15 сек', 'Free handstand: 30 sec': 'Свободная стойка: 30 сек',
  'Sit and push the floor, feet stay down: 20 sec': 'Сидя, толкать пол руками, ноги на полу: 20 сек', 'Tuck sit, knees to the chest: 10 sec': 'Группировка, колени к груди: 10 сек',
  'Tuck sit: 20 sec': 'Группировка: 20 сек', 'One leg straight: 10 sec each side': 'Одна нога прямая: по 10 сек', 'L-sit: 5 sec': 'Уголок: 5 сек', 'L-sit: 15 sec': 'Уголок: 15 сек', 'L-sit: 30 sec': 'Уголок: 30 сек',

  // ----- Blog
  'Film it,': 'Сними,', 'post it': 'выложи', 'TikTok, Shorts, VK Clips': 'TikTok, Shorts, VK Клипы', 'VK Clips': 'VK Клипы',
  'This week': 'Эта неделя', Filmed: 'Снято', 'before the first post': 'до первой публикации', 'All posted': 'Всего выложено', 'goal for 6 months': 'цель на 6 месяцев',
  Videos: 'Видео', All: 'Все', Idea: 'Идея', Script: 'Сценарий', Edited: 'Смонтировано', Posted: 'Выложено', Video: 'Видео',
  'Life by the sea': 'Жизнь у моря', 'Making things': 'Творчество', First: 'Важное',
  'Search in videos': 'Поиск по видео', 'No video with these words.': 'Нет видео с такими словами.', 'Film this week': 'Снять на этой неделе',
  'Change video': 'Изменить видео', 'New video idea': 'Новая идея для видео', 'Idea added': 'Идея добавлена', 'What is the video about?': 'О чём видео?',
  'For example: my morning by the sea': 'Например: моё утро у моря', 'First sentence (the hook)': 'Первая фраза (крючок)', 'What do you say in the first 3 seconds?': 'Что ты скажешь в первые 3 секунды?',
  Topic: 'Тема', 'Posted on': 'Выложено', 'Film it on (you can leave it empty)': 'Когда снять (можно оставить пустым)', 'Already posted on': 'Уже выложено в',
  'Important: show it first': 'Важное: показывать первым', 'Script, places, music...': 'Сценарий, места, музыка...',
  'Posted! 🎉': 'Выложено! 🎉', 'Filmed! 🎬': 'Снято! 🎬',

  // ----- Studies
  Little: 'Мало-', 'by little': 'помалу', 'No study time yet today': 'Сегодня ещё не было учёбы', English: 'Английский', Vietnamese: 'Вьетнамский',
  '30 minutes a day': '30 минут в день', 'Writing and YouTube': 'Письмо и YouTube', 'For daily life': 'Для жизни', '10 min': '10 мин',
  'To read': 'Хочу прочитать', 'Add the books you want to read.': 'Добавь книги, которые хочешь прочитать.', Start: 'Начать', Finish: 'Закончить',
  'Finished! 🎉': 'Прочитано! 🎉', 'Moved to Reading': 'Перенесено в «Читаю»', '1 video': '1 видео', 'Add your first topic.': 'Добавь первую тему.',
  'Change the date to fix an earlier day.': 'Поменяй дату, чтобы исправить прошлый день.', 'Minutes on that day': 'Минут в этот день',
  'Change book': 'Изменить книгу', 'New book': 'Новая книга', 'Book added': 'Книга добавлена', Title: 'Название', Author: 'Автор', 'Where is it?': 'Где она?',
  'Finished on': 'Прочитано', 'How was it?': 'Как тебе книга?', 'No mark': 'Без оценки', 'Ideas, quotes, what you felt...': 'Мысли, цитаты, впечатления...',
  'I count in': 'Считаю в', Pages: 'Страницах', 'Hours (audiobook)': 'Часах (аудиокнига)', h: 'ч', min: 'мин', Hours: 'Часы', 'How much is done': 'Сколько уже прочитано или прослушано',
  'How much is in the whole book (0 = I do not know)': 'Сколько всего в книге (0 = не знаю)', 'My review': 'Мой отзыв', 'What did you like? Who should read it?': 'Что понравилось? Кому стоит прочитать?',
  'The done part is bigger than the whole book.': 'Прочитано больше, чем есть в книге.',
  'Change topic': 'Изменить тему', 'New topic': 'Новая тема', 'Topic added': 'Тема добавлена', 'For example: Psychology': 'Например: психология', 'Videos watched': 'Просмотрено видео',

  // ----- Later
  'Not now,': 'Не сейчас,', 'but later': 'но позже', Ideas: 'Идеи', 'No ideas yet.': 'Идей пока нет.', 'Tap to add notes': 'Нажми, чтобы добавить заметки',
  Started: 'Начато', Habit: 'Привычка', 'Change idea': 'Изменить идею', 'New idea for later': 'Новая идея на потом',
  'Links, first steps, prices...': 'Ссылки, первые шаги, цены...', 'I started this': 'Уже в процессе', 'Make it a daily habit on the Today page': 'Сделать привычкой на странице «Сегодня»',
  'This idea is one of your habits now. You can change its days in Settings.': 'Эта идея теперь одна из твоих привычек. Дни можно изменить в настройках.',
  'It is a habit now. Look at the Today page!': 'Теперь это привычка. Посмотри страницу «Сегодня»!',

  // ----- Settings
  'Make it': 'Сделай', yours: 'своим', 'My account': 'Мой аккаунт',
  'With an account your marks are safe online, and you can use them on any phone or computer.': 'С аккаунтом твои отметки надёжно хранятся онлайн, и ими можно пользоваться на любом телефоне или компьютере.',
  'Create my account': 'Создать аккаунт', 'I have an account: log in': 'У меня есть аккаунт: войти',
  'You are logged in as': 'Вход выполнен:', '. Your marks are copied to your account by themselves.': '. Отметки сами копируются в твой аккаунт.',
  'Not synced yet': 'Ещё не синхронизировано', 'Sync now': 'Синхронизировать', 'Log out': 'Выйти', 'Delete my online data': 'Удалить мои данные онлайн',
  'Everything is in sync': 'Всё синхронизировано', 'Sync did not work. Is the internet on?': 'Синхронизация не получилась. Интернет включён?',
  'You are logged out. Your data stays on this device.': 'Выход выполнен. Данные остались на этом устройстве.',
  'Log in': 'Войти', 'Create account': 'Создать аккаунт', Email: 'Почта', Password: 'Пароль', 'Password (8 letters or more)': 'Пароль (8 знаков или больше)',
  'Your marks will be saved in your account, so you can use them on any device. Only you can see them.': 'Отметки будут храниться в твоём аккаунте, и ими можно пользоваться на любом устройстве. Видишь их только ты.',
  'Your account is ready 🎉': 'Аккаунт готов 🎉', 'Welcome back!': 'С возвращением!', 'Almost done: open the email we sent you, then log in here.': 'Почти готово: открой письмо, которое мы отправили, а потом войди здесь.',
  'Which data do you want?': 'Какие данные оставить?', 'This device has data, and your account has data too. One of them will replace the other.': 'Данные есть и на этом устройстве, и в аккаунте. Одни заменят другие.',
  Choose: 'Выбрать', Keep: 'Оставить', 'The data in my account': 'Данные из аккаунта', 'The data on this device': 'Данные с этого устройства', 'Done. Your data is in sync now.': 'Готово. Данные синхронизированы.',
  'Delete my online data?': 'Удалить мои данные онлайн?', 'The copy in your account will be deleted, and you will be logged out. The data on this device stays.': 'Копия в аккаунте будет удалена, и ты выйдешь из аккаунта. Данные на этом устройстве останутся.',
  'Delete online data': 'Удалить данные онлайн', 'Your online data is deleted': 'Данные онлайн удалены',
  'The email or the password is not right.': 'Почта или пароль неверные.', 'This email already has an account. Tap "Log in" instead.': 'У этой почты уже есть аккаунт. Нажми «Войти».',
  'Please choose a longer password.': 'Выбери пароль подлиннее.', 'Too many tries. Please wait a minute.': 'Слишком много попыток. Подожди минуту.',
  'New accounts are closed right now.': 'Новые аккаунты сейчас закрыты.', 'No internet. Please try again later.': 'Нет интернета. Попробуй позже.', 'Something went wrong. Please try again.': 'Что-то пошло не так. Попробуй ещё раз.',
  Backup: 'Резервная копия', 'Your data is also in your account. A backup file is one more safe copy.': 'Данные есть и в твоём аккаунте. Файл с копией — ещё одна страховка.',
  'Your data lives only on this device. Save a backup file once a week, so you never lose it.': 'Данные хранятся только на этом устройстве. Сохраняй файл с копией раз в неделю, чтобы ничего не потерять.',
  'No backup yet': 'Копии ещё нет', 'Save a backup': 'Сохранить копию', 'Open a backup': 'Открыть копию', 'Undo the last import': 'Отменить последний импорт',
  'Backup file is ready': 'Файл с копией готов', 'The file did not work. Please try again.': 'С файлом не получилось. Попробуй ещё раз.',
  'This file is not a My Goals backup. Nothing was changed.': 'Это не файл копии My Goals. Ничего не изменилось.', 'Use this backup?': 'Использовать эту копию?',
  'It will replace everything in the app now. You can undo this later in Settings.': 'Она заменит всё, что сейчас есть в приложении. Потом это можно отменить в настройках.',
  'Use backup': 'Использовать', 'Your backup is in the app now': 'Копия загружена в приложение', 'Your old data is back': 'Старые данные вернулись',
  Me: 'Я', 'The app calls you': 'Приложение называет тебя', 'The app does not know your name yet.': 'Приложение ещё не знает твоё имя.', 'Change my name': 'Изменить имя', 'Tell my name': 'Сказать имя',
  'What is your name?': 'Как тебя зовут?', 'Nice to meet you!': 'Приятно познакомиться!', 'The app says hello with this name': 'С этим именем приложение будет здороваться', 'Your first name': 'Твоё имя',
  Look: 'Вид', Light: 'Светлый', Dark: 'Тёмный', 'Dark in the evening': 'Тёмный вечером', '"Dark in the evening" turns on at 19:00 and off at 5:00.': '«Тёмный вечером» включается в 19:00 и выключается в 5:00.',
  'My picture': 'Моя картинка', 'No picture': 'Без картинки',
  Language: 'Язык', Icons: 'Значки', 'Soft colors': 'Мягкие цвета', 'Flower petals': 'Лепестки цветов',
  'My habits': 'Мои привычки', Hidden: 'Скрыта', 'Every day': 'Каждый день', 'Only when you want': 'Только когда хочется',
  'Change habit': 'Изменить привычку', 'New habit': 'Новая привычка', 'Habit added': 'Привычка добавлена',
  'On the days you choose, a missed habit ends the streak. On other days it is free.': 'В выбранные дни пропуск обрывает серию. В другие дни привычка свободная.',
  Name: 'Название', 'Small note': 'Короткая заметка', 'For example: by the sea': 'Например: у моря', Days: 'Дни', 'Show it on the Today page': 'Показывать на странице «Сегодня»',
  'From Monday to Friday, an activity is hidden on the free days of its habit.': 'С понедельника по пятницу занятие скрыто в свободные дни его привычки.',
  'Gym days': 'Дни зала', 'Other work days': 'Другие рабочие дни', 'Nothing is planned for these days.': 'На эти дни ничего не запланировано.',
  'Change activity': 'Изменить дело', 'New activity': 'Новое дело', 'Activity added': 'Дело добавлено', 'Start (empty = any time)': 'Начало (пусто = в любое время)',
  'End (you can leave it empty)': 'Конец (можно оставить пустым)', 'Marks this habit as done': 'Отмечает эту привычку', 'No habit': 'Без привычки', 'Put it in my reminders file': 'Добавить в файл напоминаний',
  reminder: 'напоминание', Reminders: 'Напоминания', 'The app cannot send notifications. But your iPhone Calendar can: save this file, open it, and tap': 'Приложение не умеет присылать уведомления. Но Календарь на iPhone умеет: сохрани этот файл, открой его и нажми',
  'Add All': 'Добавить все', 'Make the reminders file': 'Создать файл напоминаний', 'Calendar file is ready': 'Файл для календаря готов',
  'Put it on your home screen': 'Добавь на экран «Домой»', 'Open this page in': 'Открой эту страницу в', 'on your iPhone or iPad.': 'на iPhone или iPad.', 'Tap the': 'Нажми кнопку',
  Share: 'Поделиться', 'button.': '.', Tap: 'Нажми', 'Add to Home Screen': 'На экран «Домой»', ', then': ', потом', Add: 'Добавить',
  'The home screen app and Safari keep separate data. Start using the home screen app, and move old data with a backup file.': 'У приложения на экране «Домой» и у Safari данные отдельные. Пользуйся приложением с экрана «Домой», а старые данные перенеси файлом с копией.',
};

const duration = (h, m) => [h && `${h} ч`, m && `${m} мин`].filter(Boolean).join(' ');

// [pattern of the English text, how to say it in Russian]
const RULES = [
  [/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (\d+) (\w+)$/, (_, d, n, m) => `${WEEKDAYS[d]}, ${n} ${MONTH_OF[month(m)] ?? m}`],
  [new RegExp(`^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\\d+) (${ANY_MONTH})$`), (_, d, n, m) => `${RU[d]}, ${n} ${MONTH_OF[month(m)]}`],
  [new RegExp(`^(${ANY_MONTH}) (\\d{4})$`), (_, m, y) => `${MONTH_NAME[month(m)]} ${y}`],
  [/^(\d+) of (\d+) done$/, (_, a, b) => `${a} из ${b} готово`],
  [/^(\d+) of (\d+) gym days this week$/, (_, a, b) => `${a} из ${ofDays(b)} зала на этой неделе`],
  [/^(\d+) of (\d+) videos in 6 months$/, (_, a, b) => `${a} из ${b} видео за 6 месяцев`],
  [/^(\d+) of (\d+) in (\d{4})$/, (_, a, b, y) => `${a} из ${b} за ${y}`],
  [/^(\d+) of (\d+) days?$/, (_, a, b) => `${a} из ${ofDays(b)}`],
  [/^(\d+) of (\d+)$/, (_, a, b) => `${a} из ${b}`],
  [/^(\d+) days? in a row 🔥$/, (_, n) => `${days(n)} подряд 🔥`],
  [/^(\d+) in a row 🔥$/, (_, n) => `${n} подряд 🔥`],
  [/^best (\d+) in a row$/, (_, n) => `рекорд ${n} подряд`],
  [/^best (\d+)$/, (_, n) => `рекорд ${n}`],
  [/^Best: (\d+) days? in a row$/, (_, n) => `Рекорд: ${days(n)} подряд`],
  [/^Last backup: (\d+) days ago\.$/, (_, n) => `Последняя копия: ${days(n)} назад.`],
  [/^Last backup: (.+)$/, (_, d) => `Последняя копия: ${tr(d)}`],
  [/^Last sync: (.+)$/, (_, t) => `Последняя синхронизация: ${t}`],
  [/^Last try did not work: (.+)$/, (_, t) => `Последняя попытка не получилась: ${tr(t)}`],
  [/^(\d+) to go$/, (_, n) => `осталось ${n}`],
  [/^Goal (\d+) (reps|sec)$/, (_, n, u) => `Цель ${unit(n, u)}`],
  [/^Goal (\d+)$/, (_, n) => `Цель ${n}`],
  [/^goal (\d+)$/, (_, n) => `цель ${n}`],
  [/^(\d+) now$/, (_, n) => `сейчас ${n}`],
  [/^Best, (reps|sec)$/, (_, u) => `Рекорд, ${UNIT[u]}`],
  [/^(\d+) (reps|sec)$/, (_, n, u) => unit(n, u)],
  [/^(\d+) (reps|sec), your best$/, (_, n, u) => `${unit(n, u)}, твой рекорд`],
  [/^(.+): (\d+) (reps|sec)$/, (_, d, n, u) => `${tr(d)}: ${unit(n, u)}`],
  [/^(\d+) video ideas?$/, (_, n) => `${n} ${p(n, 'идея', 'идеи', 'идей')} для видео`],
  [/^(\d+) future goals?$/, (_, n) => `${n} ${p(n, 'цель', 'цели', 'целей')} на будущее`],
  [/^Step (\d+)$/, (_, n) => `Шаг ${n}`],
  [/^Show all (\d+)$/, (_, n) => `Показать все ${n}`],
  [/^(Change|New) (pull-ups|push-ups|handstand|l-sit) result$/, (_, a, s) => `${a === 'New' ? 'Новый результат' : 'Изменить результат'}: ${SKILL[s]}`],
  [/^Goal for (pull-ups|push-ups|handstand|l-sit)$/, (_, s) => `Цель: ${SKILL[s]}`],
  [/^Please write a whole number from (\d+) to (\d+)\.$/, (_, a, b) => `Напиши целое число от ${a} до ${b}.`],
  [/^(\d+) h(?: (\d+) min)?$/, (_, h, m) => duration(h, m)],
  [/^(\d+) min$/, (_, m) => `${m} мин`],
  [/^(.+) in (\d{4})$/, (_, t, y) => `${tr(t)} за ${y}`],
  [/^(\d+) rest days? this month\. Rest is part of the plan 🌿$/, (_, n) => `${n} ${p(n, 'день', 'дня', 'дней')} отдыха в этом месяце. Отдых — часть плана 🌿`],
  [/^Week of (.+)$/, (_, d) => `Неделя с ${tr(d)}`],
  [/^Moved to (.+)$/, (_, s) => `Перенесено: ${tr(s)}`],
  [/^Back to (.+)$/, (_, s) => `Назад: ${tr(s)}`],
  [/^Posted! Your rule was to film (\d+) videos first, and you have (\d+)\.$/, (_, a, b) => `Выложено! Твоё правило было сначала снять ${a} видео, а снято ${b}.`],
  [/^film on (.+)$/, (_, d) => `снять ${tr(d)}`],
  [/^finished (.+)$/, (_, d) => `прочитано ${tr(d)}`],
  [/^(\d+) min of languages today$/, (_, n) => `${n} мин языков сегодня`],
  [/^(\d+) of (\d+) min today$/, (_, a, b) => `${a} из ${b} мин сегодня`],
  [/^(\d+) of (\d+) pages$/, (_, a, b) => `${a} из ${b} стр.`],
  [/^(\d+) of (\d+) min$/, (_, a, b) => `${a} из ${b} мин`],
  [/^(\d+) pages read$/, (_, n) => `прочитано ${n} стр.`],
  [/^(\d+ h(?: \d+ min)?|\d+ min) listened$/, (_, x) => `прослушано ${tr(x)}`],
  [/^(\d+ h(?: \d+ min)?|\d+ min) of (\d+ h(?: \d+ min)?|\d+ min)$/, (_, a, b) => `${tr(a)} из ${tr(b)}`],
  [/^(\d+) min today$/, (_, n) => `${n} мин сегодня`],
  [/^(\d+) min this week$/, (_, n) => `${n} мин за неделю`],
  [new RegExp(`^In (${ANY_MONTH}): (.+)$`), (_, m, rest) => `В ${MONTH_IN[month(m)]}: ${rest.split(', ').map(tr).join(', ')}`],
  [/^(Japanese|English|Vietnamese) (\d+) min$/, (_, l, n) => `${RU[l].toLowerCase()} ${n} мин`],
  [new RegExp(`^(\\d+) done in (${ANY_MONTH}), goal 1–2$`), (_, n, m) => `В ${MONTH_IN[month(m)]}: ${n}, цель 1–2`],
  [/^(Japanese|English|Vietnamese) minutes$/, (_, l) => `${RU[l]}: минуты`],
  [/^(\d+) videos? watched$/, (_, n) => `${n} видео просмотрено`],
  [/^(\d+) ideas? for the future$/, (_, n) => `${n} ${p(n, 'идея', 'идеи', 'идей')} на будущее`],
  [/^(\d+) activit(?:y|ies) with a reminder\. Each one repeats every week\. Tip: add them to a new calendar with the name "My Goals"\. Then you can delete them all in one tap\.$/,
    (_, n) => `Дел с напоминанием: ${n}. Каждое повторяется каждую неделю. Совет: добавь их в новый календарь с названием «My Goals». Тогда все можно удалить одним нажатием.`],
  [/^No activity has a reminder yet\. Open an activity in "My day" and turn it on\. Tip: .+$/, () => 'Пока ни у одного дела нет напоминания. Открой дело в разделе «Мой день» и включи его.'],
  [/^Gym days are the days of your Gym habit: (.+)\.$/, (_, d) => `Дни зала — это дни привычки «Спортзал»: ${d.split(', ').map(tr).join(', ')}.`],
  [/^It has (\d+) days? of habits, (\d+) gym results?, (\d+) videos? and (\d+) books?\.$/,
    (_, a, b, c, d) => `В ней: дней с привычками — ${a}, результатов — ${b}, видео — ${c}, книг — ${d}.`],
];

const DATE = new RegExp(`\\b(\\d{1,2}) (${MONTHS.map(m => m.slice(0, 3)).join('|')})\\b`, 'g');

// One text from English to Russian. Unknown text comes back as it is.
export function tr(text) {
  const key = String(text).trim().replace(/\s+/g, ' ');
  if (!key) return text;
  if (Object.hasOwn(RU, key)) return RU[key];
  for (const [pattern, say] of RULES) {
    const found = key.match(pattern);
    if (found) return say(...found);
  }
  // "Topic · film on 26 Dec" or "Author, finished 5 Dec": try each part
  for (const mark of [' · ', ', ', ' – ']) {
    if (key.includes(mark)) {
      const parts = key.split(mark).map(tr);
      if (parts.join(mark) !== key) return parts.join(mark);
    }
  }
  return key.replace(DATE, (_, d, m) => `${d} ${MONTH_SHORT[MONTHS.findIndex(x => x.startsWith(m))]}`);
}

const ATTRIBUTES = ['placeholder', 'data-text', 'aria-label'];

function change(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement?.closest('textarea, script, style, [translate=no]')) return;
    const text = node.nodeValue;
    // "reps, your best" stands after its number, and the number changes the word: 3 раза, 5 раз
    const count = /^\s*reps, your best/.test(text) && node.previousSibling?.textContent;
    const now = count ? tr(`${count} ${text.trim()}`).slice(count.length + 1) : tr(text);
    if (now !== text && now !== text.trim().replace(/\s+/g, ' ')) {
      node.nodeValue = text.match(/^\s*/)[0] + now + text.match(/\s*$/)[0];
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ATTRIBUTES) {
    const value = node.getAttribute(name);
    if (value) { const now = tr(value); if (now !== value) node.setAttribute(name, now); }
  }
  for (const child of node.childNodes) change(child);
}

// Watches the page and translates every new text. Called once by app.js.
export function startLanguage() {
  const apply = () => { document.documentElement.lang = state.lang; if (state.lang === 'ru') change(document.body); };
  new MutationObserver(list => {
    if (state.lang !== 'ru') return;
    for (const m of list) {
      if (m.type === 'characterData') change(m.target);
      else for (const node of m.addedNodes) change(node);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  apply();
  return apply;
}
