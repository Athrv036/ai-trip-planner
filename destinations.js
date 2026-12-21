// Each row pairs a neighborhood or theme with morning, afternoon and evening stops.
module.exports = [
  [
    "Kyoto",
    "Japan",
    "kyoto",
    [
      [
        "Higashiyama",
        "Kiyomizu-dera",
        "Pottery shops on Sannenzaka",
        "Lantern walk through Gion",
      ],
      [
        "Arashiyama",
        "Bamboo grove",
        "Tenryu-ji gardens",
        "Sunset at Togetsukyo Bridge",
      ],
      [
        "Fushimi",
        "Fushimi Inari shrine gates",
        "Fushimi canal walk",
        "Yakitori on Ryoma-dori",
      ],
      [
        "Central Kyoto",
        "Nijo Castle",
        "Lunch at Nishiki Market",
        "Dinner in Pontocho Alley",
      ],
      [
        "Northern temples",
        "Kinkaku-ji",
        "Rock garden at Ryoan-ji",
        "Soba near Kitano Tenmangu",
      ],
    ],
  ],
  [
    "Santorini",
    "Greece",
    "greece",
    [
      [
        "Oia",
        "Blue domes walk",
        "Lunch at Ammoudi Bay",
        "Sunset at Oia Castle",
      ],
      [
        "Caldera views",
        "Fira cable car",
        "Walk to Firostefani",
        "Dinner in Imerovigli",
      ],
      [
        "Ancient Akrotiri",
        "Akrotiri archaeological site",
        "Lunch by Akrotiri lighthouse",
        "Seafood in Vlychada",
      ],
      [
        "Black sand",
        "Swim at Perissa Beach",
        "Walk along Perivolos",
        "Beachfront dinner in Perissa",
      ],
      [
        "Village life",
        "Pyrgos Castle",
        "Art Space gallery in Exo Gonia",
        "Kamari promenade",
      ],
    ],
  ],
  [
    "Bali",
    "Indonesia",
    "bali",
    [
      [
        "Ubud",
        "Campuhan Ridge Walk",
        "Ubud Palace and art market",
        "Balinese dance in Ubud",
      ],
      [
        "Rice terraces",
        "Tegallalang rice terraces",
        "Tirta Empul temple",
        "Dinner on Jalan Goutama",
      ],
      [
        "Coastal temples",
        "Melasti Beach",
        "Uluwatu Temple",
        "Kecak dance at Uluwatu",
      ],
      [
        "Bedugul",
        "Ulun Danu Beratan temple",
        "Bali Botanic Garden",
        "Dinner by Lake Beratan",
      ],
      [
        "Sanur",
        "Sunrise at Sindhu Beach",
        "Cycle Sanur promenade",
        "Sindhu Night Market",
      ],
    ],
  ],
  [
    "Paris",
    "France",
    "paris",
    [
      [
        "Left Bank",
        "Eiffel Tower",
        "Picnic on Champ de Mars",
        "Seine cruise from Port de la Bourdonnais",
      ],
      [
        "Royal Paris",
        "Louvre Museum",
        "Tuileries Garden",
        "Dinner near Palais Royal",
      ],
      [
        "Montmartre",
        "Sacre-Coeur basilica",
        "Artists on Place du Tertre",
        "Bistro on Rue des Abbesses",
      ],
      [
        "Historic islands",
        "Sainte-Chapelle",
        "Walk around Notre-Dame",
        "Ice cream on Ile Saint-Louis",
      ],
      [
        "Le Marais",
        "Marche des Enfants Rouges",
        "Picasso Museum",
        "Place des Vosges stroll",
      ],
    ],
  ],
  [
    "New York",
    "United States",
    "nyc",
    [
      ["Midtown", "Bryant Park", "Grand Central Terminal", "Top of the Rock"],
      [
        "Uptown",
        "Central Park paths",
        "Metropolitan Museum of Art",
        "Dinner on Second Avenue",
      ],
      [
        "Brooklyn",
        "Brooklyn Bridge walk",
        "Lunch in DUMBO",
        "Sunset at Brooklyn Bridge Park",
      ],
      ["Chelsea", "High Line walk", "Chelsea Market", "Little Island at dusk"],
      [
        "Lower Manhattan",
        "Battery Park",
        "Staten Island Ferry round trip",
        "Dinner on Stone Street",
      ],
    ],
  ],
  [
    "Tokyo",
    "Japan",
    "tokyo",
    [
      ["Asakusa", "Senso-ji temple", "Sumida Park", "Tokyo Skytree views"],
      ["Shibuya", "Meiji Shrine", "Harajuku street food", "Shibuya Crossing"],
      ["Ueno", "Ueno Park", "Tokyo National Museum", "Ameyoko market stalls"],
      [
        "Shinjuku",
        "Shinjuku Gyoen gardens",
        "Tokyo Metropolitan Government Building",
        "Dinner in Omoide Yokocho",
      ],
      [
        "Waterfront",
        "Tsukiji Outer Market",
        "Hamarikyu Gardens",
        "Ginza shopping streets",
      ],
    ],
  ],
].map(([name, country, image, rows]) => ({
  name,
  country,
  image,
  days: rows.map(([title, morning, afternoon, evening]) => ({
    title,
    morning,
    afternoon,
    evening,
  })),
}));
