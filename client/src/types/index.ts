export type UserRole = 'CLUB_HEAD' | 'VOLUNTEER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  status: string;
  avatarUrl?: string | null;
}

export type GradeLevel =
  | 'NURSERY'
  | 'LKG'
  | 'UKG'
  | 'CLASS_1'
  | 'CLASS_2'
  | 'CLASS_3'
  | 'CLASS_4'
  | 'CLASS_5'
  | 'CLASS_6'
  | 'CLASS_7'
  | 'CLASS_8'
  | 'CLASS_9'
  | 'CLASS_10';

export const GRADE_LEVELS: { id: GradeLevel; label: string }[] = [
  { id: 'NURSERY', label: 'Nursery' },
  { id: 'LKG', label: 'LKG' },
  { id: 'UKG', label: 'UKG' },
  { id: 'CLASS_1', label: 'Class 1' },
  { id: 'CLASS_2', label: 'Class 2' },
  { id: 'CLASS_3', label: 'Class 3' },
  { id: 'CLASS_4', label: 'Class 4' },
  { id: 'CLASS_5', label: 'Class 5' },
  { id: 'CLASS_6', label: 'Class 6' },
  { id: 'CLASS_7', label: 'Class 7' },
  { id: 'CLASS_8', label: 'Class 8' },
  { id: 'CLASS_9', label: 'Class 9' },
  { id: 'CLASS_10', label: 'Class 10' },
];

export type EducationBoard = 'CBSE' | 'UP_BOARD';
export const BOARDS: { id: EducationBoard; label: string }[] = [
  { id: 'CBSE', label: 'CBSE' },
  { id: 'UP_BOARD', label: 'UP Board' },
];

export type UnderstandingLevel = 'STRUGGLING' | 'DEVELOPING' | 'PROFICIENT' | 'MASTERED';

export const UNDERSTANDING_LEVELS: {
  id: UnderstandingLevel;
  label: string;
  description: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}[] = [
  {
    id: 'STRUGGLING',
    label: 'Struggling',
    description: 'Requires remedial help and revision before moving forward',
    colorClass: 'text-rose-700',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
  },
  {
    id: 'DEVELOPING',
    label: 'Developing',
    description: 'Understands core concept with volunteer guidance; needs practice',
    colorClass: 'text-amber-700',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
  {
    id: 'PROFICIENT',
    label: 'Proficient',
    description: 'Solves questions independently with consistent accuracy',
    colorClass: 'text-blue-700',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
  },
  {
    id: 'MASTERED',
    label: 'Mastered',
    description: 'Complete conceptual mastery; ready for advancement',
    colorClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
  },
];

export type HomeworkStatus = 'PENDING' | 'SUBMITTED' | 'EVALUATED' | 'OVERDUE';
export type HomeworkCompletionRating = 'NOT_DONE' | 'PARTIALLY_DONE' | 'FULLY_DONE';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type SessionStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type AssignmentStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
