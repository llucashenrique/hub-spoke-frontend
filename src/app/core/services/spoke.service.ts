import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Spoke, SpokeRequest, SpokeStatus } from '../models/spoke.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SpokeService {
  private url = `${environment.apiUrl}/spokes`;

  constructor(private http: HttpClient) {}

  findAll(status?: SpokeStatus): Observable<Spoke[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<Spoke[]>(this.url, { params });
  }

  findById(id: string): Observable<Spoke> {
    return this.http.get<Spoke>(`${this.url}/${id}`);
  }

  create(request: SpokeRequest): Observable<Spoke> {
    return this.http.post<Spoke>(this.url, request);
  }

  update(id: string, request: SpokeRequest): Observable<Spoke> {
    return this.http.put<Spoke>(`${this.url}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
