import {
  Sparkles, Smartphone, LayoutGrid, Youtube, CalendarDays, AudioLines,
  Link2, Images, Mail, Wallet, Stamp, Tag, CalendarCheck, MapPin, Clock, Bot,
} from "lucide-react";

const bi = (en, de) => ({ en, de });

export const FONT_OPTIONS = [
  { key: "fraunces", label: "Fraunces", css: "'Fraunces', Georgia, serif" },
  { key: "unbounded", label: "Unbounded", css: "'Unbounded', sans-serif" },
  { key: "syne", label: "Syne", css: "'Syne', sans-serif" },
  { key: "instrumentSerif", label: "Instrument Serif", css: "'Instrument Serif', Georgia, serif" },
  { key: "bricolage", label: "Bricolage", css: "'Bricolage Grotesque', sans-serif" },
  { key: "sans", label: "Instrument Sans", css: "'Instrument Sans', sans-serif" },
];

export const fontCss = (key) =>
  (FONT_OPTIONS.find((f) => f.key === key) || FONT_OPTIONS[0]).css;

const videoItem = (en, de, thumb, duration) => ({
  title: bi(en, de),
  url: "https://www.youtube.com/@novastudio-demo",
  thumb,
  duration,
});

export const BLOCK_MAP = {
  hero: {
    type: "hero",
    group: "core",
    icon: Sparkles,
    name: bi("Hero / header", "Hero / Kopf"),
    desc: bi("Portrait, name, bio, socials and a call to action.", "Porträt, Name, Bio, Socials und Handlungsbutton."),
    variants: [
      { key: "spotlight", label: bi("Spotlight", "Spotlight") },
      { key: "poster", label: bi("Poster", "Poster") },
      { key: "split", label: bi("Split", "Split") },
    ],
    makeDefault: () => ({
      name: bi("CREATOR NAME", "CREATOR NAME"),
      eyebrow: bi("DJ & Producer — Your City", "DJ & Produzent:in — Deine Stadt"),
      headline: bi("A headline that sounds like you.", "Eine Headline, die klingt wie du."),
      bio: bi("Short bio in one or two sentences. Say what you do and why people should follow.", "Kurze Bio in ein bis zwei Sätzen. Sag, was du machst und warum Leute folgen sollten."),
      portrait: HERO,
      focusY: 35, zoom: 112, fontKey: "fraunces", nameSize: 52,
      align: "left", overlay: "sunset", bgTone: "default",
      ctaLabel: bi("Listen now", "Jetzt anhören"),
      ctaTarget: "music",
      socials: { instagram: true, tiktok: true, youtube: true, spotify: true, soundcloud: false },
      marquee: { en: ["NEW RELEASE", "LIVE 2026"], de: ["NEUE RELEASE", "LIVE 2026"] },
    }),
    fields: [
      { key: "name", type: "text", label: bi("Name", "Name") },
      { key: "eyebrow", type: "text", label: bi("Status line", "Statuszeile") },
      { key: "headline", type: "text", label: bi("Headline", "Headline") },
      { key: "bio", type: "textarea", label: bi("Short bio", "Kurze Bio") },
      { key: "portrait", type: "image", label: bi("Portrait image", "Porträtbild") },
      { key: "focusY", type: "slider", min: 0, max: 100, label: bi("Image focal point", "Bildfokuspunkt"), unit: "%" },
      { key: "zoom", type: "slider", min: 100, max: 140, label: bi("Image zoom", "Bildzoom"), unit: "%" },
      { key: "fontKey", type: "font", label: bi("Name typeface", "Schrift des Namens") },
      { key: "nameSize", type: "slider", min: 36, max: 76, label: bi("Name size", "Namensgröße"), unit: "px" },
      { key: "align", type: "align", label: bi("Text alignment", "Textausrichtung") },
      { key: "overlay", type: "chips", label: bi("Image overlay", "Bild-Overlay"), options: [
        { key: "sunset", label: bi("Sunset gradient", "Sonnenverlauf") },
        { key: "dim", label: bi("Dim", "Abdunkeln") },
        { key: "none", label: bi("None", "Ohne") },
      ]},
      { key: "bgTone", type: "chips", label: bi("Background tone", "Hintergrundton"), options: [
        { key: "default", label: bi("Page", "Seite") },
        { key: "surface", label: bi("Warm card", "Warme Karte") },
        { key: "gradient", label: bi("Sunset", "Sonnenuntergang") },
      ]},
      { key: "ctaLabel", type: "text", label: bi("Button label", "Button-Text") },
      { key: "ctaTarget", type: "chips", label: bi("Button scrolls to", "Button springt zu"), options: [
        { key: "music", label: bi("Music block", "Musik-Block") },
        { key: "events", label: bi("Events block", "Event-Block") },
        { key: "newsletter", label: bi("Newsletter block", "Newsletter-Block") },
      ]},
    ],
  },

  shorts: {
    type: "shorts",
    group: "core",
    icon: Smartphone,
    name: bi("YouTube Shorts", "YouTube Shorts"),
    desc: bi("Swipeable vertical video cards.", "Wischbare vertikale Videokarten."),
    variants: [
      { key: "swipe", label: bi("Swipe deck", "Swipe-Deck") },
      { key: "stack", label: bi("Stack", "Stapel") },
    ],
    makeDefault: () => ({
      title: bi("Shorts", "Shorts"),
      videos: [
        videoItem("Vertical clip one", "Vertikaler Clip eins", SHORTS[0], "0:58"),
        videoItem("Vertical clip two", "Vertikaler Clip zwei", SHORTS[1], "0:47"),
        videoItem("Vertical clip three", "Vertikaler Clip drei", SHORTS[2], "1:02"),
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "videos", type: "list", label: bi("Videos", "Videos"), itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "url", type: "url", label: bi("URL", "URL") },
        { key: "thumb", type: "image", label: bi("Thumbnail", "Vorschaubild") },
        { key: "duration", type: "plain", label: bi("Duration badge", "Dauer-Badge") },
      ]},
    ],
  },

  linksGrid: {
    type: "linksGrid",
    group: "core",
    icon: LayoutGrid,
    name: bi("Links grid", "Link-Raster"),
    desc: bi("Image link cards in two columns", "Bild-Linkkarten in zwei Spalten"),
    variants: [
      { key: "large", label: bi("Image cards", "Bildkarten") },
      { key: "compact", label: bi("Compact", "Kompakt") },
    ],
    makeDefault: () => ({
      title: bi("Featured", "Empfohlen"),
      links: [
        { title: bi("First link", "Erster Link"), subtitle: bi("One line about it", "Eine Zeile dazu"), image: GRID[0], url: "https://example.com" },
        { title: bi("Second link", "Zweiter Link"), subtitle: bi("One line about it", "Eine Zeile dazu"), image: GRID[1], url: "https://example.com" },
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      // E6.3.1: on QRAIVY pages the cards can be duplicated, up to the server's limit of 12 (backend coreV2.js LINKS)
      { key: "links", type: "list", label: bi("Links", "Links"), max: 12, duplicate: true, itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "subtitle", type: "text", label: bi("Subtitle", "Untertitel") },
        { key: "image", type: "image", label: bi("Image", "Bild") },
        { key: "url", type: "url", label: bi("URL", "URL") },
      ]},
    ],
  },

  videos: {
    type: "videos",
    group: "core",
    icon: Youtube,
    name: bi("YouTube videos", "YouTube-Videos"),
    desc: bi("Six video cards with thumbnails.", "Sechs Videokarten mit Vorschaubildern."),
    variants: [
      { key: "grid", label: bi("Grid", "Raster") },
      { key: "list", label: bi("List", "Liste") },
    ],
    makeDefault: () => ({
      title: bi("On YouTube", "Auf YouTube"),
      videos: [
        videoItem("Video one", "Video eins", VIDEOS[0]),
        videoItem("Video two", "Video zwei", VIDEOS[1]),
        videoItem("Video three", "Video drei", VIDEOS[2]),
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "videos", type: "list", label: bi("Videos", "Videos"), itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "url", type: "url", label: bi("URL", "URL") },
        { key: "thumb", type: "image", label: bi("Thumbnail", "Vorschaubild") },
      ]},
    ],
  },

  events: {
    type: "events",
    group: "core",
    icon: CalendarDays,
    name: bi("Events", "Events"),
    desc: bi("Upcoming dates with ticket buttons.", "Kommende Termine mit Ticket-Buttons."),
    variants: [
      { key: "badges", label: bi("Date badges", "Datums-Badges") },
      { key: "posters", label: bi("Event posters", "Event-Poster") },
    ],
    makeDefault: () => ({
      title: bi("Dates", "Termine"),
      events: [
        { date: "2026-03-01", title: bi("Event night one", "Event-Nacht eins"), venue: bi("Venue, Street 1", "Location, Straße 1"), city: bi("Berlin", "Berlin"), url: "https://tickets.example.com/demo", image: EVENTS[0], soldOut: false },
        { date: "2026-04-02", title: bi("Event night two", "Event-Nacht zwei"), venue: bi("Venue, Street 2", "Location, Straße 2"), city: bi("Berlin", "Berlin"), url: "https://tickets.example.com/demo", image: EVENTS[1], soldOut: false },
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "events", type: "list", label: bi("Events", "Events"), itemFields: [
        { key: "date", type: "date", label: bi("Date", "Datum") },
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "venue", type: "text", label: bi("Venue", "Location") },
        { key: "city", type: "text", label: bi("City", "Stadt") },
        { key: "url", type: "url", label: bi("URL", "URL") },
        { key: "image", type: "image", label: bi("Image", "Bild") },
        { key: "soldOut", type: "toggle", label: bi("Sold out", "Ausverkauft") },
      ]},
    ],
  },

  music: {
    type: "music",
    group: "core",
    icon: AudioLines,
    name: bi("Music", "Musik"),
    desc: bi("Releases with streaming links — no playback.", "Releases mit Streaming-Links — ohne Wiedergabe."),
    variants: [
      { key: "rows", label: bi("Rows", "Zeilen") },
      { key: "cards", label: bi("Cards", "Karten") },
    ],
    makeDefault: () => ({
      title: bi("Music", "Musik"),
      tracks: [
        { title: bi("Track one", "Track eins"), artist: bi("NOVA STUDIO", "NOVA STUDIO"), artwork: MUSIC[0], spotify: "https://open.spotify.com/demo", apple: "", youtube: "" },
        { title: bi("Track two", "Track zwei"), artist: bi("NOVA STUDIO", "NOVA STUDIO"), artwork: MUSIC[1], spotify: "", apple: "https://music.apple.com/demo", youtube: "" },
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "tracks", type: "list", label: bi("Tracks", "Tracks"), itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "artist", type: "text", label: bi("Artist", "Künstler:in") },
        { key: "artwork", type: "image", label: bi("Artwork", "Cover") },
        { key: "spotify", type: "url", label: bi("Spotify link", "Spotify-Link") },
        { key: "apple", type: "url", label: bi("Apple Music link", "Apple-Music-Link") },
        { key: "youtube", type: "url", label: bi("YouTube Music link", "YouTube-Music-Link") },
      ]},
    ],
  },

  linksList: {
    type: "linksList",
    group: "core",
    icon: Link2,
    name: bi("Links list", "Link-Liste"),
    desc: bi("Full-width horizontal link cards.", "Breite horizontale Linkkarten."),
    variants: [
      { key: "rows", label: bi("Rows", "Zeilen") },
      { key: "compact", label: bi("Compact", "Kompakt") },
    ],
    makeDefault: () => ({
      title: bi("More links", "Mehr Links"),
      links: [
        { title: bi("First link", "Erster Link"), subtitle: bi("One line about it", "Eine Zeile dazu"), image: LIST_THUMBS[0], url: "https://example.com" },
        { title: bi("Second link", "Zweiter Link"), subtitle: bi("One line about it", "Eine Zeile dazu"), image: LIST_THUMBS[1], url: "https://example.com" },
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "links", type: "list", label: bi("Links", "Links"), itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "subtitle", type: "text", label: bi("Subtitle", "Untertitel") },
        { key: "image", type: "image", label: bi("Image", "Bild") },
        { key: "url", type: "url", label: bi("URL", "URL") },
      ]},
    ],
  },

  gallery: {
    type: "gallery",
    group: "core",
    icon: Images,
    name: bi("Gallery", "Galerie"),
    desc: bi("Image grid with tap-to-enlarge.", "Bildraster mit Tap-to-Enlarge."),
    variants: [
      { key: "mosaic", label: bi("Mosaic", "Mosaik") },
      { key: "grid", label: bi("Grid", "Raster") },
      { key: "carousel", label: bi("Carousel", "Karussell") },
    ],
    makeDefault: () => ({
      title: bi("Moments", "Momente"),
      images: GALLERY.slice(0, 4),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "images", type: "images", label: bi("Images", "Bilder") },
    ],
  },

  newsletter: {
    type: "newsletter",
    group: "core",
    icon: Mail,
    name: bi("Newsletter", "Newsletter"),
    desc: bi("Subscribe form with consent — demo only.", "Anmeldeformular mit Einwilligung — nur Demo."),
    variants: [
      { key: "card", label: bi("Card", "Karte") },
      { key: "minimal", label: bi("Minimal", "Minimal") },
    ],
    makeDefault: () => ({
      title: bi("Join the list", "Werde Teil der Liste"),
      description: bi("One email a month. No spam, ever.", "Eine E-Mail pro Monat. Kein Spam, versprochen."),
      buttonLabel: bi("Subscribe", "Abonnieren"),
      consentText: bi("I agree that QRAIVY may process my email address to send me the newsletter.", "Ich bin damit einverstanden, dass QRAIVY meine E-Mail-Adresse für den Newsletter verarbeitet."),
      note: bi("Demo form — nothing is sent or stored.", "Demo-Formular — es wird nichts gesendet oder gespeichert."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "description", type: "textarea", label: bi("Description", "Beschreibung") },
      { key: "buttonLabel", type: "text", label: bi("Button label", "Button-Text") },
      { key: "consentText", type: "textarea", label: bi("Privacy consent text", "Datenschutzeinwilligung") },
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  wallet: {
    type: "wallet",
    group: "engagement",
    icon: Wallet,
    name: bi("Wallet membership", "Wallet-Mitgliedschaft"),
    desc: bi("Apple Wallet / Google Wallet pass card.", "Apple-Wallet- / Google-Wallet-Pass."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Member pass", "Mitglieder-Pass"),
      memberName: bi("NOVA STUDIO", "NOVA STUDIO"),
      tier: bi("Gold member", "Gold-Mitglied"),
      since: bi("Member since 2024", "Mitglied seit 2024"),
      note: bi("Demo pass — nothing is issued.", "Demo-Pass — es wird nichts ausgestellt."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "memberName", type: "text", label: bi("Member name", "Mitgliedsname") },
      { key: "tier", type: "text", label: bi("Membership tier", "Mitgliedsstufe") },
      { key: "since", type: "text", label: bi("Member since", "Mitglied seit") },
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  loyalty: {
    type: "loyalty",
    group: "engagement",
    icon: Stamp,
    name: bi("Loyalty stamp card", "Treuestempelkarte"),
    desc: bi("Collect stamps, unlock a reward.", "Stempel sammeln, Belohnung freischalten."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Loyalty card", "Treuekarte"),
      stamps: 8,
      stamped: 4,
      reward: bi("Free drink after 8 visits", "Freigetränk nach 8 Besuchen"),
      note: bi("Tap a circle to stamp — demo only.", "Kreis antippen zum Stempeln — nur Demo."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "stamps", type: "slider", min: 6, max: 10, label: bi("Total stamps", "Stempel gesamt") },
      { key: "stamped", type: "slider", min: 0, max: 10, label: bi("Stamps collected", "Stempel gesammelt") },
      { key: "reward", type: "text", label: bi("Reward text", "Belohnung") },
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  deals: {
    type: "deals",
    group: "engagement",
    icon: Tag,
    name: bi("Deals & offers", "Deals & Angebote"),
    desc: bi("Offer cards with copyable codes.", "Angebotskarten mit kopierbaren Codes."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Deals", "Deals"),
      deals: [
        { title: bi("10% off merch", "10 % auf Merch"), code: "NOVA10", description: bi("On everything in the shop", "Auf alles im Shop"), expires: "2026-06-30" },
        { title: bi("Free sticker pack", "Gratis-Sticker"), code: "SUNNY", description: bi("With any ticket order", "Zu jeder Ticket-Bestellung"), expires: "2026-12-31" },
      ],
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "deals", type: "list", label: bi("Deals", "Deals"), itemFields: [
        { key: "title", type: "text", label: bi("Title", "Titel") },
        { key: "code", type: "plain", label: bi("Code", "Code") },
        { key: "description", type: "text", label: bi("Description", "Beschreibung") },
        { key: "expires", type: "date", label: bi("Expires", "Läuft ab") },
      ]},
    ],
  },

  booking: {
    type: "booking",
    group: "engagement",
    icon: CalendarCheck,
    name: bi("Booking", "Buchung"),
    desc: bi("Bookable services with demo buttons.", "Buchbare Leistungen mit Demo-Buttons."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Book NOVA", "NOVA buchen"),
      services: [
        { name: bi("DJ set (2h)", "DJ-Set (2 Std.)"), price: bi("from €900", "ab 900 €"), duration: bi("120 min", "120 Min.") },
        { name: bi("Mastering per track", "Mastering pro Track"), price: bi("from €150", "ab 150 €"), duration: bi("per track", "pro Track") },
      ],
      buttonLabel: bi("Book", "Buchen"),
      note: bi("Demo buttons — no real bookings.", "Demo-Buttons — keine echten Buchungen."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "services", type: "list", label: bi("Services", "Leistungen"), itemFields: [
        { key: "name", type: "text", label: bi("Service", "Leistung") },
        { key: "price", type: "text", label: bi("Price", "Preis") },
        { key: "duration", type: "text", label: bi("Duration", "Dauer") },
      ]},
      { key: "buttonLabel", type: "text", label: bi("Button label", "Button-Text") },
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  contact: {
    type: "contact",
    group: "engagement",
    icon: MapPin,
    name: bi("Contact details", "Kontaktdaten"),
    desc: bi("Email, phone and address.", "E-Mail, Telefon und Adresse."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Contact", "Kontakt"),
      email: "booking@novastudio.example",
      phone: "+49 30 000 000",
      address: bi("Kreuzberg, Berlin", "Kreuzberg, Berlin"),
      note: bi("Demo details — fictional.", "Demo-Daten — fiktiv."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "email", type: "plain", label: bi("Email", "E-Mail") },
      { key: "phone", type: "plain", label: bi("Phone", "Telefon") },
      { key: "address", type: "text", label: bi("Address", "Adresse") },
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  hours: {
    type: "hours",
    group: "engagement",
    icon: Clock,
    name: bi("Opening hours", "Öffnungszeiten"),
    desc: bi("Weekly hours with live open/closed badge.", "Wochenzeiten mit Live-Offen/Geschlossen-Badge."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Opening hours", "Öffnungszeiten"),
      rows: [
        { day: bi("Mon — Wed", "Mo — Mi"), time: "10:00 — 18:00", days: [1, 2, 3] },
        { day: bi("Thu — Fri", "Do — Fr"), time: "12:00 — 20:00", days: [4, 5] },
        { day: bi("Sat", "Sa"), time: "14:00 — 03:00", days: [6] },
        { day: bi("Sun", "So"), time: bi("Closed", "Geschlossen"), days: [] },
      ],
      note: bi("Badge shows real local time.", "Badge zeigt echte Ortszeit."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "rows", type: "list", label: bi("Rows", "Zeilen"), itemFields: [
        { key: "day", type: "text", label: bi("Days label", "Tage-Label") },
        { key: "time", type: "plain", label: bi("Time (HH:MM — HH:MM)", "Zeit (HH:MM — HH:MM)") },
        { key: "days", type: "plain", label: bi("Active weekdays 0=Sun (e.g. 1,2,3)", "Aktive Wochentage 0=So (z. B. 1,2,3)") },
      ]},
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },

  concierge: {
    type: "concierge",
    group: "engagement",
    icon: Bot,
    name: bi("AI concierge", "AI-Concierge"),
    desc: bi("Canned demo chat — no real AI.", "Vorgefertigte Demo-Antworten — keine echte AI."),
    variants: [{ key: "classic", label: bi("Classic", "Klassisch") }],
    makeDefault: () => ({
      title: bi("Ask NOVA", "Frag NOVA"),
      greeting: bi("Hey! Ask me about tickets, music or booking.", "Hey! Frag mich zu Tickets, Musik oder Booking."),
      suggestions: [
        { text: bi("When is the next show?", "Wann ist das nächste Konzert?") },
        { text: bi("Where can I listen?", "Wo kann ich hören?") },
        { text: bi("How do I book NOVA?", "Wie buche ich NOVA?") },
      ],
      note: bi("Canned demo replies — no AI backend.", "Vorgefertigte Demo-Antworten — kein AI-Backend."),
    }),
    fields: [
      { key: "title", type: "text", label: bi("Title", "Titel") },
      { key: "greeting", type: "textarea", label: bi("Greeting message", "Begrüßungsnachricht") },
      { key: "suggestions", type: "list", label: bi("Suggested questions", "Vorschlagsfragen"), itemFields: [
        { key: "text", type: "text", label: bi("Question", "Frage") },
      ]},
      { key: "note", type: "text", label: bi("Small note", "Kleiner Hinweis") },
    ],
  },
};

export const CORE_TYPES = ["hero", "shorts", "linksGrid", "videos", "events", "music", "linksList", "gallery", "newsletter"];
export const ENGAGEMENT_TYPES = ["wallet", "loyalty", "deals", "booking", "contact", "hours", "concierge"];

import { HERO, SHORTS, GRID, VIDEOS, EVENTS, MUSIC, GALLERY, LIST_THUMBS } from "./imageLibrary";
