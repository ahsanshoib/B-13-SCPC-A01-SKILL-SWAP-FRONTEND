export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  bio?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
}

export interface Skill {
  id: string;
  name: string;
  description?: string | null;
  category?: string | null;
}
export interface UserSkill {
  id: string;
  userId: string;
  skillId: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  description?: string | null;
  imageUrl?: string | null;
  skill: Skill;
  user?: { id: string; name: string; avatarUrl?: string | null; location?: string | null; bio?: string | null };
}

export interface LearningGoal {
  id: string;
  userId: string;
  skillId: string;
  desiredLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  description?: string | null;
  skill: Skill;
}

export interface SwapRequest {
  id: string;
  requesterId: string;
  receiverId: string;
  offeredSkillId: string;
  requestedSkillId: string;
  message?: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  offeredSkill: Skill;
  requestedSkill: Skill;
  createdAt: string;
}

export interface SwapSession {
  id: string;
  swapRequestId: string;
  skillId: string;
  scheduledAt: string;
  durationMins?: number | null;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  meetingLink?: string | null;
  notes?: string | null;
  skill: Skill;
  swapRequest: SwapRequest;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewedUserId: string;
  sessionId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}