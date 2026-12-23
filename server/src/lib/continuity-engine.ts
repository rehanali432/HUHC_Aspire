import { db } from './db';

export interface StudentContinuityBriefing {
  student: {
    id: string;
    fullName: string;
    registrationNumber: string;
    gradeLevel: string;
    standardDisplay: string;
    board: string;
    mediumOfInstruction: string;
    schoolName?: string | null;
    learningDifficultyNotes?: string | null;
    preferredTeachingStyle?: string | null;
  };
  lastSession?: {
    sessionId: string;
    sessionDate: Date;
    volunteerName: string;
    groupName: string;
    topicsCovered: string;
    understandingLevel: 'STRUGGLING' | 'DEVELOPING' | 'PROFICIENT' | 'MASTERED';
    keyDifficulties?: string | null;
    strengthsObserved?: string | null;
    recommendedNextTopic: string;
    volunteerFeedback?: string | null;
  } | null;
  pendingHomework: {
    id: string;
    title: string;
    subject: string;
    description: string;
    dueDate: Date;
    assignedByVolunteer: string;
  }[];
  recommendedAction: {
    priority: 'HIGH_REMEDIAL' | 'PRACTICE' | 'ADVANCE';
    summary: string;
    suggestedLesson: string;
    focusPoints: string[];
  };
}

/**
 * Deterministically constructs the "What Should I Teach Today?" continuity context for a student.
 */
export async function getStudentContinuityContext(studentId: string): Promise<StudentContinuityBriefing | null> {
  const student = await db.student.findUnique({
    where: { id: studentId },
    include: {
      preferences: true,
      teachingRecords: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          volunteer: true,
          session: {
            include: {
              group: true,
            },
          },
        },
      },
      handovers: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          fromSession: {
            include: {
              reportedByUser: true,
              group: true,
            },
          },
        },
      },
      homeworkAssignments: {
        where: { status: 'PENDING' },
        orderBy: { dueDate: 'asc' },
        include: {
          assignedByUser: true,
        },
      },
    },
  });

  if (!student) return null;

  const lastRecord = student.teachingRecords[0];

  let lastSessionData = null;
  if (lastRecord) {
    lastSessionData = {
      sessionId: lastRecord.sessionId,
      sessionDate: lastRecord.session.sessionDate,
      volunteerName: lastRecord.volunteer.fullName,
      groupName: lastRecord.session.group.name,
      topicsCovered: lastRecord.topicsCovered,
      understandingLevel: lastRecord.understandingLevel as 'STRUGGLING' | 'DEVELOPING' | 'PROFICIENT' | 'MASTERED',
      keyDifficulties: lastRecord.keyDifficulties,
      strengthsObserved: lastRecord.strengthsObserved,
      recommendedNextTopic: lastRecord.recommendedNextTopic,
      volunteerFeedback: lastRecord.volunteerFeedback,
    };
  }

  const pendingHomeworkList = student.homeworkAssignments.map((hw) => ({
    id: hw.id,
    title: hw.title,
    subject: hw.subject,
    description: hw.description,
    dueDate: hw.dueDate,
    assignedByVolunteer: hw.assignedByUser.fullName,
  }));

  const focusPoints: string[] = [];
  let priority: 'HIGH_REMEDIAL' | 'PRACTICE' | 'ADVANCE' = 'ADVANCE';
  let summary = 'Proceed to next planned topic in the syllabus.';
  let suggestedLesson = lastRecord?.recommendedNextTopic || 'Begin with foundational assessment drills.';

  if (pendingHomeworkList.length > 0) {
    focusPoints.push(`Check pending homework: "${pendingHomeworkList[0].title}"`);
  }

  if (lastRecord) {
    if (lastRecord.understandingLevel === 'STRUGGLING') {
      priority = 'HIGH_REMEDIAL';
      summary = `Needs remedial assistance on ${lastRecord.subject} before moving to new material.`;
      suggestedLesson = `Reinforce: ${lastRecord.topicsCovered}. Focus especially on: ${lastRecord.keyDifficulties || 'core fundamentals'}.`;
      if (lastRecord.keyDifficulties) {
        focusPoints.push(`Remediate struggle: ${lastRecord.keyDifficulties}`);
      }
    } else if (lastRecord.understandingLevel === 'DEVELOPING') {
      priority = 'PRACTICE';
      summary = `Understands basics with help; needs 10-15 minutes of guided practice drills.`;
      suggestedLesson = lastRecord.recommendedNextTopic;
      focusPoints.push(`Conduct practice questions on ${lastRecord.topicsCovered}`);
    } else {
      priority = 'ADVANCE';
      summary = `Mastered previous topics. Ready to introduce next curriculum unit.`;
      suggestedLesson = lastRecord.recommendedNextTopic;
      if (lastRecord.strengthsObserved) {
        focusPoints.push(`Build on demonstrated strength: ${lastRecord.strengthsObserved}`);
      }
    }
  }

  return {
    student: {
      id: student.id,
      fullName: student.fullName,
      registrationNumber: student.registrationNumber,
      gradeLevel: student.gradeLevel,
      standardDisplay: student.standardDisplay,
      board: student.board,
      mediumOfInstruction: student.mediumOfInstruction,
      schoolName: student.schoolName,
      learningDifficultyNotes: student.preferences?.learningDifficultyNotes,
      preferredTeachingStyle: student.preferences?.preferredTeachingStyle,
    },
    lastSession: lastSessionData,
    pendingHomework: pendingHomeworkList,
    recommendedAction: {
      priority,
      summary,
      suggestedLesson,
      focusPoints,
    },
  };
}
