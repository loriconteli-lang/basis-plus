
import React, { useState } from 'react';
import { DIMENSIONS, SPECIAL_DIMENSION } from '../constants';
import { Subdimension, ObservationDetails, TeacherType, SpecialConditions } from '../types';

interface ObservationSetupProps {
    onStart: (selectedSubdimensions: Subdimension[], details: ObservationDetails) => void;
    onCancel: () => void;
}

const ObservationSetup: React.FC<ObservationSetupProps> = ({ onStart, onCancel }) => {
    const [selected, setSelected] = useState<Record<string, boolean>>({});
    const [teacherName, setTeacherName] = useState('');
    const [observationDate, setObservationDate] = useState(new Date().toISOString().split('T')[0]);
    const [subject, setSubject] = useState('');
    const [schoolBuilding, setSchoolBuilding] = useState('');
    const [className, setClassName] = useState('');
    const [classSize, setClassSize] = useState('');
    const [visitDuration, setVisitDuration] = useState('');
    const [teacherType, setTeacherType] = useState<TeacherType>('regular');
    const [specialConditions, setSpecialConditions] = useState<SpecialConditions>({
        halfClass: false,
        daz: false,
        shp: false,
        assistance: false,
        hasVmKids: false,
        vmKidsCount: '',
        hasDiKids: false,
        diKidsCount: '',
        noTeachingDiploma: false,
    });


    const dimensionsToDisplay = teacherType === 'special'
        ? [SPECIAL_DIMENSION, ...DIMENSIONS.slice(1)]
        : DIMENSIONS;

    const handleToggle = (id: string) => {
        setSelected(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const handleToggleDimension = (dimensionId: string) => {
        const dimension = dimensionsToDisplay.find(d => d.id === dimensionId);
        if (!dimension) return;
        
        const allSelected = dimension.subdimensions.every(s => selected[s.id]);
        const newSelected = {...selected};
        dimension.subdimensions.forEach(s => {
            newSelected[s.id] = !allSelected;
        });
        setSelected(newSelected);
    }
    
    const handleSelectAll = () => {
        const allSelected = dimensionsToDisplay.flatMap(d => d.subdimensions).reduce((acc, s) => {
            acc[s.id] = true;
            return acc;
        }, {} as Record<string, boolean>);
        setSelected(allSelected);
    };
    
    const handleDeselectAll = () => {
        setSelected({});
    };
    
    const handleSpecialConditionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, type, checked, value } = e.target;
        setSpecialConditions(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleStart = () => {
        const selectedSubdimensions = dimensionsToDisplay.flatMap(d => d.subdimensions).filter(s => selected[s.id]);
        
        if (specialConditions.hasVmKids && !specialConditions.vmKidsCount) {
            alert('Bitte geben Sie die Anzahl der VM-Kinder an.');
            return;
        }
        if (specialConditions.hasDiKids && !specialConditions.diKidsCount) {
            alert('Bitte geben Sie die Anzahl der DI-Kinder an.');
            return;
        }

        if (selectedSubdimensions.length > 0 && teacherName && observationDate && subject && schoolBuilding && className && classSize && visitDuration) {
            onStart(selectedSubdimensions, { teacherName, observationDate, subject, schoolBuilding, className, classSize, visitDuration: `${visitDuration} Minuten`, teacherType, specialConditions });
        } else {
            alert('Bitte füllen Sie alle Detailfelder aus und wählen Sie mindestens eine Subdimension aus.');
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Neue Beobachtung einrichten</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="teacherName" className="block text-sm font-medium text-gray-700">Lehrperson</label>
                        <input type="text" id="teacherName" value={teacherName} onChange={e => setTeacherName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                     <div>
                        <label htmlFor="className" className="block text-sm font-medium text-gray-700">Klasse</label>
                        <input type="text" id="className" value={className} onChange={e => setClassName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                    <div>
                        <label htmlFor="classSize" className="block text-sm font-medium text-gray-700">Klassengrösse</label>
                        <input type="number" id="classSize" value={classSize} onChange={e => setClassSize(e.target.value)} placeholder="z.B. 21" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                    <div>
                        <label htmlFor="observationDate" className="block text-sm font-medium text-gray-700">Datum</label>
                        <input type="date" id="observationDate" value={observationDate} onChange={e => setObservationDate(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                     <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Fach</label>
                        <input type="text" id="subject" value={subject} onChange={e => setSubject(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                     <div>
                        <label htmlFor="schoolBuilding" className="block text-sm font-medium text-gray-700">Schulhaus</label>
                        <input type="text" id="schoolBuilding" value={schoolBuilding} onChange={e => setSchoolBuilding(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                    <div>
                        <label htmlFor="visitDuration" className="block text-sm font-medium text-gray-700">Dauer (Minuten)</label>
                        <input type="number" id="visitDuration" value={visitDuration} onChange={e => setVisitDuration(e.target.value)} placeholder="z.B. 45" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" required />
                    </div>
                    <div className="md:col-span-3">
                         <label className="block text-sm font-medium text-gray-700">Besonderheiten</label>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            <label className="inline-flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="halfClass" checked={specialConditions.halfClass} onChange={handleSpecialConditionsChange} />
                                <span className="ml-2 text-sm text-gray-700">Halbklassenunterricht</span>
                            </label>
                             <label className="inline-flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="daz" checked={specialConditions.daz} onChange={handleSpecialConditionsChange} />
                                <span className="ml-2 text-sm text-gray-700">Unterstützung durch DaZ-LP</span>
                            </label>
                             <label className="inline-flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="shp" checked={specialConditions.shp} onChange={handleSpecialConditionsChange} />
                                <span className="ml-2 text-sm text-gray-700">Unterstützung durch SHP</span>
                            </label>
                             <label className="inline-flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="assistance" checked={specialConditions.assistance} onChange={handleSpecialConditionsChange} />
                                <span className="ml-2 text-sm text-gray-700">Unterstützung durch Assistenz</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="noTeachingDiploma" checked={specialConditions.noTeachingDiploma} onChange={handleSpecialConditionsChange} />
                                <span className="ml-2 text-sm text-gray-700">LP kein Lehrdiplom</span>
                            </label>
                            <div className="flex items-center space-x-4">
                                <label className="inline-flex items-center">
                                    <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="hasVmKids" checked={specialConditions.hasVmKids} onChange={handleSpecialConditionsChange} />
                                    <span className="ml-2 text-sm text-gray-700">VM (ISR)-Kinder</span>
                                </label>
                                {specialConditions.hasVmKids && (
                                    <div className="flex items-center">
                                        <label htmlFor="vmKidsCount" className="text-sm mr-2 shrink-0">Anzahl:</label>
                                        <input type="number" id="vmKidsCount" name="vmKidsCount" value={specialConditions.vmKidsCount} onChange={handleSpecialConditionsChange} className="w-20 px-2 py-1 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" placeholder="Anz."/>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center space-x-4">
                                <label className="inline-flex items-center">
                                    <input type="checkbox" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300 rounded" name="hasDiKids" checked={specialConditions.hasDiKids} onChange={handleSpecialConditionsChange} />
                                    <span className="ml-2 text-sm text-gray-700">DI-Kinder</span>
                                </label>
                                {specialConditions.hasDiKids && (
                                    <div className="flex items-center">
                                        <label htmlFor="diKidsCount" className="text-sm mr-2 shrink-0">Anzahl:</label>
                                        <input type="number" id="diKidsCount" name="diKidsCount" value={specialConditions.diKidsCount} onChange={handleSpecialConditionsChange} className="w-20 px-2 py-1 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red" placeholder="Anz."/>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700">Lehrperson-Typ</label>
                        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                            <label className="inline-flex items-center">
                                <input type="radio" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300" name="teacherType" value="regular" checked={teacherType === 'regular'} onChange={() => setTeacherType('regular')} />
                                <span className="ml-2 text-sm text-gray-700">LP mit Klassenleitungsfunktion (Normalfall)</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input type="radio" className="h-4 w-4 text-brand-red focus:ring-brand-red border-gray-300" name="teacherType" value="special" checked={teacherType === 'special'} onChange={() => setTeacherType('special')} />
                                <span className="ml-2 text-sm text-gray-700">SHP / DaZ LP</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Dimensionen & Subdimensionen auswählen</h3>
                    <div className="space-x-2">
                        <button onClick={handleSelectAll} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Alle auswählen</button>
                        <button onClick={handleDeselectAll} className="px-3 py-1 text-sm bg-gray-500 text-white rounded-md hover:bg-gray-600">Alle abwählen</button>
                    </div>
                </div>
                <div className="space-y-6">
                    {dimensionsToDisplay.map(dim => (
                        <div key={dim.id} className="border border-gray-200 rounded-lg overflow-hidden">
                            <h4 onClick={() => handleToggleDimension(dim.id)} className={`p-4 font-bold cursor-pointer ${dim.color} ${dim.textColor}`}>
                                {dim.title}
                            </h4>
                            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {dim.subdimensions.map(sub => (
                                    <label key={sub.id} className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-gray-100">
                                        <input
                                            type="checkbox"
                                            checked={!!selected[sub.id]}
                                            onChange={() => handleToggle(sub.id)}
                                            className="h-5 w-5 rounded border-gray-300 text-brand-red focus:ring-brand-red"
                                        />
                                        <span>{sub.title}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 mt-8">
                <button onClick={onCancel} className="px-8 py-3 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                    Abbrechen
                </button>
                <button onClick={handleStart} className="px-8 py-3 bg-brand-red text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                    Beobachtung starten
                </button>
            </div>
        </div>
    );
};

export default ObservationSetup;