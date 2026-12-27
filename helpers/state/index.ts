import { generateNickname } from '@/helpers/generateNickname';
import getDrinkIcon, { getNextIcon } from '@/helpers/getDrinkIcon';

export interface Drink {
  name: string;
  time: number;
}

export interface Slide {
  id: string;
  count: number;
  drinks: Drink[];
  drinkName: string;
  icon: number;
  counterName: string;
}

export interface AppState {
  isDarkMode: boolean;
  isAdvancedMode: boolean;
  /** `slides.length` identifies the add-counter page. */
  currentSlideId: number;
  slides: Slide[];
}

export type AppAction =
  | { type: 'hydrate'; state: AppState }
  | { type: 'selectSlide'; index: number }
  | { type: 'setDarkMode'; enabled: boolean }
  | { type: 'setAdvancedMode'; enabled: boolean }
  | { type: 'setCounterName'; name: string }
  | { type: 'setDrinkName'; name: string }
  | { type: 'increment'; time: number }
  | { type: 'decrement' }
  | { type: 'clear' }
  | { type: 'rotateIcon' }
  | { type: 'addSlide'; slide: Slide }
  | { type: 'deleteSlide' };

export function createSlide(): Slide {
  return {
    id: createId(),
    count: 0,
    drinks: [],
    drinkName: 'Beer',
    icon: 0x1f37a,
    counterName: generateNickname(),
  };
}

export function createInitialState(isDarkMode: boolean): AppState {
  return {
    isDarkMode,
    isAdvancedMode: false,
    currentSlideId: 0,
    slides: [createSlide()],
  };
}

export function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'hydrate':
      return action.state;
    case 'selectSlide':
      return { ...state, currentSlideId: action.index };
    case 'setDarkMode':
      return { ...state, isDarkMode: action.enabled };
    case 'setAdvancedMode':
      return { ...state, isAdvancedMode: action.enabled };
    case 'setCounterName':
      return updateCurrentSlide(state, slide => ({ ...slide, counterName: action.name }));
    case 'setDrinkName':
      return updateCurrentSlide(state, slide => ({
        ...slide,
        drinkName: action.name,
        icon: getDrinkIcon(action.name) || slide.icon,
      }));
    case 'increment':
      return updateCurrentSlide(state, slide => ({
        ...slide,
        count: slide.count + 1,
        drinks: [
          ...slide.drinks,
          {
            name: `${String.fromCodePoint(slide.icon)} ${slide.drinkName}`,
            time: action.time,
          },
        ],
      }));
    case 'decrement':
      return updateCurrentSlide(state, slide => slide.count === 0
        ? slide
        : { ...slide, count: slide.count - 1, drinks: slide.drinks.slice(0, -1) });
    case 'clear':
      return updateCurrentSlide(state, slide => ({ ...slide, count: 0, drinks: [] }));
    case 'rotateIcon':
      return updateCurrentSlide(state, slide => ({ ...slide, icon: getNextIcon(slide.icon) }));
    case 'addSlide':
      return { ...state, slides: [...state.slides, action.slide] };
    case 'deleteSlide': {
      if (state.currentSlideId >= state.slides.length) return state;
      const slides = state.slides.filter((_, index) => index !== state.currentSlideId);
      return {
        ...state,
        slides,
        currentSlideId: Math.min(state.currentSlideId, slides.length),
      };
    }
  }
}

function updateCurrentSlide(state: AppState, update: (slide: Slide) => Slide): AppState {
  const index = state.currentSlideId;
  const slide = state.slides[index];
  if (!slide) return state;

  return {
    ...state,
    slides: state.slides.map((current, currentIndex) => currentIndex === index ? update(current) : current),
  };
}

export function deserializeAppState(value: unknown, fallback: AppState): AppState {
  if (!isRecord(value)) throw new Error('Saved counter data must be an object.');
  if (value.version !== undefined && value.version !== 1) {
    throw new Error(`Unsupported saved counter data version: ${String(value.version)}.`);
  }
  if (!Array.isArray(value.slides)) throw new Error('Saved counter data has no valid counter list.');

  const slides = value.slides.map(deserializeSlide);
  const currentSlideId = isNonNegativeInteger(value.currentSlideId) ? value.currentSlideId : 0;

  return {
    isDarkMode: typeof value.isDarkMode === 'boolean' ? value.isDarkMode : fallback.isDarkMode,
    isAdvancedMode: typeof value.isAdvancedMode === 'boolean' ? value.isAdvancedMode : fallback.isAdvancedMode,
    currentSlideId: Math.min(currentSlideId, slides.length),
    slides,
  };
}

function deserializeSlide(value: unknown): Slide {
  if (!isRecord(value)) throw new Error('Saved counter data contains an invalid counter.');
  if (!Array.isArray(value.drinks)) throw new Error('Saved counter data contains an invalid drink history.');

  const drinks = value.drinks.map((drink): Drink => {
    if (!isRecord(drink) || typeof drink.name !== 'string' || !isFiniteNumber(drink.time)) {
      throw new Error('Saved counter data contains an invalid drink record.');
    }
    return { name: drink.name, time: drink.time };
  });

  const icon = value.icon;
  if (!isNonNegativeInteger(icon) || icon > 0x10ffff) {
    throw new Error('Saved counter data contains an invalid drink icon.');
  }

  return {
    id: typeof value.id === 'string' && value.id.length > 0 ? value.id : createId(),
    count: isNonNegativeInteger(value.count) ? value.count : drinks.length,
    drinks,
    drinkName: typeof value.drinkName === 'string' ? value.drinkName : 'Beer',
    icon,
    counterName: typeof value.counterName === 'string' ? value.counterName : generateNickname(),
  };
}

function createId(): string {
  return `counter-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
