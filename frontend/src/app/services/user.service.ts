import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import User from '../types/user';

// En desarrollo (ng serve, puerto 4200) la API corre en el puerto 3000.
// Publicada en Vercel, la API vive en la misma dirección, bajo /api.
const isLocalDev = typeof window !== 'undefined' && window.location.port === '4200';
export const API_URL = isLocalDev ? 'http://localhost:3000/api' : '/api';

export interface ApiHealth {
  ok: boolean;
  storage: 'memory' | 'mongodb';
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);

  getHealth(): Observable<ApiHealth> {
    return this.http.get<ApiHealth>(API_URL + '/health');
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(API_URL + '/users');
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(API_URL + '/users/' + encodeURIComponent(id));
  }

  addUser(user: User): Observable<User> {
    return this.http.post<User>(API_URL + '/users', user);
  }

  updateUser(id: string, user: User): Observable<User> {
    return this.http.put<User>(API_URL + '/users/' + encodeURIComponent(id), user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(API_URL + '/users/' + encodeURIComponent(id));
  }
}
