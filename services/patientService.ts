import { Patient, Gender } from '../types';

const LOCAL_STORAGE_KEY = 'hospital_patients';

const getInitialPatients = (): Patient[] => {
  const savedPatients = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (savedPatients) {
    try {
      const parsed = JSON.parse(savedPatients);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      console.error("Failed to parse patients from localStorage", e);
    }
  }
  // If no data, return an empty array
  return [];
};

export const patientService = {
  getPatients: (): Promise<Patient[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getInitialPatients());
      }, 500);
    });
  },

  savePatients: (patients: Patient[]): void => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(patients));
  },

  addPatient: (newPatientData: Omit<Patient, 'id'>): Promise<Patient> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const patients = getInitialPatients();
        const newPatient: Patient = {
          id: crypto.randomUUID(),
          ...newPatientData,
        };
        const updatedPatients = [...patients, newPatient];
        patientService.savePatients(updatedPatients);
        resolve(newPatient);
      }, 300);
    });
  },

  updatePatient: (updatedPatient: Patient): Promise<Patient> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let patients = getInitialPatients();
        patients = patients.map((p) =>
          p.id === updatedPatient.id ? updatedPatient : p
        );
        patientService.savePatients(patients);
        resolve(updatedPatient);
      }, 300);
    });
  },

  deletePatient: (patientId: string): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let patients = getInitialPatients();
        patients = patients.filter((p) => p.id !== patientId);
        patientService.savePatients(patients);
        resolve(patientId);
      }, 300);
    });
  },
};