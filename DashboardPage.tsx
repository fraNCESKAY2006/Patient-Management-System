

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Patient } from './types';
import { patientService } from './services/patientService';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import PatientList from './components/PatientList';
import PatientForm from './components/PatientForm';
import { PlusIcon } from './components/icons/PlusIcon';
import StatCard from './components/StatCard';
import SmallStatCard from './components/SmallStatCard';
import { UserIcon } from './components/icons/UserIcon';
import { CalendarIcon } from './components/icons/CalendarIcon';
import { LightningIcon } from './components/icons/LightningIcon';
import { BellIcon } from './components/icons/BellIcon';
import { UserGroupIcon } from './components/icons/UserGroupIcon';
import { ArrowUpIcon } from './components/icons/ArrowUpIcon';
import { TimeIcon } from './components/icons/TimeIcon';
import { ClockIcon } from './components/icons/ClockIcon';
import AppointmentAlert from './components/AppointmentAlert';
import CommunicationsWidget from './components/CommunicationsWidget';

interface DashboardPageProps {
  onNavigate: (page: 'login') => void;
}

interface Notification {
  id: string;
  message: string;
  type: 'appointment' | 'birthday' | 'festive';
}

// Create a single AudioContext instance to be reused.
let audioContext: AudioContext | null = null;
if (typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
        audioContext = new AudioContext();
    }
}

const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
}

const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifiedItems, setNotifiedItems] = useState<Set<string>>(new Set());
  const lastCheckedDate = useRef<string | null>(null);


  const playAlertSound = useCallback(() => {
    if (!audioContext) return;
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
        const now = new Date();
        
        // 1. Check for appointments
        patients.forEach(patient => {
            if (patient.nextAppointment) {
                const appointmentTime = new Date(patient.nextAppointment);
                const notificationId = `appointment-${patient.id}-${patient.nextAppointment}`;

                // Check if appointment is within the next minute and hasn't been notified
                if (appointmentTime <= now && !notifiedItems.has(notificationId)) {
                    setNotifications(prev => [...prev, {
                        id: notificationId,
                        message: `Appointment for ${patient.fullName} is starting now.`,
                        type: 'appointment'
                    }]);
                    setNotifiedItems(prev => new Set(prev).add(notificationId));
                    playAlertSound();
                }
            }
        });

        // 2. Daily checks for birthdays and festive days
        const todayStr = now.toDateString();
        if (lastCheckedDate.current !== todayStr) {
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth();
            const currentDay = now.getDate();

            // Birthday check
            patients.forEach(patient => {
                if (patient.dob) {
                    // Parse DOB in local timezone to avoid timezone shift issues
                    const dob = new Date(`${patient.dob}T00:00:00`);
                    if (dob.getMonth() === currentMonth && dob.getDate() === currentDay) {
                        const eventId = `birthday-${patient.id}-${currentYear}`;
                        if (!notifiedItems.has(eventId)) {
                            setNotifications(prev => [...prev, {
                                id: eventId,
                                message: `It's ${patient.fullName}'s birthday! Remember to send a wish.`,
                                type: 'birthday'
                            }]);
                            setNotifiedItems(prev => new Set(prev).add(eventId));
                        }
                    }
                }
            });
            
            // Festive season check
            const festiveDates = [
                { month: 11, day: 25, name: 'Christmas', message: "It's Christmas! Time to send festive greetings." },
            ];

            festiveDates.forEach(festiveDate => {
                if (currentMonth === festiveDate.month && currentDay === festiveDate.day) {
                    const eventId = `festive-${festiveDate.name}-${currentYear}`;
                    if (!notifiedItems.has(eventId)) {
                         setNotifications(prev => [...prev, {
                            id: eventId,
                            message: festiveDate.message,
                            type: 'festive'
                        }]);
                        setNotifiedItems(prev => new Set(prev).add(eventId));
                    }
                }
            });

            lastCheckedDate.current = todayStr;
        }

    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, [patients, notifiedItems, playAlertSound]);

  useEffect(() => {
    const fetchPatients = async () => {
      setIsLoading(true);
      const fetchedPatients = await patientService.getPatients();
      setPatients(fetchedPatients);
      setIsLoading(false);
    };
    fetchPatients();
  }, []);

  const handleAddPatient = () => {
    setEditingPatient(null);
    setIsFormOpen(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setIsFormOpen(true);
  };

  const handleDeletePatient = useCallback(async (patientId: string) => {
    if (window.confirm('Are you sure you want to delete this patient record?')) {
      await patientService.deletePatient(patientId);
      setPatients((prev) => prev.filter((p) => p.id !== patientId));
    }
  }, []);

  const handleFormSave = useCallback(async (patientData: Omit<Patient, 'id'> & { id?: string }) => {
    if (patientData.id) {
       // It's an existing patient
      const updatedPatient = await patientService.updatePatient(patientData as Patient);
      setPatients((prev) =>
        prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
      );
    } else {
      // It's a new patient
      const { id, ...newPatientData } = patientData;
      const newPatient = await patientService.addPatient(newPatientData as Omit<Patient, 'id'>);
      setPatients((prev) => [...prev, newPatient]);
    }
    setIsFormOpen(false);
    setEditingPatient(null);
  }, []);


  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingPatient(null);
  };
  
  const handleSignOut = () => {
      onNavigate('login');
  }

  const handleTestAlarm = () => {
    if (!audioContext) {
        alert("Sorry, your browser doesn't support the Web Audio API needed for sound notifications.");
        return;
    }
    playAlertSound();
  };

  const handleAddToCalendar = (patient: Patient) => {
    if (!patient.nextAppointment) return;

    const eventDate = new Date(patient.nextAppointment);
    if (isNaN(eventDate.getTime())) return;

    // Format for iCalendar (YYYYMMDDTHHMMSSZ)
    const formatICalDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const startDate = formatICalDate(eventDate);
    // Event is 1 hour long by default
    const endDate = formatICalDate(new Date(eventDate.getTime() + 60 * 60 * 1000));

    const reminders = (patient.reminders || [])
        .map(minutes => {
            return `BEGIN:VALARM
ACTION:DISPLAY
DESCRIPTION:Reminder
TRIGGER:-PT${minutes}M
END:VALARM`;
        })
        .join('\n');

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MedicarePMS//EN
BEGIN:VEVENT
UID:${patient.id}@medicarepms.app
DTSTAMP:${formatICalDate(new Date())}
DTSTART:${startDate}
DTEND:${endDate}
SUMMARY:Appointment: ${patient.fullName}
DESCRIPTION:Medical appointment for ${patient.fullName}.
LOCATION:${patient.address}
${reminders}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `appointment-${patient.fullName.replace(/\s+/g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => 
      patient.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [patients, searchQuery]);

  const dashboardStats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const todaysAppointments = patients.filter(p => p.nextAppointment && isSameDay(new Date(p.nextAppointment), now)).length;
    const upcomingAppointments = patients.filter(p => p.nextAppointment && new Date(p.nextAppointment) > now && !isSameDay(new Date(p.nextAppointment), now)).length;
    const pastDueAppointments = patients.filter(p => p.nextAppointment && new Date(p.nextAppointment) < today).length;
    
    return {
        total: patients.length,
        todays: todaysAppointments,
        upcoming: upcomingAppointments,
        pastDue: pastDueAppointments,
    }
  }, [patients]);
  
  const birthdayPatients = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();
    return patients.filter(p => {
        if (!p.dob) return false;
        const dob = new Date(`${p.dob}T00:00:00`);
        return dob.getMonth() === currentMonth && dob.getDate() === currentDay;
    });
  }, [patients]);


  return (
    <div className="min-h-screen bg-[#F8F9FE] font-sans text-slate-800">
      <Header onSignOut={handleSignOut} />
      <main className="p-4 md:p-8">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
                <div className="bg-green-100 text-green-600 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Patient Records Dashboard</h2>
                    <p className="text-slate-500">Welcome back, user! Manage your patient records efficiently.</p>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    title="Total Patients"
                    value={dashboardStats.total.toString()}
                    label="Active Records"
                    icon={<UserIcon />}
                    color="blue"
                />
                <StatCard 
                    title="Today's Appointments"
                    value={dashboardStats.todays.toString()}
                    label="Scheduled"
                    icon={<CalendarIcon />}
                    color="green"
                />
                <StatCard 
                    title="Quick Actions"
                    value="∞"
                    label="Available"
                    icon={<LightningIcon />}
                    color="violet"
                />
            </div>
        </div>

        <CommunicationsWidget birthdayPatients={birthdayPatients} />

        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
                <div className="text-green-600"><BellIcon /></div>
                <div>
                    <h3 className="font-bold text-green-800">Notifications Active</h3>
                    <p className="text-sm text-green-700">You'll receive appointment alerts with sound</p>
                </div>
            </div>
            <button onClick={handleTestAlarm} className="bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-green-700 transition-colors">Test Alarm</button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <SmallStatCard title="Total Patients" value={dashboardStats.total.toString()} icon={<UserGroupIcon />} />
            <SmallStatCard title="Upcoming Appointments" value={dashboardStats.upcoming.toString()} icon={<ArrowUpIcon />} />
            <SmallStatCard title="Today's Appointments" value={dashboardStats.todays.toString()} icon={<TimeIcon />} />
            <SmallStatCard title="Past Due" value={dashboardStats.pastDue.toString()} icon={<ClockIcon />} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h3 className="text-lg font-bold text-slate-700">Search Patients</h3>
            <div className="flex items-center gap-4 w-full md:w-auto">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <button
                onClick={handleAddPatient}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 px-5 rounded-lg shadow-sm hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <PlusIcon />
                <span className="hidden sm:inline">Add New Patient</span>
              </button>
            </div>
          </div>
          {isLoading ? (
            <div className="text-center py-12 text-slate-500">Loading patient data...</div>
          ) : (
            <PatientList
              patients={filteredPatients}
              onEdit={handleEditPatient}
              onDelete={handleDeletePatient}
              onAddToCalendar={handleAddToCalendar}
            />
          )}
        </div>
      </main>

      {/* Notification Container */}
      <div aria-live="assertive" className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50">
          <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
              {notifications.map(notification => (
                  <AppointmentAlert
                      key={notification.id}
                      message={notification.message}
                      onClose={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                      type={notification.type}
                  />
              ))}
          </div>
      </div>

      {isFormOpen && (
        <PatientForm
          patient={editingPatient}
          onSave={handleFormSave}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default DashboardPage;