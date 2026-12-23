// Soft flowers for the big card, made with art-originals/make_blur.py
// Add "-left" to a name to mirror the picture: "poppy-left"
const address = name => `img/bloom-${name}.webp`;
const NAMES = ['pansy', 'poppy', 'ranunculus', 'sweetpea', 'iris', 'cosmos', 'columbine', 'magnolia'];

// Load all pictures at the start, so nothing blinks
export const loaded = [
  ...NAMES.map(address),
  ...['today', 'health', 'blog', 'studies', 'later'].map(name => `img/page-${name}.webp`),
].map(src => Object.assign(new Image(), { src }));

export function picture(name) {
  let [file, mirror] = String(name).split('-');
  if (!NAMES.includes(file)) file = 'iris';
  return `<img class="picture ${mirror ? 'is-mirrored' : ''}" src="${address(file)}" alt="" width="1000" height="600" decoding="sync">`;
}
