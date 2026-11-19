const u = (id, w = 1200) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export const MEDIA = {
  restaurant: u("photo-1741852197045-cc35920a3aa0"),
  restaurantWarm: u("photo-1774989423979-6a7bf5add3f0", 900),
  bakery: u("photo-1623334044303-241021148842", 900),
  bakeryDark: u("photo-1555507036-ab1f4038808a", 900),
  salon: u("photo-1600948836101-f9ffda59d250", 900),
  boutique: u("photo-1532453288672-3a27e9be9efd", 900),
  creatorCam: u("photo-1611784728558-6c7d9b409cdf", 900),
  creatorPortrait: u("photo-1612242879330-cd06b2696e56", 900),
  portraitSmile: u("photo-1759021997465-b37cebc4dd29", 600),
  portraitWall: u("photo-1758600587811-e9a20851cf7d", 600),
  office: u("photo-1758518731706-be5d5230e5a5", 900),
  coffeeHand: u("photo-1670404161009-29548c027d06", 900),
  latteArt: u("photo-1531441059801-fa3f5859e128", 900),
  cityLamp: u("photo-1793132309042-d87564979b37", 900),
  cityStreet: u("photo-1750456254362-92611755023a", 900),
  cityView: u("photo-1467269204594-9661b134dd2b", 900),
  hotel: u("photo-1660557989725-f511e9fa6267", 900),
  fitness: u("photo-1637430308606-86576d8fef3c", 900),
  florist: u("photo-1560453497-fdcb351a0c55", 900),
  dentist: u("photo-1629909613654-28e377c37b09", 900),
  realestate: u("photo-1789381565507-c95875c82157", 900),
};

export default MEDIA;
