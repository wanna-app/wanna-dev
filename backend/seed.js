/**
 * Seed script — populates the database with sample users and activities.
 * Run with: npm run seed
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Activity = require('./models/Activity');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wanna';

const sampleUsers = [
  {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    password: 'password123',
    age: 27,
    bio: "NYC transplant chasing good food and even better concerts. Always down to explore a new neighborhood. Work in UX design by day, amateur chef by night.",
    photos: [
      'https://i.pravatar.cc/400?img=11',
      'https://i.pravatar.cc/400?img=12',
    ],
    interests: ['Music', 'Food', 'Design', 'Photography', 'Travel'],
    location: { city: 'New York', state: 'NY' },
  },
  {
    name: 'Jordan Kim',
    email: 'jordan@example.com',
    password: 'password123',
    age: 25,
    bio: "Software engineer who just moved from SF. Still finding my favorite coffee spots. Big into hiking, concerts, and trying every ramen place in the city.",
    photos: [
      'https://i.pravatar.cc/400?img=21',
      'https://i.pravatar.cc/400?img=22',
    ],
    interests: ['Hiking', 'Technology', 'Ramen', 'Concerts', 'Coffee'],
    location: { city: 'New York', state: 'NY' },
  },
  {
    name: 'Maya Patel',
    email: 'maya@example.com',
    password: 'password123',
    age: 29,
    bio: "Marketing consultant | Art museum regular | Weekend hiker. Looking to meet people who are actually curious about the world. Ask me about my travel bucket list.",
    photos: [
      'https://i.pravatar.cc/400?img=31',
      'https://i.pravatar.cc/400?img=32',
    ],
    interests: ['Art', 'Hiking', 'Travel', 'Marketing', 'Yoga'],
    location: { city: 'Brooklyn', state: 'NY' },
  },
  {
    name: 'Sam Chen',
    email: 'sam@example.com',
    password: 'password123',
    age: 26,
    bio: "Finance by day, aspiring sommelier by night. Obsessed with finding hidden gem restaurants before they blow up. Also really into jazz and old bookshops.",
    photos: [
      'https://i.pravatar.cc/400?img=41',
      'https://i.pravatar.cc/400?img=42',
    ],
    interests: ['Wine', 'Jazz', 'Books', 'Food', 'Finance'],
    location: { city: 'Manhattan', state: 'NY' },
  },
  {
    name: 'Riley Thompson',
    email: 'riley@example.com',
    password: 'password123',
    age: 28,
    bio: "Brand designer + freelance illustrator. Always on the lookout for gallery openings, flea markets, and obscure indie films. Recovering homebody trying to say yes more.",
    photos: [
      'https://i.pravatar.cc/400?img=51',
      'https://i.pravatar.cc/400?img=52',
    ],
    interests: ['Art', 'Design', 'Film', 'Markets', 'Illustration'],
    location: { city: 'Williamsburg', state: 'NY' },
  },
  {
    name: 'Casey Morgan',
    email: 'casey@example.com',
    password: 'password123',
    age: 30,
    bio: "Product manager at a health tech startup. Weekend trail runner and occasional karaoke champion. New to the city — send restaurant recs!",
    photos: [
      'https://i.pravatar.cc/400?img=61',
      'https://i.pravatar.cc/400?img=62',
    ],
    interests: ['Running', 'Tech', 'Karaoke', 'Food', 'Health'],
    location: { city: 'Astoria', state: 'NY' },
  },
  {
    name: 'Taylor Nguyen',
    email: 'taylor@example.com',
    password: 'password123',
    age: 24,
    bio: "Recent grad in the city for my first real job. Trying to build a social life from scratch. Huge fan of live music, rooftop bars, and comfort food.",
    photos: [
      'https://i.pravatar.cc/400?img=71',
      'https://i.pravatar.cc/400?img=72',
    ],
    interests: ['Music', 'Bars', 'Food', 'Running', 'Podcasts'],
    location: { city: 'Hoboken', state: 'NJ' },
  },
  {
    name: 'Drew Santos',
    email: 'drew@example.com',
    password: 'password123',
    age: 32,
    bio: "Architecture firm partner. Passionate about cities, coffee, and building community. I plan the best picnics — ask anyone who knows me.",
    photos: [
      'https://i.pravatar.cc/400?img=81',
      'https://i.pravatar.cc/400?img=82',
    ],
    interests: ['Architecture', 'Coffee', 'Parks', 'Travel', 'Design'],
    location: { city: 'DUMBO', state: 'NY' },
  },
];

const getActivityDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d;
};

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Activity.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = await User.create(sampleUsers);
    console.log(`Created ${users.length} users`);

    // Map emails to user objects for easy reference
    const u = {};
    for (const user of users) {
      u[user.email] = user;
    }

    const activities = [
      {
        creator: u['alex@example.com']._id,
        title: 'Dinner at Atomix — impossible to get a res, I lucked out',
        category: 'Food & Dining',
        description: "Scored a table at Atomix next Saturday! It's a Korean tasting menu — 10 courses, super intimate. Looking for someone adventurous who appreciates the artistry of a really great meal.",
        date: getActivityDate(7),
        location: 'Atomix, 104 E 30th St, New York, NY',
        imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600',
      },
      {
        creator: u['jordan@example.com']._id,
        title: 'Hike the Breakneck Ridge trail — sunrise edition',
        category: 'Outdoors & Adventure',
        description: "Planning a sunrise hike at Breakneck Ridge — one of the best views near the city. Takes about 4hrs total. Metro-North makes it easy. I know the trail well and will bring snacks.",
        date: getActivityDate(10),
        location: 'Breakneck Ridge, Hudson Valley, NY',
        imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600',
      },
      {
        creator: u['maya@example.com']._id,
        title: "MoMA's new exhibition on Abstract Expressionism",
        category: 'Arts & Culture',
        description: "The new Rothko and de Kooning show just opened and I cannot stop thinking about it. Want to go back with someone to actually talk about the work over coffee after.",
        date: getActivityDate(5),
        location: 'MoMA, 11 W 53rd St, New York, NY',
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600',
      },
      {
        creator: u['sam@example.com']._id,
        title: 'Natural wine bar crawl through the West Village',
        category: 'Bars & Nightlife',
        description: "I've mapped out 3 of my favorite natural wine spots all within a 10-minute walk of each other. Perfect Saturday evening itinerary. Ideally someone who's curious about wine but not pretentious about it.",
        date: getActivityDate(6),
        location: 'West Village, Manhattan, NY',
        imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600',
      },
      {
        creator: u['riley@example.com']._id,
        title: "Smorgasburg Saturday — let's eat everything",
        category: 'Food & Dining',
        description: "Going to Smorgasburg to eat our way through every vendor. I have a ranked list. Bao, birria, halal, dumplings, and whatever new thing pops up. Required attitude: enthusiastic.",
        date: getActivityDate(4),
        location: 'Smorgasburg, Williamsburg, Brooklyn, NY',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
      },
      {
        creator: u['casey@example.com']._id,
        title: 'Trail run in Prospect Park — 5K at a chill pace',
        category: 'Fitness & Sports',
        description: "Looking for a running buddy for a casual 5K through Prospect Park. I run to enjoy it, not race it. Coffee or brunch after is non-negotiable.",
        date: getActivityDate(3),
        location: 'Prospect Park, Brooklyn, NY',
        imageUrl: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600',
      },
      {
        creator: u['taylor@example.com']._id,
        title: 'Clairo at Brooklyn Steel — one extra ticket',
        category: 'Music & Concerts',
        description: "Got an extra ticket to see Clairo at Brooklyn Steel next Friday. It's going to be an amazing show — she's touring the new album. Looking for someone who knows her music (or is willing to be converted).",
        date: getActivityDate(8),
        location: 'Brooklyn Steel, 319 Frost St, Brooklyn, NY',
        imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600',
      },
      {
        creator: u['drew@example.com']._id,
        title: 'Architecture walking tour of Lower Manhattan',
        category: 'Arts & Culture',
        description: "I lead informal architecture tours for fun — not for work. This one covers the Financial District, from colonial-era buildings to the new towers. Genuinely interesting if you care about how cities are built. 2hrs, free.",
        date: getActivityDate(9),
        location: 'Bowling Green, Financial District, NYC',
        imageUrl: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600',
      },
      {
        creator: u['alex@example.com']._id,
        title: 'Comedy show at the Comedy Cellar — late show',
        category: 'Movies & Shows',
        description: "Booked the 11:30pm show at the Cellar. You never know who's going to drop in — the late shows are the best. Great for a spontaneous Wednesday night.",
        date: getActivityDate(2),
        location: 'The Comedy Cellar, 117 MacDougal St, NY',
        imageUrl: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600',
      },
      {
        creator: u['jordan@example.com']._id,
        title: 'Board game night at The Uncommons — competitive but chill',
        category: 'Gaming & Tech',
        description: "The Uncommons is a board game cafe in the West Village with 1000+ games. I'm great at strategy games, dangerous at party games. Looking for someone who doesn't mind losing with a smile.",
        date: getActivityDate(11),
        location: 'The Uncommons, 230 Thompson St, NY',
        imageUrl: 'https://images.unsplash.com/photo-1606503153255-59d5a417b613?w=600',
      },
      {
        creator: u['maya@example.com']._id,
        title: "Chelsea galleries on a Saturday afternoon",
        category: 'Arts & Culture',
        description: "Planning to gallery-hop through Chelsea — there are at least 5 solid shows up right now. No agenda, just wandering and talking about the work. Afterwards maybe coffee at La Colombe.",
        date: getActivityDate(13),
        location: 'Chelsea Art District, W 24th St, Manhattan',
        imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
      },
      {
        creator: u['riley@example.com']._id,
        title: 'Brooklyn Flea at Industry City — vintage hunting',
        category: 'Arts & Culture',
        description: "I'm on a mission to find a vintage denim jacket and a lamp for my apartment. Come help me decide. We can split off and reconvene — I'm easy. Great food vendors there too.",
        date: getActivityDate(15),
        location: 'Brooklyn Flea at Industry City, Brooklyn, NY',
        imageUrl: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600',
      },
    ];

    await Activity.create(activities);
    console.log(`Created ${activities.length} activities`);

    console.log('\nSeed complete!');
    console.log('Test login: alex@example.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
