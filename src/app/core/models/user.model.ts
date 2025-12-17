// src/app/core/models/user.model.ts

// ================= ROLES DE USUARIO =================
export type UserRole = 'ADMIN' | 'COORDINATOR' | 'TUTOR' | 'STUDENT';

// ================= ESTADOS DEL ESTUDIANTE =================
export enum StudentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  FAILED = 'FAILED',
  REJECTED = 'REJECTED'
}

// ================= BASE USER =================
export interface BaseUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  password?: string; // Opcional, no siempre se envía
  phone?: string;
  role: UserRole;
  
  // Datos personales adicionales
  bloodType?: string;       // Tipo de sangre (A+, A-, B+, B-, AB+, AB-, O+, O-)
  address?: string;         // Dirección completa
  careerLevel?: string;     // Nivel de carrera (1-6)
}

// ================= ADMIN =================
export interface Admin extends BaseUser {
  role: 'ADMIN';
  department?: string;      // Departamento al que pertenece (opcional)
}

// ================= TUTOR =================
export interface Tutor extends BaseUser {
  role: 'TUTOR';
  company?: string;         // Empresa donde trabaja
  projectData?: ProjectData; // Datos del proyecto (opcional)
}

// ================= COORDINATOR =================
export interface Coordinator extends BaseUser {
  role: 'COORDINATOR';
  department?: string;      // Departamento académico
  careerSpecialty?: string; // Especialidad o carrera que coordina
}

// ================= STUDENT =================
export interface Student extends BaseUser {
  role: 'STUDENT';

  // ===== DATOS ACADÉMICOS =====
  career?: string;          // Carrera que estudia
  period?: string;          // Período académico (2024-1, 2024-2, etc.)

  // ===== PRÁCTICAS PROFESIONALES =====
  company?: string;         // Empresa donde realiza las prácticas
  tutor?: string;           // Email del tutor empresarial
  tutorId?: number;         // ID del tutor (para relación más fuerte)
  coordinator?: string;     // Email del coordinador académico
  coordinatorId?: number;   // ID del coordinador
  
  // Calificaciones
  gradeCoordinator?: number;  // Nota del coordinador (0-100)
  gradeTutor?: number;        // Nota del tutor (0-100)
  finalGrade?: number;        // Promedio de las dos notas
  status?: StudentStatus;     // Estado de la práctica

  // ===== VINCULACIÓN CON LA SOCIEDAD =====
  vinculationProject?: string;      // Nombre del proyecto de vinculación
  vinculationInstitution?: string;  // Institución beneficiaria
  vinculationHours?: number;        // Horas completadas (de 120 total)
  vinculationCoordinator?: string;  // Responsable del proyecto
  vinculationStatus?: StudentStatus; // Estado del proyecto de vinculación
  
  // Evidencias de vinculación
  vinculationEvidence?: VinculationEvidence[];
}

// ================= EVIDENCIA DE VINCULACIÓN =================
export interface VinculationEvidence {
  id?: number;
  name: string;           // Nombre del archivo
  url: string;            // URL del archivo o ruta
  uploadDate?: string;    // Fecha de carga
  type?: string;          // Tipo de archivo (PDF, image, etc.)
  size?: number;          // Tamaño en bytes
  description?: string;   // Descripción opcional
}

// ================= DATOS DEL PROYECTO (TUTOR) =================
export interface ProjectData {
  // Datos del Proyecto
  projectName?: string;           // Nombre del proyecto
  startDate?: string;             // Fecha de inicio (YYYY-MM-DD)
  endDate?: string;               // Fecha de fin (YYYY-MM-DD)
  description?: string;           // Descripción del proyecto (opcional)
  
  // Datos de la Empresa Beneficiaria
  companyName?: string;           // Razón Social
  legalRepresentative?: string;   // Nombre del representante legal
  representativePosition?: string; // Cargo del representante
  businessTutor?: string;         // Tutor empresarial
  address?: string;               // Dirección completa
  phone?: string;                 // Teléfono de contacto
  email?: string;                 // Correo electrónico
  
  // Ubicación
  province?: string;              // Provincia
  canton?: string;                // Cantón
  parish?: string;                // Parroquia
  
  // Información adicional (opcional)
  ruc?: string;                   // RUC de la empresa
  sector?: string;                // Sector económico
  activityType?: string;          // Tipo de actividad
}

// ================= TIPO UNION PARA TODOS LOS USUARIOS =================
export type User = Admin | Coordinator | Tutor | Student;

// ================= GUARDS DE TIPO =================
export function isAdmin(user: User): user is Admin {
  return user.role === 'ADMIN';
}

export function isCoordinator(user: User): user is Coordinator {
  return user.role === 'COORDINATOR';
}

export function isTutor(user: User): user is Tutor {
  return user.role === 'TUTOR';
}

export function isStudent(user: User): user is Student {
  return user.role === 'STUDENT';
}

// ================= INTERFACES AUXILIARES =================

// Respuesta de login
export interface LoginResponse {
  user: User;
  token?: string;
  message?: string;
}

// Datos de registro
export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  career?: string;      // Solo para estudiantes
  period?: string;      // Solo para estudiantes
  company?: string;     // Solo para tutores
  department?: string;  // Para coordinadores
}

// Filtros de búsqueda
export interface UserFilters {
  role?: UserRole;
  career?: string;
  period?: string;
  status?: StudentStatus;
  search?: string;
}

// Estadísticas del dashboard
export interface DashboardStats {
  totalStudents: number;
  totalTutors: number;
  totalCoordinators: number;
  approvedStudents: number;
  pendingStudents: number;
  failedStudents: number;
  studentsByCareer: { [career: string]: number };
  studentsByPeriod: { [period: string]: number };
}

// ================= CONSTANTES =================

export const BLOOD_TYPES = [
  'A+', 'A-', 
  'B+', 'B-', 
  'AB+', 'AB-', 
  'O+', 'O-'
] as const;

export type BloodType = typeof BLOOD_TYPES[number];

export const CAREER_LEVELS = [
  '1', '2', '3', '4', '5', '6'
] as const;

export type CareerLevel = typeof CAREER_LEVELS[number];

export const PROVINCES_ECUADOR = [
  'Azuay',
  'Bolívar',
  'Cañar',
  'Carchi',
  'Chimborazo',
  'Cotopaxi',
  'El Oro',
  'Esmeraldas',
  'Galápagos',
  'Guayas',
  'Imbabura',
  'Loja',
  'Los Ríos',
  'Manabí',
  'Morona Santiago',
  'Napo',
  'Orellana',
  'Pastaza',
  'Pichincha',
  'Santa Elena',
  'Santo Domingo de los Tsáchilas',
  'Sucumbíos',
  'Tungurahua',
  'Zamora Chinchipe'
] as const;

export type Province = typeof PROVINCES_ECUADOR[number];

// ================= VALIDACIONES =================

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}

export function validateGrade(grade: number | undefined | null): boolean {
  if (grade === undefined || grade === null) return false;
  return grade >= 0 && grade <= 100;
}

export function calculateFinalGrade(gradeTutor?: number, gradeCoordinator?: number): number | undefined {
  if (gradeTutor === undefined || gradeTutor === null || 
      gradeCoordinator === undefined || gradeCoordinator === null) {
    return undefined;
  }
  return (gradeTutor + gradeCoordinator) / 2;
}

export function determineStatus(finalGrade?: number): StudentStatus {
  if (finalGrade === undefined || finalGrade === null) {
    return StudentStatus.PENDING;
  }
  return finalGrade >= 70 ? StudentStatus.APPROVED : StudentStatus.FAILED;
}

// ================= UTILIDADES =================

export function getFullName(user: BaseUser): string {
  return `${user.firstName} ${user.lastName}`.trim();
}

export function getInitials(user: BaseUser): string {
  const first = user.firstName?.charAt(0) || '';
  const last = user.lastName?.charAt(0) || '';
  return `${first}${last}`.toUpperCase();
}

export function getStatusLabel(status: StudentStatus | undefined): string {
  const labels: Record<StudentStatus, string> = {
    [StudentStatus.APPROVED]: 'Aprobado',
    [StudentStatus.FAILED]: 'Reprobado',
    [StudentStatus.REJECTED]: 'Rechazado',
    [StudentStatus.PENDING]: 'Pendiente'
  };
  return labels[status || StudentStatus.PENDING];
}

export function getStatusColor(status: StudentStatus | undefined): string {
  const colors: Record<StudentStatus, string> = {
    [StudentStatus.APPROVED]: '#48BB78',
    [StudentStatus.FAILED]: '#FF6B6B',
    [StudentStatus.REJECTED]: '#FF6B6B',
    [StudentStatus.PENDING]: '#4299E1'
  };
  return colors[status || StudentStatus.PENDING];
}

// ================= MOCK DATA (para desarrollo) =================

export function createMockStudent(overrides?: Partial<Student>): Student {
  return {
    id: Date.now(),
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'juan.perez@example.com',
    role: 'STUDENT',
    phone: '0987654321',
    bloodType: 'O+',
    address: 'Av. Principal 123',
    careerLevel: '3',
    career: 'Desarrollo de Software',
    period: '2025-1',
    status: StudentStatus.PENDING,
    ...overrides
  };
}

export function createMockTutor(overrides?: Partial<Tutor>): Tutor {
  return {
    id: Date.now(),
    firstName: 'María',
    lastName: 'González',
    email: 'maria.gonzalez@empresa.com',
    role: 'TUTOR',
    phone: '0987654321',
    company: 'Tech Solutions S.A.',
    ...overrides
  };
}

export function createMockCoordinator(overrides?: Partial<Coordinator>): Coordinator {
  return {
    id: Date.now(),
    firstName: 'Carlos',
    lastName: 'Ramírez',
    email: 'carlos.ramirez@universidad.edu',
    role: 'COORDINATOR',
    phone: '0987654321',
    department: 'Ingeniería',
    ...overrides
  };
}

export function createMockAdmin(overrides?: Partial<Admin>): Admin {
  return {
    id: Date.now(),
    firstName: 'Ana',
    lastName: 'Martínez',
    email: 'ana.martinez@universidad.edu',
    role: 'ADMIN',
    phone: '0987654321',
    ...overrides
  };
}