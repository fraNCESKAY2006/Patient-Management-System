import React, { useState } from 'react';
import { Patient } from '../types';
import { GiftIcon } from './icons/GiftIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';

interface CommunicationsWidgetProps {
    birthdayPatients: Patient[];
}

const CommunicationsWidget: React.FC<CommunicationsWidgetProps> = ({ birthdayPatients }) => {
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000); // Reset after 2 seconds
    };

    const birthdayMessage = "Happy Birthday from all of us at MediCare Hospital! We wish you a day filled with joy and happiness.";

    if (birthdayPatients.length === 0) {
        return null; // Don't render the widget if there are no birthdays
    }

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="text-pink-500 bg-pink-100 p-3 rounded-lg">
                    <GiftIcon />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-700">Today's Communications</h3>
                    <p className="text-sm text-slate-500">Patients with a birthday today.</p>
                </div>
            </div>
            <div className="space-y-3">
                {birthdayPatients.map(patient => (
                    <div key={patient.id} className="bg-slate-50 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                            <p className="font-semibold text-slate-800">{patient.fullName}</p>
                            <p className="text-sm text-slate-500 flex items-center gap-2">
                                <PhoneIcon className="h-4 w-4" />
                                {patient.contactNumber}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                             <button
                                onClick={() => copyToClipboard(patient.contactNumber, `${patient.id}-phone`)}
                                className="relative text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-md px-3 py-1.5 hover:bg-slate-100 transition-colors"
                            >
                                {copiedId === `${patient.id}-phone` ? 'Copied!' : 'Copy Phone'}
                            </button>
                            <button
                                onClick={() => copyToClipboard(birthdayMessage, `${patient.id}-msg`)}
                                className="relative flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-100 border border-blue-200 rounded-md px-3 py-1.5 hover:bg-blue-200 transition-colors"
                            >
                                <ClipboardIcon className="h-4 w-4" />
                                {copiedId === `${patient.id}-msg` ? 'Copied!' : 'Copy Greeting'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CommunicationsWidget;
