// The habits and the day plan that the app starts with.
// Later you change them in the app: Settings → My habits / My day.

export const DAY_TYPES = [
  { id: 'gym', name: 'Gym days' },
  { id: 'swim', name: 'Other work days' },
  { id: 'sat', name: 'Saturday' },
  { id: 'sun', name: 'Sunday' },
];

export const ART = ['pansy', 'poppy', 'ranunculus', 'sweetpea', 'iris', 'cosmos', 'columbine', 'magnolia'];

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const WORK_DAYS = [1, 2, 3, 4, 5];

// "due" = days when a missed habit breaks the streak (0 = Sunday)
export const defaultHabits = () => [
  { id: 'gym', name: 'Gym', note: '', due: [1, 3, 5] },
  { id: 'blog', name: 'Blog time', note: '', due: [1, 2, 3, 4, 5, 6] },
  { id: 'languages', name: 'Languages', note: 'Any language', due: EVERY_DAY },
  { id: 'walk', name: 'Walk', note: 'By the sea', due: WORK_DAYS },
  { id: 'reading', name: 'Reading', note: 'Or audiobook', due: WORK_DAYS },
  { id: 'sleep', name: 'Slept on time', note: 'Last night', due: WORK_DAYS },
].map(h => ({ ...h, off: false, icon: h.id }));

const item = (start, end, title, note, art, habit = '', remind = false) => ({ start, end, title, note, art, habit, remind });

export function defaultPlan() {
  const work = swim => [
    item('8:00', '', 'Wake up', 'Drink some water', 'pansy'),
    item('8:15', '', 'Breakfast', swim ? 'Something light' : 'Something light, before the gym', 'ranunculus'),
    swim
      ? item('9:00', '10:15', 'Swim and walk', 'With an audiobook', 'iris')
      : item('9:00', '10:15', 'Calisthenics', 'At the gym', 'poppy', 'gym', true),
    item('10:30', '12:00', 'Blog time', 'Film, edit or find ideas', 'sweetpea', 'blog', true),
    item('12:00', '13:00', 'Lunch', 'Eat slowly', 'cosmos'),
    item('13:00', '16:00', 'Freelance work', '3 hours of design', 'columbine'),
    item('16:00', '16:30', 'Japanese', '30 minutes', 'magnolia', 'languages', true),
    item('17:00', '18:00', 'Sunset walk', 'By the sea, or Crash Course', 'poppy-left', 'walk', true),
    item('18:30', '', 'Dinner', 'And call family', 'pansy-left'),
    item('19:30', '', 'Free time', 'Guitar, or anything you like', 'iris-left'),
    item('22:00', '', 'Screens off', 'Rest your eyes', 'sweetpea-left', '', true),
    item('22:30', '', 'Sleep', 'Good night', 'columbine-left'),
  ];
  const plan = {
    gym: work(false),
    swim: work(true),
    sat: [
      item('', '', 'Filming day', 'Film 2 or 3 videos', 'ranunculus', 'blog'),
      item('', '', 'Gym', 'Extra training, if you want', 'poppy', 'gym'),
      item('', '', 'Japanese', '30 minutes', 'magnolia', 'languages'),
    ],
    sun: [
      item('', '', 'Beach', 'Rest and enjoy the sea', 'iris'),
      item('', '', 'Guitar', 'Just for fun', 'ranunculus'),
      item('', '', 'Reading', 'A few quiet pages', 'cosmos', 'reading'),
      item('', '', 'Japanese', '30 minutes', 'magnolia', 'languages'),
      item('', '', 'Plan next week', '20 minutes', 'columbine'),
    ],
  };
  for (const [type, list] of Object.entries(plan)) list.forEach((it, i) => { it.id = type + (i + 1); });
  return plan;
}
