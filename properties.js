/* North Peak Stays: the one place each home is described.
 *
 * The page builds the Stay menu, the Our Homes tabs and panels, the footer list and the
 * photo galleries from this file. To add a home: copy an entry, give it a new id, add its
 * photos, then run  node scripts/build-homes.mjs  and  node scripts/check-properties.mjs  before pushing.
 *
 * status
 *   "bookable"  open, booked online through booking.url
 *   "text"      open, booked by text message
 *   "upcoming"  shown with "Coming soon" (or its approved opening date), never a booking button
 *   "hidden"    kept here but not shown
 *
 * options (optional)
 *   A home booked more than one way (e.g. the whole home or a smaller part of it). Each option has
 *   its own size and its own booking link; the home page and homepage show them side by side, and
 *   the date search lists each option that has a link. The first option is the main one. A home
 *   with options keeps its own bedrooms/baths/beds/sleeps as the largest option.
 *
 * rating (optional)
 *   The home's Airbnb rating, shown with a link to its reviews. Copy score and count from the listing
 *   and update them now and then (last checked December 2026).
 *
 * approved
 *   Booking links, the texting number and opening dates show on the launched site only when
 *   approved is true (the owner has confirmed them). Previews show them either way so the
 *   demo stays complete; add ?as=live to a preview address to see exactly what launch shows.
 */
window.NP_SITE = {
  // Hostnames of the launched site, e.g. the owner's domain. Empty until launch day.
  liveHosts: ["www.staynorthpeak.com", "staynorthpeak.com"],
  // Number guests text to book or ask about dates.
  text: { number: "+16178160401", approved: false },
  // Where the contact form and the "notify me" waitlist send entries: the endpoint of a form
  // service (for example Formspree) set up with the owner's email. Empty = previews show the
  // forms but don't send; the launched site hides them until an endpoint is set and approved.
  forms: { endpoint: "", approved: false },
  // The privacy policy page (/privacy, built by scripts/build-homes.mjs). The owner should read it
  // before launch; set approved once they have.
  privacy: { updated: "November 2026", approved: false },
  // Booking links must point to one of these hosts (checked by scripts/check-properties.mjs).
  bookingHosts: ["checkout.lodgify.com"]
};

window.NP_PROPERTIES = [
  {
    id: "mountain-view",
    name: "Mountain View A-Frame",
    status: "bookable",
    bedrooms: 5, baths: 4, beds: 9, sleeps: 13, sqft: null,
    summary: "A stunning A-frame with soaring 30-foot ceilings and dramatic floor-to-ceiling windows. Take in the mountain views, soak in the private hot tub, and unwind on the deck under the stars. Perfect for groups and families.",
    features: ["Private hot tub", "Mountain views", "Fire pit", "BBQ grill", "Pets welcome", "Dedicated workspace", "Full kitchen"],
    rating: { score: "5.0", count: 46, url: "https://www.airbnb.com/rooms/1672532385819398613#reviews" },
    // two Airbnb listings for this home: the whole A-frame (rooms/1672532385819398613) and a
    // 3-bedroom stay (rooms/1759753749556594264). Each needs its own Lodgify checkout link.
    options: [
      { id: "whole", name: "Whole home", book: "Book the whole home", bedrooms: 5, beds: 9, baths: 4, sleeps: 13,
        text: "All five bedrooms, including the kids’ room with bunk beds, and four full bathrooms. Made for big groups and families.",
        booking: { url: "https://checkout.lodgify.com/en/northpeakstay/807795/reservation?currency=USD", approved: false } },
      { id: "three", name: "3-bedroom stay", book: "Book 3 bedrooms", bedrooms: 3, beds: 3, baths: 3, sleeps: 6,
        text: "Three queen bedrooms and three full bathrooms, for up to six guests. The same A-frame, hot tub and views for a smaller group.",
        // Lodgify checkout link for the 3-bedroom listing: not set up yet (until then it falls back to Text to Book / Contact Us)
        booking: { url: "", approved: false } }
    ],
    photos: {
      kind: "photo",
      coverAlt: "Mountain View A-Frame living room under the A-frame windows",
      // photos and room labels from the owner’s Airbnb listing (1–2 whole-room shots per room, in its photo-tour order)
      files: [
        "img/homes/mountain-1.jpg",
        "img/homes/mountain-2.jpg",
        "img/homes/mountain-3.jpg",
        "img/homes/mountain-4.jpg",
        "img/homes/mountain-5.jpg",
        "img/homes/mountain-6.jpg",
        "img/homes/mountain-7.jpg",
        "img/homes/mountain-8.jpg",
        "img/homes/mountain-9.jpg",
        "img/homes/mountain-10.jpg",
        "img/homes/mountain-11.jpg",
        "img/homes/mountain-12.jpg",
        "img/homes/mountain-13.jpg",
        "img/homes/mountain-14.jpg",
        "img/homes/mountain-15.jpg",
        "img/homes/mountain-16.jpg",
        "img/homes/mountain-17.jpg",
        "img/homes/mountain-18.jpg",
        "img/homes/mountain-19.jpg",
        "img/homes/mountain-20.jpg",
        "img/homes/mountain-21.jpg",
        "img/homes/mountain-22.jpg",
        "img/homes/mountain-23.jpg",
        "img/homes/mountain-24.jpg",
        "img/homes/mountain-25.jpg"
      ],
      labels: [
        "Living room",
        "Living room",
        "Kitchen",
        "Kitchen",
        "Dining area",
        "Dining area",
        "Bedroom 1 · Queen bed",
        "Bedroom 2 · Queen bed",
        "Bedroom 2 · Queen bed",
        "Bedroom 3 · Double bed and 4 singles",
        "Bedroom 4 · Queen bed",
        "Bedroom 5 · Queen bed",
        "Bathroom 1",
        "Bathroom 2",
        "Bathroom 3",
        "Bathroom 4",
        "Office",
        "Deck",
        "Deck",
        "Laundry",
        "Exterior",
        "Exterior",
        "Kids’ playroom",
        "Kids’ playroom",
        "Library"
      ]
    }
  },
  {
    id: "forest",
    name: "Forest A-Frame",
    status: "text",
    bedrooms: 5, baths: 4, beds: 9, sleeps: 13, sqft: 4000,
    summary: "Our largest home, tucked into the trees: soaring 30-foot ceilings and walls of glass, plus a sauna, a game room with a pool table and bar, and a movie room. Made for big family trips and friends' weekends.",
    features: ["Sauna", "Game room", "Movie room", "Fire pit", "Large deck", "Kids play area", "Dedicated workspace", "4,000 sq ft"],
    rating: { score: "5.0", count: 3, url: "https://www.airbnb.com/rooms/1814925543407287670#reviews" },
    // two Airbnb listings for this home ("Modern Mountain Retreat"): the whole A-frame (rooms/1814925543407287670)
    // and a 3-bedroom stay (rooms/1826489242812961229). Booked by text until each has a Lodgify checkout link.
    options: [
      { id: "whole", name: "Whole home", book: "Book the whole home", bedrooms: 5, beds: 9, baths: 4, sleeps: 13,
        text: "All five bedrooms, including the kids’ room with bunk beds, and four full bathrooms. Made for big groups and families.",
        booking: { url: "", approved: false } },
      { id: "three", name: "3-bedroom stay", book: "Book 3 bedrooms", bedrooms: 3, beds: 3, baths: 3, sleeps: 6,
        text: "Three queen bedrooms and three full bathrooms, for up to six guests. The same A-frame for a smaller group.",
        booking: { url: "", approved: false } }
    ],
    photos: {
      kind: "photo",
      coverAlt: "Forest A-Frame lit up at dusk among the trees",
      // photos and room labels from the owner’s Airbnb listing (1–2 whole-room shots per room)
      files: [
        "img/homes/forest-1.jpg",
        "img/homes/forest-2.jpg",
        "img/homes/forest-3.jpg",
        "img/homes/forest-4.jpg",
        "img/homes/forest-5.jpg",
        "img/homes/forest-6.jpg",
        "img/homes/forest-7.jpg",
        "img/homes/forest-8.jpg",
        "img/homes/forest-9.jpg",
        "img/homes/forest-10.jpg",
        "img/homes/forest-11.jpg",
        "img/homes/forest-12.jpg",
        "img/homes/forest-13.jpg",
        "img/homes/forest-14.jpg",
        "img/homes/forest-15.jpg",
        "img/homes/forest-16.jpg",
        "img/homes/forest-17.jpg",
        "img/homes/forest-18.jpg",
        "img/homes/forest-19.jpg",
        "img/homes/forest-20.jpg",
        "img/homes/forest-21.jpg",
        "img/homes/forest-22.jpg",
        "img/homes/forest-23.jpg",
        "img/homes/forest-24.jpg",
        "img/homes/forest-25.jpg"
      ],
      labels: [
        "Exterior",
        "Exterior",
        "Living room",
        "Living room",
        "Kitchen",
        "Kitchen",
        "Dining area",
        "Bedroom 1 · Queen bed",
        "Bedroom 2 · Queen bed",
        "Bedroom 3 · Double bed and 4 singles",
        "Bedroom 4 · Queen bed",
        "Bedroom 5 · Queen bed",
        "Bathroom 1",
        "Bathroom 2",
        "Bathroom 3",
        "Bathroom 4",
        "Office",
        "Library",
        "Game room",
        "Game room",
        "Movie room",
        "Deck",
        "Deck",
        "Fire pit",
        "Laundry"
      ]
    }
  },
  {
    id: "barn",
    name: "Modern Barn",
    status: "upcoming",
    opening: { label: "Opening December 2026", approved: false },
    bedrooms: 3, baths: 3, sqft: 2000,
    summary: "A clean-lined modern barn with a private hot tub, fire pit and playground, sized just right for two families sharing a getaway.",
    features: ["Private hot tub", "Fire pit", "Kids playground", "Outdoor living space"],
    textAboutDates: true,
    photos: { kind: "rendering", files: [
      "img/homes/barn-1.jpg",
      "img/homes/barn-2.jpg",
      "img/homes/barn-3.jpg",
      "img/homes/barn-4.jpg",
      "img/homes/barn-5.jpg",
      "img/homes/barn-6.jpg",
      "img/homes/barn-7.jpg"
    ] }
  },
  {
    id: "cozy",
    name: "Cozy Barn Cabin",
    status: "upcoming",
    opening: { label: "Opening December 2026", approved: false },
    bedrooms: 2, baths: 2, sqft: 1200,
    summary: "A warm, wood-lined cabin for couples or a small family, with its own hot tub and a fire pit for long mountain evenings.",
    features: ["Private hot tub", "Fire pit", "Outdoor living space", "1,200 sq ft"],
    textAboutDates: true,
    photos: { kind: "rendering", files: [
      "img/homes/cozy-1.jpg",
      "img/homes/cozy-2.jpg",
      "img/homes/cozy-3.jpg",
      "img/homes/cozy-4.jpg",
      "img/homes/cozy-5.jpg"
    ] }
  },
  {
    id: "half",
    name: "Half A-Frame",
    status: "upcoming",
    opening: { label: "Opening December 2026", approved: false },
    bedrooms: 2, baths: 1, sqft: 800,
    summary: "A striking half A-frame with big glass and a small footprint: an easy, romantic escape with a hot tub just outside the door.",
    features: ["Private hot tub", "Fire pit", "Outdoor living space", "800 sq ft"],
    textAboutDates: true,
    photos: { kind: "rendering", files: [
      "img/homes/half-1.jpg",
      "img/homes/half-2.jpg",
      "img/homes/half-3.jpg",
      "img/homes/half-4.jpg",
      "img/homes/half-5.jpg",
      "img/homes/half-6.jpg"
    ] }
  }
];
