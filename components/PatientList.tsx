
import React from 'react';
import { Patient } from '../types';
import { EditIcon } from './icons/EditIcon';
import { DeleteIcon } from './icons/DeleteIcon';
import { CalendarPlusIcon } from './icons/CalendarPlusIcon';

interface PatientListProps {
  patients: Patient[];
  onEdit: (patient: Patient) => void;
  onDelete: (patientId: string) => void;
  onAddToCalendar: (patient: Patient) => void;
}

const PatientList: React.FC<PatientListProps> = ({ patients, onEdit, onDelete, onAddToCalendar }) => {

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateString));
    } catch (e) {
      return 'Invalid Date';
    }
  };
  
  const formatDateTime = (dateTimeString: string | null) => {
    if (!dateTimeString) return 'Not Scheduled';
     try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(new Date(dateTimeString));
    } catch (e) {
      return 'Invalid Date/Time';
    }
  };

  const formatPatientId = (index: number) => {
    return `#${(index + 1).toString().padStart(3, '0')}`;
  }

  if (patients.length === 0) {
    return <div className="text-center py-12 text-slate-500">No patient records found.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-white">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Patient ID</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Address</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date of Birth</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Next Appointment</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {patients.map((patient, index) => (
            <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">{formatPatientId(index)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{patient.fullName}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                 <div className="text-sm text-slate-900">{patient.contactNumber}</div>
                <div className="text-sm text-slate-500">{patient.email}</div>
              </td>
              <td className="px-6 py-4 text-sm text-slate-500 max-w-sm truncate" title={patient.address}>{patient.address}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{patient.gender}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDate(patient.dob)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDateTime(patient.nextAppointment)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex items-center gap-x-4">
                  {patient.nextAppointment && (
                     <button
                        onClick={() => onAddToCalendar(patient)}
                        className="text-slate-500 hover:text-green-600 transition-colors"
                        aria-label={`Add appointment for ${patient.fullName} to calendar`}
                        title="Add to Calendar"
                    >
                        <CalendarPlusIcon />
                    </button>
                  )}
                  <button onClick={() => onEdit(patient)} className="text-slate-500 hover:text-blue-600 transition-colors" aria-label={`Edit ${patient.fullName}`}>
                    <EditIcon />
                  </button>
                  <button onClick={() => onDelete(patient.id)} className="text-slate-500 hover:text-red-600 transition-colors" aria-label={`Delete ${patient.fullName}`}>
                    <DeleteIcon />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientList;
