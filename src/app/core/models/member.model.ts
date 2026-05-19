export type MemberRole = 'DATA_ENGINEER' | 'DATA_ANALYST' | 'DATA_SCIENTIST' | 'DATA_ARCHITECT';
export type Seniority  = 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';

export interface Member {
  id: string;
  spokeId: string;
  spokeName: string;
  name: string;
  email: string;
  role: MemberRole;
  seniority: Seniority;
  active: boolean;
  joinedAt: string;
}

export interface MemberRequest {
  spokeId: string;
  name: string;
  email: string;
  role: MemberRole;
  seniority: Seniority;
  joinedAt?: string;
}
