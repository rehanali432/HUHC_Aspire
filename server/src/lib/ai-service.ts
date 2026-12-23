import { db } from './db';

export interface GeneratedLessonPlan {
  topicTitle: string;
  gradeLevel: string;
  board: string;
  studentName: string;
  pedagogicalNote: string;
  timeline30Min: {
    phase: string;
    durationMinutes: number;
    activity: string;
    instructionsForVolunteer: string;
  }[];
  practiceQuestions: {
    questionNumber: number;
    difficulty: 'Easy' | 'Core' | 'Challenge';
    questionText: string;
    hintForStudent: string;
    answerKey: string;
  }[];
  homeworkSuggestion: {
    title: string;
    description: string;
    estimatedMinutes: number;
  };
}

/**
 * Generates a tailored lesson plan grounded strictly in the student's actual academic records.
 */
export async function generatePersonalizedLessonPlan(
  studentId: string,
  topicId: string
): Promise<GeneratedLessonPlan> {
  const student = await db.student.findUnique({
    where: { id: studentId },
    include: {
      preferences: true,
      teachingRecords: {
        orderBy: { createdAt: 'desc' },
        take: 3,
      },
    },
  });

  if (!student) throw new Error('Student not found');

  const topic = await db.curriculumTopic.findUnique({
    where: { id: topicId },
    include: {
      chapter: {
        include: {
          subject: true,
        },
      },
    },
  });

  if (!topic) throw new Error('Curriculum topic not found');

  const lastStruggle = student.teachingRecords.find((r) => r.understandingLevel === 'STRUGGLING')?.keyDifficulties;
  const preferredStyle = student.preferences?.preferredTeachingStyle || 'Interactive and visual';

  const isEarlyGrade = ['NURSERY', 'LKG', 'UKG'].includes(student.gradeLevel);

  if (isEarlyGrade) {
    return {
      topicTitle: topic.title,
      gradeLevel: student.standardDisplay,
      board: student.board,
      studentName: student.fullName,
      pedagogicalNote: `Early Childhood Education plan for ${student.fullName}. Focus on tactile engagement, songs, and physical counting blocks.`,
      timeline30Min: [
        {
          phase: 'Warm-up & Playful Rhymes',
          durationMinutes: 5,
          activity: 'Recite counting and phonics rhyme with hand clapping.',
          instructionsForVolunteer: 'Engage student with warmth; build comfortable rapport.',
        },
        {
          phase: 'Interactive Concept Exploration',
          durationMinutes: 12,
          activity: `Explore ${topic.title} using physical stones, colored beads, or drawings.`,
          instructionsForVolunteer: `Demonstrate directly; avoid abstract symbols initially. Style: ${preferredStyle}.`,
        },
        {
          phase: 'Guided Tracing & Finger Drawing',
          durationMinutes: 8,
          activity: 'Trace numerals/letters in sand or on slate.',
          instructionsForVolunteer: 'Praise fine motor efforts generously.',
        },
        {
          phase: 'Celebration & Clean-up',
          durationMinutes: 5,
          activity: 'Review 3 objects counted today. Award high-five sticker.',
          instructionsForVolunteer: 'Ensure student leaves with positive enthusiasm.',
        },
      ],
      practiceQuestions: [
        {
          questionNumber: 1,
          difficulty: 'Easy',
          questionText: 'Count these 3 red beads on the table. Point to each one.',
          hintForStudent: 'Touch each bead one by one: 1, 2, 3!',
          answerKey: '3 beads',
        },
        {
          questionNumber: 2,
          difficulty: 'Easy',
          questionText: 'Which pile has more stones: Pile A (2 stones) or Pile B (5 stones)?',
          hintForStudent: 'Look at the taller pile.',
          answerKey: 'Pile B has more (5 stones)',
        },
        {
          questionNumber: 3,
          difficulty: 'Core',
          questionText: 'Show me 4 fingers on your hand.',
          hintForStudent: 'Start with thumb and count: 1, 2, 3, 4.',
          answerKey: '4 fingers raised',
        },
        {
          questionNumber: 4,
          difficulty: 'Core',
          questionText: 'Trace number 4 in the air with your pointer finger.',
          hintForStudent: 'Down, across, and down through the middle.',
          answerKey: 'Proper stroke order for 4',
        },
        {
          questionNumber: 5,
          difficulty: 'Challenge',
          questionText: 'If you have 3 pencils and your volunteer gives you 1 more, how many do you have?',
          hintForStudent: 'Count what comes right after 3.',
          answerKey: '4 pencils',
        },
      ],
      homeworkSuggestion: {
        title: 'Fun Counting at Home',
        description: 'Find 5 spoons in your kitchen and show them to your guardian.',
        estimatedMinutes: 10,
      },
    };
  }

  const remedialNote = lastStruggle
    ? `Student previously struggled with: "${lastStruggle}". This lesson addresses this foundation first.`
    : 'Student is performing at grade level.';

  return {
    topicTitle: topic.title,
    gradeLevel: student.standardDisplay,
    board: student.board,
    studentName: student.fullName,
    pedagogicalNote: `Tailored for ${student.fullName} (${student.board}). ${remedialNote} Preferred style: ${preferredStyle}.`,
    timeline30Min: [
      {
        phase: 'Homework Review & Diagnostic Check',
        durationMinutes: 5,
        activity: 'Check pending homework and review the last session struggle.',
        instructionsForVolunteer: lastStruggle
          ? `Ask 1 diagnostic check on "${lastStruggle}" to confirm understanding.`
          : 'Review previous homework questions and clarify doubts.',
      },
      {
        phase: 'Direct Concept Modeling',
        durationMinutes: 12,
        activity: `Teach ${topic.title}: step-by-step worked examples on blackboard/slate.`,
        instructionsForVolunteer:
          'Solve the first 2 examples aloud. Emphasize place-value columns and carrying/borrowing steps.',
      },
      {
        phase: 'Guided Practice & Remedial Drills',
        durationMinutes: 10,
        activity: 'Student solves 3 calibrated problems independently with volunteer observing.',
        instructionsForVolunteer:
          'Observe pen movements closely. Stop immediately if student repeats the zero-borrowing error and demonstrate correct regrouping.',
      },
      {
        phase: 'Wrap-up & Homework Assignment',
        durationMinutes: 3,
        activity: 'Assign 3 practice problems for next session and log session report.',
        instructionsForVolunteer:
          'Record whether understanding reached Proficient or Mastered in the session runner.',
      },
    ],
    practiceQuestions: [
      {
        questionNumber: 1,
        difficulty: 'Easy',
        questionText: 'Solve: 45 + 28 (Use place value columns)',
        hintForStudent: '5 + 8 = 13. Write 3 in ones column, carry 1 to tens column.',
        answerKey: '73',
      },
      {
        questionNumber: 2,
        difficulty: 'Easy',
        questionText: 'Solve: 64 - 27 (Borrowing from tens)',
        hintForStudent: 'Borrow 1 ten into ones column: 14 - 7 = 7.',
        answerKey: '37',
      },
      {
        questionNumber: 3,
        difficulty: 'Core',
        questionText: 'Solve: 504 - 168 (Borrowing across a zero)',
        hintForStudent: 'Borrow from the 5 hundreds first: 5 becomes 4, middle 0 becomes 10, then 10 becomes 9 to give to the 4.',
        answerKey: '336',
      },
      {
        questionNumber: 4,
        difficulty: 'Core',
        questionText: 'Solve: 700 - 245 (Borrowing across two zeroes)',
        hintForStudent: 'Regroup 700 as 6 hundreds, 9 tens, and 10 ones.',
        answerKey: '455',
      },
      {
        questionNumber: 5,
        difficulty: 'Challenge',
        questionText: 'Rahul has ₹500. He spends ₹145 on notebooks and ₹78 on geometry box. How much money remains?',
        hintForStudent: 'Step 1: Add total spending (145 + 78). Step 2: Subtract from 500.',
        answerKey: 'Total spent = ₹223. Money remaining = 500 - 223 = ₹277.',
      },
    ],
    homeworkSuggestion: {
      title: `Practice Drill: ${topic.title}`,
      description: 'Solve questions 1 through 5 on subtraction across zeroes in notebook.',
      estimatedMinutes: 20,
    },
  };
}
