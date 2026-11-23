# Homepage media sources

Verified: 2026-11-23 (public Unsplash photo pages, read in Chrome; no internal APIs).
License reference: https://unsplash.com/license. Commercial use is allowed and attribution is not
required. Not allowed: selling images without significant modification, or compiling images to
replicate a similar or competing service.

**Caveat:** the Unsplash License covers copyright only. It grants no trademark, likeness, property
or model-release rights. "Verified source" does not mean "commercially cleared". All businesses,
names and offers shown on the homepage are fictional; several photos show real venues.

## Processing (all files)
- Fetched from the public image CDN `images.unsplash.com/<image id>?w=<width>&q=95&fm=jpg&cs=srgb`
  (native aspect ratio, no crop; cropping happens in CSS with `object-fit: cover`, as before).
- Re-encoded to WebP in headless Chrome (canvas). No metadata is carried over (EXIF/GPS removed).
- Quality 0.78 (0.80 for dark images). Lowered in 0.04 steps (floor 0.66) only where a file
  exceeded its size budget: 320 px ≤ 25 KB, 480 px ≤ 40 KB, 960 px ≤ 120 KB, 1440 px ≤ 220 KB.
  The one remaining exception is noted under restaurantWarm.
- Widths: 480 + 960 for every image; 1440 for images used in the Industries panel;
  320 + 480 for restaurantWarm (small tiles only).
- No retouching, generated content or other edits.

## Summary
| Key | Photographer | Unsplash page | Decision |
|---|---|---|---|
| restaurant | Yanhao Fang | zWLuDvEPbrM | Retained |
| restaurantWarm | Leonardo Ziaja | Ph7Y42lXzyw | Retained |
| bakery | Conor Brown | sqkXyyj4WdE | Retained |
| boutique | Marcus Loke | xXJ6utyoSw0 | Retained |
| coffeeHand | Caramel | OFdqt1ECako | Retained |
| hotel | Dylan Calluy | teaMcALMtto | Retained |
| dentist | Benyamin Bohlouli | e7MJLM5VGjY | Retained |
| realestate | Paintit.ai Interior Design (photo credited to Andriy Shurpenkov) | onPICSR88TI | Retained |
| fitness | Mohamed Fareed | rbSNsoXk-3A | Retained |
| cityStreet | Fabian Kleiser | UJmTTIWYDSE | Retained |
| salon | Quenani Leal | GHaepLvVe-Q | Replacement |
| creatorCam | Jakob Owens | HuNenPCNG84 | Replacement |
| creatorPortrait | Oscar Keys | ojVMh1QTVGY | Replacement |
| latteArt | Lex Sirikiat | 30y5I3qnNEk | Replacement |
| office | john renzzel | rr12y4qEbps | Replacement |
| florist | Alisa Anton | D4Blldtly00 | Replacement |

License evidence for every entry: the photo page states "Free to use under the Unsplash License",
the page is not an Unsplash+ photo, and the page's own preview-image ID matches the image ID below.
Attribution: not required for any entry (optional credit: "Photo: <photographer> / Unsplash").

## Entries

### restaurant
- Files: restaurant-480/960/1440.webp (q0.74)
- Page: https://unsplash.com/photos/elegant-restaurant-dining-room-with-natural-light-zWLuDvEPbrM
- Image ID: photo-1741852197045-cc35920a3aa0 · Photographer: Yanhao Fang (@alamanga) · Published 2025-03-13
- People / branding / property: none / none / real venue (page tags: Madrid, luxury hotel), not named
- Use: Hero phone header, Industries (restaurant), Studio restaurant template, Showcase "Trattoria da Luca"

### restaurantWarm
- Files: restaurant-warm-320.webp (q0.70), restaurant-warm-480.webp (q0.66, 42.5 KB: over the 40 KB
  budget at the quality floor; only selected on screens above ~3.3x pixel density)
- Page: https://unsplash.com/photos/elegant-restaurant-dining-area-with-warm-lighting-Ph7Y42lXzyw
- Image ID: photo-1774989423979-6a7bf5add3f0 · Photographer: Leonardo Ziaja (@leoziaja) · Published 2026-03-31
- People / branding / property: small unidentifiable diners in the background / none / real venue
- Use: Hero gallery tile, Studio gallery tile, Deals example row

### bakery
- Files: bakery-480/960.webp (q0.78), bakery-1440.webp (q0.74)
- Page: https://unsplash.com/photos/a-bunch-of-croissants-that-are-on-a-table-sqkXyyj4WdE
- Image ID: photo-1623334044303-241021148842 · Photographer: Conor Brown (@commonboxturtle) · Published 2021-06-10
- People / branding / property: none
- Use: Hero gallery, Industries (bakery), Studio bakery template, Deals example row

### boutique
- Files: boutique-480/960/1440.webp (q0.78)
- Page: https://unsplash.com/photos/assorted-color-shirt-lot-hang-on-rack-xXJ6utyoSw0
- Image ID: photo-1532453288672-3a27e9be9efd · Photographer: Marcus Loke (@marcusloke) · Published 2018-07-24
- People / branding / property: none / no logo visible, but the page is tagged "H&M" / real store likely identifiable
- Use: Industries (retail), Studio retail template, Showcase "Stoff & Stil", Deals example row

### coffeeHand
- Files: coffee-hand-480/960.webp (q0.78)
- Page: https://unsplash.com/photos/a-hand-holding-a-cup-of-coffee-OFdqt1ECako
- Image ID: photo-1670404161009-29548c027d06 · Photographer: Caramel (@caramel_works) · Published 2022-12-07
- People / branding / property: a hand and arm only, no face / none / none
- Use: Deals preview card

### hotel
- Files: hotel-480/960.webp (q0.78), hotel-1440.webp (q0.74)
- Page: https://unsplash.com/photos/a-living-room-with-a-couch-and-a-coffee-table-teaMcALMtto
- Image ID: photo-1660557989725-f511e9fa6267 · Photographer: Dylan Calluy (@dylancalluy) · Published 2022-08-15
- People / branding / property: none / none / real hotel lobby (page tags: Basel)
- Use: Industries (hotel)

### dentist
- Files: dentist-480/960.webp (q0.78)
- Page: https://unsplash.com/photos/modern-dental-office-with-chair-and-equipment-e7MJLM5VGjY
- Image ID: photo-1629909613654-28e377c37b09 · Photographer: Benyamin Bohlouli (@benyamin_bohlouli) · Published 2021-08-25
- People / branding / property: none / none / a framed third-party artwork on the wall (minor)
- Use: Showcase "Dr. Steiner Dental"

### realestate
- Files: realestate-480/960.webp (q0.78)
- Page: https://unsplash.com/photos/living-room-with-grey-modular-sofa-onPICSR88TI
- Image ID: photo-1789381565507-c95875c82157 · Uploader: Paintit.ai Interior Design (@paintit_ai);
  page caption: "Interior design by PAINTIT; photography by Andriy Shurpenkov" · Published 2026-09-14
- People / branding / property: none / none / real apartment (Kyiv), designer's portfolio photo
- Use: Showcase "Donau Immobilien"

### fitness
- Files: fitness-480/960.webp (q0.80)
- Page: https://unsplash.com/photos/a-gym-with-a-row-of-exercise-machines-rbSNsoXk-3A
- Image ID: photo-1637430308606-86576d8fef3c · Photographer: Mohamed Fareed (@livesbro) · Published 2021-11-20
- People / branding / property: none / a painted motivational slogan, no brand / real gym
- Use: Showcase "PULS Fitness"

### cityStreet
- Files: city-street-480/960/1440.webp (q0.80)
- Page: https://unsplash.com/photos/sunlight-bathes-buildings-on-a-cobblestone-street-UJmTTIWYDSE
- Image ID: photo-1750456254362-92611755023a · Photographer: Fabian Kleiser (@fabiankleiser) · Published 2025-06-20
- People / branding / property: none / one small unreadable shop sign; parked van without readable plate / real street (Trier)
- Use: Creator video tile, Industries (multi-location)

### salon (replacement for jsuWg7IXx1k)
- Files: salon-480/960/1440.webp (q0.80)
- Page: https://unsplash.com/photos/a-pair-of-scissors-GHaepLvVe-Q
- Image ID: photo-1667735980389-82fb77ce3c21 · Photographer: Quenani Leal (@quenanileal) · Published 2022-11-06
- People / branding / property: none / none visible on the scissors; background out of focus / none
- Use: Industries (salon), Studio salon template, Showcase "Atelier Haarwerk", Deals example row
- Why replaced: the previous photo showed "KEVIN.MURPHY" product branding. Two later candidates
  (LGXN4OSQSa4, pb1Ajy_QUeE) were rejected for real-business signage and a promotional card with a QR code.

### creatorCam (replacement for DqmXihYx5UE)
- Files: creator-cam-480/960.webp (q0.80)
- Page: https://unsplash.com/photos/low-angle-photo-of-black-and-gray-video-camera-HuNenPCNG84
- Image ID: photo-1490971588422-52f6262a237a · Photographer: Jakob Owens (@jakobowens1) · Published 2017-03-31
- People / branding / property: none / no visible logo (the page caption names the camera model) / none
- Use: Creator video tile, Showcase "LENA NOVA", Deals example row
- Why replaced: a partly identifiable person was presented as the fictional creator.

### creatorPortrait (replacement)
- Files: creator-portrait-480/960/1440.webp (q0.80)
- Page: https://unsplash.com/photos/photo-of-microphone-on-foggy-stage-ojVMh1QTVGY
- Image ID: photo-1453090927415-5f45085b65c0 · Photographer: Oscar Keys (@oscartothekeys) · Published 2016-01-18
- People / branding / property: none
- Use: Creator phone header, Industries (creator), Studio creator template

### latteArt (replacement)
- Files: latte-art-480/960.webp (q0.78)
- Page: https://unsplash.com/photos/photo-of-coffee-latte-on-tray-30y5I3qnNEk
- Image ID: photo-1507003943407-6fe7256c4d28 · Photographer: Lex Sirikiat (@pundalex) · Published 2017-10-03
- People / branding / property: none
- Use: Hero gallery, Studio gallery, Showcase "Kaffeewerk Ulm"

### office (replacement)
- Files: office-480/960/1440.webp (q0.78)
- Page: https://unsplash.com/photos/modern-conference-room-with-oval-table-and-chairs-rr12y4qEbps
- Image ID: photo-1764810815228-b7f9432eec5c · Photographer: john renzzel (@johnrenzzel) · Published 2025-12-04
- People / branding / property: none / no brand on the TV bezel; a generic EXIT sign and wall clock / real meeting room
- Use: Industries (professional services), Studio pro template (centred crop; a frosted-glass strip shows at the right edge of wide crops)

### florist (replacement)
- Files: florist-480/960.webp (q0.78)
- Page: https://unsplash.com/photos/pink-flowers-in-gray-steel-bucket-D4Blldtly00
- Image ID: photo-1589244159943-460088ed5c92 · Photographer: Alisa Anton (@alisaanton) · Published 2020-05-12
- People / branding / property: none / an unreadable script fragment on the window; unreadable reflected facade sign / real London shopfront
- Use: Showcase "Blütenwerk"

## Removed
- portraitSmile (photo-1759021997465-b37cebc4dd29): replaced by an original CSS monogram ("LN",
  orange fill, white initials) built in Creator.jsx. No external source.
- Unused keys removed: bakeryDark, portraitWall, cityLamp, cityView.
- Replaced photos (see above): salon jsuWg7IXx1k, creatorCam DqmXihYx5UE, and the previously
  flagged creatorPortrait, latteArt, office and florist images.
