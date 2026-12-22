/* North Peak Stays: the local guide, the one place each spot is described.
 *
 * The homepage's local guide (its tabs) and the guide pages (/guide/<slug>, built by
 * scripts/build-homes.mjs) both come from this file. After editing it, run
 *   node scripts/build-homes.mjs  and  node scripts/check-properties.mjs
 *
 * Each category: id, label (its tab), slug and heading (its page), intro (the page's opening),
 * feature (the page's large spot) and plan (a suggested day; {Name} links to that spot).
 * Each spot: name, seasons (when it's open; leave out for all year), tag, text, where (drive time and town), link {href, label}, and optionally
 * at [lat, lon] (its pin on the guide page's map), stats (ski areas: the comparison table),
 * photo + photoAlt (with credit {place, author, source, license} for photos we didn't take)
 * and logo + logoAlt (ski areas). Spots without a photo show an icon.
 */
// The homepage's season picker: which months open on which season, and the spot shown large.
window.NP_SEASONS = [
  { id: "winter", label: "Winter", span: "Dec–Feb", months: [12, 1, 2], feature: "Ice Castles New Hampshire",
    text: "Four ski mountains within about 40 minutes, plus ice castles, snow tubing, snowmobiling, skating and dog sledding." },
  { id: "spring", label: "Spring", span: "Mar–May", months: [3, 4, 5], feature: "Lost River Gorge",
    text: "Late-season skiing in March, then waterfalls and gorges as the parks reopen in May." },
  { id: "summer", label: "Summer", span: "Jun–Aug", months: [6, 7, 8], feature: "Flume Gorge",
    text: "Gorges, hikes and gondola rides, with a waterpark and animal parks for the kids." },
  { id: "fall", label: "Fall", span: "Sep–Nov", months: [9, 10, 11], feature: "Kancamagus Highway",
    text: "Foliage drives and ledge-top hikes. Many attractions close in mid-October, so check dates before you go." }
];

window.NP_GUIDE = [
  {
    "id": "ski",
    "slug": "ski-mountains-near-campton-nh",
    "heading": "Ski mountains near Campton, NH",
    "intro": "Four ski areas are within about 40 minutes of North Peak, from an easygoing local hill for first-timers to big-mountain terrain for experts. Here is how they compare.",
    "label": "Ski mountains",
    "feature": "Cannon Mountain",
    "plan": {
      "title": "A first day on skis",
      "steps": [
        ["Before you go","Book a beginner lesson at {Waterville Valley Resort}. Group first-timer lessons run on weekends and holidays."],
        ["Morning","Allow about 25 minutes for the drive, plus time to pick up rentals."],
        ["Afternoon","Swap skis for the walk-up tubing hill."],
        ["Evening","Dinner at {Covered Bridge Farm Table}, about 10 minutes from the house. It’s closed on Tuesdays."]
      ]
    },
    "spots": [
      {
        "name": "Waterville Valley Resort",
        "at": [43.965, -71.5286],
        "stats": { "vertical": "2,020 ft", "trails": 62, "lifts": 10, "best": "First-timers. Group beginner lessons on weekends and holidays, plus a walk-up tubing hill." },
        "seasons": ["winter", "spring"],
        "tag": "All ages",
        "text": "Family-friendly trails, lessons for every level and night skiing on select dates, with a resort village a few minutes away.",
        "where": "About 25 min · Waterville Valley",
        "link": {
          "href": "https://www.waterville.com/",
          "label": "Website"
        },
        "photo": "img/guide/waterville.jpg",
        "photoAlt": "Waterville Valley Resort base area and slopes",
        "logo": "img/guide/logo-waterville.png",
        "logoAlt": "Waterville Valley Resort logo",
        "credit": {
          "place": "Waterville Valley",
          "author": "EgorovaSvetlana",
          "source": "https://commons.wikimedia.org/wiki/File:Waterville_Valley_Resort_view.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Loon Mountain",
        "at": [44.0565, -71.6296],
        "stats": { "vertical": "2,190 ft", "trails": 73, "lifts": 13, "best": "Variety. The most lifts and the biggest vertical drop of the four." },
        "seasons": ["winter", "spring"],
        "tag": "All ages",
        "text": "Big-mountain skiing across three peaks with a scenic gondola to the top.",
        "where": "About 30 min · Lincoln",
        "link": {
          "href": "https://www.loonmtn.com/",
          "label": "Website"
        },
        "photo": "img/guide/loon.jpg",
        "photoAlt": "Chairlift on Loon Mountain's North Peak in winter",
        "logo": "img/guide/logo-loon.png",
        "logoAlt": "Loon Mountain logo",
        "credit": {
          "place": "Loon Mountain",
          "author": "Luinfana",
          "source": "https://commons.wikimedia.org/wiki/File:Loonmtn_northpeak.JPG",
          "license": "public domain"
        }
      },
      {
        "name": "Tenney Mountain",
        "at": [43.745, -71.7687],
        "stats": { "vertical": "1,500 ft", "trails": 53, "lifts": 4, "best": "Families. A small, local hill with snow tubing." },
        "seasons": ["winter"],
        "tag": "Families",
        "text": "A laid-back local hill with snow tubing and terrain parks, a great pick for beginners and young kids.",
        "where": "About 30 min · Plymouth",
        "link": {
          "href": "https://skitenney.com/",
          "label": "Website"
        },
        "photo": "img/guide/tenney.jpg",
        "photoAlt": "Upper Racer trail at Tenney Mountain",
        "logo": "img/guide/logo-tenney.png",
        "logoAlt": "Tenney Mountain logo",
        "credit": {
          "place": "Tenney Mountain",
          "author": "MConradWard",
          "source": "https://commons.wikimedia.org/wiki/File:Upper_Racer_trail_at_Tenney_Mountain,_NH.jpg",
          "license": "CC BY 4.0"
        }
      },
      {
        "name": "Cannon Mountain",
        "at": [44.1774, -71.7019],
        "stats": { "vertical": "2,180 ft", "trails": 98, "lifts": 9, "best": "Experienced skiers. A third of the terrain is rated most difficult; beginners have the Tuckerbrook area." },
        "seasons": ["winter", "spring"],
        "tag": "Experienced",
        "text": "Steep, classic New England terrain with sweeping views over Franconia Notch.",
        "where": "About 40 min · Franconia Notch",
        "link": {
          "href": "https://www.cannonmt.com/",
          "label": "Website"
        },
        "photo": "img/guide/cannon.jpg",
        "photoAlt": "Skiers at Cannon Mountain with Mount Lafayette behind",
        "logo": "img/guide/logo-cannon.png",
        "logoAlt": "Cannon Mountain logo",
        "credit": {
          "place": "Cannon Mountain",
          "author": "Ericshawwhite",
          "source": "https://commons.wikimedia.org/wiki/File:Mt._Layfayette_from_Cannon_Mountain_Ski.JPG",
          "license": "CC BY-SA 3.0"
        }
      }
    ]
  },
  {
    "id": "winter",
    "slug": "winter-activities-near-campton-nh",
    "heading": "Winter activities near Campton, NH",
    "intro": "Beyond the ski slopes, there’s snow tubing, skating, snowshoeing, snowmobile tours and an ice castle within about half an hour of North Peak, plus dog sledding for a day trip.",
    "label": "Winter fun",
    "feature": "Ice Castles New Hampshire",
    "plan": {
      "title": "A winter weekend",
      "steps": [
        ["Friday night","Settle in, then dinner and a house-brewed beer at {Woodstock Inn Brewery}."],
        ["Saturday","Rent cross-country skis or snowshoes at {Waterville Valley Nordic Center}, then skate at the {Waterville Valley Ice Arena} next door. Check the public skating times first."],
        ["Saturday night","See {Ice Castles New Hampshire}. Tickets are timed and sold online, so book your entry ahead."],
        ["Sunday","Finish with {Tenney Mountain snow tubing} or one of the {SledVentures snowmobile tours}."]
      ]
    },
    "spots": [
      {
        "name": "Ice Castles New Hampshire",
        "at": [44.0361, -71.6994],
        "seasons": ["winter"],
        "tag": "All ages",
        "text": "Glowing tunnels, slides and caverns built from ice. Usually opens around January and runs into late February or early March, weather permitting; timed tickets are sold online.",
        "where": "About 25 min · North Woodstock",
        "link": {
          "href": "https://icecastles.com/new-hampshire/",
          "label": "Tickets"
        },
        "photo": "img/guide/ice-castles.jpg",
        "photoAlt": "Towers of ice at Ice Castles New Hampshire",
        "credit": {
          "place": "Ice Castles",
          "author": "Captain-tucker",
          "source": "https://commons.wikimedia.org/wiki/File:Ice_Castles_in_Lincoln,_NH-IMG_0022.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Waterville Valley Nordic Center",
        "at": [43.9508, -71.505],
        "seasons": ["winter"],
        "icon": "snow",
        "tag": "All ages",
        "text": "More than 70 km of groomed cross-country trails, with ski, snowshoe and fat-bike rentals and lessons in Town Square.",
        "where": "About 20 min · Waterville Valley",
        "link": {
          "href": "https://www.waterville.com/nordic-center",
          "label": "Website"
        }
      },
      {
        "name": "Waterville Valley Ice Arena",
        "at": [43.9511, -71.5042],
        "seasons": ["winter"],
        "icon": "snow",
        "tag": "All ages",
        "text": "Public skating sessions with rental skates, right next to Town Square.",
        "where": "About 20 min · Waterville Valley",
        "link": {
          "href": "https://wvicearena.com/public-skating-times-schedule/",
          "label": "Skating times"
        }
      },
      {
        "name": "Tenney Mountain snow tubing",
        "at": [43.745, -71.7571],
        "seasons": ["winter"],
        "icon": "tube",
        "tag": "Ages 5+ to ride alone",
        "text": "Three lanes with a lift back up, and night tubing under the lights. Younger kids can ride with an adult. Sessions are booked online once the season’s opening date is set.",
        "where": "About 25 min · Plymouth",
        "link": {
          "href": "https://skitenney.com/snow-tubing/",
          "label": "Tubing info"
        }
      },
      {
        "name": "Waterville Valley tubing hill",
        "at": [43.954, -71.5022],
        "seasons": ["winter"],
        "icon": "tube",
        "tag": "All ages",
        "text": "A walk-up hill at the Waterville Valley Clubhouse with no reservations and no height or age minimum. Check the schedule and print the waiver first.",
        "where": "About 20 min · Waterville Valley",
        "link": {
          "href": "https://www.wvclubhouse.com/",
          "label": "Schedule"
        }
      },
      {
        "name": "SledVentures snowmobile tours",
        "at": [44.0738, -71.6844],
        "seasons": ["winter"],
        "icon": "snow",
        "tag": "Guided",
        "text": "Guided and private snowmobile tours from Lincoln, with gear included. Tours run daily when the snow is good; ask about age and license rules when you book.",
        "where": "About 25 min · Lincoln",
        "link": {
          "href": "https://nhsledventures.com/",
          "label": "Website"
        }
      },
      {
        "name": "Alpine Adventures snowshoe tours",
        "at": [44.039, -71.675],
        "seasons": ["winter"],
        "tag": "Ages 10+",
        "text": "A guided 90-minute snowshoe hike with gear and an off-road ride to the trails, headlamp hikes in the late afternoon, and a longer trip to a summit.",
        "where": "About 25 min · Lincoln",
        "link": {
          "href": "https://alpinezipline.com/snowshoe",
          "label": "Book a tour"
        },
        "photo": "img/guide/snowshoeing.jpg",
        "photoAlt": "A person snowshoeing on a snowy New Hampshire trail",
        "credit": {
          "place": "Snowshoeing (in Durham, NH)",
          "author": "Mark Bonica",
          "source": "https://commons.wikimedia.org/wiki/File:After_the_storm_-_Flickr_-_Mark_Bonica.jpg",
          "license": "CC BY 2.0"
        }
      },
      {
        "name": "Squam Lakes winter wildlife walks",
        "at": [43.7337, -71.5901],
        "seasons": ["winter"],
        "icon": "paw",
        "tag": "Ages 5+ or 7+",
        "text": "Guided walks on select dates at the Squam Lakes Natural Science Center: track animals through the snow, or meet the resident wildlife in their winter coats. Register ahead.",
        "where": "About 30 min · Holderness",
        "link": {
          "href": "https://nhnature.org/calendar/",
          "label": "Dates"
        }
      },
      {
        "name": "Muddy Paw Sled Dog Kennel",
        "at": [44.373, -71.4393],
        "seasons": ["winter"],
        "tag": "Ages 2+",
        "text": "Ride behind a team of sled dogs, or learn to drive one. Worth the longer drive. Reservations are required, and wheeled carts step in when there’s no snow.",
        "where": "About 1 hr 15 min · Jefferson",
        "link": {
          "href": "https://dogslednh.com/",
          "label": "Reservations"
        },
        "photo": "img/guide/muddy-paw.jpg",
        "photoAlt": "A team of huskies pulling a sled at Muddy Paw Sled Dog Kennel",
        "credit": {
          "place": "Muddy Paw",
          "author": "Mt. Washington Valley Chamber of Commerce",
          "source": "https://www.flickr.com/photos/45579262@N02/8310701792",
          "license": "CC BY 2.0"
        }
      }
    ]
  },
  {
    "id": "family",
    "slug": "family-things-to-do-near-campton-nh",
    "heading": "Family things to do near Campton, NH",
    "intro": "Rainy day or sunny one, there is plenty for kids within about half an hour of North Peak: live animals, glacial caves, train rides and a summer waterpark.",
    "label": "Family fun",
    "feature": "Granite State Railway",
    "plan": {
      "title": "A summer day with kids",
      "steps": [
        ["Morning","Start in Lincoln at {Clark's Bears} for the bear show and train ride."],
        ["Lunch","{Woodstock Inn Brewery} is a few minutes away in North Woodstock. It opens later on Thursdays."],
        ["Afternoon","Cool off at {Whale's Tale Waterpark}, just up the road."],
        ["Evening","Early dinner at {The Common Man} in Lincoln, which opens at 4 pm."]
      ]
    },
    "spots": [
      {
        "name": "Granite State Railway",
        "at": [44.0406, -71.6793],
        "seasons": ["spring", "summer", "fall"],
        "tag": "All ages",
        "text": "Guided rail bikes on historic track, with electric assist if you want it, plus train excursions on summer and fall weekends.",
        "where": "About 25 min · Lincoln",
        "link": {
          "href": "https://gsscenic.com/",
          "label": "Tickets"
        },
        "photo": "img/site/railbikes-900.jpg",
        "photoAlt": "Rail bikes crossing an iron bridge"
      },
      {
        "name": "Squam Lakes Natural Science Center",
        "at": [43.7337, -71.5901],
        "seasons": ["spring", "summer", "fall"],
        "tag": "All ages",
        "text": "A live animal trail with black bears, mountain lions and bald eagles, plus lake cruises. Trail open May 1 to November 1.",
        "where": "About 30 min · Holderness",
        "link": {
          "href": "https://nhnature.org/",
          "label": "Website"
        },
        "photo": "img/guide/squam.jpg",
        "photoAlt": "Squam Lake from above",
        "credit": {
          "place": "Squam Lake",
          "author": "Andromeda321",
          "source": "https://commons.wikimedia.org/wiki/File:SquamLake.JPG",
          "license": "public domain"
        }
      },
      {
        "name": "Clark's Bears",
        "at": [44.0539, -71.6863],
        "seasons": ["summer", "fall"],
        "tag": "Kids",
        "text": "Trained bear shows, a train ride and old-time attractions. Daily in summer, weekends only into early October.",
        "where": "About 25 min · Lincoln",
        "link": {
          "href": "https://www.clarksbears.com/",
          "label": "Website"
        },
        "photo": "img/guide/clarks.jpg",
        "photoAlt": "Clark's Trading Post sign in Lincoln",
        "credit": {
          "place": "Clark's Trading Post",
          "author": "rickpilot_2000",
          "source": "https://commons.wikimedia.org/wiki/File:Clark%27s_Trading_Post.jpg",
          "license": "CC BY 2.0"
        }
      },
      {
        "name": "Whale's Tale Waterpark",
        "at": [44.0727, -71.6862],
        "seasons": ["summer"],
        "tag": "All ages",
        "text": "A giant wave pool, water slides and a lazy river for hot summer days.",
        "where": "About 25 min · Lincoln · Summer",
        "link": {
          "href": "https://whalestalewaterpark.net/",
          "label": "Website"
        },
        "photo": "img/guide/whales-tale.jpg",
        "photoAlt": "Whale's Tale Waterpark",
        "credit": {
          "place": "Whale's Tale",
          "author": "Ken Gallager",
          "source": "https://commons.wikimedia.org/wiki/File:Whales_Tale_Lincoln_NH_2018.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Polar Caves Park",
        "at": [43.7812, -71.7811],
        "seasons": ["spring", "summer"],
        "tag": "Kids",
        "text": "Nine glacial caves to squeeze through, nature trails and animals to feed.",
        "where": "About 25 min · Rumney",
        "link": {
          "href": "https://polarcaves.com/",
          "label": "Website"
        },
        "photo": "img/guide/polar-caves.jpg",
        "photoAlt": "White fallow deer at the Polar Caves animal exhibit",
        "credit": {
          "place": "Polar Caves",
          "author": "EgorovaSvetlana",
          "source": "https://commons.wikimedia.org/wiki/File:Fallow_Deer_Animal_Exhibit_Polar_Caves_Park_Rumney_New_Hampshire.jpg",
          "license": "CC BY-SA 4.0"
        }
      }
    ]
  },
  {
    "id": "outdoors",
    "slug": "hikes-and-waterfalls-near-campton-nh",
    "heading": "Hikes, waterfalls and scenic drives near Campton, NH",
    "intro": "The White Mountains are right on the doorstep. These are our favorite walks, hikes and drives, from easy boardwalks through granite gorges to open summit ledges.",
    "label": "Outdoors",
    "feature": "Flume Gorge",
    "plan": {
      "title": "A fall foliage day",
      "steps": [
        ["Morning","Hike the {Welch–Dickey Loop}, about 15 minutes away. Allow half a day and bring lunch for the ledges."],
        ["Afternoon","Drive the {Kancamagus Highway} from Lincoln, stopping at the overlooks."],
        ["Evening","Dinner at {The Common Man} in Lincoln before heading home."],
        ["Have another day?","Walk {Flume Gorge} or {Lost River Gorge}. Both close in mid-October."]
      ]
    },
    "spots": [
      {
        "name": "Flume Gorge",
        "at": [44.0971, -71.6798],
        "seasons": ["spring", "summer", "fall"],
        "tag": "All ages",
        "text": "A two-mile walkway through a granite gorge at the base of Mount Liberty. Open May to mid-October; book tickets online ahead.",
        "where": "About 30 min · Franconia Notch",
        "link": {
          "href": "https://www.nhstateparks.org/find-parks-trails/flume-gorge",
          "label": "NH State Parks"
        },
        "photo": "img/guide/flume.jpg",
        "photoAlt": "Boardwalk through Flume Gorge",
        "credit": {
          "place": "Flume Gorge",
          "author": "MyCatIsAChonk",
          "source": "https://commons.wikimedia.org/wiki/File:Flume_Gorge_July_2023.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Loon Mountain summer park",
        "at": [44.0565, -71.6296],
        "seasons": ["summer", "fall"],
        "tag": "All ages",
        "text": "Gondola rides, a zipline, glacial caves, disc golf and downhill mountain biking, late May to mid-October.",
        "where": "About 30 min · Lincoln",
        "icon": "peak",
        "link": {
          "href": "https://www.loonmtn.com/hours",
          "label": "Hours"
        }
      },
      {
        "name": "Kancamagus Highway",
        "at": [44.0401, -71.6737],
        "seasons": ["summer", "fall"],
        "tag": "All ages",
        "text": "New England's famous scenic drive, with waterfalls and overlooks. Unforgettable in foliage season.",
        "where": "About 25 min · Starts in Lincoln",
        "link": {
          "href": "https://www.fs.usda.gov/r09/whitemountain/recreation/opportunities/scenic-drives",
          "label": "Forest Service"
        },
        "photo": "img/guide/kancamagus.jpg",
        "photoAlt": "Fall foliage along the Kancamagus Highway",
        "credit": {
          "place": "Kancamagus Highway",
          "author": "King of Hearts",
          "source": "https://commons.wikimedia.org/wiki/File:Kancamagus_Highway_October_2021_HDR.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Welch–Dickey Loop",
        "at": [43.9045, -71.5887],
        "seasons": ["summer", "fall"],
        "tag": "Teens & adults",
        "text": "A favorite half-day hike with open granite ledges and big views of the valley.",
        "where": "About 15 min · Thornton",
        "link": {
          "href": "https://www.google.com/maps/search/?api=1&query=Welch+Dickey+Loop+Trailhead+Thornton+NH",
          "label": "Map"
        },
        "photo": "img/guide/welch-dickey.jpg",
        "photoAlt": "Welch and Dickey mountains seen from Campton",
        "credit": {
          "place": "Welch and Dickey",
          "author": "Ken Gallager",
          "source": "https://commons.wikimedia.org/wiki/File:Welch_and_Dickey_from_Campton_July_2020.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "Lost River Gorge",
        "at": [44.0372, -71.7838],
        "seasons": ["spring", "summer", "fall"],
        "tag": "All ages",
        "text": "Boardwalks, waterfalls and boulder caves to explore in Kinsman Notch. Open early May to mid-October.",
        "where": "About 35 min · North Woodstock",
        "link": {
          "href": "https://lostrivergorge.com/",
          "label": "Website"
        },
        "photo": "img/guide/lost-river.jpg",
        "photoAlt": "Waterfall and platform at Lost River Gorge",
        "credit": {
          "place": "Lost River Gorge",
          "author": "Jllm06",
          "source": "https://commons.wikimedia.org/wiki/File:Lost_River_Gorge_waterfall_and_platform.jpg",
          "license": "CC BY-SA 4.0"
        }
      }
    ]
  },
  {
    "id": "eat",
    "slug": "restaurants-near-campton-nh",
    "heading": "Restaurants near Campton, NH",
    "intro": "From a hearty local tavern to farm-to-table dinners by the river and a brewpub in an old train station, these are the places we send our guests.",
    "label": "Eat & drink",
    "feature": "Woodstock Inn Brewery",
    "plan": {
      "title": "Three easy meals out",
      "steps": [
        ["First night","{Covered Bridge Farm Table} is about 10 minutes away, so there’s no long drive after you arrive. It’s closed on Tuesdays."],
        ["After the mountain","In Lincoln and North Woodstock, choose {Woodstock Inn Brewery} for a lively brewpub or {The Common Man} for comfort food."],
        ["Sunday lunch","{Last Chair Brewery & Restaurant} in Plymouth, on the way to Tenney Mountain or Polar Caves."]
      ]
    },
    "spots": [
      {
        "name": "Covered Bridge Farm Table",
        "at": [43.8107, -71.6665],
        "tag": "Date night",
        "text": "Farm-to-table dining overlooking the Pemigewasset River and the Blair covered bridge.",
        "where": "About 10 min · Campton",
        "link": {
          "href": "https://www.farmtablenh.com/",
          "label": "Website"
        },
        "photo": "img/guide/blair-bridge.jpg",
        "photoAlt": "The Blair covered bridge in Campton",
        "credit": {
          "place": "Blair Bridge",
          "author": "Ken Gallager",
          "source": "https://commons.wikimedia.org/wiki/File:Blair_Bridge_Campton_NH.jpg",
          "license": "CC BY-SA 3.0"
        }
      },
      {
        "name": "Woodstock Inn Brewery",
        "at": [44.0324, -71.6872],
        "tag": "Brewpub",
        "text": "A big, festive brewpub in a late-1800s train station, brewing its own beer.",
        "where": "About 25 min · North Woodstock",
        "link": {
          "href": "https://www.woodstockinnbrewery.com/",
          "label": "Website"
        },
        "photo": "img/guide/woodstock-inn.jpg",
        "photoAlt": "Woodstock Inn Brewery in North Woodstock",
        "credit": {
          "place": "Woodstock Inn Brewery",
          "author": "Kenneth C. Zirkel",
          "source": "https://commons.wikimedia.org/wiki/File:Woodstock_Inn_Brewery_New_Hampshire.jpg",
          "license": "CC BY-SA 4.0"
        }
      },
      {
        "name": "The Common Man",
        "at": [44.0513, -71.6596],
        "tag": "Family-friendly",
        "text": "Cozy, classic New Hampshire comfort food. A reliable dinner for the whole group.",
        "where": "About 25 min · Lincoln",
        "link": {
          "href": "https://www.thecman.com/common-man-lincoln/",
          "label": "Website"
        }
      },
      {
        "name": "Sunset Grill",
        "at": [43.8483, -71.6649],
        "tag": "Local favorite",
        "text": "Chef-owned and run since 1988, serving lunch, dinner and Sunday brunch just off I-93 Exit 28.",
        "where": "About 10 min · Campton",
        "link": {
          "href": "https://www.sunsetgrillnh.com/",
          "label": "Website"
        }
      },
      {
        "name": "Last Chair Brewery & Restaurant",
        "at": [43.7704, -71.7627],
        "tag": "Craft beer",
        "text": "A craft brewery and restaurant pouring its own beer alongside a pub menu.",
        "where": "About 20 min · Plymouth",
        "link": {
          "href": "https://thelastchairnh.com/",
          "label": "Website"
        }
      },
      {
        "name": "Café Monte Alto",
        "at": [43.7579, -71.6876],
        "tag": "Coffee",
        "text": "A downtown café stop before a day of exploring.",
        "where": "About 15 min · Plymouth",
        "link": {
          "href": "https://montealto.com/",
          "label": "Website"
        },
        "photo": "img/guide/plymouth.jpg",
        "photoAlt": "Historic view of Main Street, Plymouth",
        "credit": {
          "place": "Main Street, Plymouth",
          "author": "unknown",
          "source": "https://commons.wikimedia.org/wiki/File:Main_St.,_Plymouth,_NH.jpg",
          "license": "public domain"
        }
      }
    ]
  }
];
