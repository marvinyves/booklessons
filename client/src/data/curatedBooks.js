const olCover = (isbn) =>
  `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`

const avatarCover = (title) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=d4e8e3&color=1a4a40&size=200&font-size=0.28&bold=true`

export const CURATED_BOOKS = [
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    topics: ['Habits', 'Productivity'],
    tagline: 'Tiny changes, remarkable results.',
    coverImage: olCover('0735211299'),
  },
  {
    id: 'thinking-fast-slow',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    topics: ['Psychology'],
    tagline: 'Two systems that drive every decision.',
    coverImage: olCover('0374533555'),
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    topics: ['Productivity'],
    tagline: 'Focus is the new competitive advantage.',
    coverImage: olCover('1455586692'),
  },
  {
    id: 'clear-thinking',
    title: 'Clear Thinking',
    author: 'Shane Parrish',
    topics: ['Psychology', 'Strategy'],
    tagline: 'Better decisions start with better defaults.',
    coverImage: olCover('0593086309'),
  },
  {
    id: 'leaders-eat-last',
    title: 'Leaders Eat Last',
    author: 'Simon Sinek',
    topics: ['Leadership'],
    tagline: 'Why some teams pull together and others don\'t.',
    coverImage: olCover('1591845327'),
  },
  {
    id: 'psychology-of-money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    topics: ['Finance'],
    tagline: 'How money really works in our heads.',
    coverImage: olCover('0857197681'),
  },
  {
    id: 'never-split-difference',
    title: 'Never Split the Difference',
    author: 'Chris Voss',
    topics: ['Communication', 'Strategy'],
    tagline: 'Negotiate as if your life depended on it.',
    coverImage: olCover('0062407805'),
  },
  {
    id: 'the-hard-thing',
    title: 'The Hard Thing About Hard Things',
    author: 'Ben Horowitz',
    topics: ['Leadership', 'Strategy'],
    tagline: 'Building a business when there are no easy answers.',
    coverImage: olCover('0062273205'),
  },
  {
    id: 'influence',
    title: 'Influence',
    author: 'Robert Cialdini',
    topics: ['Psychology', 'Communication'],
    tagline: 'The psychology of persuasion.',
    coverImage: olCover('006124189X'),
  },
  {
    id: 'good-to-great',
    title: 'Good to Great',
    author: 'Jim Collins',
    topics: ['Leadership', 'Strategy'],
    tagline: 'Why some companies make the leap and others don\'t.',
    coverImage: olCover('0066620996'),
  },
  {
    id: 'rich-dad-poor-dad',
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    topics: ['Finance'],
    tagline: 'What the rich teach their kids about money.',
    coverImage: olCover('1612680194'),
  },
  {
    id: 'the-7-habits',
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen Covey',
    topics: ['Habits', 'Leadership'],
    tagline: 'Powerful lessons in personal change.',
    coverImage: olCover('0743269519'),
  },
  {
    id: 'flow',
    title: 'Flow',
    author: 'Mihaly Csikszentmihalyi',
    topics: ['Psychology', 'Productivity'],
    tagline: 'The psychology of optimal experience.',
    coverImage: olCover('0061339202'),
  },
  {
    id: 'zero-to-one',
    title: 'Zero to One',
    author: 'Peter Thiel',
    topics: ['Strategy'],
    tagline: 'Notes on startups, or how to build the future.',
    coverImage: olCover('0804139296'),
  },
  {
    id: 'the-power-of-habit',
    title: 'The Power of Habit',
    author: 'Charles Duhigg',
    topics: ['Habits'],
    tagline: 'Why we do what we do in life and business.',
    coverImage: olCover('081298160X'),
  },
  {
    id: 'how-to-win-friends',
    title: 'How to Win Friends and Influence People',
    author: 'Dale Carnegie',
    topics: ['Communication'],
    tagline: 'The classic guide to dealing with people.',
    coverImage: olCover('0671027034'),
  },
  {
    id: 'shoe-dog',
    title: 'Shoe Dog',
    author: 'Phil Knight',
    topics: ['Leadership'],
    tagline: 'A memoir by the creator of Nike.',
    coverImage: olCover('1501135929'),
  },
  {
    id: 'the-intelligent-investor',
    title: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    topics: ['Finance'],
    tagline: 'The definitive book on value investing.',
    coverImage: olCover('0060555661'),
  },
  {
    id: 'essentialism',
    title: 'Essentialism',
    author: 'Greg McKeown',
    topics: ['Productivity', 'Habits'],
    tagline: 'The disciplined pursuit of less.',
    coverImage: olCover('0804137382'),
  },
  {
    id: 'thinking-in-bets',
    title: 'Thinking in Bets',
    author: 'Annie Duke',
    topics: ['Psychology', 'Strategy'],
    tagline: 'Making smarter decisions when you don\'t have all the facts.',
    coverImage: olCover('0735216355'),
  },
]

// Ensure every book has a cover fallback
CURATED_BOOKS.forEach(b => {
  b.coverFallback = avatarCover(b.title)
})

export function getCuratedByTopic(topic) {
  if (!topic || topic === 'All') return CURATED_BOOKS
  return CURATED_BOOKS.filter(b => b.topics.includes(topic))
}

export const FEATURED_BOOKS = CURATED_BOOKS.slice(0, 8)
