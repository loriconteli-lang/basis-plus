import React, { useState } from 'react';
import { SavedObservation, RatingLevel, RATING_LEVEL_DETAILS, Observation } from '../types';
import { DIMENSIONS, SPECIAL_DIMENSION } from '../constants';

interface ObservationViewProps {
    observation: SavedObservation;
    onUpdate: (observation: SavedObservation) => void;
    onFinish: () => void;
}

const ObservationView: React.FC<ObservationViewProps> = ({ observation, onUpdate, onFinish }) => {
    const { subdimensions, data: observationData, details } = observation;
    const [activeSubdimensionId, setActiveSubdimensionId] = useState<string | null>(subdimensions[0]?.id || null);

    const dimensionsToDisplay = details.teacherType === 'special'
        ? [SPECIAL_DIMENSION, ...DIMENSIONS.slice(1)]
        : DIMENSIONS;

    const activeSubdimension = subdimensions.find(s => s.id === activeSubdimensionId);
    const activeDimension = dimensionsToDisplay.find(d => d.subdimensions.some(s => s.id === activeSubdimensionId));
    const isNotObserved = activeSubdimensionId ? observationData[activeSubdimensionId]?.notObserved || false : false;

    const handleLocalUpdate = (subdimensionId: string, newObservationData: Partial<Observation>) => {
        const currentData = observationData[subdimensionId] || { rating: null, notes: '', notObserved: false };
        const updatedData = { ...currentData, ...newObservationData };
        const newData = { ...observation.data, [subdimensionId]: updatedData };
        onUpdate({ ...observation, data: newData });
    };
    
    const handleToggleNotObserved = () => {
        if (!activeSubdimensionId) return;
        const currentData = observationData[activeSubdimensionId] || { rating: null, notes: '' };
        const newIsNotObserved = !currentData.notObserved;
        handleLocalUpdate(activeSubdimensionId, {
            notObserved: newIsNotObserved,
            rating: newIsNotObserved ? null : currentData.rating,
        });
    };

    const handleRatingSelect = (level: RatingLevel) => {
        if (!activeSubdimensionId) return;
        handleLocalUpdate(activeSubdimensionId, { 
            rating: level,
            notObserved: false
        });
    };
    
    const handleWordToggle = (level: RatingLevel, wordIndex: number) => {
        if (!activeSubdimensionId) return;

        const currentData = observationData[activeSubdimensionId] || { rating: null, notes: '' };
        const currentHighlights = currentData.highlightedIndicators || {};
        const levelHighlights = currentHighlights[level] || [];
        const isHighlighted = levelHighlights.includes(wordIndex);

        const newLevelHighlights = isHighlighted
            ? levelHighlights.filter(i => i !== wordIndex)
            : [...levelHighlights, wordIndex];

        const newHighlights = { ...currentHighlights };
        if (newLevelHighlights.length > 0) {
            newHighlights[level] = newLevelHighlights;
        } else {
            delete newHighlights[level];
        }

        handleLocalUpdate(activeSubdimensionId, {
            highlightedIndicators: newHighlights
        });
    };

    const handleWordDoubleClick = (level: RatingLevel, wordIndex: number) => {
        if (!activeSubdimensionId) return;

        const currentData = observationData[activeSubdimensionId] || { rating: null, notes: '' };
        const currentStrikethroughs = currentData.strikethroughIndicators || {};
        const levelStrikethroughs = currentStrikethroughs[level] || [];
        const isStruck = levelStrikethroughs.includes(wordIndex);

        const newLevelStrikethroughs = isStruck
            ? levelStrikethroughs.filter(i => i !== wordIndex)
            : [...levelStrikethroughs, wordIndex];

        const newStrikethroughs = { ...currentStrikethroughs };
        if (newLevelStrikethroughs.length > 0) {
            newStrikethroughs[level] = newLevelStrikethroughs;
        } else {
            delete newStrikethroughs[level];
        }
        
        handleLocalUpdate(activeSubdimensionId, {
            strikethroughIndicators: newStrikethroughs
        });
    };

    return (
        <div className="flex flex-col md:flex-row gap-8">
            <aside className="w-full md:w-1/3 lg:w-1/4">
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 sticky top-8">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Navigation</h3>
                    <nav className="space-y-4">
                        {dimensionsToDisplay.map(dim => {
                            const relevantSubdimensions = dim.subdimensions.filter(s => subdimensions.some(sub => sub.id === s.id));
                            if (relevantSubdimensions.length === 0) return null;
                            return (
                                <div key={dim.id}>
                                    <h4 className={`font-bold p-2 rounded ${dim.color} ${dim.textColor}`}>{dim.title}</h4>
                                    <ul className="mt-2 space-y-1 pl-2 border-l-2">
                                        {relevantSubdimensions.map(sub => (
                                            <li key={sub.id}>
                                                <button
                                                    onClick={() => setActiveSubdimensionId(sub.id)}
                                                    className={`w-full text-left px-3 py-2 rounded-md transition-colors text-sm ${activeSubdimensionId === sub.id ? 'bg-brand-red text-white font-semibold' : 'hover:bg-gray-100'}`}
                                                >
                                                    {sub.title}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </nav>
                     <button
                        onClick={onFinish}
                        className="w-full mt-6 py-3 px-4 bg-green-600 text-white font-bold rounded-lg shadow-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                        Beobachtung abschliessen & Speichern
                    </button>
                </div>
            </aside>

            <main className="w-full md:w-2/3 lg:w-3/4">
                {activeSubdimension && activeDimension && activeSubdimensionId ? (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 space-y-6">
                        <div>
                            <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${activeDimension.color} ${activeDimension.textColor}`}>{activeDimension.title}</span>
                            <h2 className="text-3xl font-bold mt-2 text-gray-800">{activeSubdimension.title}</h2>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <h4 className="text-lg font-semibold mb-2 text-gray-700">Beispielindikatoren</h4>
                            <ul className="space-y-3 text-sm text-gray-600">
                                {Object.entries(RATING_LEVEL_DETAILS).map(([level, details]) => {
                                    const indicatorText = activeSubdimension.indicators[level as RatingLevel];
                                    const words = indicatorText.split(/(\s+)/);
                                    const highlightedIndices = observationData[activeSubdimensionId]?.highlightedIndicators?.[level as RatingLevel] || [];
                                    const struckIndices = observationData[activeSubdimensionId]?.strikethroughIndicators?.[level as RatingLevel] || [];
                                    let wordCounter = -1;
                                    
                                    return (
                                    <li key={level} className="flex items-start">
                                        <div className="flex-shrink-0 w-32 font-semibold flex items-center pt-0.5">
                                            <div className={`${details.color} h-2.5 w-2.5 rounded-full mr-2`}></div>
                                            {details.label}
                                        </div>
                                        <p className="flex-1">
                                            {words.map((segment, index) => {
                                                if (segment.trim() === '') {
                                                    return <span key={index}>{segment}</span>;
                                                }
                                                wordCounter++;
                                                const currentWordIndex = wordCounter;
                                                const isHighlighted = highlightedIndices.includes(currentWordIndex);
                                                const isStruck = struckIndices.includes(currentWordIndex);
                                                
                                                return (
                                                    <span
                                                        key={index}
                                                        onClick={() => handleWordToggle(level as RatingLevel, currentWordIndex)}
                                                        onDoubleClick={() => handleWordDoubleClick(level as RatingLevel, currentWordIndex)}
                                                        className={`cursor-pointer transition-colors ${isHighlighted ? 'bg-yellow-300 rounded px-0.5' : 'hover:bg-yellow-100'} ${isStruck ? 'line-through' : ''}`}
                                                    >
                                                        {segment}
                                                    </span>
                                                );
                                            })}
                                        </p>
                                    </li>
                                )})}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-lg font-semibold mb-2 text-gray-700">Notizen</h4>
                            <textarea
                                value={observationData[activeSubdimensionId]?.notes || ''}
                                onChange={(e) => handleLocalUpdate(activeSubdimensionId, { notes: e.target.value })}
                                rows={8}
                                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                                placeholder="Beobachtungen und Notizen hier eintragen..."
                            />
                        </div>

                        <div className="border-t pt-6">
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="text-lg font-semibold text-gray-700">Bewertungsstufe</h4>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isNotObserved}
                                        onChange={handleToggleNotObserved}
                                        className="h-5 w-5 rounded border-gray-300 text-brand-red focus:ring-brand-red"
                                    />
                                    <span className="text-gray-700 text-sm">Nicht beobachtet</span>
                                </label>
                            </div>
                            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${isNotObserved ? 'opacity-50 pointer-events-none' : ''}`}>
                                {Object.values(RatingLevel).map(level => {
                                    const details = RATING_LEVEL_DETAILS[level];
                                    const isSelected = observationData[activeSubdimensionId]?.rating === level;
                                    return (
                                        <button
                                            key={level}
                                            onClick={() => handleRatingSelect(level)}
                                            className={`p-4 rounded-lg text-left transition-all transform hover:scale-105 ${isSelected ? `${details.color} text-white shadow-lg scale-105` : 'bg-white shadow-sm border'}`}
                                        >
                                            <div className="flex items-center space-x-2 mb-1">
                                                {Array.from({ length: details.blocks }).map((_, i) => (
                                                    <div key={i} className={`h-4 w-4 rounded-sm ${isSelected ? 'bg-white' : details.color}`}></div>
                                                ))}
                                            </div>
                                            <p className={`font-bold ${isSelected ? 'text-white' : 'text-gray-800'}`}>{details.label}</p>
                                            <p className={`text-sm ${isSelected ? 'text-gray-100' : 'text-gray-600'}`}>{details.description}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="bg-white p-8 text-center rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-700">Bitte wählen Sie eine Subdimension aus der Navigation aus, um zu beginnen.</h2>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ObservationView;