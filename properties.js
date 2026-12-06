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
    booking: { url: "https://checkout.lodgify.com/en/northpeakstay/807795/reservation?currency=USD", approved: false },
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
    bedrooms: 5, baths: 4, sqft: 4000,
    summary: "Our largest home, tucked into the trees with a sauna, hot tub and a playground for the kids. Made for big family trips and friends' weekends.",
    features: ["Sauna", "Hot tub", "Kids playground", "Fire pit", "Outdoor living space", "4,000 sq ft"],
    booking: null,
    photos: { kind: "rendering", files: [
      "img/homes/forest-1.jpg",
      "img/homes/forest-2.jpg",
      "img/homes/forest-3.jpg",
      "img/homes/forest-4.jpg",
      "img/homes/forest-5.jpg",
      "img/homes/forest-6.jpg"
    ] }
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
