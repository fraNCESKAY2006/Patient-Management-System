import React, { useEffect } from 'react';
import { BellIcon } from './icons/BellIcon';
import { CloseIcon } from './icons/CloseIcon';

interface AppointmentAlertProps {
    message: string;
    onClose: () => void;
}

const AppointmentAlert: React.FC<AppointmentAlertProps> = ({ message, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 8000); // Auto-dismiss after 8 seconds

        return () => {
            clearTimeout(timer);
        };
    }, [onClose]);

    return (
        <div className="max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden animate-slide-in-right">
            <div className="p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <div className="text-blue-500">
                           <BellIcon />
                        </div>
                    </div>
                    <div className="ml-3 w-0 flex-1 pt-0.5">
                        <p className="text-sm font-bold text-slate-900">Appointment Alert</p>
                        <p className="mt-1 text-sm text-slate-600">{message}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0 flex">
                        <button
                            onClick={onClose}
                            className="bg-white rounded-md inline-flex text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <span className="sr-only">Close</span>
                            <CloseIcon />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppointmentAlert;
