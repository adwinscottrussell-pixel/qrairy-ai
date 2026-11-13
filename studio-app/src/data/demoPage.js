import { HERO, SHORTS, GRID, VIDEOS, EVENTS, MUSIC, GALLERY, LIST_THUMBS } from "./imageLibrary";

const YT = "https://www.youtube.com";
const SP = "https://open.spotify.com";
const AP = "https://music.apple.com";
const YM = "https://music.youtube.com";

export const demoBlocks = [
  {
    id: "blk-hero-1",
    type: "hero",
    variant: "spotlight",
    visible: true,
    content: {
      name: { en: "NOVA STUDIO", de: "NOVA STUDIO" },
      eyebrow: { en: "DJ & Producer — Berlin", de: "DJ & Produzentin — Berlin" },
      headline: { en: "Sound that moves the night.", de: "Klang, der die Nacht bewegt." },
      bio: {
        en: "Melodic house & afterglow sets from Berlin. Resident at Club Nachtmahl — the new EP “Sonnenkreis” is out now on all platforms.",
        de: "Melodischer House & Afterglow-Sets aus Berlin. Resident im Club Nachtmahl — die neue EP „Sonnenkreis“ ist jetzt überall verfügbar.",
      },
      portrait: HERO,
      focusY: 30,
      zoom: 112,
      fontKey: "fraunces",
      nameSize: 56,
      align: "left",
      overlay: "sunset",
      bgTone: "default",
      ctaLabel: { en: "Listen to Sonnenkreis", de: "Sonnenkreis anhören" },
      ctaTarget: "music",
      socials: { instagram: true, tiktok: true, youtube: true, spotify: true, soundcloud: false },
      marquee: {
        en: ["SONNENKREIS — OUT NOW", "MELODIC HOUSE", "BERLIN", "LIVE 2026", "AFTERGLOW RADIO"],
        de: ["SONNENKREIS — JETZT OUT", "MELODIC HOUSE", "BERLIN", "LIVE 2026", "AFTERGLOW RADIO"],
      },
    },
  },
  {
    id: "blk-shorts-1",
    type: "shorts",
    variant: "swipe",
    visible: true,
    content: {
      title: { en: "Shorts & aftermovies", de: "Shorts & Aftermovies" },
      videos: [
        { title: { en: "Warehouse set — 60 sec", de: "Warehouse-Set — 60 Sek" }, duration: "0:58", url: YT, thumb: SHORTS[0] },
        { title: { en: "Sunset rooftop mix", de: "Sunset-Rooftop-Mix" }, duration: "0:47", url: YT, thumb: SHORTS[1] },
        { title: { en: "Analog synth jam", de: "Analoge Synth-Jam" }, duration: "1:02", url: YT, thumb: SHORTS[2] },
        { title: { en: "Crowd energy check", de: "Publikum-Check" }, duration: "0:31", url: YT, thumb: SHORTS[3] },
        { title: { en: "Behind the drop", de: "Hinter dem Drop" }, duration: "0:55", url: YT, thumb: SHORTS[4] },
        { title: { en: "Studio night notes", de: "Notizen aus dem Studio" }, duration: "0:44", url: YT, thumb: SHORTS[5] },
      ],
    },
  },
  {
    id: "blk-grid-1",
    type: "linksGrid",
    variant: "large",
    visible: true,
    content: {
      title: { en: "Featured", de: "Empfohlen" },
      links: [
        {
          title: { en: "New EP — Sonnenkreis", de: "Neue EP — Sonnenkreis" },
          subtitle: { en: "Six tracks for late drives", de: "Sechs Tracks für späte Fahrten" },
          image: GRID[0],
          url: SP,
        },
        {
          title: { en: "Merch drop 002", de: "Merch-Drop 002" },
          subtitle: { en: "Vinyl, tees & a candle", de: "Vinyl, Shirts & eine Kerze" },
          image: GRID[1],
          url: "https://shop.example.com/nova-demo",
        },
      ],
    },
  },
  {
    id: "blk-videos-1",
    type: "videos",
    variant: "grid",
    visible: true,
    content: {
      title: { en: "On YouTube", de: "Auf YouTube" },
      videos: [
        { title: { en: "Sonnenkreis — Official visualizer", de: "Sonnenkreis — Offizieller Visualizer" }, url: YT, thumb: VIDEOS[0] },
        { title: { en: "Live at Club Nachtmahl", de: "Live im Club Nachtmahl" }, url: YT, thumb: VIDEOS[1] },
        { title: { en: "Rooftop sunset session", de: "Rooftop-Sunset-Session" }, url: YT, thumb: VIDEOS[2] },
        { title: { en: "How I build a set", de: "Wie ich ein Set aufbaue" }, url: YT, thumb: VIDEOS[3] },
        { title: { en: "Studio diary 014", de: "Studio-Tagebuch 014" }, url: YT, thumb: VIDEOS[4] },
        { title: { en: "Festival aftermovie", de: "Festival-Aftermovie" }, url: YT, thumb: VIDEOS[5] },
      ],
    },
  },
  {
    id: "blk-events-1",
    type: "events",
    variant: "badges",
    visible: true,
    content: {
      title: { en: "Dates", de: "Termine" },
      events: [
        {
          date: "2026-02-14",
          title: { en: "Nachtmahl — All Night Long", de: "Nachtmahl — All Night Long" },
          venue: { en: "Kollektiv 7, Kreuzberg", de: "Kollektiv 7, Kreuzberg" },
          city: { en: "Berlin", de: "Berlin" },
          url: "https://tickets.example.com/nova-nachtmahl",
          image: EVENTS[0],
          soldOut: true,
        },
        {
          date: "2026-03-06",
          title: { en: "Sonnenkreis Release Night", de: "Sonnenkreis Release-Nacht" },
          venue: { en: "Babylon, Oranienstraße", de: "Babylon, Oranienstraße" },
          city: { en: "Berlin", de: "Berlin" },
          url: "https://tickets.example.com/nova-release",
          image: EVENTS[1],
          soldOut: false,
        },
        {
          date: "2026-04-18",
          title: { en: "Sunset Rooftop Session", de: "Sunset-Rooftop-Session" },
          venue: { en: "Sky Garten, Hafen 2", de: "Sky Garten, Hafen 2" },
          city: { en: "Offenbach", de: "Offenbach" },
          url: "https://tickets.example.com/nova-rooftop",
          image: EVENTS[2],
          soldOut: false,
        },
      ],
    },
  },
  {
    id: "blk-music-1",
    type: "music",
    variant: "rows",
    visible: true,
    content: {
      title: { en: "Music", de: "Musik" },
      tracks: [
        {
          title: { en: "Sonnenkreis", de: "Sonnenkreis" },
          artist: { en: "NOVA STUDIO", de: "NOVA STUDIO" },
          artwork: MUSIC[0],
          spotify: SP, apple: AP, youtube: YM,
        },
        {
          title: { en: "Afterglow 009", de: "Afterglow 009" },
          artist: { en: "NOVA STUDIO", de: "NOVA STUDIO" },
          artwork: MUSIC[1],
          spotify: SP, apple: AP, youtube: YM,
        },
        {
          title: { en: "Nachtflug", de: "Nachtflug" },
          artist: { en: "NOVA STUDIO & Lumen", de: "NOVA STUDIO & Lumen" },
          artwork: MUSIC[2],
          spotify: SP, apple: AP, youtube: "",
        },
        {
          title: { en: "Rooftop Tapes (Live)", de: "Rooftop Tapes (Live)" },
          artist: { en: "NOVA STUDIO", de: "NOVA STUDIO" },
          artwork: MUSIC[3],
          spotify: "", apple: AP, youtube: YM,
        },
      ],
    },
  },
  {
    id: "blk-list-1",
    type: "linksList",
    variant: "rows",
    visible: true,
    content: {
      title: { en: "More from NOVA", de: "Mehr von NOVA" },
      links: [
        {
          title: { en: "Press kit & rider", de: "Pressekit & Rider" },
          subtitle: { en: "Photos, tech specs, booking info", de: "Fotos, Technik, Booking-Infos" },
          image: LIST_THUMBS[0],
          url: "https://press.example.com/nova-demo",
        },
        {
          title: { en: "Afterglow Radio — Ep. 23", de: "Afterglow Radio — Folge 23" },
          subtitle: { en: "Monthly mix, 58 min", de: "Monatlicher Mix, 58 Min." },
          image: LIST_THUMBS[1],
          url: "https://soundcloud.com/discover",
        },
      ],
    },
  },
  {
    id: "blk-gallery-1",
    type: "gallery",
    variant: "mosaic",
    visible: true,
    content: {
      title: { en: "Moments", de: "Momente" },
      images: GALLERY,
    },
  },
  {
    id: "blk-news-1",
    type: "newsletter",
    variant: "card",
    visible: true,
    content: {
      title: { en: "Join the NOVA list", de: "Werde Teil der NOVA-Liste" },
      description: {
        en: "One email a month: new music, tour dates and early tickets. No spam, ever.",
        de: "Eine E-Mail pro Monat: neue Musik, Termine und Early-Tickets. Kein Spam, versprochen.",
      },
      buttonLabel: { en: "Subscribe", de: "Abonnieren" },
      consentText: {
        en: "I agree that QRAIVY may process my email address to send me the newsletter. I can unsubscribe anytime.",
        de: "Ich bin damit einverstanden, dass QRAIVY meine E-Mail-Adresse verarbeitet, um mir den Newsletter zu senden. Abmeldung ist jederzeit möglich.",
      },
      note: { en: "Demo form — nothing is sent or stored.", de: "Demo-Formular — es wird nichts gesendet oder gespeichert." },
    },
  },
];
