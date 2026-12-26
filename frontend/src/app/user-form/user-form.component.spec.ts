import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { UserFormComponent } from './user-form.component';
import { UserService } from '../services/user.service';

describe('UserFormComponent', () => {
  let fixture: ComponentFixture<UserFormComponent>;
  let userService: jasmine.SpyObj<UserService>;

  const ana = { name: 'Ana Gómez', email: 'ana@example.com', age: 31, address: 'Calle 5, Tuluá' };

  beforeEach(async () => {
    userService = jasmine.createSpyObj<UserService>('UserService', ['getUser', 'addUser', 'updateUser']);

    await TestBed.configureTestingModule({
      imports: [UserFormComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: UserService, useValue: userService }]
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormComponent);
  });

  it('no envía un formulario incompleto', () => {
    fixture.detectChanges();
    fixture.componentInstance.submit();

    expect(userService.addUser).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.touched).toBeTrue();
  });

  it('crea el usuario y vuelve a la lista', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    userService.addUser.and.returnValue(of({ _id: '1', ...ana }));
    fixture.detectChanges();

    fixture.componentInstance.form.setValue(ana);
    fixture.componentInstance.submit();

    expect(userService.addUser).toHaveBeenCalledWith(ana);
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('carga los datos del usuario al editar', () => {
    userService.getUser.and.returnValue(of({ _id: '7', ...ana }));
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();

    expect(userService.getUser).toHaveBeenCalledWith('7');
    expect(fixture.componentInstance.form.getRawValue().name).toBe('Ana Gómez');
  });
});
