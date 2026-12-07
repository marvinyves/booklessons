const cover = (title, author) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=d4e8e3&color=1a4a40&size=200&font-size=0.28&bold=true`

export const CURATED_BOOKS = [
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    topics: ['Habits', 'Productivity'],
    tagline: 'Tiny changes, remarkable results.',
  },
  {
    id: 'thinking-fast-slow',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    topics: ['Psychology'],
    tagline: 'Two systems that drive every decision.',
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    topics: ['Productivity'],
    tagline: 'Focus is the new competitive advantage.',
  },
  {
    id: 'clear-thinking',
    title: 'Clear Thinking',
    author: 'Shane Parrish',
    topics: ['Psychology', 'Strategy'],
    tagline: 'Better decisions start with better defaults.',
  },
  {
    id: 'leaders-eat-last',
    title: 'Leaders Eat Last',
    author: 'Simon Sinek',
    topics: ['Leadership'],
    tagline: 'Why some teams pull together and others don\'t.',
  },
  {
    id: 'psychology-of-money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    topics: ['Finance'],
    tagline: 'How money really works in our heads.',
  },
  {
    id: 'never-split-difference',
    title: 'Never Split the Difference',
    author: 'Chris Voss',
    topics: ['Communication', 'Strategy'],
    tagline: 'Negotiate as if your life depended on it.',
  },
  {
    id: 'the-hard-thing',
    title: 'The Hard Thing About Hard Things',
    author: 'Ben Horowitz',
    topics: ['Leadership', 'Strategy'],
    tagline: 'Building a business when there are no easy answers.',
  },
  {
    id: 'influence',
    title: 'Influence',
    author: 'Robert Cialdini',
    topics: ['Psychology', 'Communication'],
    tagline: 'The psychology of persuasion.',
  },
  {
    id: 'good-to-great',
    title: 'Good to Great',
    author: 'Jim Collins',
    topics: ['Leadership', 'Strategy'],
    tagline: 'Why some companies make the leap and others don\'t.',
  },
  {
    id: 'rich-dad-poor-dad',
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    topics: ['Finance'],
    tagline: 'What the rich teach their kids about money.',
  },
  {
    id: 'the-7-habits',
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen Covey',
    topics: ['Habits', 'Leadership'],
    tagline: 'Powerful lessons in personal change.',
  },
  {
    id: 'flow',
    title: 'Flow',
    author: 'Mihaly Csikszentmihalyi',
    topics: ['Psychology', 'Productivity'],
    tagline: 'The psychology of optimal experience.',
  },
  {
    id: 'zero-to-one',
    title: 'Zero to One',
    author: 'Peter Thiel',
    topics: ['Strategy'],
    tagline: 'Notes on startups, or how to build the future.',
  },
  {
    id: 'the-power-of-habit',
    title: 'The Power of Habit',
    author: 'Charles Duhigg',
    topics: ['Habits'],
    tagline: 'Why we do what we do in life and business.',
  },
  {
    id: 'how-to-win-friends',
    title: 'How to Win Friends and Influence People',
    author: 'Dale Carnegie',
    topics: ['Communication'],
    tagline: 'The classic guide to dealing with people.',
  },
  {
    id: 'shoe-dog',
    title: 'Shoe Dog',
    author: 'Phil Knight',
    topics: ['Leadership'],
    tagline: 'A memoir by the creator of Nike.',
  },
  {
    id: 'the-intelligent-investor',
    title: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    topics: ['Finance'],
    tagline: 'The definitive book on value investing.',
  },
  {
    id: 'essentialism',
    title: 'Essentialism',
    author: 'Greg McKeown',
    topics: ['Productivity', 'Habits'],
    tagline: 'The disciplined pursuit of less.',
  },
  {
    id: 'thinking-in-bets',
    title: 'Thinking in Bets',
    author: 'Annie Duke',
    topics: ['Psychology', 'Strategy'],
    tagline: 'Making smarter decisions when you don\'t have all the facts.',
  },
]

CURATED_BOOKS.forEach(b => {
  if (!b.coverImage) {
    b.coverImage = cover(b.title, b.author)
  }
})

export function getCuratedByTopic(topic) {
  if (!topic || topic === 'All') return CURATED_BOOKS
  return CURATED_BOOKS.filter(b => b.topics.includes(topic))
}

export const FEATURED_BOOKS = CURATED_BOOKS.slice(0, 8)
