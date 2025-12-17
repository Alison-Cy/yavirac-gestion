import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Student, StudentStatus } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private students: Student[] = [];

  constructor() {
    const stored = localStorage.getItem('students');
    this.students = stored ? JSON.parse(stored) : [];
  }

  // ================= GET =================
  getStudents(): Observable<Student[]> {
    return of(this.students).pipe(delay(300));
  }

  // ================= ADD =================
  addStudent(student: Student): Observable<Student> {
    this.students.push(student);
    this.save();
    return of(student).pipe(delay(300));
  }

  // ================= UPDATE =================
  updateStudent(student: Student): Observable<Student> {
    const index = this.students.findIndex(s => s.id === student.id);

    if (index === -1) {
      return throwError(() => new Error('Estudiante no encontrado'));
    }

    // ===== CALCULAR ESTADO DE PRÁCTICAS =====
    if (student.gradeTutor !== undefined && student.gradeCoordinator !== undefined) {
      const final = (student.gradeTutor + (student.gradeCoordinator || 0)) / 2;
      student.finalGrade = final;
      student.status = final >= 70 ? StudentStatus.APPROVED : StudentStatus.FAILED;
    } else {
      student.finalGrade = student.finalGrade || 0;
      student.status = StudentStatus.PENDING;
    }

    // ===== CALCULAR HORAS DE VINCULACIÓN =====
    if (student.vinculationEvidence && Array.isArray(student.vinculationEvidence)) {
      // Ejemplo: cada evidencia = 5 horas
      student.vinculationHours = student.vinculationEvidence.length * 5;
    }

    this.students[index] = student;
    this.save();

    return of(student).pipe(delay(300));
  }

  // ================= APROBAR / RECHAZAR VINCULACIÓN =================
  setVinculationStatus(studentId: number, status: StudentStatus): Observable<Student> {
    const student = this.students.find(s => s.id === studentId);
    if (!student) return throwError(() => new Error('Estudiante no encontrado'));

    student.vinculationStatus = status;
    this.save();

    return of(student).pipe(delay(300));
  }

  // ================= HELPER =================
  private save() {
    localStorage.setItem('students', JSON.stringify(this.students));
  }
}