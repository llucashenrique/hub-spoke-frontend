export type Discipline = 'ESTRATEGIA' | 'PESSOAS' | 'GOVERNANCA' | 'TECNOLOGIA' | 'ARQUITETURA';

export interface CriteriaResponse {
  id: string;
  level: number;
  label: string;
  description: string;
}

export interface CriteriaRequest {
  level: number;
  label: string;
  description: string;
}

export interface Cluster {
  id: string;
  name: string;
  discipline: Discipline;
  dimension: string;
  definition: string;
  active: boolean;
  criteria: CriteriaResponse[];
}

export interface ClusterRequest {
  name: string;
  discipline: Discipline;
  dimension: string;
  definition: string;
  criteria: CriteriaRequest[];
}

export interface SpokeClusterResponse {
  id: string;
  spokeId: string;
  spokeName: string;
  clusterId: string;
  clusterName: string;
  discipline: Discipline;
  dimension: string;
  currentLevel: number;
  currentLevelLabel: string;
  targetLevel: number;
  targetLevelLabel: string;
  assessedAt: string;
  assessedBy: string;
  observations: string;
}

export interface SpokeClusterRequest {
  spokeId: string;
  clusterId: string;
  currentLevel: number;
  targetLevel: number;
  assessedAt: string;
  assessedBy: string;
  observations?: string;
}

export const LEVEL_LABELS = [
  { value: 0, label: 'Não definido' },
  { value: 1, label: 'Limitado' },
  { value: 2, label: 'Em desenvolvimento' },
  { value: 3, label: 'Definido' },
  { value: 4, label: 'Avançado' },
  { value: 5, label: 'Liderança' }
];
