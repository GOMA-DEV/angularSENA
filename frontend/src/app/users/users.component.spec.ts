import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { UsersComponent } from './users.component';
import { UserService } from '../services/user.service';
import User from '../types/user';

describe('UsersComponent', () => {
  let fixture: ComponentFixture<UsersComponent>;

  const users: User[] = [
    { _id: '1', name: 'Laura Martínez', email: 'laura@example.com', age: 29, address: 'Calle 10, Tuluá' },
    { _id: '2', name: 'Carlos Rojas', email: 'carlos@example.com', age: 41, address: 'Carrera 25, Cali' }
  ];

  beforeEach(async () => {
    const userService = jasmine.createSpyObj<UserService>('UserService', ['getUsers', 'getHealth', 'deleteUser']);
    userService.getUsers.and.returnValue(of(users));
    userService.getHealth.and.returnValue(of({ ok: true, storage: 'memory' as const }));

    await TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: UserService, useValue: userService }]
    }).compileComponents();

    fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();
  });

  it('muestra un usuario por fila', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
  });

  it('filtra por nombre o correo', () => {
    fixture.componentInstance.query.set('carlos');
    fixture.detectChanges();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Carlos Rojas');
  });

  it('avisa cuando la API está en modo demostración', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Modo demostración');
  });
});
