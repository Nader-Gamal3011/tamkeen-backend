import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Patient from './models/Patient.js';
import Department from './models/Department.js';
import Appointment from './models/Appointment.js';
import Invoice from './models/Invoice.js';
import Queue from './models/Queue.js';
import ActivityLog from './models/ActivityLog.js';
import Counter from './models/Counter.js';

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}), Doctor.deleteMany({}), Patient.deleteMany({}),
    Department.deleteMany({}), Appointment.deleteMany({}), Invoice.deleteMany({}),
    Queue.deleteMany({}), ActivityLog.deleteMany({}), Counter.deleteMany({}),
  ]);

  console.log('Cleared all collections.');

  const plainPassword = 'password123';

  // ─── ADMIN ───────────────────────────────────────────────────────
  const admin = await User.create({
    fullName: 'Nader Jamal', email: 'nader@tamkeen.com',
    password: plainPassword, role: 'admin', status: 'active',
    isApprovedByAdmin: true, phone: '0100000001', gender: 'male',
  });

  // ─── DEPARTMENTS ─────────────────────────────────────────────────
  const dept1 = await Department.create({
    name: 'Cardiology', location: 'Building A', floor: '2nd',
    about: 'Heart and cardiovascular care department.',
    treatments: [
      { title: 'ECG', description: 'Electrocardiogram testing' },
      { title: 'Angioplasty', description: 'Coronary artery procedure' },
    ],
    totalStaff: 15, nurses: 5, specialists: 3, supportStaff: 2,
    performance: { score: 88, patientSatisfaction: 90, appointmentEfficiency: 85, treatmentOutcomes: 92, staffPerformance: 84 },
  });

  const dept2 = await Department.create({
    name: 'Neurology', location: 'Building B', floor: '3rd',
    about: 'Brain and nervous system care department.',
    treatments: [
      { title: 'EEG', description: 'Electroencephalogram testing' },
      { title: 'MRI Scan', description: 'Brain imaging' },
    ],
    totalStaff: 12, nurses: 4, specialists: 2, supportStaff: 2,
    performance: { score: 85, patientSatisfaction: 87, appointmentEfficiency: 82, treatmentOutcomes: 88, staffPerformance: 83 },
  });

  const dept3 = await Department.create({
    name: 'Pediatrics', location: 'Building C', floor: '1st',
    about: 'Children and adolescent healthcare department.',
    treatments: [
      { title: 'Vaccination', description: 'Childhood immunization programs' },
      { title: 'Growth Monitoring', description: 'Child development tracking' },
    ],
    totalStaff: 10, nurses: 4, specialists: 2, supportStaff: 2,
    performance: { score: 91, patientSatisfaction: 93, appointmentEfficiency: 89, treatmentOutcomes: 90, staffPerformance: 88 },
  });

  const dept4 = await Department.create({
    name: 'Orthopedics', location: 'Building D', floor: '4th',
    about: 'Bone, joint, and muscle care department.',
    treatments: [
      { title: 'Joint Replacement', description: 'Hip and knee replacement surgery' },
      { title: 'Fracture Management', description: 'Bone fracture treatment and rehabilitation' },
    ],
    totalStaff: 14, nurses: 5, specialists: 3, supportStaff: 2,
    performance: { score: 87, patientSatisfaction: 89, appointmentEfficiency: 84, treatmentOutcomes: 91, staffPerformance: 85 },
  });

  // ─── DOCTORS ─────────────────────────────────────────────────────
  const docUser1 = await User.create({
    fullName: 'Dr. Sarah Mahmoud', email: 'sarah@tamkeen.com',
    password: plainPassword, role: 'doctor', status: 'active',
    isApprovedByAdmin: true, phone: '0100000002', gender: 'female',
    dateOfBirth: new Date('1985-03-15'),
  });
  const doctor1 = await Doctor.create({
    userId: docUser1._id, doctorId: 'DR-1001', specialty: 'Cardiologist',
    department: dept1._id, experience: 12,
    about: 'Senior cardiologist with 12 years of experience in heart disease management.',
    roomNumber: 'A-201', workType: 'fullTime', salary: 25000,
    employmentStartDate: new Date('2013-06-01'),
    medicalLicenseNumber: 'ML-98765', licenseExpiryDate: new Date('2028-12-31'),
    schedule: [
      { day: 'Mon', startTime: '09:00', endTime: '17:00' },
      { day: 'Tue', startTime: '09:00', endTime: '17:00' },
      { day: 'Wed', startTime: '09:00', endTime: '13:00' },
      { day: 'Thu', startTime: '09:00', endTime: '17:00' },
      { day: 'Sun', startTime: '10:00', endTime: '14:00' },
    ],
    maxAppointmentsPerDay: { min: 5, max: 20 },
    totalAppointments: 340, totalPatients: 180,
    performanceScore: 92, patientSatisfaction: 95, appointmentEfficiency: 88,
  });

  const docUser2 = await User.create({
    fullName: 'Dr. Sameh Ragab', email: 'sameh@tamkeen.com',
    password: plainPassword, role: 'doctor', status: 'active',
    isApprovedByAdmin: true, phone: '0100000003', gender: 'male',
    dateOfBirth: new Date('1980-07-22'),
  });
  const doctor2 = await Doctor.create({
    userId: docUser2._id, doctorId: 'DR-1002', specialty: 'Neurologist',
    department: dept2._id, experience: 15,
    about: 'Expert neurologist specializing in epilepsy and brain disorders.',
    roomNumber: 'B-305', workType: 'fullTime', salary: 28000,
    employmentStartDate: new Date('2010-01-15'),
    medicalLicenseNumber: 'ML-54321', licenseExpiryDate: new Date('2027-06-30'),
    schedule: [
      { day: 'Mon', startTime: '08:00', endTime: '16:00' },
      { day: 'Wed', startTime: '08:00', endTime: '16:00' },
      { day: 'Fri', startTime: '08:00', endTime: '12:00' },
    ],
    maxAppointmentsPerDay: { min: 3, max: 15 },
    totalAppointments: 520, totalPatients: 290,
    performanceScore: 90, patientSatisfaction: 91, appointmentEfficiency: 86,
  });

  const docUser3 = await User.create({
    fullName: 'Dr. Mona Farouk', email: 'mona@tamkeen.com',
    password: plainPassword, role: 'doctor', status: 'active',
    isApprovedByAdmin: true, phone: '0100000008', gender: 'female',
    dateOfBirth: new Date('1988-11-05'),
  });
  const doctor3 = await Doctor.create({
    userId: docUser3._id, doctorId: 'DR-1003', specialty: 'Pediatrician',
    department: dept3._id, experience: 9,
    about: 'Dedicated pediatrician with a passion for child healthcare and development.',
    roomNumber: 'C-102', workType: 'fullTime', salary: 22000,
    employmentStartDate: new Date('2015-09-01'),
    medicalLicenseNumber: 'ML-33210', licenseExpiryDate: new Date('2029-03-31'),
    schedule: [
      { day: 'Mon', startTime: '10:00', endTime: '18:00' },
      { day: 'Tue', startTime: '10:00', endTime: '18:00' },
      { day: 'Thu', startTime: '10:00', endTime: '18:00' },
      { day: 'Sat', startTime: '09:00', endTime: '13:00' },
    ],
    maxAppointmentsPerDay: { min: 5, max: 18 },
    totalAppointments: 210, totalPatients: 140,
    performanceScore: 94, patientSatisfaction: 96, appointmentEfficiency: 91,
  });

  const docUser4 = await User.create({
    fullName: 'Dr. Khaled Saber', email: 'khaled@tamkeen.com',
    password: plainPassword, role: 'doctor', status: 'active',
    isApprovedByAdmin: true, phone: '0100000009', gender: 'male',
    dateOfBirth: new Date('1978-04-18'),
  });
  const doctor4 = await Doctor.create({
    userId: docUser4._id, doctorId: 'DR-1004', specialty: 'Orthopedic Surgeon',
    department: dept4._id, experience: 18,
    about: 'Experienced orthopedic surgeon specializing in joint replacement and sports injuries.',
    roomNumber: 'D-401', workType: 'fullTime', salary: 32000,
    employmentStartDate: new Date('2007-03-01'),
    medicalLicenseNumber: 'ML-77890', licenseExpiryDate: new Date('2026-12-31'),
    schedule: [
      { day: 'Sun', startTime: '08:00', endTime: '14:00' },
      { day: 'Tue', startTime: '08:00', endTime: '14:00' },
      { day: 'Thu', startTime: '08:00', endTime: '14:00' },
    ],
    maxAppointmentsPerDay: { min: 3, max: 12 },
    totalAppointments: 680, totalPatients: 390,
    performanceScore: 89, patientSatisfaction: 90, appointmentEfficiency: 87,
  });

  await Department.findByIdAndUpdate(dept1._id, { doctors: [doctor1._id], headOfDepartment: doctor1._id });
  await Department.findByIdAndUpdate(dept2._id, { doctors: [doctor2._id], headOfDepartment: doctor2._id });
  await Department.findByIdAndUpdate(dept3._id, { doctors: [doctor3._id], headOfDepartment: doctor3._id });
  await Department.findByIdAndUpdate(dept4._id, { doctors: [doctor4._id], headOfDepartment: doctor4._id });

  // ─── RECEPTIONISTS ────────────────────────────────────────────────
  const recepUser1 = await User.create({
    fullName: 'Heba Mostafa', email: 'heba@tamkeen.com',
    password: plainPassword, role: 'receptionist', status: 'active',
    isApprovedByAdmin: true, phone: '0100000004', gender: 'female',
  });

  const recepUser2 = await User.create({
    fullName: 'Omar Nabil', email: 'omar@tamkeen.com',
    password: plainPassword, role: 'receptionist', status: 'active',
    isApprovedByAdmin: true, phone: '0100000012', gender: 'male',
  });

  // ─── PATIENTS ─────────────────────────────────────────────────────
  const patUser1 = await User.create({
    fullName: 'Ahmed Hassan', email: 'ahmed@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000005', gender: 'male',
    dateOfBirth: new Date('1990-05-20'), address: '12 Tahrir St, Cairo',
  });
  const patient1 = await Patient.create({
    userId: patUser1._id, patientId: 'PT-0001', age: 35,
    bloodType: 'O+', occupation: 'Engineer',
    insuranceProvider: 'HealthPlus', insuranceClass: 'A',
    emergencyContact: { name: 'Fatma Hassan', phone: '0100000020', relation: 'Spouse' },
    patientType: 'outpatient', currentStatus: 'discharged',
    medicalInfo: {
      conditions: [{ name: 'Hypertension', detail: 'Stage 1, managed with medication' }],
      allergies: ['Penicillin'],
    },
    vitals: { bloodSugar: 110, bodyWeight: 82, temperature: 36.6, bloodPressure: [{ date: new Date(), heartRate: 72, bp: '120/80' }] },
    medications: [{
      name: 'Amlodipine', form: 'Tablet', dosage: '5mg', frequency: 'Once daily',
      startDate: new Date('2025-01-01'), status: 'active', addedBy: docUser1._id,
    }],
  });

  const patUser2 = await User.create({
    fullName: 'Layla Ibrahim', email: 'layla@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000006', gender: 'female',
    dateOfBirth: new Date('2010-11-10'), address: '45 Nile Corniche, Giza',
  });
  const patient2 = await Patient.create({
    userId: patUser2._id, patientId: 'PT-0002', age: 15,
    bloodType: 'A+', occupation: 'Student',
    emergencyContact: { name: 'Youssef Ibrahim', phone: '0100000021', relation: 'Father' },
    patientType: 'outpatient', currentStatus: 'inTreatment',
    medicalInfo: {
      conditions: [{ name: 'Asthma', detail: 'Mild intermittent, using inhaler' }],
      allergies: ['Dust', 'Pollen'],
    },
    vitals: { bloodSugar: 95, bodyWeight: 50, temperature: 36.8, bloodPressure: [{ date: new Date(), heartRate: 80, bp: '110/70' }] },
    medications: [{
      name: 'Salbutamol', form: 'Inhaler', dosage: '100mcg', frequency: 'As needed',
      startDate: new Date('2024-06-01'), status: 'active', addedBy: docUser3._id,
    }],
  });

  const patUser3 = await User.create({
    fullName: 'Mohamed Salah', email: 'msalah@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000013', gender: 'male',
    dateOfBirth: new Date('1975-08-30'), address: '78 Ramses Ave, Cairo',
  });
  const patient3 = await Patient.create({
    userId: patUser3._id, patientId: 'PT-0003', age: 50,
    bloodType: 'B+', occupation: 'Teacher',
    insuranceProvider: 'CareShield', insuranceClass: 'B',
    emergencyContact: { name: 'Nadia Salah', phone: '0100000022', relation: 'Spouse' },
    patientType: 'inpatient', currentStatus: 'admitted',
    admissionDate: new Date(), roomLocation: 'Room 402B - 4th Floor',
    medicalInfo: {
      conditions: [
        { name: 'Diabetes Type 2', detail: 'Controlled with insulin' },
        { name: 'Hypertension', detail: 'Stage 2' },
      ],
      allergies: ['Aspirin', 'Shellfish'],
    },
    vitals: { bloodSugar: 180, bodyWeight: 95, temperature: 37.1, bloodPressure: [{ date: new Date(), heartRate: 88, bp: '145/90' }] },
    medications: [
      { name: 'Metformin', form: 'Tablet', dosage: '500mg', frequency: 'Twice daily', startDate: new Date('2023-01-01'), status: 'active', addedBy: docUser1._id },
      { name: 'Lisinopril', form: 'Tablet', dosage: '10mg', frequency: 'Once daily', startDate: new Date('2023-01-01'), status: 'active', addedBy: docUser1._id },
    ],
  });

  const patUser4 = await User.create({
    fullName: 'Nour El-Din Tarek', email: 'nour@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000014', gender: 'male',
    dateOfBirth: new Date('2005-03-12'), address: '22 Al-Azhar St, Cairo',
  });
  const patient4 = await Patient.create({
    userId: patUser4._id, patientId: 'PT-0004', age: 20,
    bloodType: 'AB-', occupation: 'University Student',
    emergencyContact: { name: 'Tarek El-Din', phone: '0100000023', relation: 'Father' },
    patientType: 'outpatient', currentStatus: 'discharged',
    medicalInfo: { conditions: [], allergies: ['Latex'] },
    vitals: { bloodSugar: 88, bodyWeight: 68, temperature: 36.5, bloodPressure: [{ date: new Date(), heartRate: 70, bp: '115/75' }] },
  });

  const patUser5 = await User.create({
    fullName: 'Rania Adel', email: 'rania@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000015', gender: 'female',
    dateOfBirth: new Date('1995-06-25'), address: '5 Garden City, Cairo',
  });
  const patient5 = await Patient.create({
    userId: patUser5._id, patientId: 'PT-0005', age: 30,
    bloodType: 'O-', occupation: 'Pharmacist',
    insuranceProvider: 'MediCare', insuranceClass: 'A',
    emergencyContact: { name: 'Adel Farid', phone: '0100000024', relation: 'Father' },
    patientType: 'inpatient', currentStatus: 'admitted',
    admissionDate: new Date(), roomLocation: 'Room 210C - 2nd Floor',
    medicalInfo: {
      conditions: [{ name: 'Migraine', detail: 'Chronic, triggered by stress' }],
      allergies: ['Ibuprofen'],
    },
    vitals: { bloodSugar: 92, bodyWeight: 60, temperature: 36.9, bloodPressure: [{ date: new Date(), heartRate: 76, bp: '118/78' }] },
    medications: [
      { name: 'Sumatriptan', form: 'Tablet', dosage: '50mg', frequency: 'As needed', startDate: new Date('2024-03-01'), status: 'active', addedBy: docUser2._id },
    ],
  });

  const patUser6 = await User.create({
    fullName: 'Kareem Wagdy', email: 'kareem@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000016', gender: 'male',
    dateOfBirth: new Date('1968-12-01'), address: '33 Heliopolis, Cairo',
  });
  const patient6 = await Patient.create({
    userId: patUser6._id, patientId: 'PT-0006', age: 57,
    bloodType: 'A-', occupation: 'Accountant',
    insuranceProvider: 'HealthPlus', insuranceClass: 'C',
    emergencyContact: { name: 'Samira Wagdy', phone: '0100000025', relation: 'Spouse' },
    patientType: 'outpatient', currentStatus: 'inTreatment',
    medicalInfo: {
      conditions: [{ name: 'Osteoarthritis', detail: 'Affecting both knees' }],
      allergies: [],
    },
    vitals: { bloodSugar: 105, bodyWeight: 88, temperature: 36.7, bloodPressure: [{ date: new Date(), heartRate: 82, bp: '130/85' }] },
    medications: [
      { name: 'Celecoxib', form: 'Capsule', dosage: '200mg', frequency: 'Once daily', startDate: new Date('2024-11-01'), status: 'active', addedBy: docUser4._id },
    ],
  });

  // ─── 3 extra patients ─────────────────────────────────────────────
  const patUser7 = await User.create({
    fullName: 'Sara Khaled', email: 'sara@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000017', gender: 'female',
    dateOfBirth: new Date('1992-04-10'), address: '10 Mohandessin, Giza',
  });
  const patient7 = await Patient.create({
    userId: patUser7._id, patientId: 'PT-0008', age: 33,
    bloodType: 'B-', occupation: 'Designer',
    insuranceProvider: 'HealthPlus', insuranceClass: 'B',
    emergencyContact: { name: 'Khaled Samir', phone: '0100000026', relation: 'Spouse' },
    patientType: 'outpatient', currentStatus: 'inTreatment',
    medicalInfo: {
      conditions: [{ name: 'Anxiety Disorder', detail: 'Mild, managed with therapy' }],
      allergies: ['Sulfa'],
    },
    vitals: { bloodSugar: 98, bodyWeight: 62, temperature: 36.7, bloodPressure: [{ date: new Date(), heartRate: 78, bp: '115/75' }] },
    medications: [
      { name: 'Sertraline', form: 'Tablet', dosage: '50mg', frequency: 'Once daily', startDate: new Date('2025-02-01'), status: 'active', addedBy: docUser2._id },
    ],
  });

  const patUser8 = await User.create({
    fullName: 'Hassan Farouk', email: 'hassan@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000018', gender: 'male',
    dateOfBirth: new Date('1960-09-15'), address: '55 Zamalek, Cairo',
  });
  const patient8 = await Patient.create({
    userId: patUser8._id, patientId: 'PT-0009', age: 65,
    bloodType: 'A+', occupation: 'Retired',
    insuranceProvider: 'CareShield', insuranceClass: 'A',
    emergencyContact: { name: 'Amira Hassan', phone: '0100000027', relation: 'Daughter' },
    patientType: 'inpatient', currentStatus: 'admitted',
    admissionDate: new Date(), roomLocation: 'Room 305A - 3rd Floor',
    medicalInfo: {
      conditions: [
        { name: 'Coronary Artery Disease', detail: 'Managed with medication and lifestyle' },
        { name: 'Type 2 Diabetes', detail: 'Controlled with oral medication' },
      ],
      allergies: ['Codeine'],
    },
    vitals: { bloodSugar: 155, bodyWeight: 78, temperature: 37.0, bloodPressure: [{ date: new Date(), heartRate: 85, bp: '140/88' }] },
    medications: [
      { name: 'Atorvastatin', form: 'Tablet', dosage: '40mg', frequency: 'Once daily', startDate: new Date('2022-06-01'), status: 'active', addedBy: docUser1._id },
      { name: 'Metformin', form: 'Tablet', dosage: '1000mg', frequency: 'Twice daily', startDate: new Date('2022-06-01'), status: 'active', addedBy: docUser1._id },
    ],
  });

  const patUser9 = await User.create({
    fullName: 'Dina Sherif', email: 'dina@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'active',
    isApprovedByAdmin: true, phone: '0100000019', gender: 'female',
    dateOfBirth: new Date('2000-01-20'), address: '3 Maadi, Cairo',
  });
  const patient9 = await Patient.create({
    userId: patUser9._id, patientId: 'PT-0010', age: 25,
    bloodType: 'O+', occupation: 'Nurse',
    emergencyContact: { name: 'Sherif Mostafa', phone: '0100000028', relation: 'Father' },
    patientType: 'outpatient', currentStatus: 'discharged',
    medicalInfo: { conditions: [], allergies: [] },
    vitals: { bloodSugar: 85, bodyWeight: 55, temperature: 36.4, bloodPressure: [{ date: new Date(), heartRate: 68, bp: '110/70' }] },
  });

  const pendingUser = await User.create({
    fullName: 'Mahmoud Fathy', email: 'mahmoud@tamkeen.com',
    password: plainPassword, role: 'patient', status: 'pending',
    isApprovedByAdmin: false, phone: '0100000007', gender: 'male',
  });
  await Patient.create({ userId: pendingUser._id, patientId: 'PT-0007' });

  // ─── DATE HELPERS ─────────────────────────────────────────────────
  const today     = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow  = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const dayAfter  = new Date(today); dayAfter.setDate(today.getDate() + 2);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const twoDaysAgo = new Date(today); twoDaysAgo.setDate(today.getDate() - 2);

  // ═══════════════════════════════════════════════════════════════════
  // ─── APPOINTMENTS — TODAY ─────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════════════

  // ── Doctor 1 (Sarah - Cardiology) — 6 appointments today ──
  const appt1 = await Appointment.create({
    appointmentId: 'APT-0001', patientId: patient1._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '09:30', endTime: '10:00',
    notes: 'Follow-up on blood pressure', status: 'completed', queueNumber: 1,
  });
  const appt2 = await Appointment.create({
    appointmentId: 'APT-0002', patientId: patient2._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '10:30', endTime: '11:00',
    notes: 'General heart checkup', status: 'waiting', queueNumber: 2,
  });
  const appt3 = await Appointment.create({
    appointmentId: 'APT-0003', patientId: patient3._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: today, startTime: '11:30', endTime: '12:00',
    notes: 'Diabetes and hypertension monitoring', status: 'withDoctor', queueNumber: 3,
  });
  const appt_t1_4 = await Appointment.create({
    appointmentId: 'APT-0011', patientId: patient8._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: today, startTime: '12:30', endTime: '13:00',
    notes: 'Coronary artery disease follow-up', status: 'scheduled', queueNumber: 4,
  });
  const appt_t1_5 = await Appointment.create({
    appointmentId: 'APT-0012', patientId: patient6._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: today, startTime: '13:00', endTime: '13:30',
    notes: 'Cardiac evaluation for chest discomfort', status: 'scheduled', queueNumber: 5,
  });
  const appt_t1_6 = await Appointment.create({
    appointmentId: 'APT-0013', patientId: patient9._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '14:00', endTime: '14:30',
    notes: 'New patient cardiac screening', status: 'scheduled', queueNumber: 6,
  });

  // ── Doctor 2 (Sameh - Neurology) — 5 appointments today ──
  const appt4 = await Appointment.create({
    appointmentId: 'APT-0004', patientId: patient5._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '08:30', endTime: '09:00',
    notes: 'Migraine assessment', status: 'completed', queueNumber: 1,
  });
  const appt_t2_2 = await Appointment.create({
    appointmentId: 'APT-0014', patientId: patient7._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: today, startTime: '09:00', endTime: '09:30',
    notes: 'Anxiety and neurological check', status: 'completed', queueNumber: 2,
  });
  const appt_t2_3 = await Appointment.create({
    appointmentId: 'APT-0015', patientId: patient1._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '10:00', endTime: '10:30',
    notes: 'Headache and dizziness evaluation', status: 'withDoctor', queueNumber: 3,
  });
  const appt_t2_4 = await Appointment.create({
    appointmentId: 'APT-0016', patientId: patient4._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: today, startTime: '11:00', endTime: '11:30',
    notes: 'Seizure history review', status: 'waiting', queueNumber: 4,
  });
  const appt_t2_5 = await Appointment.create({
    appointmentId: 'APT-0017', patientId: patient9._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: today, startTime: '12:00', endTime: '12:30',
    notes: 'Post-concussion follow-up', status: 'scheduled', queueNumber: 5,
  });

  // ── Doctor 3 (Mona - Pediatrics) — 5 appointments today ──
  const appt6 = await Appointment.create({
    appointmentId: 'APT-0006', patientId: patient4._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '10:00', endTime: '10:30',
    notes: 'General checkup', status: 'completed', queueNumber: 1,
  });
  const appt_t3_2 = await Appointment.create({
    appointmentId: 'APT-0018', patientId: patient2._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: today, startTime: '11:00', endTime: '11:30',
    notes: 'Asthma management follow-up', status: 'completed', queueNumber: 2,
  });
  const appt_t3_3 = await Appointment.create({
    appointmentId: 'APT-0019', patientId: patient9._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: today, startTime: '12:00', endTime: '12:30',
    notes: 'Annual wellness check', status: 'withDoctor', queueNumber: 3,
  });
  const appt_t3_4 = await Appointment.create({
    appointmentId: 'APT-0020', patientId: patient7._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: today, startTime: '13:00', endTime: '13:30',
    notes: 'Vaccination update', status: 'waiting', queueNumber: 4,
  });
  const appt_t3_5 = await Appointment.create({
    appointmentId: 'APT-0021', patientId: patient1._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: today, startTime: '14:00', endTime: '14:30',
    notes: 'Growth and nutrition review', status: 'scheduled', queueNumber: 5,
  });

  // ── Doctor 4 (Khaled - Orthopedics) — 5 appointments today ──
  const appt5 = await Appointment.create({
    appointmentId: 'APT-0005', patientId: patient6._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: today, startTime: '09:00', endTime: '09:30',
    notes: 'Knee pain follow-up', status: 'completed', queueNumber: 1,
  });
  const appt_t4_2 = await Appointment.create({
    appointmentId: 'APT-0022', patientId: patient3._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'surgery',
    date: today, startTime: '09:30', endTime: '11:00',
    notes: 'Hip replacement pre-op consultation', status: 'completed', queueNumber: 2,
  });
  const appt_t4_3 = await Appointment.create({
    appointmentId: 'APT-0023', patientId: patient8._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: today, startTime: '11:00', endTime: '11:30',
    notes: 'Back pain evaluation', status: 'withDoctor', queueNumber: 3,
  });
  const appt_t4_4 = await Appointment.create({
    appointmentId: 'APT-0024', patientId: patient1._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: today, startTime: '12:00', endTime: '12:30',
    notes: 'Sports injury follow-up', status: 'waiting', queueNumber: 4,
  });
  const appt_t4_5 = await Appointment.create({
    appointmentId: 'APT-0025', patientId: patient5._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: today, startTime: '13:00', endTime: '13:30',
    notes: 'Shoulder pain assessment', status: 'scheduled', queueNumber: 5,
  });

  // ═══════════════════════════════════════════════════════════════════
  // ─── APPOINTMENTS — TOMORROW ──────────────────────────────────────
  // ═══════════════════════════════════════════════════════════════════

  // ── Doctor 1 — 5 appointments tomorrow ──
  const appt7 = await Appointment.create({
    appointmentId: 'APT-0007', patientId: patient1._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '08:30', endTime: '09:00',
    notes: 'Neurology follow-up', status: 'scheduled', queueNumber: 1,
  });
  const appt_tom1_2 = await Appointment.create({
    appointmentId: 'APT-0026', patientId: patient3._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '09:00', endTime: '09:30',
    notes: 'Blood pressure monitoring', status: 'scheduled', queueNumber: 1,
  });
  const appt_tom1_3 = await Appointment.create({
    appointmentId: 'APT-0027', patientId: patient5._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '10:00', endTime: '10:30',
    notes: 'Cardiac stress test results', status: 'scheduled', queueNumber: 2,
  });
  const appt_tom1_4 = await Appointment.create({
    appointmentId: 'APT-0028', patientId: patient8._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '11:00', endTime: '11:30',
    notes: 'Post-cath lab review', status: 'scheduled', queueNumber: 3,
  });
  const appt_tom1_5 = await Appointment.create({
    appointmentId: 'APT-0029', patientId: patient9._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '12:00', endTime: '12:30',
    notes: 'Palpitation assessment', status: 'scheduled', queueNumber: 4,
  });

  // ── Doctor 2 — 4 appointments tomorrow ──
  const appt_tom2_1 = await Appointment.create({
    appointmentId: 'APT-0030', patientId: patient5._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '08:00', endTime: '08:30',
    notes: 'Migraine medication review', status: 'scheduled', queueNumber: 1,
  });
  const appt_tom2_2 = await Appointment.create({
    appointmentId: 'APT-0031', patientId: patient7._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '09:00', endTime: '09:30',
    notes: 'Memory loss evaluation', status: 'scheduled', queueNumber: 2,
  });
  const appt_tom2_3 = await Appointment.create({
    appointmentId: 'APT-0032', patientId: patient2._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '10:00', endTime: '10:30',
    notes: 'Neurological development check', status: 'scheduled', queueNumber: 3,
  });
  const appt_tom2_4 = await Appointment.create({
    appointmentId: 'APT-0033', patientId: patient4._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '11:00', endTime: '11:30',
    notes: 'EEG result review', status: 'scheduled', queueNumber: 4,
  });

  // ── Doctor 3 — 4 appointments tomorrow ──
  const appt_tom3_1 = await Appointment.create({
    appointmentId: 'APT-0034', patientId: patient2._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '10:00', endTime: '10:30',
    notes: 'Asthma inhaler technique review', status: 'scheduled', queueNumber: 1,
  });
  const appt_tom3_2 = await Appointment.create({
    appointmentId: 'APT-0035', patientId: patient9._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '11:00', endTime: '11:30',
    notes: 'Post-vaccination check', status: 'scheduled', queueNumber: 2,
  });
  const appt_tom3_3 = await Appointment.create({
    appointmentId: 'APT-0036', patientId: patient4._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '12:00', endTime: '12:30',
    notes: 'Skin allergy evaluation', status: 'scheduled', queueNumber: 3,
  });
  const appt_tom3_4 = await Appointment.create({
    appointmentId: 'APT-0037', patientId: patient7._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '13:00', endTime: '13:30',
    notes: 'Pediatric wellness review', status: 'scheduled', queueNumber: 4,
  });

  // ── Doctor 4 — 4 appointments tomorrow ──
  const appt8 = await Appointment.create({
    appointmentId: 'APT-0008', patientId: patient3._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'surgery',
    date: tomorrow, startTime: '10:00', endTime: '12:00',
    notes: 'Knee arthroscopy procedure', status: 'scheduled', queueNumber: 1,
  });
  const appt_tom4_2 = await Appointment.create({
    appointmentId: 'APT-0038', patientId: patient6._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '08:00', endTime: '08:30',
    notes: 'Post-surgery recovery check', status: 'scheduled', queueNumber: 2,
  });
  const appt_tom4_3 = await Appointment.create({
    appointmentId: 'APT-0039', patientId: patient1._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: tomorrow, startTime: '09:00', endTime: '09:30',
    notes: 'ACL tear evaluation', status: 'scheduled', queueNumber: 3,
  });
  const appt_tom4_4 = await Appointment.create({
    appointmentId: 'APT-0040', patientId: patient8._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: tomorrow, startTime: '12:30', endTime: '13:00',
    notes: 'Spinal stenosis review', status: 'scheduled', queueNumber: 4,
  });

  // ═══════════════════════════════════════════════════════════════════
  // ─── APPOINTMENTS — DAY AFTER TOMORROW ───────────────────────────
  // ═══════════════════════════════════════════════════════════════════

  // ── Doctor 1 — 4 appointments day after ──
  const appt_da1_1 = await Appointment.create({
    appointmentId: 'APT-0041', patientId: patient2._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '09:30', endTime: '10:00',
    notes: 'Arrhythmia screening', status: 'scheduled', queueNumber: 1,
  });
  const appt_da1_2 = await Appointment.create({
    appointmentId: 'APT-0042', patientId: patient6._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '10:30', endTime: '11:00',
    notes: 'Heart failure management', status: 'scheduled', queueNumber: 2,
  });
  const appt_da1_3 = await Appointment.create({
    appointmentId: 'APT-0043', patientId: patient4._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '11:30', endTime: '12:00',
    notes: 'Congenital heart check', status: 'scheduled', queueNumber: 3,
  });
  const appt_da1_4 = await Appointment.create({
    appointmentId: 'APT-0044', patientId: patient7._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '12:30', endTime: '13:00',
    notes: 'Lipid profile review', status: 'scheduled', queueNumber: 4,
  });

  // ── Doctor 2 — 3 appointments day after ──
  const appt_da2_1 = await Appointment.create({
    appointmentId: 'APT-0045', patientId: patient3._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '08:00', endTime: '08:30',
    notes: 'Diabetic neuropathy follow-up', status: 'scheduled', queueNumber: 1,
  });
  const appt_da2_2 = await Appointment.create({
    appointmentId: 'APT-0046', patientId: patient8._id, doctorId: doctor2._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '09:00', endTime: '09:30',
    notes: 'Stroke risk assessment', status: 'scheduled', queueNumber: 2,
  });
  const appt_da2_3 = await Appointment.create({
    appointmentId: 'APT-0047', patientId: patient9._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '10:00', endTime: '10:30',
    notes: 'First episode seizure work-up', status: 'scheduled', queueNumber: 3,
  });

  // ── Doctor 3 — 3 appointments day after ──
  const appt_da3_1 = await Appointment.create({
    appointmentId: 'APT-0048', patientId: patient1._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '10:00', endTime: '10:30',
    notes: 'Child wellness check', status: 'scheduled', queueNumber: 1,
  });
  const appt_da3_2 = await Appointment.create({
    appointmentId: 'APT-0049', patientId: patient5._id, doctorId: doctor3._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '11:00', endTime: '11:30',
    notes: 'Nutritional assessment', status: 'scheduled', queueNumber: 2,
  });
  const appt_da3_3 = await Appointment.create({
    appointmentId: 'APT-0050', patientId: patient6._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '12:00', endTime: '12:30',
    notes: 'Developmental milestone check', status: 'scheduled', queueNumber: 3,
  });

  // ── Doctor 4 — 3 appointments day after ──
  const appt_da4_1 = await Appointment.create({
    appointmentId: 'APT-0051', patientId: patient2._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '08:00', endTime: '08:30',
    notes: 'Fracture healing check', status: 'scheduled', queueNumber: 1,
  });
  const appt_da4_2 = await Appointment.create({
    appointmentId: 'APT-0052', patientId: patient5._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'consultation',
    date: dayAfter, startTime: '09:00', endTime: '09:30',
    notes: 'Rotator cuff assessment', status: 'scheduled', queueNumber: 2,
  });
  const appt_da4_3 = await Appointment.create({
    appointmentId: 'APT-0053', patientId: patient7._id, doctorId: doctor4._id,
    receptionistId: recepUser1._id, appointmentType: 'followUp',
    date: dayAfter, startTime: '10:00', endTime: '10:30',
    notes: 'Lower back pain physio review', status: 'scheduled', queueNumber: 3,
  });

  // ═══════════════════════════════════════════════════════════════════
  // ─── APPOINTMENTS — YESTERDAY & TWO DAYS AGO (History) ───────────
  // ═══════════════════════════════════════════════════════════════════

  const appt9 = await Appointment.create({
    appointmentId: 'APT-0009', patientId: patient2._id, doctorId: doctor3._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: yesterday, startTime: '11:00', endTime: '11:30',
    notes: 'Asthma follow-up', status: 'completed', queueNumber: 1,
  });
  const appt10 = await Appointment.create({
    appointmentId: 'APT-0010', patientId: patient4._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: yesterday, startTime: '14:00', endTime: '14:30',
    notes: 'Chest pain evaluation', status: 'canceled', queueNumber: 2,
  });
  await Appointment.create({
    appointmentId: 'APT-0054', patientId: patient6._id, doctorId: doctor4._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: yesterday, startTime: '09:00', endTime: '09:30',
    notes: 'Knee replacement post-op', status: 'completed', queueNumber: 1,
  });
  await Appointment.create({
    appointmentId: 'APT-0055', patientId: patient5._id, doctorId: doctor2._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: yesterday, startTime: '10:00', endTime: '10:30',
    notes: 'Migraine acute episode', status: 'completed', queueNumber: 1,
  });
  await Appointment.create({
    appointmentId: 'APT-0056', patientId: patient3._id, doctorId: doctor1._id,
    receptionistId: recepUser2._id, appointmentType: 'followUp',
    date: twoDaysAgo, startTime: '09:00', endTime: '09:30',
    notes: 'Hypertension medication adjustment', status: 'completed', queueNumber: 1,
  });
  await Appointment.create({
    appointmentId: 'APT-0057', patientId: patient8._id, doctorId: doctor1._id,
    receptionistId: recepUser1._id, appointmentType: 'consultation',
    date: twoDaysAgo, startTime: '10:00', endTime: '10:30',
    notes: 'Coronary angiogram results', status: 'completed', queueNumber: 2,
  });

  // ─── QUEUES — TODAY ───────────────────────────────────────────────
  await Queue.create({
    date: today, doctorId: doctor1._id,
    entries: [
      { patientId: patient1._id,  appointmentId: appt1._id,    queueNumber: 1, status: 'completed' },
      { patientId: patient2._id,  appointmentId: appt2._id,    queueNumber: 2, status: 'waiting'   },
      { patientId: patient3._id,  appointmentId: appt3._id,    queueNumber: 3, status: 'withDoctor'},
      { patientId: patient8._id,  appointmentId: appt_t1_4._id,queueNumber: 4, status: 'waiting'   },
      { patientId: patient6._id,  appointmentId: appt_t1_5._id,queueNumber: 5, status: 'waiting'   },
      { patientId: patient9._id,  appointmentId: appt_t1_6._id,queueNumber: 6, status: 'waiting'   },
    ],
  });

  await Queue.create({
    date: today, doctorId: doctor2._id,
    entries: [
      { patientId: patient5._id, appointmentId: appt4._id,     queueNumber: 1, status: 'completed' },
      { patientId: patient7._id, appointmentId: appt_t2_2._id, queueNumber: 2, status: 'completed' },
      { patientId: patient1._id, appointmentId: appt_t2_3._id, queueNumber: 3, status: 'withDoctor'},
      { patientId: patient4._id, appointmentId: appt_t2_4._id, queueNumber: 4, status: 'waiting'   },
      { patientId: patient9._id, appointmentId: appt_t2_5._id, queueNumber: 5, status: 'waiting'   },
    ],
  });

  await Queue.create({
    date: today, doctorId: doctor3._id,
    entries: [
      { patientId: patient4._id, appointmentId: appt6._id,     queueNumber: 1, status: 'completed' },
      { patientId: patient2._id, appointmentId: appt_t3_2._id, queueNumber: 2, status: 'completed' },
      { patientId: patient9._id, appointmentId: appt_t3_3._id, queueNumber: 3, status: 'withDoctor'},
      { patientId: patient7._id, appointmentId: appt_t3_4._id, queueNumber: 4, status: 'waiting'   },
      { patientId: patient1._id, appointmentId: appt_t3_5._id, queueNumber: 5, status: 'waiting'   },
    ],
  });

  await Queue.create({
    date: today, doctorId: doctor4._id,
    entries: [
      { patientId: patient6._id, appointmentId: appt5._id,     queueNumber: 1, status: 'completed' },
      { patientId: patient3._id, appointmentId: appt_t4_2._id, queueNumber: 2, status: 'completed' },
      { patientId: patient8._id, appointmentId: appt_t4_3._id, queueNumber: 3, status: 'withDoctor'},
      { patientId: patient1._id, appointmentId: appt_t4_4._id, queueNumber: 4, status: 'waiting'   },
      { patientId: patient5._id, appointmentId: appt_t4_5._id, queueNumber: 5, status: 'waiting'   },
    ],
  });

  // ─── QUEUES — TOMORROW ────────────────────────────────────────────
  await Queue.create({
    date: tomorrow, doctorId: doctor1._id,
    entries: [
      { patientId: patient3._id, appointmentId: appt_tom1_2._id, queueNumber: 1, status: 'waiting' },
      { patientId: patient5._id, appointmentId: appt_tom1_3._id, queueNumber: 2, status: 'waiting' },
      { patientId: patient8._id, appointmentId: appt_tom1_4._id, queueNumber: 3, status: 'waiting' },
      { patientId: patient9._id, appointmentId: appt_tom1_5._id, queueNumber: 4, status: 'waiting' },
    ],
  });

  await Queue.create({
    date: tomorrow, doctorId: doctor2._id,
    entries: [
      { patientId: patient1._id, appointmentId: appt7._id,       queueNumber: 1, status: 'waiting' },
      { patientId: patient5._id, appointmentId: appt_tom2_1._id, queueNumber: 2, status: 'waiting' },
      { patientId: patient7._id, appointmentId: appt_tom2_2._id, queueNumber: 3, status: 'waiting' },
      { patientId: patient2._id, appointmentId: appt_tom2_3._id, queueNumber: 4, status: 'waiting' },
    ],
  });

  await Queue.create({
    date: tomorrow, doctorId: doctor4._id,
    entries: [
      { patientId: patient6._id, appointmentId: appt_tom4_2._id, queueNumber: 1, status: 'waiting' },
      { patientId: patient1._id, appointmentId: appt_tom4_3._id, queueNumber: 2, status: 'waiting' },
      { patientId: patient3._id, appointmentId: appt8._id,       queueNumber: 3, status: 'waiting' },
      { patientId: patient8._id, appointmentId: appt_tom4_4._id, queueNumber: 4, status: 'waiting' },
    ],
  });

  // ─── INVOICES ─────────────────────────────────────────────────────
  const invoice1 = await Invoice.create({
    invoiceId: 'INV-0001', patientId: patient1._id, appointmentId: appt1._id,
    createdBy: recepUser1._id,
    items: [{ description: 'Consultation Fee', amount: 200 }, { description: 'ECG Test', amount: 150 }],
    totalAmount: 350, status: 'paid',
  });
  const invoice2 = await Invoice.create({
    invoiceId: 'INV-0002', patientId: patient2._id, appointmentId: appt2._id,
    createdBy: recepUser1._id,
    items: [{ description: 'Consultation Fee', amount: 200 }],
    totalAmount: 200, status: 'pending',
  });
  const invoice3 = await Invoice.create({
    invoiceId: 'INV-0003', patientId: patient5._id, appointmentId: appt4._id,
    createdBy: recepUser2._id,
    items: [{ description: 'Neurology Consultation', amount: 250 }, { description: 'MRI Scan', amount: 800 }],
    totalAmount: 1050, status: 'paid',
  });
  const invoice4 = await Invoice.create({
    invoiceId: 'INV-0004', patientId: patient2._id, appointmentId: appt9._id,
    createdBy: recepUser2._id,
    items: [{ description: 'Pediatrics Follow-up', amount: 150 }, { description: 'Spirometry Test', amount: 100 }],
    totalAmount: 250, status: 'paid',
  });
  const invoice5 = await Invoice.create({
    invoiceId: 'INV-0005', patientId: patient3._id, appointmentId: appt8._id,
    createdBy: recepUser1._id,
    items: [
      { description: 'Surgery Fee', amount: 5000 },
      { description: 'Anesthesia', amount: 1000 },
      { description: 'Post-Op Care', amount: 500 },
    ],
    totalAmount: 6500, status: 'pending',
  });
  const invoice6 = await Invoice.create({
    invoiceId: 'INV-0006', patientId: patient6._id, appointmentId: appt5._id,
    createdBy: recepUser2._id,
    items: [{ description: 'Follow-up Consultation', amount: 180 }, { description: 'X-Ray', amount: 120 }],
    totalAmount: 300, status: 'paid',
  });
  const invoice7 = await Invoice.create({
    invoiceId: 'INV-0007', patientId: patient8._id, appointmentId: appt_t1_4._id,
    createdBy: recepUser1._id,
    items: [{ description: 'Cardiology Consultation', amount: 250 }, { description: 'Echo Test', amount: 400 }],
    totalAmount: 650, status: 'pending',
  });
  const invoice8 = await Invoice.create({
    invoiceId: 'INV-0008', patientId: patient7._id, appointmentId: appt_t2_2._id,
    createdBy: recepUser2._id,
    items: [{ description: 'Neurology Follow-up', amount: 200 }],
    totalAmount: 200, status: 'paid',
  });

  // Link invoices to appointments
  await Appointment.findByIdAndUpdate(appt1._id,     { invoiceId: invoice1._id });
  await Appointment.findByIdAndUpdate(appt2._id,     { invoiceId: invoice2._id });
  await Appointment.findByIdAndUpdate(appt4._id,     { invoiceId: invoice3._id });
  await Appointment.findByIdAndUpdate(appt9._id,     { invoiceId: invoice4._id });
  await Appointment.findByIdAndUpdate(appt8._id,     { invoiceId: invoice5._id });
  await Appointment.findByIdAndUpdate(appt5._id,     { invoiceId: invoice6._id });
  await Appointment.findByIdAndUpdate(appt_t1_4._id, { invoiceId: invoice7._id });
  await Appointment.findByIdAndUpdate(appt_t2_2._id, { invoiceId: invoice8._id });

  // ─── COUNTERS ─────────────────────────────────────────────────────
  await Counter.insertMany([
    { _id: 'DR',  seq: 1004 },
    { _id: 'PT',  seq: 10   },
    { _id: 'APT', seq: 57   },
    { _id: 'INV', seq: 8    },
  ]);

  console.log('✅ Seed data inserted successfully.');
  console.log('─────────────────────────────────────────────');
  console.log('Admin:          nader@tamkeen.com   / password123');
  console.log('Doctor 1:       sarah@tamkeen.com   / password123  (Cardiology)');
  console.log('Doctor 2:       sameh@tamkeen.com   / password123  (Neurology)');
  console.log('Doctor 3:       mona@tamkeen.com    / password123  (Pediatrics)');
  console.log('Doctor 4:       khaled@tamkeen.com  / password123  (Orthopedics)');
  console.log('Receptionist 1: heba@tamkeen.com    / password123');
  console.log('Receptionist 2: omar@tamkeen.com    / password123');
  console.log('Patient 1:      ahmed@tamkeen.com   / password123');
  console.log('Patient 2:      layla@tamkeen.com   / password123');
  console.log('Patient 3:      msalah@tamkeen.com  / password123');
  console.log('Patient 4:      nour@tamkeen.com    / password123');
  console.log('Patient 5:      rania@tamkeen.com   / password123');
  console.log('Patient 6:      kareem@tamkeen.com  / password123');
  console.log('Patient 7:      sara@tamkeen.com    / password123');
  console.log('Patient 8:      hassan@tamkeen.com  / password123');
  console.log('Patient 9:      dina@tamkeen.com    / password123');
  console.log('Pending:        mahmoud@tamkeen.com / password123');
  console.log('─────────────────────────────────────────────');
  console.log('📅 Appointments Summary:');
  console.log('   Today:           21 appointments (across 4 doctors)');
  console.log('   Tomorrow:        16 appointments (across 4 doctors)');
  console.log('   Day After:       13 appointments (across 4 doctors)');
  console.log('   Yesterday+:       6 appointments (history)');
  console.log('   Total:           56 appointments');

  await mongoose.connection.close();
  process.exit(0);
};

seed();