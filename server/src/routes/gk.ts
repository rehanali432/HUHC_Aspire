import { Router } from 'express';

const router = Router();

const GK_QUESTIONS = [
  {
    id: 'gk-1',
    category: 'Science & Nature',
    gradeLevel: 'Class 1 to 5',
    question: 'Why do leaves of most plants appear green?',
    hint: 'It is a special pigment that helps plants make their food from sunlight.',
    options: ['Chlorophyll', 'Hemoglobin', 'Melanin', 'Carotene'],
    correctAnswer: 'Chlorophyll',
    didYouKnow:
      'Chlorophyll absorbs blue and red light from the sun, but reflects green light back to our eyes!',
    discussionPrompt:
      'Ask students: What happens to plants if they are kept in a dark room for a week?',
  },
  {
    id: 'gk-2',
    category: 'Our India & Heritage',
    gradeLevel: 'Class 3 to 8',
    question: 'Which river is known as the longest river entirely within India?',
    hint: 'It originates from the Gangotri glacier in Uttarakhand.',
    options: ['Ganga', 'Yamuna', 'Godavari', 'Narmada'],
    correctAnswer: 'Ganga',
    didYouKnow:
      'The Ganga river flows for over 2,525 kilometers and supports over 400 million people!',
    discussionPrompt:
      'Discuss with students why clean water and not throwing plastics into rivers is important.',
  },
  {
    id: 'gk-3',
    category: 'Space & Astronomy',
    gradeLevel: 'Class 2 to 6',
    question: 'Which is the largest planet in our Solar System?',
    hint: 'It is a gas giant with a famous giant red storm.',
    options: ['Jupiter', 'Saturn', 'Neptune', 'Earth'],
    correctAnswer: 'Jupiter',
    didYouKnow:
      'Jupiter is so large that all the other planets in our solar system could fit inside it combined!',
    discussionPrompt:
      'Have students name the planets in order from the Sun using the memory trick: My Very Educated Mother Just Served Us Noodles.',
  },
  {
    id: 'gk-4',
    category: 'Foundational & Everyday Math',
    gradeLevel: 'Nursery to Class 2',
    question: 'How many days are there in a Leap Year?',
    hint: 'It happens once every 4 years when February gets 29 days.',
    options: ['366 days', '365 days', '360 days', '370 days'],
    correctAnswer: '366 days',
    didYouKnow:
      'Earth takes approximately 365 days and 6 hours to orbit the Sun. After 4 years, those 6 hours add up to one full day (24 hours)!',
    discussionPrompt:
      'Ask younger students to count how many months have 31 days using the knuckle counting method.',
  },
  {
    id: 'gk-5',
    category: 'Environmental Champions',
    gradeLevel: 'Class 4 to 10',
    question: 'What do the 3 R’s of environmental protection stand for?',
    hint: 'It describes how we should manage waste to keep nature clean.',
    options: [
      'Reduce, Reuse, Recycle',
      'Read, Remember, Repeat',
      'Run, Rest, Recover',
      'Repair, Replant, Rejoice',
    ],
    correctAnswer: 'Reduce, Reuse, Recycle',
    didYouKnow:
      'Recycling a single aluminum soda can saves enough energy to run a TV for nearly 3 hours!',
    discussionPrompt:
      'Challenge students to identify one item in the classroom that can be reused rather than thrown away.',
  },
];

router.get('/', (req, res) => {
  try {
    const id = String(req.query.id || '').trim();
    if (id) {
      const q = GK_QUESTIONS.find((item) => item.id === id);
      if (q) return res.json({ question: q });
    }

    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    const dailyIndex = dayOfYear % GK_QUESTIONS.length;

    const todayQuestion = GK_QUESTIONS[dailyIndex];

    return res.json({
      todayQuestion,
      allQuestions: GK_QUESTIONS,
    });
  } catch (error) {
    console.error('Error fetching GK questions:', error);
    return res.status(500).json({ error: 'Failed to fetch GK question' });
  }
});

export default router;
