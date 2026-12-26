import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import User from '../types/user';
import { UserService } from '../services/user.service';

// Diálogo de confirmación antes de eliminar
@Component({
  selector: 'app-confirm-delete',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule],
  template:
    '<h2 mat-dialog-title>Eliminar usuario</h2>' +
    '<mat-dialog-content>¿Seguro que quieres eliminar a <strong>{{ data.name }}</strong>? Esta acción no se puede deshacer.</mat-dialog-content>' +
    '<mat-dialog-actions align="end">' +
    '<button mat-button mat-dialog-close>Cancelar</button>' +
    '<button mat-flat-button class="danger-button" [mat-dialog-close]="true">Eliminar</button>' +
    '</mat-dialog-actions>'
})
export class ConfirmDeleteComponent {
  data: User = inject(MAT_DIALOG_DATA);
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal('');
  storage = signal('');
  query = signal('');

  filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) return this.users();
    return this.users().filter(
      (user) => user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    this.userService.getHealth().subscribe({
      next: (health) => this.storage.set(health.storage),
      error: () => this.storage.set('')
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los usuarios. Verifica que la API esté en línea y vuelve a intentarlo.');
        this.loading.set(false);
      }
    });
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  confirmDelete(user: User): void {
    this.dialog
      .open(ConfirmDeleteComponent, { data: user, autoFocus: 'dialog' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed && user._id) this.remove(user._id);
      });
  }

  private remove(id: string): void {
    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.users.update((list) => list.filter((user) => user._id !== id));
        this.snackBar.open('Usuario eliminado', 'Cerrar', { duration: 3000 });
      },
      error: () => this.snackBar.open('No se pudo eliminar el usuario', 'Cerrar', { duration: 4000 })
    });
  }
}
