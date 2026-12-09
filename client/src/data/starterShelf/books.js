// Starter Shelf: the books whose lesson plans ship inside the app.
// Each book has a pre-generated plan at ./plans/<slug>.json (see scripts/generate-starter-shelf.mjs).
// `cover` colors draw the on-device cover, so the shelf needs no network and works offline.

export const SHELF_GROUPS = [
  'Habits & Focus',
  'Mindset & Success',
  'Mind & Meaning',
  'Learning',
  'Communication',
  'Money',
]

const GREEN = ['#1F5B4D', '#F8F5EF']
const SAND = ['#E9D8B4', '#3B2F14']
const MINT = ['#CFE6DF', '#174236']
const CHAR = ['#2B2A28', '#F2EDE3']
const SKY = ['#C9D8EA', '#1D3552']
const PEACH = ['#F0D2C4', '#5A2A17']
const INK = ['#3A3A3A', '#F2EDE3']
const MOSS = ['#3E4A3A', '#EEF1E6']
const LILAC = ['#E4D9F0', '#3A2459']
const BUTTER = ['#F4E3A8', '#4A3A06']
const STONE = ['#D6D2C8', '#2B2A28']
const NAVY = ['#22324A', '#EAF0F8']
const ROSE = ['#E8C4CC', '#4A1A26']
const RUST = ['#B8552E', '#FFF3EA']


const COVER_IMAGES = {
  'atomic-habits': 'https://covers.openlibrary.org/b/id/12539702-M.jpg',
  'the-power-of-habit': 'https://covers.openlibrary.org/b/id/9078085-M.jpg',
  'tiny-habits': 'https://covers.openlibrary.org/b/id/9261174-M.jpg',
  'deep-work': 'https://covers.openlibrary.org/b/id/7988607-M.jpg',
  'essentialism': 'https://covers.openlibrary.org/b/id/7285986-M.jpg',
  'getting-things-done': 'https://covers.openlibrary.org/b/id/109288-M.jpg',
  'the-7-habits-of-highly-effective-people': 'https://covers.openlibrary.org/b/id/10079937-M.jpg',
  'the-4-hour-workweek': 'https://covers.openlibrary.org/b/isbn/9780307465351-M.jpg',
  'the-compound-effect': 'https://covers.openlibrary.org/b/id/7115046-M.jpg',
  'think-and-grow-rich': 'https://covers.openlibrary.org/b/id/14542536-M.jpg',
  'the-5-am-club': 'https://covers.openlibrary.org/b/id/10326643-M.jpg',
  'mindset': 'https://covers.openlibrary.org/b/id/746414-M.jpg',
  'grit': 'https://covers.openlibrary.org/b/id/7438753-M.jpg',
  'cant-hurt-me': 'https://covers.openlibrary.org/b/isbn/9781544512273-M.jpg',
  'extreme-ownership': 'https://covers.openlibrary.org/b/id/12835042-M.jpg',
  '12-rules-for-life': 'https://covers.openlibrary.org/b/id/8131760-M.jpg',
  'thinking-fast-and-slow': 'https://covers.openlibrary.org/b/id/13290711-M.jpg',
  'mans-search-for-meaning': 'https://covers.openlibrary.org/b/id/8516506-M.jpg',
  'the-subtle-art-of-not-giving-a-fck': 'https://covers.openlibrary.org/b/id/8231990-M.jpg',
  'the-power-of-now': 'https://covers.openlibrary.org/b/id/551262-M.jpg',
  'the-four-agreements': 'https://covers.openlibrary.org/b/id/924521-M.jpg',
  'feeling-good': 'https://covers.openlibrary.org/b/id/7273771-M.jpg',
  'the-gifts-of-imperfection': 'https://covers.openlibrary.org/b/id/7237826-M.jpg',
  'ultralearning': 'https://covers.openlibrary.org/b/id/10156205-M.jpg',
  'a-mind-for-numbers': 'https://covers.openlibrary.org/b/id/8352403-M.jpg',
  'make-it-stick': 'https://covers.openlibrary.org/b/id/8188891-M.jpg',
  'peak': 'https://covers.openlibrary.org/b/id/10467082-M.jpg',
  'the-first-20-hours': 'https://covers.openlibrary.org/b/id/7288726-M.jpg',
  'how-to-win-friends-and-influence-people': 'https://covers.openlibrary.org/b/id/13314878-M.jpg',
  'never-split-the-difference': 'https://covers.openlibrary.org/b/id/8365942-M.jpg',
  'crucial-conversations': 'https://covers.openlibrary.org/b/id/1711809-M.jpg',
  'the-psychology-of-money': 'https://covers.openlibrary.org/b/id/10389354-M.jpg',
  'rich-dad-poor-dad': 'https://covers.openlibrary.org/b/id/8315603-M.jpg',
}

// Reader ratings from Open Library (average out of 5, number of ratings), stored so the About page works offline.
const RATINGS = {
  'atomic-habits': [4, 1521],
  'the-power-of-habit': [4.1, 153],
  'tiny-habits': [3.6, 8],
  'deep-work': [3.9, 208],
  'essentialism': [3.9, 37],
  'getting-things-done': [3.8, 59],
  'the-7-habits-of-highly-effective-people': [4.1, 309],
  'the-4-hour-workweek': [3.7, 99],
  'the-compound-effect': [4, 22],
  'think-and-grow-rich': [4, 641],
  'the-5-am-club': [3.6, 49],
  'mindset': [3.8, 62],
  'grit': [4, 46],
  'extreme-ownership': [4.2, 18],
  '12-rules-for-life': [3.8, 132],
  'thinking-fast-and-slow': [4.1, 249],
  'the-subtle-art-of-not-giving-a-fck': [4.1, 740],
  'the-power-of-now': [3.9, 125],
  'the-four-agreements': [3.9, 79],
  'feeling-good': [4.6, 10],
  'the-gifts-of-imperfection': [4, 24],
  'ultralearning': [4.3, 14],
  'a-mind-for-numbers': [4.5, 19],
  'make-it-stick': [3.8, 21],
  'peak': [4.2, 5],
  'the-first-20-hours': [4, 10],
  'how-to-win-friends-and-influence-people': [4.2, 480],
  'never-split-the-difference': [4.2, 79],
  'crucial-conversations': [4.1, 32],
  'the-psychology-of-money': [4, 445],
  'rich-dad-poor-dad': [4, 1273],
  'cant-hurt-me': [4.2, 221],
}

function book(slug, title, author, group, cover, summary) {
  const [rating, ratingsCount] = RATINGS[slug] || []
  return { id: `starter-${slug}`, slug, title, author, group, cover: { bg: cover[0], fg: cover[1] }, summary, coverImage: COVER_IMAGES[slug] || null, ...(rating ? { rating, ratingsCount } : {}) }
}

export const STARTER_BOOKS = [
  // Habits & Focus
  book('atomic-habits', 'Atomic Habits', 'James Clear', 'Habits & Focus', GREEN, 'How tiny changes compound into remarkable results, and how to build good habits and break bad ones by designing your environment and identity.'),
  book('the-power-of-habit', 'The Power of Habit', 'Charles Duhigg', 'Habits & Focus', SAND, 'The science of the habit loop of cue, routine and reward, and how individuals, organizations and societies can change habits.'),
  book('tiny-habits', 'Tiny Habits', 'BJ Fogg', 'Habits & Focus', MINT, 'A behavior-design method for changing your life by starting with very small actions anchored to existing routines and celebrating each win.'),
  book('deep-work', 'Deep Work', 'Cal Newport', 'Habits & Focus', CHAR, 'Rules for focused success in a distracted world: how to cultivate the ability to concentrate without distraction on cognitively demanding tasks.'),
  book('essentialism', 'Essentialism', 'Greg McKeown', 'Habits & Focus', SKY, 'The disciplined pursuit of less: how to identify what is truly essential, eliminate the rest and make the best possible use of your time and energy.'),
  book('getting-things-done', 'Getting Things Done', 'David Allen', 'Habits & Focus', STONE, 'A stress-free productivity system built on capturing everything, clarifying next actions and reviewing regularly so your mind is free to focus.'),
  book('the-7-habits-of-highly-effective-people', 'The 7 Habits of Highly Effective People', 'Stephen R. Covey', 'Habits & Focus', NAVY, 'A principle-centered approach to personal and professional effectiveness, moving from dependence to independence to interdependence.'),
  book('the-4-hour-workweek', 'The 4-Hour Workweek', 'Tim Ferriss', 'Habits & Focus', RUST, 'A guide to escaping the 9-to-5 through elimination, automation and delegation, and designing a lifestyle around freedom rather than a distant retirement.'),

  // Mindset & Success
  book('the-compound-effect', 'The Compound Effect', 'Darren Hardy', 'Mindset & Success', BUTTER, 'How small, smart choices repeated consistently over time produce enormous results, and how to take control of your habits, decisions and focus.'),
  book('think-and-grow-rich', 'Think and Grow Rich', 'Napoleon Hill', 'Mindset & Success', INK, 'A classic on the mindset of achievement based on interviews with successful people: desire, faith, persistence and the power of focused thought.'),
  book('the-5-am-club', 'The 5 AM Club', 'Robin Sharma', 'Mindset & Success', ROSE, 'A story-driven case for owning your morning with a structured early routine of movement, reflection and learning to build peak performance.'),
  book('mindset', 'Mindset', 'Carol Dweck', 'Mindset & Success', SKY, 'The psychology of fixed versus growth mindsets and how the beliefs we hold about our abilities shape learning, achievement and relationships.'),
  book('grit', 'Grit', 'Angela Duckworth', 'Mindset & Success', PEACH, 'Why passion and perseverance for long-term goals predict success better than talent, and how to grow grit in yourself and others.'),
  book('cant-hurt-me', "Can't Hurt Me", 'David Goggins', 'Mindset & Success', INK, 'A memoir and playbook on mental toughness: mastering your mind, confronting discomfort and discovering how far you can go past perceived limits.'),
  book('extreme-ownership', 'Extreme Ownership', 'Jocko Willink and Leif Babin', 'Mindset & Success', MOSS, 'Leadership lessons from Navy SEAL combat applied to business and life: take total responsibility, keep plans simple and lead with discipline.'),
  book('12-rules-for-life', '12 Rules for Life', 'Jordan B. Peterson', 'Mindset & Success', CHAR, 'Twelve principles for living, from standing up straight to setting your house in order, drawing on psychology, mythology and philosophy.'),

  // Mind & Meaning
  book('thinking-fast-and-slow', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'Mind & Meaning', NAVY, 'A tour of the two systems that drive thinking, one fast and intuitive and the other slow and deliberate, and the biases that shape our judgments and decisions.'),
  book('mans-search-for-meaning', "Man's Search for Meaning", 'Viktor E. Frankl', 'Mind & Meaning', STONE, 'A psychiatrist reflects on surviving the Nazi camps and argues that the drive to find meaning is the central human motivation, introducing logotherapy.'),
  book('the-subtle-art-of-not-giving-a-fck', 'The Subtle Art of Not Giving a F*ck', 'Mark Manson', 'Mind & Meaning', RUST, 'A counterintuitive approach to living a good life by choosing what to care about, accepting limitation and embracing responsibility and discomfort.'),
  book('the-power-of-now', 'The Power of Now', 'Eckhart Tolle', 'Mind & Meaning', MINT, 'A guide to spiritual awakening through present-moment awareness, freeing yourself from the thinking mind and identification with the ego.'),
  book('the-four-agreements', 'The Four Agreements', 'Don Miguel Ruiz', 'Mind & Meaning', SAND, 'A practical code of personal freedom based on Toltec wisdom: be impeccable with your word, take nothing personally, make no assumptions and always do your best.'),
  book('feeling-good', 'Feeling Good', 'David D. Burns', 'Mind & Meaning', LILAC, 'The classic guide to cognitive behavioral therapy for overcoming depression and anxiety by identifying and changing distorted thought patterns.'),
  book('the-gifts-of-imperfection', 'The Gifts of Imperfection', 'Brene Brown', 'Mind & Meaning', ROSE, 'Ten guideposts for wholehearted living: cultivating courage, compassion and connection by letting go of who we think we are supposed to be.'),

  // Learning
  book('ultralearning', 'Ultralearning', 'Scott H. Young', 'Learning', LILAC, 'Nine principles for mastering hard skills quickly through self-directed, intense learning projects, including metalearning, directness, drill and retrieval.'),
  book('a-mind-for-numbers', 'A Mind for Numbers', 'Barbara Oakley', 'Learning', BUTTER, 'How to excel at math and science by understanding focused and diffuse thinking, chunking, spaced repetition and overcoming procrastination.'),
  book('make-it-stick', 'Make It Stick', 'Peter C. Brown, Henry L. Roediger III and Mark A. McDaniel', 'Learning', GREEN, 'The science of successful learning: retrieval practice, spacing, interleaving and desirable difficulties, and why common study habits fall short.'),
  book('peak', 'Peak', 'Anders Ericsson and Robert Pool', 'Learning', STONE, 'Secrets from the new science of expertise: how deliberate practice, not innate talent, produces extraordinary performance in any field.'),
  book('the-first-20-hours', 'The First 20 Hours', 'Josh Kaufman', 'Learning', SKY, 'A method for learning any new skill quickly: deconstruct the skill, learn enough to self-correct, remove barriers and practice at least 20 hours.'),

  // Communication
  book('how-to-win-friends-and-influence-people', 'How to Win Friends and Influence People', 'Dale Carnegie', 'Communication', SAND, 'Timeless principles for handling people, making others like you, winning people to your way of thinking and leading without giving offense.'),
  book('never-split-the-difference', 'Never Split the Difference', 'Chris Voss', 'Communication', CHAR, 'Negotiation tactics from a former FBI hostage negotiator, built on tactical empathy, mirroring, labeling and calibrated questions.'),
  book('crucial-conversations', 'Crucial Conversations', 'Kerry Patterson, Joseph Grenny, Ron McMillan and Al Switzler', 'Communication', MINT, 'Tools for talking when stakes are high, opinions vary and emotions run strong: how to create safety, stay in dialogue and move to action.'),

  // Money
  book('the-psychology-of-money', 'The Psychology of Money', 'Morgan Housel', 'Money', NAVY, 'Timeless lessons on wealth, greed and happiness, showing that how you behave with money matters more than how much you know about it.'),
  book('rich-dad-poor-dad', 'Rich Dad Poor Dad', 'Robert T. Kiyosaki', 'Money', BUTTER, 'A personal-finance classic contrasting two views of money and arguing for financial education, building assets and making money work for you.'),
]

export function getStarterBook(id) {
  return STARTER_BOOKS.find((b) => b.id === id)
}
