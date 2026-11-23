// Locally hosted homepage photography (WebP). Sources, licenses and processing: ./assets/media/SOURCES.md
// Each entry is { src, srcSet } for the Photo helper in components/kit.js.
import restaurant480 from "./assets/media/restaurant-480.webp";
import restaurant960 from "./assets/media/restaurant-960.webp";
import restaurant1440 from "./assets/media/restaurant-1440.webp";
import restaurantWarm320 from "./assets/media/restaurant-warm-320.webp";
import restaurantWarm480 from "./assets/media/restaurant-warm-480.webp";
import bakery480 from "./assets/media/bakery-480.webp";
import bakery960 from "./assets/media/bakery-960.webp";
import bakery1440 from "./assets/media/bakery-1440.webp";
import boutique480 from "./assets/media/boutique-480.webp";
import boutique960 from "./assets/media/boutique-960.webp";
import boutique1440 from "./assets/media/boutique-1440.webp";
import coffeeHand480 from "./assets/media/coffee-hand-480.webp";
import coffeeHand960 from "./assets/media/coffee-hand-960.webp";
import hotel480 from "./assets/media/hotel-480.webp";
import hotel960 from "./assets/media/hotel-960.webp";
import hotel1440 from "./assets/media/hotel-1440.webp";
import dentist480 from "./assets/media/dentist-480.webp";
import dentist960 from "./assets/media/dentist-960.webp";
import realestate480 from "./assets/media/realestate-480.webp";
import realestate960 from "./assets/media/realestate-960.webp";
import fitness480 from "./assets/media/fitness-480.webp";
import fitness960 from "./assets/media/fitness-960.webp";
import cityStreet480 from "./assets/media/city-street-480.webp";
import cityStreet960 from "./assets/media/city-street-960.webp";
import cityStreet1440 from "./assets/media/city-street-1440.webp";
import salon480 from "./assets/media/salon-480.webp";
import salon960 from "./assets/media/salon-960.webp";
import salon1440 from "./assets/media/salon-1440.webp";
import creatorCam480 from "./assets/media/creator-cam-480.webp";
import creatorCam960 from "./assets/media/creator-cam-960.webp";
import creatorPortrait480 from "./assets/media/creator-portrait-480.webp";
import creatorPortrait960 from "./assets/media/creator-portrait-960.webp";
import creatorPortrait1440 from "./assets/media/creator-portrait-1440.webp";
import latteArt480 from "./assets/media/latte-art-480.webp";
import latteArt960 from "./assets/media/latte-art-960.webp";
import office480 from "./assets/media/office-480.webp";
import office960 from "./assets/media/office-960.webp";
import office1440 from "./assets/media/office-1440.webp";
import florist480 from "./assets/media/florist-480.webp";
import florist960 from "./assets/media/florist-960.webp";

// { width: url } -> { src, srcSet }; src is the largest rendition up to 960 px (fallback without srcset support)
const set = (byWidth) => {
  const widths = Object.keys(byWidth).map(Number).sort((a, b) => a - b);
  const fallback = widths.filter((w) => w <= 960).pop() || widths[0];
  return { src: byWidth[fallback], srcSet: widths.map((w) => `${byWidth[w]} ${w}w`).join(", ") };
};

export const MEDIA = {
  restaurant: set({ 480: restaurant480, 960: restaurant960, 1440: restaurant1440 }),
  restaurantWarm: set({ 320: restaurantWarm320, 480: restaurantWarm480 }),
  bakery: set({ 480: bakery480, 960: bakery960, 1440: bakery1440 }),
  salon: set({ 480: salon480, 960: salon960, 1440: salon1440 }),
  boutique: set({ 480: boutique480, 960: boutique960, 1440: boutique1440 }),
  creatorCam: set({ 480: creatorCam480, 960: creatorCam960 }),
  creatorPortrait: set({ 480: creatorPortrait480, 960: creatorPortrait960, 1440: creatorPortrait1440 }),
  coffeeHand: set({ 480: coffeeHand480, 960: coffeeHand960 }),
  latteArt: set({ 480: latteArt480, 960: latteArt960 }),
  cityStreet: set({ 480: cityStreet480, 960: cityStreet960, 1440: cityStreet1440 }),
  hotel: set({ 480: hotel480, 960: hotel960, 1440: hotel1440 }),
  fitness: set({ 480: fitness480, 960: fitness960 }),
  florist: set({ 480: florist480, 960: florist960 }),
  dentist: set({ 480: dentist480, 960: dentist960 }),
  realestate: set({ 480: realestate480, 960: realestate960 }),
  office: set({ 480: office480, 960: office960, 1440: office1440 }),
};

export default MEDIA;
