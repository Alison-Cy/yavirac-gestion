import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Student } from '@core/models/user.model';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements AfterViewInit {

  currentTab: 'dashboard' | 'students' | 'tutors' | 'coordinators' | 'profile' = 'dashboard';
  showProfileMenu = false;

  admin: any = JSON.parse(localStorage.getItem('user') || '{}');

  students: any[] = [];
  tutors: any[] = [];
  coordinators: any[] = [];

  careerFilter = '';
  periodFilter = '';

  showStudentModal = false;
  showTutorModal = false;
  showCoordinatorModal = false;
  showStudentDetailsModal = false;

  editingIndex: number | null = null;
  formData: any = {};
  selectedStudent: Student | null = null;

  // Referencias de gráficas para destruir y recrear
  private careerChart: Chart | null = null;
  private periodChart: Chart | null = null;

  constructor(private authService: AuthService) {
    this.loadUsers();
  }

  ngAfterViewInit() {
    this.renderCharts();
  }

  // ================= NAVEGACIÓN =================
  setTab(tab: any) {
    this.currentTab = tab;
    this.showProfileMenu = false;
    
    // Recargar usuarios al cambiar de tab para ver cambios en tiempo real
    if (tab === 'students' || tab === 'tutors' || tab === 'coordinators') {
      this.loadUsers();
      console.log('📋 Usuarios recargados - Tab:', tab);
    }
    
    // Refrescar gráficos al volver al dashboard
    if (tab === 'dashboard') {
      setTimeout(() => this.renderCharts(), 100);
    }
  }

  toggleProfileMenu() {
    this.showProfileMenu = !this.showProfileMenu;
  }

  logout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      this.authService.logout();
    }
  }

  // ================= PERFIL ADMIN =================
  saveProfile() {
    localStorage.setItem('user', JSON.stringify(this.admin));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const index = users.findIndex((u: any) => u.id === this.admin.id);
    if (index !== -1) {
      users[index] = this.admin;
      localStorage.setItem('users', JSON.stringify(users));
    }
    alert('✅ Perfil actualizado correctamente');
  }

  // ================= CARGAR USUARIOS =================
  loadUsers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    this.students = users.filter((u: any) => u.role === 'STUDENT');
    this.tutors = users.filter((u: any) => u.role === 'TUTOR');
    this.coordinators = users.filter((u: any) => u.role === 'COORDINATOR');
    
    console.log('👥 Usuarios cargados:', {
      estudiantes: this.students.length,
      tutores: this.tutors.length,
      coordinadores: this.coordinators.length
    });
  }

  // ================= FILTROS =================
  filteredStudents() {
    return this.students.filter(s => {
      const matchesCareer = !this.careerFilter || 
        s.career?.toLowerCase().includes(this.careerFilter.toLowerCase()) ||
        s.firstName?.toLowerCase().includes(this.careerFilter.toLowerCase()) ||
        s.lastName?.toLowerCase().includes(this.careerFilter.toLowerCase());
      
      const matchesPeriod = !this.periodFilter || 
        s.period?.toLowerCase().includes(this.periodFilter.toLowerCase());
      
      return matchesCareer && matchesPeriod;
    });
  }

  // ================= VER DETALLES DE ESTUDIANTE =================
  viewStudentDetails(student: Student) {
    this.selectedStudent = student;
    this.showStudentDetailsModal = true;
    console.log('👁️ Viendo detalles del estudiante:', student);
  }

  closeStudentDetails() {
    this.showStudentDetailsModal = false;
    this.selectedStudent = null;
  }

  editStudentFromDetails() {
    if (this.selectedStudent) {
      const index = this.students.findIndex(s => s.id === this.selectedStudent!.id);
      if (index !== -1) {
        this.editStudent(index);
        this.closeStudentDetails();
      }
    }
  }

  // ================= MODALES CREAR =================
  openCreateStudent() {
    this.formData = {};
    this.editingIndex = null;
    this.showStudentModal = true;
  }

  openCreateTutor() {
    this.formData = {};
    this.editingIndex = null;
    this.showTutorModal = true;
  }

  openCreateCoordinator() {
    this.formData = {};
    this.editingIndex = null;
    this.showCoordinatorModal = true;
  }

  // ================= MODALES EDITAR =================
  editStudent(i: number) {
    this.formData = { ...this.students[i] };
    this.editingIndex = i;
    this.showStudentModal = true;
  }

  editTutor(i: number) {
    this.formData = { ...this.tutors[i] };
    this.editingIndex = i;
    this.showTutorModal = true;
  }

  editCoordinator(i: number) {
    this.formData = { ...this.coordinators[i] };
    this.editingIndex = i;
    this.showCoordinatorModal = true;
  }

  // ================= GUARDAR =================
  saveStudent() {
    this.saveUser('STUDENT');
  }

  saveTutor() {
    this.saveUser('TUTOR');
  }

  saveCoordinator() {
    this.saveUser('COORDINATOR');
  }

  saveUser(role: string) {
    if (!this.validateFormData(role)) {
      alert('⚠️ Por favor completa todos los campos requeridos');
      return;
    }

    let users = JSON.parse(localStorage.getItem('users') || '[]');

    if (this.editingIndex !== null) {
      // Editar usuario existente
      users = users.map((u: any) => u.id === this.formData.id ? this.formData : u);
      console.log('✏️ Usuario editado:', this.formData);
    } else {
      // Crear nuevo usuario
      this.formData.id = Date.now();
      this.formData.role = role;
      this.formData.password = 'password123'; // Contraseña por defecto
      users.push(this.formData);
      console.log('➕ Nuevo usuario creado:', this.formData);
    }

    localStorage.setItem('users', JSON.stringify(users));
    this.closeModals();
    this.loadUsers();
    this.renderCharts();
    
    alert(`✅ ${role === 'STUDENT' ? 'Estudiante' : role === 'TUTOR' ? 'Tutor' : 'Coordinador'} guardado correctamente`);
  }

  // ================= VALIDACIONES =================
  validateFormData(role: string): boolean {
    const requiredFields = ['firstName', 'lastName', 'email'];
    
    if (role === 'STUDENT') {
      requiredFields.push('career', 'period');
    } else if (role === 'TUTOR') {
      requiredFields.push('company');
    }

    return requiredFields.every(field => this.formData[field]?.trim());
  }

  // ================= ELIMINAR =================
  deleteStudent(id: number) {
    if (confirm('¿Estás seguro de eliminar este estudiante?')) {
      this.deleteUser(id);
    }
  }

  deleteTutor(id: number) {
    if (confirm('¿Estás seguro de eliminar este tutor?')) {
      this.deleteUser(id);
    }
  }

  deleteCoordinator(id: number) {
    if (confirm('¿Estás seguro de eliminar este coordinador?')) {
      this.deleteUser(id);
    }
  }

  deleteUser(id: number) {
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    const userToDelete = users.find((u: any) => u.id === id);
    
    users = users.filter((u: any) => u.id !== id);
    localStorage.setItem('users', JSON.stringify(users));
    
    this.loadUsers();
    this.renderCharts();
    
    console.log('🗑️ Usuario eliminado:', userToDelete);
    alert('✅ Usuario eliminado correctamente');
  }

  // ================= CERRAR MODALES =================
  closeModals() {
    this.showStudentModal = false;
    this.showTutorModal = false;
    this.showCoordinatorModal = false;
    this.formData = {};
    this.editingIndex = null;
  }

  // ================= GRÁFICAS DASHBOARD =================
  renderCharts() {
    // Destruir gráficas anteriores si existen
    if (this.careerChart) {
      this.careerChart.destroy();
      this.careerChart = null;
    }
    if (this.periodChart) {
      this.periodChart.destroy();
      this.periodChart = null;
    }

    // Esperar a que los canvas estén disponibles
    setTimeout(() => {
      this.renderCareerChart();
      this.renderPeriodChart();
    }, 100);
  }

  private renderCareerChart() {
    const careerCtx = document.getElementById('careerChart') as HTMLCanvasElement;
    if (!careerCtx) return;

    // Contar estudiantes por carrera
    const careerCounts: any = {};
    this.students.forEach(s => {
      if (s.career) {
        careerCounts[s.career] = (careerCounts[s.career] || 0) + 1;
      }
    });

    // Colores de la paleta
    const colors = [
      '#FFB085', // Naranja pastel
      '#4299E1', // Azul
      '#48BB78', // Verde
      '#9F7AEA', // Morado
      '#FF9B5E', // Naranja medio
      '#FFC8A8', // Naranja claro
    ];

    this.careerChart = new Chart(careerCtx, {
      type: 'pie',
      data: {
        labels: Object.keys(careerCounts),
        datasets: [{
          data: Object.values(careerCounts),
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 12,
                family: 'Segoe UI'
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((a: any, b: any) => a + b, 0);
                const percentage = ((value / total) * 100).toFixed(1);
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }

  private renderPeriodChart() {
    const periodCtx = document.getElementById('periodChart') as HTMLCanvasElement;
    if (!periodCtx) return;

    // Contar estudiantes por período
    const periodCounts: any = {};
    this.students.forEach(s => {
      if (s.period) {
        periodCounts[s.period] = (periodCounts[s.period] || 0) + 1;
      }
    });

    this.periodChart = new Chart(periodCtx, {
      type: 'bar',
      data: {
        labels: Object.keys(periodCounts),
        datasets: [{
          label: 'Estudiantes',
          data: Object.values(periodCounts),
          backgroundColor: '#FFB085',
          borderColor: '#FF9B5E',
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `Estudiantes: ${context.parsed.y}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              font: {
                size: 12
              }
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          x: {
            ticks: {
              font: {
                size: 12
              }
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  // ================= UTILIDADES =================
  getStudentInitials(student: any): string {
    const first = student.firstName?.charAt(0) || '';
    const last = student.lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase();
  }

  // ================= DEBUGGING =================
  debugUsers() {
    console.group('🔍 Estado de Usuarios');
    console.log('📊 Estadísticas:', {
      totalEstudiantes: this.students.length,
      totalTutores: this.tutors.length,
      totalCoordinadores: this.coordinators.length,
      filtroCarrera: this.careerFilter,
      filtroPeriodo: this.periodFilter,
      estudiantesFiltrados: this.filteredStudents().length
    });
    console.log('👥 Estudiantes:', this.students);
    console.log('🧑‍💼 Tutores:', this.tutors);
    console.log('📋 Coordinadores:', this.coordinators);
    console.groupEnd();
  }
}