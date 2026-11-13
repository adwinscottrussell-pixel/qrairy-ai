const U = (id, w, h) =>
  `https://images.unsplash.com/${id}?crop=entropy&cs=srgb&fm=jpg&q=85&w=${w}&h=${h}&fit=crop`;

export const HERO = U("photo-1524453160716-7de8c376a01d", 900, 1300);

export const SHORTS = [
  U("photo-1644770510895-b61702eaafc3", 480, 854),
  U("photo-1634775183145-7682327ec2a1", 480, 854),
  U("photo-1636336084909-d7b33a53036f", 480, 854),
  U("photo-1634775182403-539616de4ed7", 480, 854),
  U("photo-1700824021553-26443a3c7828", 480, 854),
  U("photo-1788039408834-9f7e7addd398", 480, 854),
];

export const GRID = [
  U("photo-1792328458349-f7dc2d114c82", 640, 854),
  U("photo-1765445665873-b8dc9a67b66c", 640, 854),
];

export const VIDEOS = [
  U("photo-1679746556827-a4722297a613", 640, 360),
  U("photo-1608433299744-f1d2abfda5b5", 640, 360),
  U("photo-1730818203797-897b2838105a", 640, 360),
  U("photo-1594623930572-300a3011d9ae", 640, 360),
  U("photo-1654134155454-0ac29533f52d", 640, 360),
  U("photo-1546726747-421c6d69c929", 640, 360),
];

export const EVENTS = [
  U("photo-1768053920421-19b1167faf7c", 720, 900),
  U("photo-1571151786633-1843e46e6f45", 720, 900),
  U("photo-1684348406379-950ef79e81c9", 720, 900),
];

export const MUSIC = [
  U("photo-1616714109948-c74fe5029a4d", 640, 640),
  U("photo-1683464276767-bfac74dbd6b8", 640, 640),
  U("photo-1642177192159-f76c78e07690", 640, 640),
  U("photo-1793087331376-ff0c428d6cea", 640, 640),
];

export const GALLERY = [
  U("photo-1619850015932-e2309558c1ad", 900, 600),
  U("photo-1520095972714-909e91b038e5", 640, 640),
  U("photo-1792883156174-14080f967bda", 640, 640),
  U("photo-1656401992374-5ce15b9a11fa", 900, 600),
];

export const LIST_THUMBS = [
  U("photo-1600148272607-7bbf03a40d3b", 240, 240),
  U("photo-1634041551278-a843c116ff28", 240, 240),
];

export const LIBRARY = [
  { url: HERO, label: { en: "Warm spotlight portrait", de: "Warmes Spotlight-Porträt" } },
  { url: U("photo-1768247695735-e10baa73e917", 900, 1300), label: { en: "Studio portrait", de: "Studio-Porträt" } },
  { url: U("photo-1555604858-34f65cfdc1db", 900, 1300), label: { en: "Moody portrait", de: "Düsteres Porträt" } },
  { url: U("photo-1793398204678-39fe2d2ced71", 900, 1300), label: { en: "Saxophone silhouette", de: "Saxophon-Silhouette" } },
  { url: U("photo-1470229722913-7c0e2dbbafd3", 900, 1300), label: { en: "Stage lights", de: "Bühnenlichter" } },
  { url: U("photo-1459749411175-04bf5292ceea", 900, 1300), label: { en: "Concert", de: "Konzert" } },
  ...SHORTS.map((url, i) => ({ url, label: { en: `Vertical clip ${i + 1}`, de: `Vertikaler Clip ${i + 1}` } })),
  ...GRID.map((url, i) => ({ url, label: { en: `Release visual ${i + 1}`, de: `Release-Visual ${i + 1}` } })),
  ...VIDEOS.map((url, i) => ({ url, label: { en: `Video still ${i + 1}`, de: `Video-Still ${i + 1}` } })),
  ...EVENTS.map((url, i) => ({ url, label: { en: `Event visual ${i + 1}`, de: `Event-Visual ${i + 1}` } })),
  ...MUSIC.map((url, i) => ({ url, label: { en: `Artwork ${i + 1}`, de: `Cover ${i + 1}` } })),
  ...GALLERY.map((url, i) => ({ url, label: { en: `Gallery shot ${i + 1}`, de: `Galeriebild ${i + 1}` } })),
  ...LIST_THUMBS.map((url, i) => ({ url, label: { en: `Studio detail ${i + 1}`, de: `Studio-Detail ${i + 1}` } })),
  { url: U("photo-1546726747-421c6d69c929", 900, 1300), label: { en: "Berlin nights", de: "Berlin bei Nacht" } },
  { url: U("photo-1545128485-c400e7702796", 900, 1300), label: { en: "Club in red", de: "Club in Rot" } },
  { url: U("photo-1720623784273-f9388b9aa535", 900, 1300), label: { en: "On stage", de: "Auf der Bühne" } },
];
