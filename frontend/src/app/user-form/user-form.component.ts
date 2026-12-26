import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import User from '../types/user';
import { UserService } from '../services/user.service';

type Field = 'name' | 'email' | 'age' | 'address';

// La misma regla de correo que usa la API
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSnackBarModule
  ],
  templateUrl: './user-form.component.html'
})
export class UserFormComponent implements OnInit {
  // Llega desde la ruta /usuarios/:id/editar gracias a withComponentInputBinding()
  id = input<string>();

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loading = signal(false);
  saving = signal(false);
  serverError = signal('');

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.pattern(EMAIL_PATTERN), Validators.maxLength(120)]],
    age: [null as number | null, [Validators.required, Validators.min(0), Validators.max(120), Validators.pattern(/^\d+$/)]],
    address: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(160)]]
  });

  get isEdit(): boolean {
    return Boolean(this.id());
  }

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;

    this.loading.set(true);
    this.userService.getUser(id).subscribe({
      next: (user) => {
        this.form.patchValue({ name: user.name, email: user.email, age: user.age, address: user.address });
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('No se encontró el usuario', 'Cerrar', { duration: 4000 });
        this.router.navigate(['/']);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.serverError.set('');

    const value = this.form.getRawValue();
    const user: User = { name: value.name, email: value.email, age: Number(value.age), address: value.address };
    const id = this.id();
    const request = id ? this.userService.updateUser(id, user) : this.userService.addUser(user);

    request.subscribe({
      next: () => {
        this.snackBar.open(id ? 'Cambios guardados' : 'Usuario creado', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/']);
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        const body = error.error && typeof error.error === 'object' ? error.error : {};
        this.showFieldErrors(body.errors || {});
        this.serverError.set(body.message || 'No se pudo guardar. Revisa tu conexión y vuelve a intentarlo.');
      }
    });
  }

  // Muestra junto a cada campo los errores de validación que devuelve la API
  private showFieldErrors(errors: Record<string, string>): void {
    for (const field of Object.keys(errors) as Field[]) {
      const control = this.form.controls[field];
      if (!control) continue;
      control.setErrors({ server: errors[field] });
      control.markAsTouched();
    }
  }

  errorFor(field: Field): string {
    const errors = this.form.controls[field].errors;
    if (!errors) return '';
    if (errors['server']) return errors['server'];
    if (errors['required']) return 'Este campo es obligatorio.';
    if (field === 'email') return 'Escribe un correo válido.';
    if (field === 'age') return 'Escribe una edad entre 0 y 120, sin decimales.';
    if (field === 'name') return 'Usa entre 2 y 80 caracteres.';
    return 'Usa entre 3 y 160 caracteres.';
  }
}
