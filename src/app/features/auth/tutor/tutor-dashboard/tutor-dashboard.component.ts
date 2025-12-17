// src/app/features/tutor/tutor-dashboard/tutor-dashboard.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { DataService } from '@core/services/data.service';
import { Student, Tutor, StudentStatus, ProjectData } from '@core/models/user.model';

@Component({
  selector: 'app-tutor-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tutor-dashboard.component.html',
  styleUrls: ['./tutor-dashboard.component.css']
})
export class TutorDashboardComponent implements OnInit {

  tutor: Tutor | null = null;
  students: Student[] = [];
  loading = false;

  // ================= SECCIONES =================
  currentSection: 'students' | 'project' = 'students';

  // ================= FILTROS =================
  searchTerm = '';
  careerFilter = '';

  // ================= MODAL CALIFICACIÓN =================
  showGradeModal = false;
  selectedStudent: Student | null = null;
  gradeInput: number | null = null;

  // ================= DATOS DEL PROYECTO =================
  editProjectMode = false;
  projectData: ProjectData = {};
  originalProjectData: ProjectData = {};

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  // ================= INIT =================
  ngOnInit(): void {
    this.loadDashboard();
    this.loadProjectData();
  }

  // ================= NAVEGACIÓN =================
  showSection(section: 'students' | 'project'): void {
    this.currentSection = section;
    this.editProjectMode = false;
  }

  // ================= CARGAR ESTUDIANTES =================
  loadDashboard(): void {
    this.tutor = this.authService.getCurrentUser() as Tutor;
    if (!this.tutor) {
      console.warn('⚠️ No hay tutor en sesión');
      return;
    }

    this.loading = true;

    this.dataService.getStudents().subscribe({
      next: (allStudents) => {
        // Filtra solo los estudiantes a cargo del tutor actual
        this.students = allStudents.filter(
          s => s.tutorId === this.tutor?.id || s.tutor === this.tutor?.email
        );
        this.loading = false;
        console.log('✅ Estudiantes cargados:', this.students.length);
      },
      error: (err) => {
        console.error('❌ Error al cargar estudiantes:', err);
        this.loading = false;
      }
    });
  }

  // ================= CONTADORES =================
  getApprovedCount(): number {
    return this.students.filter(s => s.status === StudentStatus.APPROVED).length;
  }

  getPendingCount(): number {
    return this.students.filter(s => s.status === StudentStatus.PENDING || !s.status).length;
  }

  getFailedCount(): number {
    return this.students.filter(s => s.status === StudentStatus.FAILED || s.status === StudentStatus.REJECTED).length;
  }

  // ================= MODAL CALIFICACIÓN =================
  openGradeModal(student: Student): void {
    this.selectedStudent = student;
    this.gradeInput = student.gradeTutor ?? null;
    this.showGradeModal = true;
    console.log('📝 Abriendo modal para calificar:', student);
  }

  closeGradeModal(): void {
    this.showGradeModal = false;
    this.selectedStudent = null;
    this.gradeInput = null;
  }

  validateGrade(): void {
    if (this.gradeInput !== null && this.gradeInput !== undefined) {
      if (this.gradeInput < 0) this.gradeInput = 0;
      if (this.gradeInput > 100) this.gradeInput = 100;
    }
  }

  saveGrade(): void {
    if (!this.selectedStudent || this.gradeInput === null || this.gradeInput === undefined) {
      alert('⚠️ Por favor ingresa una calificación válida');
      return;
    }

    if (this.gradeInput < 0 || this.gradeInput > 100) {
      alert('⚠️ La calificación debe estar entre 0 y 100');
      return;
    }

    const updatedStudent: Student = {
      ...this.selectedStudent,
      gradeTutor: this.gradeInput
    };

    // Calcular nota final si también existe la nota del coordinador
    if (updatedStudent.gradeCoordinator !== null && updatedStudent.gradeCoordinator !== undefined) {
      updatedStudent.finalGrade = (updatedStudent.gradeTutor! + updatedStudent.gradeCoordinator) / 2;
      
      // Actualizar estado según la nota final
      if (updatedStudent.finalGrade >= 70) {
        updatedStudent.status = StudentStatus.APPROVED;
      } else {
        updatedStudent.status = StudentStatus.FAILED;
      }
    }

    this.dataService.updateStudent(updatedStudent).subscribe({
      next: () => {
        console.log('✅ Calificación guardada:', updatedStudent);
        this.updateStudentInList(updatedStudent);
        this.closeGradeModal();
        alert(`✅ Calificación guardada correctamente\n\nEstudiante: ${updatedStudent.firstName} ${updatedStudent.lastName}\nNota: ${this.gradeInput}`);
      },
      error: (err) => {
        console.error('❌ Error al guardar calificación:', err);
        alert('❌ Error al guardar la calificación. Por favor intenta nuevamente.');
      }
    });
  }

  private updateStudentInList(updatedStudent: Student): void {
    const index = this.students.findIndex(s => s.id === updatedStudent.id);
    if (index !== -1) {
      this.students[index] = updatedStudent;
    }
  }

  // ================= ESTADO =================
  getStatusClass(status?: StudentStatus): string {
    switch (status) {
      case StudentStatus.APPROVED:
        return 'status-approved';
      case StudentStatus.FAILED:
      case StudentStatus.REJECTED:
        return 'status-failed';
      case StudentStatus.PENDING:
      default:
        return 'status-pending';
    }
  }

  getStatusLabel(status?: StudentStatus): string {
    switch (status) {
      case StudentStatus.APPROVED:
        return 'Aprobado';
      case StudentStatus.FAILED:
        return 'Reprobado';
      case StudentStatus.REJECTED:
        return 'Rechazado';
      case StudentStatus.PENDING:
      default:
        return 'Pendiente';
    }
  }

  // ================= PROYECTO - CARGAR DATOS =================
  loadProjectData(): void {
    if (!this.tutor) return;

    // Cargar datos del proyecto desde localStorage o API
    const savedData = localStorage.getItem(`project_tutor_${this.tutor.id}`);
    
    if (savedData) {
      try {
        this.projectData = JSON.parse(savedData);
        this.originalProjectData = { ...this.projectData };
        console.log('✅ Datos del proyecto cargados:', this.projectData);
      } catch (error) {
        console.error('❌ Error al parsear datos del proyecto:', error);
        this.initializeProjectData();
      }
    } else {
      this.initializeProjectData();
    }
  }

  private initializeProjectData(): void {
    if (!this.tutor) return;
    
    // Inicializar con datos del tutor si existen
    this.projectData = {
      companyName: this.tutor.company,
      businessTutor: `${this.tutor.firstName} ${this.tutor.lastName}`,
      email: this.tutor.email,
      phone: this.tutor.phone
    };
    this.originalProjectData = { ...this.projectData };
    console.log('ℹ️ Datos del proyecto inicializados con datos del tutor');
  }

  // ================= PROYECTO - EDITAR =================
  enableEditProject(): void {
    this.editProjectMode = true;
    this.originalProjectData = { ...this.projectData };
  }

  cancelEditProject(): void {
    this.editProjectMode = false;
    this.projectData = { ...this.originalProjectData };
  }

  saveProjectInfo(): void {
    if (!this.validateProjectData()) {
      alert('⚠️ Por favor completa todos los campos requeridos');
      return;
    }

    // Guardar en localStorage
    if (this.tutor) {
      try {
        localStorage.setItem(`project_tutor_${this.tutor.id}`, JSON.stringify(this.projectData));
        console.log('✅ Datos del proyecto guardados:', this.projectData);
        
        this.editProjectMode = false;
        this.originalProjectData = { ...this.projectData };

        alert(
          '✅ Información del proyecto guardada correctamente\n\n' +
          `Proyecto: ${this.projectData.projectName}\n` +
          `Empresa: ${this.projectData.companyName}\n` +
          `Período: ${this.projectData.startDate} - ${this.projectData.endDate}`
        );
      } catch (error) {
        console.error('❌ Error al guardar datos del proyecto:', error);
        alert('❌ Error al guardar la información. Por favor intenta nuevamente.');
      }
    }
  }

  private validateProjectData(): boolean {
    const requiredFields: (keyof ProjectData)[] = [
      'projectName',
      'startDate',
      'endDate',
      'companyName',
      'legalRepresentative',
      'representativePosition',
      'businessTutor',
      'address',
      'phone',
      'email',
      'province',
      'canton',
      'parish'
    ];

    return requiredFields.every(field => {
      const value = this.projectData[field];
      return value !== null && value !== undefined && String(value).trim() !== '';
    });
  }

  // ================= LOGOUT =================
  logout(): void {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }

  // ================= UTILIDADES =================
  get filteredStudents(): Student[] {
    return this.students.filter(s => {
      const matchesSearch = !this.searchTerm ||
        s.firstName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        s.lastName?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCareer = !this.careerFilter ||
        s.career?.toLowerCase().includes(this.careerFilter.toLowerCase());

      return matchesSearch && matchesCareer;
    });
  }

  // ================= DEBUGGING =================
  debugTutorData(): void {
    console.group('🔍 Estado del Tutor Dashboard');
    console.log('👤 Tutor:', this.tutor);
    console.log('👥 Estudiantes:', this.students);
    console.log('📊 Estadísticas:', {
      total: this.students.length,
      aprobados: this.getApprovedCount(),
      pendientes: this.getPendingCount(),
      reprobados: this.getFailedCount()
    });
    console.log('📋 Datos del Proyecto:', this.projectData);
    console.log('🔧 Estado:', {
      seccionActual: this.currentSection,
      modoEdicion: this.editProjectMode,
      modalAbierto: this.showGradeModal
    });
    console.groupEnd();
  }
}