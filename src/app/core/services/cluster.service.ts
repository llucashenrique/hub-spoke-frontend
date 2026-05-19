import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cluster, ClusterRequest, Discipline, SpokeClusterRequest, SpokeClusterResponse } from '../models/cluster.model';
import { environment } from '../../../environments/environment';

export interface SpokeSummary {
  spokeId: string;
  spokeName: string;
  avgCurrentLevel: number;
  avgTargetLevel: number;
  assessedClusters: number;
  totalClusters: number;
}

@Injectable({ providedIn: 'root' })
export class ClusterService {
  private url       = `${environment.apiUrl}/clusters`;
  private assessUrl = `${environment.apiUrl}/assessments`;

  constructor(private http: HttpClient) {}

  findAll(discipline?: Discipline): Observable<Cluster[]> {
    let params = new HttpParams();
    if (discipline) params = params.set('discipline', discipline);
    return this.http.get<Cluster[]>(this.url, { params });
  }

  create(req: ClusterRequest): Observable<Cluster> {
    return this.http.post<Cluster>(this.url, req);
  }

  update(id: string, req: ClusterRequest): Observable<Cluster> {
    return this.http.put<Cluster>(`${this.url}/${id}`, req);
  }

  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  assess(req: SpokeClusterRequest): Observable<SpokeClusterResponse> {
    return this.http.post<SpokeClusterResponse>(this.assessUrl, req);
  }

  findBySpokeId(spokeId: string): Observable<SpokeClusterResponse[]> {
    return this.http.get<SpokeClusterResponse[]>(`${this.assessUrl}/spoke/${spokeId}`);
  }

  getSummary(): Observable<SpokeSummary[]> {
    return this.http.get<SpokeSummary[]>(`${this.assessUrl}/summary`);
  }

  findHistory(spokeId: string, clusterId: string): Observable<SpokeClusterResponse[]> {
    return this.http.get<SpokeClusterResponse[]>(
      `${this.assessUrl}/history/spoke/${spokeId}/cluster/${clusterId}`
    );
  }
}
