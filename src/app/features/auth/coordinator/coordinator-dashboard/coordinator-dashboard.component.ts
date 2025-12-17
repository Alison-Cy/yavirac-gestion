import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Student, Coordinator, StudentStatus } from '@core/models/user.model';

@Component({
  selector: 'app-coordinator-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './coordinator-dashboard.component.html',
  styleUrls: ['./coordinator-dashboard.component.css']
})
export class CoordinatorDashboardComponent implements OnInit {

  coordinator: Coordinator | null = null;
  students: Student[] = [];

  loading = false;
  showGradeModal = false;
  selectedStudent: Student | null = null;
  gradeInput = 0;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.loadCoordinator();
    this.loadStudents();
  }

  loadCoordinator() {
    this.coordinator = this.authService.getCurrentUser() as Coordinator;
  }

  loadStudents() {
    this.loading = true;
    const users = this.authService.getUsers();
    this.students = users.filter(u => u.role === 'STUDENT');

    // Calcular horas automáticamente
    this.students.forEach(s => {
      s.vinculationHours = this.calculateVinculationHours(s);
    });

    setTimeout(() => this.loading = false, 500);
  }

  // ================= VINCULACIÓN =================
  approveVinculation(student: Student) {
    student.vinculationStatus = StudentStatus.APPROVED;
    this.saveStudent(student);
  }

  rejectVinculation(student: Student) {
    student.vinculationStatus = StudentStatus.REJECTED;
    this.saveStudent(student);
  }

  calculateVinculationHours(student: Student): number {
    if (student.vinculationEvidence && Array.isArray(student.vinculationEvidence)) {
      return student.vinculationEvidence.length * 5;
    }
    return student.vinculationHours ?? 0;
  }

  saveStudent(student: Student) {
    const users = this.authService.getUsers();
    const index = users.findIndex(u => u.id === student.id);
    if (index !== -1) {
      users[index] = student;
      localStorage.setItem('users', JSON.stringify(users));
    }
    this.loadStudents();
  }

  // ================= CALIFICACIÓN =================
  openGradeModal(student: Student) {
    this.selectedStudent = student;
    this.gradeInput = student.gradeCoordinator ?? 0;
    this.showGradeModal = true;
  }

  closeGradeModal() {
    this.showGradeModal = false;
    this.selectedStudent = null;
    this.gradeInput = 0;
  }

  saveGrade() {
    if (!this.selectedStudent) return;
    this.selectedStudent.gradeCoordinator = this.gradeInput;
    this.updateFinalGrade(this.selectedStudent);
    this.saveStudent(this.selectedStudent);
    this.closeGradeModal();
  }

  updateFinalGrade(student: Student) {
    const grade1 = student.gradeCoordinator ?? 0;
    const grade2 = student.gradeTutor ?? 0;

    if (grade1 > 0 && grade2 > 0) {
      student.finalGrade = (grade1 + grade2) / 2;
      student.status = student.finalGrade >= 70 ? StudentStatus.APPROVED : StudentStatus.FAILED;
    } else {
      student.finalGrade = 0;
      student.status = StudentStatus.PENDING;
    }
  }

  // ================= ESTADÍSTICAS =================
  getApprovedCount(): number {
    return this.students.filter(s => s.status === StudentStatus.APPROVED).length;
  }

  getPendingCount(): number {
    return this.students.filter(s => s.status === StudentStatus.PENDING).length;
  }

  getFailedCount(): number {
    return this.students.filter(s => s.status === StudentStatus.FAILED).length;
  }

  getStatusClass(status: StudentStatus | undefined): string {
    switch (status) {
      case StudentStatus.APPROVED: return 'status-approved';
      case StudentStatus.FAILED: return 'status-failed';
      case StudentStatus.REJECTED: return 'status-failed';
      default: return 'status-pending';
    }
  }

  logout() {
    this.authService.logout();
  }
}