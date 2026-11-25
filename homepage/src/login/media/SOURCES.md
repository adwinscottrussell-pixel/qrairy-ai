# Login showcase media sources (LOGIN-03a)

- **Reference:** `qraivy-login-design-reference` @ `aec5d34` (approved Emergent design). The reference loaded these 30 images from external hosts; they are now served from this folder.
- **Rights decisions** for the 15 flagged images: see `RIGHTS-CLEARANCE.md` (same folder).

**Processing:**
- fetched once from the original host at 2x the reference width;
- re-encoded to WebP in headless Chrome (canvas), so no EXIF/GPS metadata is carried over;
- width = the reference's requested width (640 px heroes, 400 px others), native aspect ratio, no retouching or other edits.

**Rights check (2026-11-25):**
- **Licence class from the host:**
  - `images.unsplash.com`: Unsplash License — commercial use allowed, no attribution required. It does not grant trademark, likeness, property or model-release rights.
  - `images.pexels.com`: Pexels License — similar terms.
  - `static.prod-images.emergentagent.com`: origin cannot be verified from here. These are most likely images generated in the owner's Emergent job `b2bb0688…`; the owner must confirm.
- **Visual review** of every image for people, brands, logos and visible text.
- **Not yet done:** identification of each individual Unsplash/Pexels photo page (photographer). The homepage did this in Chrome; it is pending here.

**Production rule:** no image marked FLAG goes to production until it is replaced or approved by the owner.

| Key | Used in | Host / licence class | Local file | Status |
|---|---|---|---|---|
| bella-1 | Bella Notte (hero) | Emergent CDN | bella-1.webp (640x954, 58.3 KB) | FLAG — origin |
| bella-2 | Bella Notte | Unsplash | bella-2.webp (400x600, 16.4 KB) | Retained |
| bella-3 | Bella Notte | Unsplash | bella-3.webp (400x267, 13.4 KB) | Retained |
| brew-1 | The Daily Brew (hero) | Emergent CDN | brew-1.webp (640x954, 57.6 KB) | FLAG — origin, neon sign |
| brew-2 | The Daily Brew | Unsplash | brew-2.webp (400x267, 9.1 KB) | Retained |
| brew-3 | The Daily Brew | Unsplash | brew-3.webp (400x335, 10.1 KB) | Retained |
| crust-1 | Golden Crust (hero) | Unsplash | crust-1.webp (640x427, 48.3 KB) | Retained |
| dentist-1 | Pearl Dental Studio (hero) | Unsplash | dentist-1.webp (640x427, 23.7 KB) | Retained |
| dentist-2 | Pearl Dental Studio | Unsplash | dentist-2.webp (400x297, 19.3 KB) | Retained |
| estate-1 | Haven & Co (hero) | Unsplash | estate-1.webp (640x360, 28.2 KB) | Retained (architecture only) |
| estate-2 | Haven & Co | Unsplash | estate-2.webp (400x300, 20.2 KB) | Retained (architecture only) |
| florist-1 | Fern & Flora (hero) | Emergent CDN | florist-1.webp (640x954, 58.6 KB) | FLAG — origin |
| florist-2 | Fern & Flora | Unsplash | florist-2.webp (400x604, 61.7 KB) | Retained |
| florist-3 | Fern & Flora | Unsplash | florist-3.webp (400x267, 23.6 KB) | Retained |
| formlab-1 | Form Lab (hero) | Unsplash | formlab-1.webp (640x427, 11.4 KB) | Retained (person not identifiable) |
| gents-1 | The Gentlemen's Club (hero) | Unsplash | gents-1.webp (640x960, 42.8 KB) | FLAG — identifiable person |
| gents-2 | The Gentlemen's Club | Unsplash | gents-2.webp (400x500, 11.5 KB) | FLAG — identifiable person |
| gents-3 | The Gentlemen's Club | Unsplash | gents-3.webp (400x599, 31.2 KB) | FLAG — brand text |
| glow-1 | Studio Glow (hero) | Emergent CDN | glow-1.webp (640x954, 30.8 KB) | FLAG — origin |
| glow-2 | Studio Glow | Unsplash | glow-2.webp (400x582, 9.5 KB) | Retained (person small, not identifiable) |
| glow-3 | Studio Glow | Unsplash | glow-3.webp (400x400, 11.9 KB) | Retained (person small, side view) |
| maison-1 | Maison Edit (hero) | Unsplash | maison-1.webp (640x1138, 20.3 KB) | FLAG — identifiable person |
| maison-2 | Maison Edit | Unsplash | maison-2.webp (400x500, 16.2 KB) | Retained (face not shown) |
| maison-3 | Maison Edit | Unsplash | maison-3.webp (400x604, 29.9 KB) | FLAG — identifiable person |
| nova-1 | Nova (hero) | Emergent CDN | nova-1.webp (640x954, 38.6 KB) | FLAG — origin, neon sign |
| nova-2 | Nova | Unsplash | nova-2.webp (400x500, 15.1 KB) | FLAG — venue sign |
| nova-3 | Nova | Unsplash | nova-3.webp (400x711, 9.8 KB) | FLAG — neon text |
| prestige-1 | Prestige Motors (hero) | Unsplash | prestige-1.webp (640x960, 45.0 KB) | FLAG — vehicle brand |
| prestige-2 | Prestige Motors | Unsplash | prestige-2.webp (400x267, 6.8 KB) | FLAG — vehicle brand |
| prestige-3 | Prestige Motors | Pexels | prestige-3.webp (400x259, 12.0 KB) | FLAG — vehicle brand |

**Summary:** 15 retained, 15 flagged.

## Original reference URLs

- bella-1: https://static.prod-images.emergentagent.com/jobs/b2bb0688-1c74-4663-a8ef-9ba34417c326/images/0a4f64984ae852f053c4719d6959906902140a8a9e22f9b961c2ffd3f7bebefc.jpeg
- bella-2: https://images.unsplash.com/photo-1777897446983-d8d6b848cfab
- bella-3: https://images.unsplash.com/photo-1765100778802-f684a4b7fd20
- brew-1: https://static.prod-images.emergentagent.com/jobs/b2bb0688-1c74-4663-a8ef-9ba34417c326/images/127947680d77f81414c837bc5661a9b5520a5d14b6dd039c18faffc7c027ef8a.jpeg
- brew-2: https://images.unsplash.com/photo-1760175445000-0e01e193d1cd
- brew-3: https://images.unsplash.com/photo-1551266681-ba5f0b95e2e5
- crust-1: https://images.unsplash.com/photo-1763207291761-e27bb059d851
- dentist-1: https://images.unsplash.com/photo-1704455306251-b4634215d98f
- dentist-2: https://images.unsplash.com/photo-1616391182219-e080b4d1043a
- estate-1: https://images.unsplash.com/photo-1670589953882-b94c9cb380f5
- estate-2: https://images.unsplash.com/photo-1580587771525-78b9dba3b914
- florist-1: https://static.prod-images.emergentagent.com/jobs/b2bb0688-1c74-4663-a8ef-9ba34417c326/images/3105d51957ac7c2a112d322e6cf12acc752ba33225dc1787f2875adf7f202b8f.jpeg
- florist-2: https://images.unsplash.com/photo-1619954428481-32c125ae19f8
- florist-3: https://images.unsplash.com/photo-1619707046314-e76ae25d5ab3
- formlab-1: https://images.unsplash.com/photo-1605296867304-46d5465a13f1
- gents-1: https://images.unsplash.com/photo-1630827020718-3433092696e7
- gents-2: https://images.unsplash.com/photo-1647140655214-e4a2d914971f
- gents-3: https://images.unsplash.com/photo-1599351431202-1e0f0137899a
- glow-1: https://static.prod-images.emergentagent.com/jobs/b2bb0688-1c74-4663-a8ef-9ba34417c326/images/d7c96b6e61923fef3b936c38740d3911d5ea417dcb25931685f5374b07a157f4.jpeg
- glow-2: https://images.unsplash.com/photo-1759262151080-e05ba1c6294f
- glow-3: https://images.unsplash.com/photo-1763873993447-1d0be71a96d9
- maison-1: https://images.unsplash.com/photo-1664076458686-3449062080ac
- maison-2: https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf
- maison-3: https://images.unsplash.com/photo-1580478491436-fd6a937acc9e
- nova-1: https://static.prod-images.emergentagent.com/jobs/b2bb0688-1c74-4663-a8ef-9ba34417c326/images/3059d0acba0ceb1e3744530d6f75ea153c922a846ee374262013a89d8d1cdbd9.jpeg
- nova-2: https://images.unsplash.com/photo-1586896619133-913bd8dda086
- nova-3: https://images.unsplash.com/photo-1765539160785-e7953620488f
- prestige-1: https://images.unsplash.com/photo-1610407122146-d04899d49700
- prestige-2: https://images.unsplash.com/photo-1671399415491-f3284fd4d1a7
- prestige-3: https://images.pexels.com/photos/4157182/pexels-photo-4157182.jpeg
