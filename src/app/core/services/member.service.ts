import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Member, MemberRequest, MemberRole } from '../models/member.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private url = `${environment.apiUrl}/members`;

  constructor(private http: HttpClient) {}

  findAll(spokeId?: string, role?: MemberRole): Observable<Member[]> {
    let params = new HttpParams();
    if (spokeId) params = params.set('spokeId', spokeId);
    if (role)    params = params.set('role', role);
    return this.http.get<Member[]>(this.url, { params });
  }

  findById(id: string): Observable<Member> {
    return this.http.get<Member>(`${this.url}/${id}`);
  }

  create(request: MemberRequest): Observable<Member> {
    return this.http.post<Member>(this.url, request);
  }

  update(id: string, request: MemberRequest): Observable<Member> {
    return this.http.put<Member>(`${this.url}/${id}`, request);
  }

  deactivate(id: string): Observable<Member> {
    return this.http.patch<Member>(`${this.url}/${id}/deactivate`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
