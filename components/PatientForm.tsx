
import React, { useState, useEffect } from 'react';
import { Patient, Gender } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { CalendarInputIcon } from './icons/CalendarInputIcon';

interface PatientFormProps {
  patient: Patient | null;
  onSave: (patient: Omit<Patient, 'id'> & { id?: string }) => void;
  onClose: () => void;
}

const reminderOptions = [
    { label: '15 mins before', value: 15 },
    { label: '30 mins before', value: 30 },
    { label: '1 day before', value: 1440 },
    { label: '2 days before', value: 2880 },
];

const PatientForm: React.FC<PatientFormProps> = ({ patient, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    gender: Gender.OTHER,
    dob: '',
    contactNumber: '',
    email: '',
    address: '',
    nextAppointment: '',
  });
  const [reminders, setReminders] = useState<number[]>([]);


  useEffect(() => {
    if (patient) {
      setFormData({
        fullName: patient.fullName,
        gender: patient.gender,
        dob: patient.dob,
        contactNumber: patient.contactNumber,
        email: patient.email,
        address: patient.address,
        nextAppointment: patient.nextAppointment ? patient.nextAppointment.slice(0, 16) : '', // Format for datetime-local
      });
      setReminders(patient.reminders || []);
    }
  }, [patient]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReminderChange = (value: number) => {
    setReminders(prev =>
        prev.includes(value)
            ? prev.filter(r => r !== value)
            : [...prev, value]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patientToSave = {
        ...formData,
        id: patient?.id,
        nextAppointment: formData.nextAppointment || null,
        reminders,
    };
    onSave(patientToSave);
  };

  const inputStyles = "block w-full px-4 py-3 border border-transparent rounded-lg bg-indigo-50 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-indigo-400 transition";
  const labelStyles = "block text-sm font-medium text-slate-700 mb-1";


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-200">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">{patient ? 'Edit Patient' : 'Add New Patient'}</h2>
              <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              
              <div>
                <label htmlFor="fullName" className={labelStyles}>Full Name</label>
                <input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} className={inputStyles} required />
              </div>

              <div>
                <label htmlFor="gender" className={labelStyles}>Gender</label>
                <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className={inputStyles} required>
                  {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="dob" className={labelStyles}>Date of Birth</label>
                <div className="relative">
                  <input type="date" name="dob" id="dob" value={formData.dob} onChange={handleChange} className={`${inputStyles} pr-10`} required />
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <CalendarInputIcon />
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="contactNumber" className={labelStyles}>Contact Number</label>
                <input type="tel" name="contactNumber" id="contactNumber" value={formData.contactNumber} onChange={handleChange} className={inputStyles} required />
              </div>
            </div>

            <div className='space-y-5'>
                <div>
                    <label htmlFor="email" className={labelStyles}>Email Address</label>
                    <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} className={inputStyles} required />
                </div>
                
                <div>
                    <label htmlFor="address" className={labelStyles}>Address</label>
                    <textarea name="address" id="address" value={formData.address} onChange={handleChange} rows={3} className={inputStyles} required />
                </div>

                <div>
                    <label htmlFor="nextAppointment" className={labelStyles}>Next Appointment</label>
                     <div className="relative">
                        <input type="datetime-local" name="nextAppointment" id="nextAppointment" value={formData.nextAppointment} onChange={handleChange} className={`${inputStyles} pr-10`} />
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <CalendarInputIcon />
                        </span>
                    </div>
                </div>

                <div className="space-y-2 pt-2">
                    <label className={labelStyles}>Appointment Reminders</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
                        {reminderOptions.map(opt => (
                            <label key={opt.value} className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={reminders.includes(opt.value)}
                                    onChange={() => handleReminderChange(opt.value)}
                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span>{opt.label}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 mt-auto">
            <button type="button" onClick={onClose} className="py-2 px-5 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-colors">
              Cancel
            </button>
            <button type="submit" className="inline-flex justify-center py-2 px-5 border border-transparent shadow-sm text-sm font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
