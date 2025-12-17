// src/app/features/student/student-dashboard/student-dashboard.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Student, StudentStatus } from '@core/models/user.model';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css']
})
export class StudentDashboardComponent implements OnInit {

  student: Student | null = null;
  currentSection: 'profile' | 'internship' | 'vinculation' = 'profile';
  editMode = false;

  formData: Partial<Student> = {};

  // Exponer enum al template
  StudentStatus = StudentStatus;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.loadStudent();
  }

  loadStudent() {
    this.student = this.authService.getCurrentUser() as Student;
    if (this.student) {
      this.formData = { ...this.student };
    }
  }

  showSection(section: 'profile' | 'internship' | 'vinculation') {
    this.currentSection = section;
    this.editMode = false; // Resetear modo edición al cambiar de sección
  }

  enableEdit() {
    this.editMode = true;
  }

  cancelEdit() {
    this.editMode = false;
    this.formData = { ...this.student };
  }

  saveProfile() {
    if (!this.student || !this.isFormValid()) {
      alert('⚠️ Por favor completa correctamente los campos requeridos:\n\n• Nombres (obligatorio)\n• Apellidos (obligatorio)\n• Teléfono (10 dígitos si está presente)');
      return;
    }

    // Actualizar datos del estudiante con los campos editables
    const updatedStudent: Student = {
      ...this.student,
      // Datos Personales (editables)
      firstName: this.formData.firstName || this.student.firstName,
      lastName: this.formData.lastName || this.student.lastName,
      phone: this.formData.phone || this.student.phone,
      bloodType: this.formData.bloodType || this.student.bloodType,
      address: this.formData.address || this.student.address,
      
      // Datos Académicos (editables)
      careerLevel: this.formData.careerLevel || this.student.careerLevel,
      
      // Mantener datos no editables
      email: this.student.email, // No editable
      career: this.student.career, // No editable (asignado por admin)
      period: this.student.period, // No editable (asignado por admin)
    };

    this.student = updatedStudent;
    this.editMode = false;

    // === SINCRONIZACIÓN: Actualizar en todos los lugares ===
    this.updateUserEverywhere(updatedStudent);

    // Mostrar mensaje de éxito
    this.showSuccessMessage();
  }

  /**
   * Actualiza el usuario en localStorage y sesión
   * para que se refleje en el dashboard del estudiante y del admin
   */
  private updateUserEverywhere(updatedStudent: Student): void {
    try {
      // 1. Actualizar en la lista de usuarios (para el admin)
      const users = this.authService.getUsers();
      const userIndex = users.findIndex(u => u.id === updatedStudent.id);
      
      if (userIndex !== -1) {
        users[userIndex] = updatedStudent;
        localStorage.setItem('users', JSON.stringify(users));
        console.log('✅ Usuario actualizado en la lista de usuarios (Admin puede verlo)');
      }

      // 2. Actualizar el usuario en sesión (para el estudiante)
      localStorage.setItem('user', JSON.stringify(updatedStudent));
      console.log('✅ Usuario actualizado en sesión (Estudiante puede verlo)');

      // 3. Actualizar la referencia local del componente
      this.student = updatedStudent;
      this.formData = { ...updatedStudent };
      console.log('✅ Referencias locales actualizadas');

      // 4. Log de sincronización exitosa
      console.log('📊 Datos sincronizados:', {
        id: updatedStudent.id,
        nombre: `${updatedStudent.firstName} ${updatedStudent.lastName}`,
        telefono: updatedStudent.phone,
        tipoSangre: updatedStudent.bloodType,
        direccion: updatedStudent.address,
        nivelCarrera: updatedStudent.careerLevel,
        visiblePara: ['Estudiante', 'Administrador', 'Coordinadores']
      });

    } catch (error) {
      console.error('❌ Error al actualizar usuario:', error);
      alert('❌ Error al guardar los cambios.\n\nPor favor intenta nuevamente o contacta al administrador.');
    }
  }

  // ================= ESTADO =================
  getStatusClass(status: StudentStatus | undefined): string {
    switch (status) {
      case StudentStatus.APPROVED: 
        return 'aprobado';
      case StudentStatus.FAILED: 
        return 'reprobado';
      case StudentStatus.REJECTED: 
        return 'rechazado';
      case StudentStatus.PENDING:
      default: 
        return 'pendiente';
    }
  }

  getStatusLabel(status: StudentStatus | undefined): string {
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

  // ================= VINCULACIÓN =================
  calculateProgress(hours: number | undefined): number {
    if (!hours) return 0;
    const totalHours = 120;
    return Math.min(Math.round((hours / totalHours) * 100), 100);
  }

  // ================= VALIDACIONES =================
  isFormValid(): boolean {
    // Validar campos requeridos
    const hasRequiredFields = !!(
      this.formData.firstName?.trim() && 
      this.formData.lastName?.trim()
    );

    // Validar formato de teléfono (opcional, solo si está presente)
    const isPhoneValid = !this.formData.phone || 
      /^[0-9]{10}$/.test(this.formData.phone.replace(/\D/g, ''));

    return hasRequiredFields && isPhoneValid;
  }

  // ================= UTILIDADES =================
  private showSuccessMessage(): void {
    alert(
      '✅ ¡Perfil actualizado correctamente!\n\n' +
      '📋 Cambios guardados:\n' +
      `• Nombre: ${this.student?.firstName} ${this.student?.lastName}\n` +
      `• Teléfono: ${this.student?.phone || 'No especificado'}\n` +
      `• Tipo de Sangre: ${this.student?.bloodType || 'No especificado'}\n` +
      `• Nivel de Carrera: ${this.student?.careerLevel ? this.student.careerLevel + '° Nivel' : 'No especificado'}\n\n` +
      '👁️ Estos cambios son visibles para:\n' +
      '   • Tu perfil de estudiante\n' +
      '   • El administrador del sistema\n' +
      '   • Los coordinadores académicos'
    );
    console.log('📝 Perfil actualizado exitosamente:', this.student);
  }

  // ================= LOGOUT =================
  logout(): void {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      this.authService.logout();
    }
  }

  // ================= GETTERS =================
  get hasGrades(): boolean {
    return !!(
      (this.student?.gradeCoordinator !== null && 
       this.student?.gradeCoordinator !== undefined) ||
      (this.student?.gradeTutor !== null && 
       this.student?.gradeTutor !== undefined)
    );
  }

  get isApproved(): boolean {
    return this.student?.status === StudentStatus.APPROVED;
  }

  get isPending(): boolean {
    return this.student?.status === StudentStatus.PENDING || !this.student?.status;
  }

  get hasVinculationProject(): boolean {
    return !!(this.student?.vinculationProject);
  }

  get vinculationProgressPercentage(): number {
    return this.calculateProgress(this.student?.vinculationHours);
  }

  // ================= HELPERS =================
  get fullName(): string {
    return `${this.student?.firstName || ''} ${this.student?.lastName || ''}`.trim();
  }

  get initials(): string {
    const first = this.student?.firstName?.charAt(0) || '';
    const last = this.student?.lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase();
  }

  // ================= DEBUGGING =================
  /**
   * Método de utilidad para verificar el estado de sincronización
   * Puedes llamarlo desde la consola del navegador si necesitas debug
   */
  debugSyncStatus(): void {
    console.group('🔍 Estado de Sincronización');
    console.log('👤 Usuario en componente:', this.student);
    console.log('💾 Usuario en localStorage (user):', JSON.parse(localStorage.getItem('user') || 'null'));
    console.log('📋 Lista de usuarios (users):', JSON.parse(localStorage.getItem('users') || '[]'));
    console.groupEnd();
  }
}