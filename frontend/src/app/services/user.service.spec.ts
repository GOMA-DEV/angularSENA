import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('pide la lista de usuarios', () => {
    service.getUsers().subscribe((users) => expect(users.length).toBe(1));

    const request = http.expectOne('/api/users');
    expect(request.request.method).toBe('GET');
    request.flush([{ _id: '1', name: 'Laura Martínez', email: 'laura@example.com', age: 29, address: 'Calle 10, Tuluá' }]);
  });

  it('actualiza con PUT y codifica el id en la ruta', () => {
    service.updateUser('a/b', { name: 'Laura Martínez', email: 'laura@example.com', age: 30, address: 'Calle 10, Tuluá' }).subscribe();

    const request = http.expectOne('/api/users/a%2Fb');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.age).toBe(30);
    request.flush({});
  });

  it('elimina con DELETE', () => {
    service.deleteUser('1').subscribe();

    const request = http.expectOne('/api/users/1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
