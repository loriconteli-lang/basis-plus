
import React, { useState } from 'react';
import { SingleStudentObservationDetails, User } from '../types';

interface SingleStudentSetupProps {
    onStart: (details: SingleStudentObservationDetails) => void;
    onCancel: () => void;
    currentUser: User;
}

const SingleStudentSetup: React.FC<SingleStudentSetupProps> = ({ onStart, onCancel, currentUser }) => {
    const [details, setDetails] = useState<SingleStudentObservationDetails>({
        studentName: '',
        date: new Date().toISOString().split('T')[0],
        className: '',
        teacher: '',
        school: '',
        observer: currentUser.username,
        initialSituation: '',
        observationSituation: '',
        supportByAssistant: false,
        supportBySHP: false,
        halfClass: false,
        vmKidsPresent: false,
        diKidsPresent: false,
        locationClassroom: false,
        locationGroupRoom: false,
        settingClass: false,
        settingSmallGroup: false,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setDetails(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleStart = () => {
        if (!details.studentName || !details.date || !details.className || !details.teacher || !details.school || !details.observer) {
            alert('Bitte füllen Sie alle erforderlichen Felder aus (Schülername, Datum, Klasse, Lehrperson, Schule, Beobachter).');
            return;
        }
        onStart(details);
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Neue Verlaufsbeobachtung einrichten</h2>
                
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="studentName" className="block text-sm font-medium text-gray-700">Schüler/in Name</label>
                            <input type="text" id="studentName" name="studentName" value={details.studentName} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700">Datum</label>
                            <input type="date" id="date" name="date" value={details.date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                         <div>
                            <label htmlFor="className" className="block text-sm font-medium text-gray-700">Klasse</label>
                            <input type="text" id="className" name="className" value={details.className} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                        <div>
                            <label htmlFor="teacher" className="block text-sm font-medium text-gray-700">Lehrperson(en)</label>
                            <input type="text" id="teacher" name="teacher" value={details.teacher} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                         <div>
                            <label htmlFor="school" className="block text-sm font-medium text-gray-700">Schule</label>
                            <input type="text" id="school" name="school" value={details.school} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                        <div>
                            <label htmlFor="observer" className="block text-sm font-medium text-gray-700">Beobachter/in</label>
                            <input type="text" id="observer" name="observer" value={details.observer} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                        </div>
                    </div>

                     <fieldset>
                        <legend className="block text-sm font-medium text-gray-700 mb-2 border-t pt-4">Informationen zur Klasse / Beobachtungskontext</legend>
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-semibold text-gray-600">Unterstützung</h4>
                                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
                                    <label className="inline-flex items-center"><input type="checkbox" name="supportByAssistant" checked={details.supportByAssistant} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Unterstützung durch Assistenz</span></label>
                                    <label className="inline-flex items-center"><input type="checkbox" name="supportBySHP" checked={details.supportBySHP} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Unterstützung durch SHP</span></label>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-600">Klasse</h4>
                                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
                                    <label className="inline-flex items-center"><input type="checkbox" name="halfClass" checked={details.halfClass} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Halbklasse</span></label>
                                    <label className="inline-flex items-center"><input type="checkbox" name="vmKidsPresent" checked={details.vmKidsPresent} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">VM Kinder in der Klasse</span></label>
                                    <label className="inline-flex items-center"><input type="checkbox" name="diKidsPresent" checked={details.diKidsPresent} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">DI Kinder in der Klasse</span></label>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-600">Beobachtungsort</h4>
                                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
                                    <label className="inline-flex items-center"><input type="checkbox" name="locationClassroom" checked={details.locationClassroom} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Im Klassenzimmer</span></label>
                                    <label className="inline-flex items-center"><input type="checkbox" name="locationGroupRoom" checked={details.locationGroupRoom} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Im Gruppenraum</span></label>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-600">Setting</h4>
                                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
                                    <label className="inline-flex items-center"><input type="checkbox" name="settingClass" checked={details.settingClass} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">Im Klassenverband</span></label>
                                    <label className="inline-flex items-center"><input type="checkbox" name="settingSmallGroup" checked={details.settingSmallGroup} onChange={handleChange} className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" /><span className="ml-2 text-sm text-gray-700">In einer Kleingruppe</span></label>
                                </div>
                            </div>
                        </div>
                    </fieldset>

                    <div>
                        <label htmlFor="initialSituation" className="block text-sm font-medium text-gray-700">Ausgangslage</label>
                        <textarea id="initialSituation" name="initialSituation" value={details.initialSituation} onChange={handleChange} rows={4} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" placeholder="Bisherige Entwicklung, bekannte Informationen, Förderstatus..."></textarea>
                    </div>

                    <div>
                        <label htmlFor="observationSituation" className="block text-sm font-medium text-gray-700">Beobachtungssituation</label>
                        <textarea id="observationSituation" name="observationSituation" value={details.observationSituation} onChange={handleChange} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" placeholder="Kontext der Beobachtung, z.B. während einer 45-minütigen Mathematikstunde..."></textarea>
                    </div>
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 mt-8">
                <button onClick={onCancel} className="px-8 py-3 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                    Abbrechen
                </button>
                <button onClick={handleStart} className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg shadow-md hover:bg-teal-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500">
                    Beobachtungsprotokoll starten
                </button>
            </div>
        </div>
    );
};

export default SingleStudentSetup;