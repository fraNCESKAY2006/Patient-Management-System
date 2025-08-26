
export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other',
}

export interface Patient {
  id: string;
  fullName: string;
  gender: Gender;
  dob: string; // YYYY-MM-DD
  contactNumber: string;
  email: string;
  address: string;
  nextAppointment: string | null; // ISO format
  reminders?: number[]; // Reminder times in minutes before the appointment
}
