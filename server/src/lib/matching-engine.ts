export interface VolunteerCandidate {
  userId: string;
  fullName: string;
  department?: string | null;
  teachingSubjects: string[];
  preferredClasses: string[];
  maxHoursPerWeek: number;
  currentWorkloadHours: number;
  existingCommitments: {
    dayOfWeek: string;
    timeSlotStart: string;
    timeSlotEnd: string;
    groupName: string;
  }[];
  pastPairingsCount: number;
}

export interface StudentMatchTarget {
  id: string;
  fullName: string;
  gradeLevel: string;
  standardDisplay: string;
  board: string;
  preferredSubjects: string[];
  learningDifficultyNotes?: string | null;
}

export interface MatchScoreResult {
  volunteerUserId: string;
  volunteerName: string;
  totalScore: number;
  factors: {
    subjectCompatibility: number;
    gradeCompatibility: number;
    workloadCapacity: number;
    continuityBonus: number;
  };
  reasons: string[];
  hasConflict: boolean;
  conflictDetails?: string;
}

/**
 * Checks if two time windows overlap on the same day of the week
 */
export function hasTimeOverlap(
  day1: string,
  start1: string,
  end1: string,
  day2: string,
  start2: string,
  end2: string
): boolean {
  if (day1.toUpperCase() !== day2.toUpperCase()) return false;

  const toMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + (m || 0);
  };

  const s1 = toMinutes(start1);
  const e1 = toMinutes(end1);
  const s2 = toMinutes(start2);
  const e2 = toMinutes(end2);

  return Math.max(s1, s2) < Math.min(e1, e2);
}

/**
 * Computes deterministic match recommendation score between a volunteer and a student
 */
export function calculateMatchScore(
  volunteer: VolunteerCandidate,
  student: StudentMatchTarget,
  targetDay?: string,
  targetStartTime?: string,
  targetEndTime?: string
): MatchScoreResult {
  const reasons: string[] = [];
  let subjectScore = 0;
  let gradeScore = 0;
  let workloadScore = 0;
  let continuityScore = 0;

  const sharedSubjects = volunteer.teachingSubjects.filter((sub) =>
    student.preferredSubjects.some(
      (ps) => ps.toLowerCase().includes(sub.toLowerCase()) || sub.toLowerCase().includes(ps.toLowerCase())
    )
  );

  if (sharedSubjects.length > 0) {
    subjectScore = 40;
    reasons.push(`Teaches matching subjects: ${sharedSubjects.join(', ')}`);
  } else if (volunteer.teachingSubjects.includes('Mathematics')) {
    subjectScore = 25;
    reasons.push('Qualified in foundational Mathematics');
  } else {
    subjectScore = 15;
    reasons.push('General tutoring compatibility');
  }

  const prefersGrade = volunteer.preferredClasses.some(
    (cls) =>
      cls.toUpperCase() === student.gradeLevel.toUpperCase() ||
      cls.toLowerCase() === student.standardDisplay.toLowerCase()
  );

  if (prefersGrade) {
    gradeScore = 30;
    reasons.push(`Experienced with ${student.standardDisplay}`);
  } else {
    gradeScore = 15;
    reasons.push(`Can tutor ${student.standardDisplay}`);
  }

  const remainingHours = volunteer.maxHoursPerWeek - volunteer.currentWorkloadHours;
  if (remainingHours >= 2) {
    workloadScore = 20;
    reasons.push(`Healthy capacity (${remainingHours} hrs available)`);
  } else if (remainingHours > 0) {
    workloadScore = 10;
    reasons.push(`Limited capacity (${remainingHours} hr remaining)`);
  } else {
    workloadScore = 0;
    reasons.push('At maximum weekly hours limit');
  }

  if (volunteer.pastPairingsCount > 0) {
    continuityScore = Math.min(10, volunteer.pastPairingsCount * 5);
    reasons.push(`Prior teaching continuity (${volunteer.pastPairingsCount} sessions)`);
  }

  let hasConflict = false;
  let conflictDetails: string | undefined;

  if (targetDay && targetStartTime && targetEndTime) {
    for (const commitment of volunteer.existingCommitments) {
      if (
        hasTimeOverlap(
          targetDay,
          targetStartTime,
          targetEndTime,
          commitment.dayOfWeek,
          commitment.timeSlotStart,
          commitment.timeSlotEnd
        )
      ) {
        hasConflict = true;
        conflictDetails = `Schedule conflict with ${commitment.groupName} on ${commitment.dayOfWeek} (${commitment.timeSlotStart}-${commitment.timeSlotEnd})`;
        break;
      }
    }
  }

  const totalScore = Math.min(100, subjectScore + gradeScore + workloadScore + continuityScore);

  return {
    volunteerUserId: volunteer.userId,
    volunteerName: volunteer.fullName,
    totalScore,
    factors: {
      subjectCompatibility: subjectScore,
      gradeCompatibility: gradeScore,
      workloadCapacity: workloadScore,
      continuityBonus: continuityScore,
    },
    reasons,
    hasConflict,
    conflictDetails,
  };
}
