# HUHC ASPIRE — DATABASE SCHEMA & ENTITY SPECIFICATION
**Comprehensive Relational Data Architecture for Teaching Continuity & Operations**

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o{ VolunteerProfile : "has profile"
    User ||--o{ GroupMembership : "member of"
    User ||--o{ VolunteerAttendance : "records"
    User ||--o{ SessionTeachingRecord : "logs"
    User ||--o{ ConfidentialIncidentReport : "files"
    User ||--o{ Notification : "receives"

    VolunteerGroup ||--o{ GroupMembership : "comprises"
    VolunteerGroup ||--o{ GroupStudentAssignment : "assigned to"
    VolunteerGroup ||--o{ TeachingSession : "conducts"

    Student ||--o{ StudentPreferences : "specifies"
    Student ||--o{ GroupStudentAssignment : "belongs to"
    Student ||--o{ VolunteerStudentAssignment : "paired with"
    Student ||--o{ StudentAttendance : "attends"
    Student ||--o{ SessionTeachingRecord : "learns in"
    Student ||--o{ TeachingHandover : "handed over"
    Student ||--o{ HomeworkAssignment : "assigned"
    Student ||--o{ StudentAssessmentResult : "scores"
    Student ||--o{ StudentSyllabusProgress : "tracks"
    Student ||--o{ BehaviourObservation : "observed in"
    Student ||--o{ ConfidentialIncidentReport : "involved in"
    Student ||--o{ EngagementLog : "rated on"
    Student ||--o{ StudentPoint : "earns"
    Student ||--o{ StudentBadgeAward : "receives"

    TeachingSession ||--o{ VolunteerAttendance : "logs"
    TeachingSession ||--o{ StudentAttendance : "logs"
    TeachingSession ||--o{ SessionTeachingRecord : "produces"
    TeachingSession ||--o{ TeachingHandover : "precedes"
    TeachingSession ||--o{ HomeworkAssignment : "originates"
    TeachingSession ||--o{ BehaviourObservation : "witnesses"

    CurriculumSubject ||--o{ CurriculumChapter : "contains"
    CurriculumChapter ||--o{ CurriculumTopic : "contains"
    CurriculumTopic ||--o{ StudentSyllabusProgress : "monitored by"
    CurriculumTopic ||--o{ AiLessonPlan : "guided by"
    CurriculumTopic ||--o{ AiRecommendation : "suggested by"

    Assessment ||--o{ StudentAssessmentResult : "evaluates"
    AchievementBadge ||--o{ StudentBadgeAward : "awards"
```

---

## 2. Table Specifications & Enums

### 2.1 Enums

```prisma
enum UserRole {
  CLUB_HEAD
  VOLUNTEER
}

enum GradeLevel {
  NURSERY
  LKG
  UKG
  CLASS_1
  CLASS_2
  CLASS_3
  CLASS_4
  CLASS_5
  CLASS_6
  CLASS_7
  CLASS_8
  CLASS_9
  CLASS_10
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}

enum EducationBoard {
  CBSE
  UP_BOARD
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum MediumOfInstruction {
  HINDI
  ENGLISH
  BILINGUAL
}

enum AcademicLevel {
  BELOW_GRADE
  AT_GRADE
  ABOVE_GRADE
}

enum StudentStatus {
  ACTIVE
  ARCHIVED
  GRADUATED
}

enum GroupRole {
  LEADER
  MEMBER
}

enum DayOfWeek {
  MONDAY
  TUESDAY
  WEDNESDAY
  THURSDAY
  FRIDAY
  SATURDAY
  SUNDAY
}

enum AssignmentStatus {
  PENDING_APPROVAL
  APPROVED
  REJECTED
  COMPLETED
}

enum SessionStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  LATE
  EXCUSED
}

enum UnderstandingLevel {
  STRUGGLING
  DEVELOPING
  PROFICIENT
  MASTERED
}

enum HomeworkStatus {
  PENDING
  SUBMITTED
  EVALUATED
  OVERDUE
}

enum HomeworkCompletionRating {
  NOT_DONE
  PARTIALLY_DONE
  FULLY_DONE
}

enum AssessmentType {
  WEEKLY_TEST
  MONTHLY_TEST
  CHAPTER_ASSESSMENT
}

enum SyllabusStatus {
  NOT_STARTED
  INTRODUCED
  IN_PROGRESS
  NEEDS_REVISION
  MASTERED
}

enum BehaviourObservationType {
  POSITIVE
  DISRUPTION
  PARTICIPATION_HIGH
  PARTICIPATION_LOW
  PEER_COOPERATION
}

enum IncidentSeverity {
  MILD
  MODERATE
  SEVERE
  CRITICAL
}

enum IncidentResolutionStatus {
  OPEN
  UNDER_REVIEW
  RESOLVED
}

enum PointCategory {
  ATTENDANCE
  HOMEWORK
  ACADEMIC_IMPROVEMENT
  POSITIVE_BEHAVIOUR
  CONSISTENCY
  PEER_HELP
}

enum NotificationType {
  SESSION_REMINDER
  REPORT_PENDING
  HOMEWORK_OVERDUE
  TEST_UPCOMING
  ANNOUNCEMENT
  SYSTEM_ALERT
}
```

---

### 2.2 Table Definitions (Prisma / SQL)

#### `users`
Represents all system users (Club Heads and Volunteers).
```prisma
model User {
  id             String       @id @default(uuid())
  email          String       @unique
  passwordHash   String
  fullName       String
  phone          String?
  role           UserRole     @default(VOLUNTEER)
  status         UserStatus   @default(ACTIVE)
  avatarUrl      String?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  volunteerProfile        VolunteerProfile?
  groupMemberships        GroupMembership[]
  teachingSessionsReported TeachingSession[]  @relation("SessionReporter")
  volunteerAttendances    VolunteerAttendance[]
  sessionRecords          SessionTeachingRecord[]
  assignedHomeworks       HomeworkAssignment[]    @relation("HomeworkAssigner")
  evaluatedHomeworks      HomeworkAssignment[]    @relation("HomeworkEvaluator")
  recordedAssessments     StudentAssessmentResult[]
  behaviourObservations   BehaviourObservation[]
  incidentReportsFiled    ConfidentialIncidentReport[] @relation("IncidentReporter")
  incidentReportsHandled  ConfidentialIncidentReport[] @relation("IncidentResolver")
  awardedPoints           StudentPoint[]          @relation("PointAwarder")
  approvedAssignments     VolunteerStudentAssignment[] @relation("AssignmentApprover")
  notifications           Notification[]
  announcementsCreated    Announcement[]

  @@index([email])
  @@index([role, status])
}
```

#### `volunteer_profiles`
Extended profile for volunteers including skills, availability, and workload constraints.
```prisma
model VolunteerProfile {
  id                  String       @id @default(uuid())
  userId              String       @unique
  user                User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  collegeRollNumber   String?
  department          String?
  academicYear        String?
  teachingSubjects    String       // JSON-encoded array: ["Mathematics", "Science", "English"]
  preferredClasses    String       // JSON-encoded array of integers: [1, 2, 3, 4, 5]
  availabilitySlots   String       // JSON-encoded array of { dayOfWeek: string, startTime: string, endTime: string }
  maxHoursPerWeek     Int          @default(6)
  currentWorkloadHours Int         @default(0)
  bio                 String?
  isLeadEligible      Boolean      @default(false)
  createdAt           DateTime     @default(now())
  updatedAt           DateTime     @updatedAt

  assignments         VolunteerStudentAssignment[]

  @@index([userId])
}
```

#### `students`
Student core demographics, standard (Class 1-10), board (CBSE/UP Board), and guardian details.
```prisma
model Student {
  id                  String             @id @default(uuid())
  registrationNumber  String             @unique // e.g., "HUHC-2026-0042"
  fullName            String
  dateOfBirth         DateTime?
  gender              Gender             @default(OTHER)
  gradeLevel          GradeLevel         @default(CLASS_1) // NURSERY, LKG, UKG, CLASS_1 to CLASS_10
  standardDisplay     String             @default("Class 1") // "Nursery", "LKG", "UKG", "Class 1" .. "Class 10"
  board               EducationBoard     @default(CBSE) // CBSE or UP_BOARD
  schoolName          String?
  mediumOfInstruction MediumOfInstruction @default(HINDI)
  guardianName        String
  guardianPhone       String
  guardianRelation    String             @default("Parent")
  address             String?
  academicLevel       AcademicLevel      @default(AT_GRADE)
  enrollmentDate      DateTime           @default(now())
  status              StudentStatus      @default(ACTIVE)
  profilePhotoUrl     String?
  specialNotes        String?
  createdAt           DateTime           @default(now())
  updatedAt           DateTime           @updatedAt

  preferences             StudentPreferences?
  groupAssignments        GroupStudentAssignment[]
  volunteerAssignments    VolunteerStudentAssignment[]
  attendances             StudentAttendance[]
  teachingRecords         SessionTeachingRecord[]
  handovers               TeachingHandover[]
  homeworkAssignments     HomeworkAssignment[]
  assessmentResults       StudentAssessmentResult[]
  syllabusProgress        StudentSyllabusProgress[]
  behaviourObservations   BehaviourObservation[]
  incidentReports         ConfidentialIncidentReport[]
  engagementLogs          EngagementLog[]
  points                  StudentPoint[]
  badgeAwards             StudentBadgeAward[]
  lessonPlans             AiLessonPlan[]
  recommendations         AiRecommendation[]

  @@index([registrationNumber])
  @@index([gradeLevel, board])
  @@index([status])
}
```

#### `student_preferences`
Specific learning styles and preferences for intelligent volunteer matching.
```prisma
model StudentPreferences {
  id                    String   @id @default(uuid())
  studentId             String   @unique
  student               Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  preferredSubjects     String   // JSON-encoded array: ["Mathematics", "English"]
  preferredTeachingStyle String? // e.g., "Visual / Practice-heavy", "Storytelling", "Slow-paced"
  languagePreference    String   @default("Hindi")
  volunteerGenderPref   String?  // "FEMALE", "MALE", "NO_PREFERENCE"
  learningDifficultyNotes String? // e.g., "Struggles with word problems and English vocabulary"
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}
```

#### `volunteer_groups` & `group_memberships`
Structure for volunteer teams (e.g., "Monday Group", "Tuesday Group", "Weekend Scholars").
```prisma
model VolunteerGroup {
  id             String             @id @default(uuid())
  name           String             // e.g., "Monday Alpha Tutors"
  dayOfWeek      DayOfWeek
  timeSlotStart  String             // "16:00"
  timeSlotEnd    String             // "18:00"
  locationCenter String             @default("Main HUHC Center")
  maxVolunteers  Int                @default(8)
  isActive       Boolean            @default(true)
  createdAt      DateTime           @default(now())
  updatedAt      DateTime           @updatedAt

  memberships    GroupMembership[]
  studentLinks   GroupStudentAssignment[]
  sessions       TeachingSession[]

  @@index([dayOfWeek, isActive])
}

model GroupMembership {
  id          String         @id @default(uuid())
  groupId     String
  group       VolunteerGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  userId      String
  user        User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  roleInGroup GroupRole      @default(MEMBER)
  joinedAt    DateTime       @default(now())

  @@unique([groupId, userId])
  @@index([groupId])
  @@index([userId])
}
```

#### `volunteer_student_assignments`
Direct pairing between a volunteer and a student with Club Head approval workflow.
```prisma
model VolunteerStudentAssignment {
  id                  String             @id @default(uuid())
  volunteerProfileId  String
  volunteerProfile    VolunteerProfile   @relation(fields: [volunteerProfileId], references: [id], onDelete: Cascade)
  studentId           String
  student             Student            @relation(fields: [studentId], references: [id], onDelete: Cascade)
  subject             String
  status              AssignmentStatus   @default(PENDING_APPROVAL)
  continuityScore     Float              @default(1.0) // Metric tracking pairing longevity
  approvedByUserId    String?
  approvedByUser      User?              @relation("AssignmentApprover", fields: [approvedByUserId], references: [id])
  approvedAt          DateTime?
  rejectionReason     String?
  startDate           DateTime           @default(now())
  endDate             DateTime?
  createdAt           DateTime           @default(now())
  updatedAt           DateTime           @updatedAt

  @@index([volunteerProfileId])
  @@index([studentId])
  @@index([status])
}
```

#### `teaching_sessions` & Attendance
Live execution of a tutoring day.
```prisma
model TeachingSession {
  id               String              @id @default(uuid())
  groupId          String
  group            VolunteerGroup      @relation(fields: [groupId], references: [id], onDelete: Cascade)
  sessionDate      DateTime
  startTime        String              // "16:00"
  endTime          String              // "18:00"
  status           SessionStatus       @default(SCHEDULED)
  generalNotes     String?
  reportedByUserId String?
  reportedByUser   User?               @relation("SessionReporter", fields: [reportedByUserId], references: [id])
  reportedAt       DateTime?
  createdAt        DateTime            @default(now())
  updatedAt        DateTime            @updatedAt

  volunteerAttendances VolunteerAttendance[]
  studentAttendances   StudentAttendance[]
  teachingRecords      SessionTeachingRecord[]
  handoversFrom        TeachingHandover[]      @relation("HandoverFromSession")
  handoversTo          TeachingHandover[]      @relation("HandoverToSession")
  homeworksGiven       HomeworkAssignment[]
  observations         BehaviourObservation[]

  @@index([groupId, sessionDate])
  @@index([status])
}

model VolunteerAttendance {
  id         String           @id @default(uuid())
  sessionId  String
  session    TeachingSession  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  userId     String
  user       User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  status     AttendanceStatus @default(PRESENT)
  checkInAt  DateTime?
  notes      String?

  @@unique([sessionId, userId])
}

model StudentAttendance {
  id         String           @id @default(uuid())
  sessionId  String
  session    TeachingSession  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  studentId  String
  student    Student          @relation(fields: [studentId], references: [id], onDelete: Cascade)
  status     AttendanceStatus @default(PRESENT)
  remarks    String?

  @@unique([sessionId, studentId])
}
```

#### `session_teaching_records` & `teaching_handovers` (THE CONTINUITY ENGINE)
Captures granular learning progress and enables zero-loss volunteer handover.
```prisma
model SessionTeachingRecord {
  id                   String             @id @default(uuid())
  sessionId            String
  session              TeachingSession    @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  studentId            String
  student              Student            @relation(fields: [studentId], references: [id], onDelete: Cascade)
  volunteerUserId      String
  volunteer            User               @relation(fields: [volunteerUserId], references: [id], onDelete: Cascade)
  subject              String
  chapterOrUnit        String
  topicsCovered        String             // e.g., "Addition with carrying, Basic subtraction"
  understandingLevel   UnderstandingLevel // STRUGGLING, DEVELOPING, PROFICIENT, MASTERED
  keyDifficulties      String?            // "Confused when borrowing across zeroes (e.g. 503 - 147)"
  strengthsObserved    String?            // "Fast at mental single-digit addition"
  homeworkAssignedText String?            // "Exercise 3.2 Questions 1-5 in notebook"
  homeworkDueDate      DateTime?
  recommendedNextTopic String             // "Reinforce 2-digit subtraction with zero placeholders"
  volunteerFeedback    String?
  createdAt            DateTime           @default(now())

  @@index([sessionId])
  @@index([studentId, subject])
}

model TeachingHandover {
  id                     String           @id @default(uuid())
  studentId              String
  student                Student          @relation(fields: [studentId], references: [id], onDelete: Cascade)
  fromSessionId          String
  fromSession            TeachingSession  @relation("HandoverFromSession", fields: [fromSessionId], references: [id], onDelete: Cascade)
  toSessionId            String?
  toSession              TeachingSession? @relation("HandoverToSession", fields: [toSessionId], references: [id])
  lastTaughtSubject      String
  lastTaughtTopic        String
  recordedUnderstanding  UnderstandingLevel
  strugglingPoints       String?
  assignedHomeworkBrief  String?
  recommendedNextLesson  String
  isAcknowledged         Boolean          @default(false)
  acknowledgedByUserId   String?
  acknowledgedAt         DateTime?
  createdAt              DateTime         @default(now())

  @@index([studentId, isAcknowledged])
}
```

#### `homework_assignments` & `assessments`
Tracks homework from creation to evaluation, plus weekly/monthly examinations.
```prisma
model HomeworkAssignment {
  id                     String                   @id @default(uuid())
  studentId              String
  student                Student                  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  sessionId              String?
  session                TeachingSession?         @relation(fields: [sessionId], references: [id])
  assignedByUserId       String
  assignedByUser         User                     @relation("HomeworkAssigner", fields: [assignedByUserId], references: [id])
  title                  String                   // "Ex 3.2 Borrowing Subtraction"
  subject                String
  description            String
  assignedDate           DateTime                 @default(now())
  dueDate                DateTime
  status                 HomeworkStatus           @default(PENDING)
  completionRating       HomeworkCompletionRating?
  evaluationFeedback     String?
  marksAwarded           Float?
  maxMarks               Float?
  evaluatedByUserId      String?
  evaluatedByUser        User?                    @relation("HomeworkEvaluator", fields: [evaluatedByUserId], references: [id])
  evaluatedAt            DateTime?

  @@index([studentId, status])
  @@index([dueDate])
}

model Assessment {
  id              String         @id @default(uuid())
  title           String         // "Class 4 Math Weekly Diagnostic - Fractions"
  assessmentType  AssessmentType @default(WEEKLY_TEST)
  gradeLevel      GradeLevel     @default(CLASS_1)
  board           EducationBoard
  subject         String
  testDate        DateTime
  maxMarks        Float          @default(25.0)
  passingMarks    Float          @default(10.0)
  topicsCovered   String
  createdAt       DateTime       @default(now())

  results         StudentAssessmentResult[]

  @@index([gradeLevel, board, subject])
}

model StudentAssessmentResult {
  id                   String      @id @default(uuid())
  assessmentId         String
  assessment           Assessment  @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  studentId            String
  student              Student     @relation(fields: [studentId], references: [id], onDelete: Cascade)
  marksObtained        Float
  percentage           Float
  grade                String?     // "A", "B", "C", "Needs Remediation"
  areasOfStrength      String?
  areasForImprovement  String?
  recordedByUserId     String
  recordedByUser       User        @relation(fields: [recordedByUserId], references: [id])
  recordedAt           DateTime    @default(now())

  @@unique([assessmentId, studentId])
  @@index([studentId])
}
```

#### `curriculum_subjects`, `curriculum_chapters`, `curriculum_topics` & Syllabus Tracking
Dual-board hierarchical curriculum structure with prerequisites.
```prisma
model CurriculumSubject {
  id          String             @id @default(uuid())
  name        String             // "Mathematics", "Science", "Hindi", "English", "Early Literacy", "Number Work"
  board       EducationBoard     // CBSE or UP_BOARD
  gradeLevel  GradeLevel         @default(CLASS_1) // NURSERY, LKG, UKG, CLASS_1 to CLASS_10
  chapters    CurriculumChapter[]

  @@unique([name, board, gradeLevel])
}

model CurriculumChapter {
  id            String             @id @default(uuid())
  subjectId     String
  subject       CurriculumSubject  @relation(fields: [subjectId], references: [id], onDelete: Cascade)
  chapterNumber Int
  title         String             // "Operations with Large Numbers"
  topics        CurriculumTopic[]

  @@unique([subjectId, chapterNumber])
}

model CurriculumTopic {
  id                 String                    @id @default(uuid())
  chapterId          String
  chapter            CurriculumChapter         @relation(fields: [chapterId], references: [id], onDelete: Cascade)
  topicNumber        Int
  title              String                    // "3-Digit Subtraction with Zeroes"
  learningObjectives String?
  difficultyTier     Int                       @default(1) // 1 = Foundational, 2 = Core, 3 = Advanced
  prerequisiteIds    String?                   // JSON-encoded array of topic UUIDs
  
  studentProgress    StudentSyllabusProgress[]
  lessonPlans        AiLessonPlan[]
  recommendations    AiRecommendation[]

  @@index([chapterId])
}

model StudentSyllabusProgress {
  id             String          @id @default(uuid())
  studentId      String
  student        Student         @relation(fields: [studentId], references: [id], onDelete: Cascade)
  topicId        String
  topic          CurriculumTopic @relation(fields: [topicId], references: [id], onDelete: Cascade)
  status         SyllabusStatus  @default(NOT_STARTED)
  masteryScore   Float           @default(0.0) // 0 to 100
  timesRevised   Int             @default(0)
  lastAssessedAt DateTime?
  updatedAt      DateTime        @updatedAt

  @@unique([studentId, topicId])
  @@index([studentId, status])
}
```

#### `behaviour_observations` & `confidential_incident_reports`
Two distinct tiers: standard classroom engagement vs. confidential incidents restricted to Club Heads.
```prisma
model BehaviourObservation {
  id                       String                   @id @default(uuid())
  studentId                String
  student                  Student                  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  sessionId                String?
  session                  TeachingSession?         @relation(fields: [sessionId], references: [id])
  volunteerUserId          String
  volunteer                User                     @relation(fields: [volunteerUserId], references: [id])
  observationType          BehaviourObservationType
  description              String
  positiveReinforcementGiven String?
  actionTaken              String?
  createdAt                DateTime                 @default(now())

  @@index([studentId, observationType])
}

model ConfidentialIncidentReport {
  id                   String                   @id @default(uuid())
  studentId            String
  student              Student                  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  reporterUserId       String
  reporterUser         User                     @relation("IncidentReporter", fields: [reporterUserId], references: [id])
  dateOfIncident       DateTime                 @default(now())
  severity             IncidentSeverity         @default(MODERATE)
  incidentDetails      String                   // Sensitive details
  witnessNames         String?
  resolutionStatus     IncidentResolutionStatus @default(OPEN)
  resolvedByUserId     String?
  resolvedByUser       User?                    @relation("IncidentResolver", fields: [resolvedByUserId], references: [id])
  clubHeadActionTaken  String?
  resolvedAt           DateTime?
  isRestrictedToHeads  Boolean                  @default(true)
  createdAt            DateTime                 @default(now())

  @@index([studentId])
  @@index([resolutionStatus])
}

model EngagementLog {
  id               String   @id @default(uuid())
  studentId        String
  student          Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  sessionId        String
  engagementRating Int      // 1 to 5 scale
  enthusiasmNotes  String?
  recordedAt       DateTime @default(now())

  @@index([studentId])
}
```

#### `student_points` & `achievement_badges`
Effort-centric gamification and motivation system.
```prisma
model StudentPoint {
  id              String        @id @default(uuid())
  studentId       String
  student         Student       @relation(fields: [studentId], references: [id], onDelete: Cascade)
  points          Int           // e.g. +10 for completed homework, +15 for helping a peer
  category        PointCategory
  reason          String
  awardedByUserId String
  awardedByUser   User          @relation("PointAwarder", fields: [awardedByUserId], references: [id])
  awardedAt       DateTime      @default(now())

  @@index([studentId])
  @@index([awardedAt])
}

model AchievementBadge {
  id                String              @id @default(uuid())
  code              String              @unique // "HOMEWORK_HERO_5", "MATH_MASTER_LEVEL_1"
  title             String              // "Homework Hero"
  description       String              // "Submitted homework on time 5 sessions in a row"
  iconName          String              // "Award", "Flame", "BookOpen", "Star"
  requiredPoints    Int                 @default(0)
  awards            StudentBadgeAward[]
}

model StudentBadgeAward {
  id          String           @id @default(uuid())
  studentId   String
  student     Student          @relation(fields: [studentId], references: [id], onDelete: Cascade)
  badgeId     String
  badge       AchievementBadge @relation(fields: [badgeId], references: [id], onDelete: Cascade)
  awardedAt   DateTime         @default(now())
  notes       String?

  @@unique([studentId, badgeId])
}
```

#### `ai_lesson_plans` & `ai_recommendations`
```prisma
model AiLessonPlan {
  id                 String           @id @default(uuid())
  studentId          String
  student            Student          @relation(fields: [studentId], references: [id], onDelete: Cascade)
  topicId            String
  topic              CurriculumTopic  @relation(fields: [topicId], references: [id], onDelete: Cascade)
  lessonOutlineJson  String           // Step by step breakdown
  practiceQuestions  String           // 5 practice questions calibrated to student level
  homeworkSuggestions String          // Recommended exercises
  status             String           @default("DRAFT") // DRAFT, APPROVED, MODIFIED
  createdAt          DateTime         @default(now())

  @@index([studentId, topicId])
}

model AiRecommendation {
  id                 String           @id @default(uuid())
  studentId          String
  student            Student          @relation(fields: [studentId], references: [id], onDelete: Cascade)
  recommendedTopicId String
  recommendedTopic   CurriculumTopic  @relation(fields: [recommendedTopicId], references: [id], onDelete: Cascade)
  reason             String
  priorityScore      Int              @default(1)
  status             String           @default("PENDING") // PENDING, ACCEPTED, DISMISSED
  createdAt          DateTime         @default(now())

  @@index([studentId, status])
}
```

#### `notifications` & `announcements`
```prisma
model Notification {
  id        String           @id @default(uuid())
  userId    String
  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      NotificationType
  title     String
  message   String
  linkUrl   String?
  isRead    Boolean          @default(false)
  createdAt DateTime         @default(now())

  @@index([userId, isRead])
}

model Announcement {
  id             String    @id @default(uuid())
  title          String
  content        String
  priority       String    @default("NORMAL") // NORMAL, URGENT
  targetRole     String    @default("ALL")    // ALL, CLUB_HEAD, VOLUNTEER
  authorUserId   String
  authorUser     User      @relation(fields: [authorUserId], references: [id])
  createdAt      DateTime  @default(now())
  expiresAt      DateTime?
}
```

---

## 3. Data Integrity & Migration Strategy

1. **Foreign Key Cascades**:
   - Critical dependencies (e.g., student preferences, progress records) are set to `Cascade` when a student is purged.
   - Core historical audit logs (e.g., past session reports, submitted tests) preserve relationships using soft-delete flags on primary entities (`status = ARCHIVED`).
2. **Deterministic Seed Scenario (Rahul Continuity Verification)**:
   - User `head@huhc.org` (Role: `CLUB_HEAD`).
   - User `monday.vol@huhc.org` (Role: `VOLUNTEER`).
   - User `tuesday.vol@huhc.org` (Role: `VOLUNTEER`).
   - Volunteer Group "Monday Math Achievers" (Leader: `monday.vol`).
   - Volunteer Group "Tuesday Science & Math Explorers" (Leader: `tuesday.vol`).
   - Student "Rahul Kumar" (Class 4, CBSE, School: Primary Model School).
   - Pre-loaded session where Monday volunteer records Addition = MASTERED, Subtraction = STRUGGLING, assigning homework Ex 3.2.
   - Tuesday volunteer sees this immediately in "What Should I Teach Today?".
