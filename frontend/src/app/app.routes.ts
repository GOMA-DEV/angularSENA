import { Routes } from '@angular/router';
import { UsersComponent } from './users/users.component';
import { UserFormComponent } from './user-form/user-form.component';

export const routes: Routes = [
  { path: '', component: UsersComponent, title: 'Usuarios | Gestión de usuarios' },
  { path: 'usuarios/nuevo', component: UserFormComponent, title: 'Nuevo usuario | Gestión de usuarios' },
  { path: 'usuarios/:id/editar', component: UserFormComponent, title: 'Editar usuario | Gestión de usuarios' },
  { path: '**', redirectTo: '' }
];
