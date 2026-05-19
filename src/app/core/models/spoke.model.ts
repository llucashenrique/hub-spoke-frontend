export type SpokeStatus = 'ACTIVE' | 'INACTIVE' | 'ONBOARDING';

export interface SpokeLeader {
  id: string;
  name: string;
  email: string;
}

export interface Spoke {
  id: string;
  name: string;
  description: string;
  area: string;
  status: SpokeStatus;
  memberCount: number;
  leaders: SpokeLeader[];
  createdAt: string;
  updatedAt: string;
}

export interface SpokeRequest {
  name: string;
  description?: string;
  area: string;
  status: SpokeStatus;
}
