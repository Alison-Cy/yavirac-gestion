import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '../models/role.enum';
import {
  Admin,
  Coordinator,
  Tutor,
  Student,
  UserRole
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private currentUser:
    | Admin
    | Coordinator
    | Tutor
    | Student
    | null = null;

  constructor(private router: Router) {}

  // 🔐 LOGIN
 login(email: string, password: string, role: string): boolean {
  const users = this.getUsers();

  const user = users.find(
    u => u.email === email && u.password === password && u.role === role
  );

  if (!user) {
    return false;
  }

  localStorage.setItem('user', JSON.stringify(user));
  this.currentUser = user;

  this.redirectByRole(user.role);
  return true;
}

  // 📝 REGISTER
  register(userData: any): boolean {
    const users = this.getUsers();

    const newUser = {
      id: Date.now(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: userData.password,

      // 🔥 ASIGNACIÓN DE ROL
      role: userData.role as UserRole,

      status: 'PENDING'
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    return true;
  }

  // 📦 USERS
  getUsers(): any[] {
    const data = localStorage.getItem('users');
    return data ? JSON.parse(data) : [];
  }

  // 👤 CURRENT USER
  getCurrentUser():
    | Admin
    | Coordinator
    | Tutor
    | Student
    | null {
    if (this.currentUser) {
      return this.currentUser;
    }

    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // 🚪 LOGOUT
  logout(): void {
    localStorage.clear();
    this.currentUser = null;
    this.router.navigate(['/login']);
  }

  // 🔎 AUTH
  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }

  getUserRole(): UserRole | null {
    const user = this.getCurrentUser();
    return user ? user.role : null;
  }

  // 🚀 REDIRECCIÓN POR ROL
  private redirectByRole(role: UserRole): void {
    switch (role) {
      case Role.ADMIN:
        this.router.navigate(['/admin']);
        break;
      case Role.COORDINATOR:
        this.router.navigate(['/coordinator']);
        break;
      case Role.TUTOR:
        this.router.navigate(['/tutor']);
        break;
      case Role.STUDENT:
        this.router.navigate(['/student']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
