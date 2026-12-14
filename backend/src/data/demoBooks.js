const demoBooks = [

  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    description:
      'Classic courtroom drama and coming-of-age story told through young Scout Finch as her father defends an innocent man in 1930s Alabama.',
    category: 'Fiction',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 4,
  },
  {
    title: '1984',
    author: 'George Orwell',
    description:
      'Winston Smith works at the Ministry of Truth rewriting history until he starts questioning the Party and Big Brother.',
    category: 'Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6,
  },
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    description:
      'Nora Seed finds herself in a library between life and death where every book lets her try out a different version of her life.',
    category: 'Fiction',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 3,
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    description:
      'Paul Atreides and his family take control of the desert planet Arrakis, the only source of the valuable spice melange.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 0,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    description:
      'A young shepherd named Santiago leaves Spain for Egypt after having a recurring dream about hidden treasure near the pyramids.',
    category: 'Fiction',
    formats: ['Paperback'],
    availableCopies: 7,
  },
  {
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    description:
      'Based on more than forty interviews with Jobs and people close to him, covering the rise of Apple, NeXT, Pixar, and the iPhone.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 4,
  },
  {
    title: 'Becoming',
    author: 'Michelle Obama',
    description:
      'Memoir following Michelle Obama from her childhood in Chicago to her time as a lawyer and First Lady.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 3,
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description:
      'Practical guide on breaking bad habits and sticking to good ones using small daily systems rather than relying on willpower.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'Hardcover', 'E-Book'],
    availableCopies: 8,
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    description:
      'Explains why distraction kills productivity and gives concrete routines for doing focused, high-value work.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    description:
      'Covers human history from early hunter-gatherers through the agricultural and scientific revolutions.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 4,
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    description:
      'Memoir about growing up off the grid in rural Idaho with no formal schooling and eventually earning a PhD at Cambridge.',
    category: 'Non-Fiction',
    formats: ['Paperback'],
    availableCopies: 2,
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    description:
      'Standard university textbook (CLRS) covering sorting, trees, graph algorithms, dynamic programming, and complexity analysis.',
    category: 'Academic',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 4,
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description:
      'Practical tips and real examples on naming, writing small functions, refactoring messy modules, and keeping codebases readable.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6,
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    description:
      'Deep dive into how databases, replication, partitioning, batch processing, and distributed systems actually work under the hood.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 3,
  },
  {
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz',
    description:
      'Covers relational modeling, SQL, query optimization, transactions, concurrency control, and storage engines.',
    category: 'Academic',
    formats: ['Hardcover'],
    availableCopies: 2,
  },
  {
    title: 'Eloquent JavaScript',
    author: 'Marijn Haverbeke',
    description:
      'Hands-on JavaScript book starting from language basics up to async programming, the browser DOM, and Node.js.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
  },
  {
    title: 'Linear Algebra Done Right',
    author: 'Sheldon Axler',
    description:
      'Undergraduate math textbook focused on vector spaces, linear maps, eigenvalues, and inner product spaces without leaning on determinants.',
    category: 'Academic',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 0,
  },
  {
    title: 'Watchmen',
    author: 'Alan Moore',
    description:
      'Set in an alternate 1985 where masked vigilantes have been outlawed, a murder investigation uncovers a much bigger conspiracy.',
    category: 'Comics',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 3,
  },
  {
    title: 'Batman: Year One',
    author: 'Frank Miller',
    description:
      'Retells Bruce Wayne’s return to Gotham and Jim Gordon’s first year in a corrupt police department.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 4,
  },
  {
    title: 'Spider-Man: Into the Spider-Verse Artbook',
    author: 'Ramin Zahed',
    description:
      'Behind-the-scenes concept art, character sketches, and visual development notes from the animated Miles Morales film.',
    category: 'Comics',
    formats: ['Hardcover'],
    availableCopies: 2,
  },
  {
    title: 'Maus: A Survivor’s Tale',
    author: 'Art Spiegelman',
    description:
      'Graphic memoir telling the story of the author’s father surviving the Holocaust, drawn with mice and cats.',
    category: 'Comics',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 5,
  },
  {
    title: 'Persepolis',
    author: 'Marjane Satrapi',
    description:
      'Black-and-white graphic autobiography following the author growing up in Tehran during and after the 1979 revolution.',
    category: 'Comics',
    formats: ['Paperback'],
    availableCopies: 4,
  },
  {
    title: 'All-Star Superman',
    author: 'Grant Morrison',
    description:
      'After being overcharged with solar radiation, Superman spends his remaining time completing twelve final tasks.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 3,
  },
];

module.exports = demoBooks;
