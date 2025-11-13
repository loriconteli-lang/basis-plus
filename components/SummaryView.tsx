
import React, { useState } from 'react';
import { SavedObservation, RATING_LEVEL_DETAILS, Dimension, RatingLevel } from '../types';
import { DIMENSIONS, SPECIAL_DIMENSION } from '../constants';

// Make sure jspdf is available on the window object
declare const jspdf: any;

interface SummaryViewProps {
    observation: SavedObservation;
    onBackToDashboard: () => void;
}

const SummaryView: React.FC<SummaryViewProps> = ({ observation, onBackToDashboard }) => {
    const { data: observationData, subdimensions, details } = observation;
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const formatSpecialConditions = (conditions: SavedObservation['details']['specialConditions'] | undefined): string => {
        if (!conditions) return 'Keine Angabe';

        const parts: string[] = [];
        if (conditions.halfClass) parts.push('Halbklassenunterricht');
        if (conditions.daz) parts.push('Unterstützung durch DaZ-LP');
        if (conditions.shp) parts.push('Unterstützung durch SHP');
        if (conditions.assistance) parts.push('Unterstützung durch Assistenz');
        if (conditions.noTeachingDiploma) parts.push('LP ohne Lehrdiplom');
        if (conditions.hasVmKids && conditions.vmKidsCount) parts.push(`VM (ISR)-Kinder (${conditions.vmKidsCount})`);
        if (conditions.hasDiKids && conditions.diKidsCount) parts.push(`DI-Kinder (${conditions.diKidsCount})`);
        
        return parts.length > 0 ? parts.join(', ') : 'Keine Besonderheiten';
    };

    const handleDownloadPdf = async () => {
        if (isGeneratingPdf) return;
        setIsGeneratingPdf(true);

        try {
            const { jsPDF } = jspdf;
            const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
            
            const FONT_SIZES = { H1: 22, H2: 16, H3: 12, H4: 11, BODY: 10, SMALL: 8 };
            const MARGIN = 40;
            const PAGE_WIDTH = pdf.internal.pageSize.getWidth();
            const PAGE_HEIGHT = pdf.internal.pageSize.getHeight();
            const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
            let y = MARGIN;

            const checkAndAddPage = (requiredHeight: number) => {
                if (y + requiredHeight > PAGE_HEIGHT - MARGIN) {
                    pdf.addPage();
                    y = MARGIN;
                    return true;
                }
                return false;
            };
            
            const DIMENSION_COLORS: { [key: string]: string } = {
                'bg-blue-800': '#1e40af', 'bg-sky-600': '#0284c7', 'bg-teal-600': '#0d9488',
                'bg-red-600': '#dc2626', 'bg-green-700': '#15803d', 'bg-yellow-500': '#eab308',
                'bg-orange-500': '#f97316', 'bg-purple-700': '#7e22ce'
            };

            const RATING_HEX_COLORS: { [key in RatingLevel]: string } = {
                [RatingLevel.Entwicklungsstufe]: '#ef4444', [RatingLevel.Elementarstufe]: '#eab308',
                [RatingLevel.Zielstufe]: '#22c55e', [RatingLevel.Exzellenzstufe]: '#1d4ed8'
            };
            
            // --- PDF Header ---
            pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.H1).text('Unterrichtsbesuch', MARGIN, y);
            y += 25;
            pdf.setFont('helvetica', 'normal').setFontSize(FONT_SIZES.H2).setTextColor(100).text(details.teacherName, MARGIN, y);
            y += 40;
            pdf.setDrawColor(200).line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
            y += 25;

            // --- Details Section ---
            pdf.setFontSize(FONT_SIZES.BODY).setTextColor(0);
            const detailItems = [
                { label: 'Datum', value: new Date(details.observationDate).toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' }) },
                { label: 'Klasse', value: details.className },
                { label: 'Klassengrösse', value: details.classSize },
                { label: 'Fach', value: details.subject },
                { label: 'Schulhaus', value: details.schoolBuilding },
                { label: 'Dauer', value: details.visitDuration },
                { label: 'Lehrperson-Typ', value: details.teacherType === 'special' ? 'SHP / DaZ LP' : 'LP mit Klassenleitungsfunktion' },
                { label: 'Besonderheiten', value: formatSpecialConditions(details.specialConditions) },
            ];
            
            let detailX = MARGIN;
            const colWidth = CONTENT_WIDTH / 2;
            detailItems.forEach((item, index) => {
                if (index > 0 && index % 2 === 0) y += 20;
                detailX = MARGIN + (index % 2) * colWidth;
                pdf.setFont('helvetica', 'bold').text(item.label + ':', detailX, y);
                pdf.setFont('helvetica', 'normal').text(item.value, detailX + 90, y);
            });
            y += 40;

            // --- Body Content (NEW TABLE LAYOUT) ---
            const col1Width = CONTENT_WIDTH * 0.22;
            const col2Width = CONTENT_WIDTH * 0.48; // Smaller middle column
            const col3Width = CONTENT_WIDTH * 0.30; // Wider right column
            const col2X = MARGIN + col1Width;
            const col3X = MARGIN + col1Width + col2Width;

            const drawTableHeader = (yPos: number) => {
                pdf.setFillColor(230, 230, 230); // light gray
                pdf.rect(MARGIN, yPos, CONTENT_WIDTH, 25, 'F');
                pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.BODY).setTextColor(0);
                pdf.text('Subdimension', MARGIN + col1Width / 2, yPos + 17, { align: 'center' });
                pdf.text('Beispielindikatoren', col2X + col2Width / 2, yPos + 17, { align: 'center' });
                pdf.text('Notizen', col3X + col3Width / 2, yPos + 17, { align: 'center' });
                pdf.setDrawColor(180).line(MARGIN, yPos + 25, PAGE_WIDTH - MARGIN, yPos + 25);
                return 25; // header height
            };

            const dimensionsToDisplay = details.teacherType === 'special'
                ? [SPECIAL_DIMENSION, ...DIMENSIONS.slice(1)]
                : DIMENSIONS;

            const observedDimensions = dimensionsToDisplay.filter(dim =>
                dim.subdimensions.some(sub => subdimensions.find(s => s.id === sub.id))
            );

            for (const dim of observedDimensions) {
                checkAndAddPage(90); // Space for title + header
                
                const dimColor = DIMENSION_COLORS[dim.color] || '#333333';
                const [r, g, b] = dimColor.match(/\w\w/g)?.map((x) => parseInt(x, 16)) || [0,0,0];
                pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.H1).setTextColor(r,g,b);
                pdf.text(dim.title, MARGIN, y);
                y += 35;

                let headerHeight = drawTableHeader(y);
                y += headerHeight;

                const relevantSubdimensions = dim.subdimensions.filter(sub => observationData[sub.id]);
                pdf.setDrawColor(220).setLineWidth(0.5);
                pdf.line(MARGIN, y - headerHeight, MARGIN, y); // left border for header
                pdf.line(PAGE_WIDTH - MARGIN, y - headerHeight, PAGE_WIDTH - MARGIN, y); // right border for header


                for (const sub of relevantSubdimensions) {
                    const data = observationData[sub.id];
                    const highlightedIndicators = data.highlightedIndicators || {};
                    const strikethroughIndicators = data.strikethroughIndicators || {};

                    // 1. Calculate heights
                    const subTitleLines = pdf.splitTextToSize(sub.title, col1Width - 10);
                    const heightCol1 = subTitleLines.length * (FONT_SIZES.BODY + 2) + 10;
                    
                    const indicatorBodyFontSize = FONT_SIZES.BODY - 2; // Smaller font size
                    const indicatorLineHeight = indicatorBodyFontSize + 2.5;

                    let heightCol2 = 0;
                    const indicatorBlocksInfo = [];
                    const squareSize = 6;
                    const indicatorTextMargin = 5 + (4 * (squareSize + 2));
                    const indicatorTextWidth = col2Width - indicatorTextMargin - 5;
                    
                    for (const level of Object.values(RatingLevel)) {
                        const text = sub.indicators[level];
                        const lines = pdf.setFontSize(indicatorBodyFontSize).splitTextToSize(text, indicatorTextWidth);
                        const blockHeight = lines.length * indicatorLineHeight + 10;
                        heightCol2 += blockHeight;
                        indicatorBlocksInfo.push({ level, blockHeight });
                    }

                    let notesLines: string[] = [];
                    let heightCol3 = 20;
                    if (data && data.notes) {
                        const notesFontSize = FONT_SIZES.BODY - 2; // Smaller font size for notes
                        const notesLineHeight = notesFontSize + 2;
                        pdf.setFontSize(notesFontSize); // Set font size for calculation
                        notesLines = pdf.splitTextToSize(data.notes, col3Width - 10);
                        pdf.setFontSize(FONT_SIZES.BODY); // Reset font size
                        heightCol3 = notesLines.length * notesLineHeight + 10;
                    }

                    const rowHeight = data.notObserved ? 60 : Math.max(heightCol1, heightCol2, heightCol3);

                    if (checkAndAddPage(rowHeight)) {
                        headerHeight = drawTableHeader(y);
                        y += headerHeight;
                        pdf.setDrawColor(220).setLineWidth(0.5);
                        pdf.line(MARGIN, y - headerHeight, MARGIN, y);
                        pdf.line(PAGE_WIDTH - MARGIN, y - headerHeight, PAGE_WIDTH - MARGIN, y);
                    }
                    
                    const rowStartY = y;
                    
                    pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.BODY).setTextColor(0);
                    pdf.text(subTitleLines, MARGIN + 5, rowStartY + 15);

                    if (data.notObserved) {
                        pdf.setFont('helvetica', 'italic').setFontSize(FONT_SIZES.BODY).setTextColor(120);
                        pdf.text('Nicht beobachtet.', col2X + 5, rowStartY + rowHeight / 2);
                    } else {
                        let yIndicator = rowStartY;
                        for (const block of indicatorBlocksInfo) {
                             const { level, blockHeight } = block;
                             const details = RATING_LEVEL_DETAILS[level];
                            if (data.rating === level) {
                                pdf.setFillColor(254, 249, 195); // yellow-100
                                pdf.rect(col2X, yIndicator, col2Width, blockHeight, 'F');
                            }
                            
                            let squareX = col2X + 5;
                            for (let i = 0; i < details.blocks; i++) {
                                const [r, g, b] = RATING_HEX_COLORS[level].match(/\w\w/g)?.map((x) => parseInt(x, 16)) || [0,0,0];
                                pdf.setFillColor(r, g, b);
                                pdf.rect(squareX, yIndicator + (blockHeight / 2) - (squareSize / 2), squareSize, squareSize, 'F');
                                squareX += squareSize + 2;
                            }
                            
                            // Word-by-word rendering
                            pdf.setFont('helvetica', data.rating === level ? 'bold' : 'normal').setFontSize(indicatorBodyFontSize).setTextColor(80);
                            
                            const indicatorText = sub.indicators[level];
                            const words = indicatorText.split(/(\s+)/);
                            const levelHighlights = highlightedIndicators[level] || [];
                            const levelStrikethroughs = strikethroughIndicators[level] || [];

                            let currentX = col2X + indicatorTextMargin;
                            let currentY = yIndicator + 10;
                            let wordCounter = -1;

                            for (const segment of words) {
                                if (segment.trim() === '') {
                                    const spaceWidth = pdf.getStringUnitWidth(segment) * pdf.getFontSize() / pdf.internal.scaleFactor;
                                    currentX += spaceWidth;
                                    continue;
                                }

                                wordCounter++;
                                const isHighlighted = levelHighlights.includes(wordCounter);
                                const isStruck = levelStrikethroughs.includes(wordCounter);
                                const wordWidth = pdf.getStringUnitWidth(segment) * pdf.getFontSize() / pdf.internal.scaleFactor;

                                if (currentX + wordWidth > col2X + col2Width - 5) {
                                    currentY += indicatorLineHeight;
                                    currentX = col2X + indicatorTextMargin;
                                }

                                if (isHighlighted) {
                                    pdf.setFillColor(253, 224, 71); // yellow-300
                                    pdf.rect(currentX - 0.5, currentY - indicatorBodyFontSize + 1, wordWidth + 1, indicatorBodyFontSize, 'F');
                                }

                                pdf.text(segment, currentX, currentY);

                                if (isStruck) {
                                    pdf.setDrawColor(80).setLineWidth(0.5);
                                    pdf.line(currentX, currentY - indicatorBodyFontSize / 2 + 2, currentX + wordWidth, currentY - indicatorBodyFontSize / 2 + 2);
                                }
                                currentX += wordWidth;
                            }
                            
                            yIndicator += blockHeight;
                        }
                    }

                    if (notesLines.length > 0) {
                        pdf.setFont('helvetica', 'normal').setFontSize(FONT_SIZES.BODY - 2);
                        pdf.text(notesLines, col3X + 5, rowStartY + 15);
                    }

                    pdf.setDrawColor(220).setLineWidth(0.5);
                    pdf.line(MARGIN, rowStartY + rowHeight, PAGE_WIDTH - MARGIN, rowStartY + rowHeight);
                    pdf.line(MARGIN, rowStartY, MARGIN, rowStartY + rowHeight);
                    pdf.line(col2X, rowStartY, col2X, rowStartY + rowHeight);
                    pdf.line(col3X, rowStartY, col3X, rowStartY + rowHeight);
                    pdf.line(PAGE_WIDTH - MARGIN, rowStartY, PAGE_WIDTH - MARGIN, rowStartY + rowHeight);
                    
                    y += rowHeight;
                }
                y += 30;
            }

            // --- Footer with Signatures (on last page) ---
            const signatureHeight = 120;
            if (y + signatureHeight > PAGE_HEIGHT - MARGIN) {
                pdf.addPage();
                y = MARGIN;
            }
            const finalPage = pdf.internal.getNumberOfPages();
            pdf.setPage(finalPage);

            const signatureY = PAGE_HEIGHT - MARGIN - 80;
            pdf.setFontSize(FONT_SIZES.BODY).setTextColor(0);
            
            pdf.setDrawColor(0).line(MARGIN, signatureY, MARGIN + (CONTENT_WIDTH / 2) - 20, signatureY);
            pdf.text('Schulleitung', MARGIN, signatureY + 15);

            pdf.line(MARGIN + (CONTENT_WIDTH / 2) + 20, signatureY, PAGE_WIDTH - MARGIN, signatureY);
            pdf.text('Lehrperson', MARGIN + (CONTENT_WIDTH / 2) + 20, signatureY + 15);
            
            pdf.line(MARGIN, signatureY + 50, MARGIN + (CONTENT_WIDTH / 2) - 20, signatureY + 50);
            pdf.text('Ort, Datum', MARGIN, signatureY + 65);

            // --- Page Numbers ---
            for (let i = 1; i <= finalPage; i++) {
                pdf.setPage(i);
                pdf.setFont('helvetica', 'normal').setFontSize(FONT_SIZES.SMALL).setTextColor(150);
                pdf.text(`Seite ${i} von ${finalPage}`, PAGE_WIDTH / 2, PAGE_HEIGHT - 20, { align: 'center' });
            }

            pdf.save(`Beobachtung_${details.teacherName.replace(/ /g, '_')}_${details.observationDate}.pdf`);
        } catch (error) {
            console.error("Failed to generate PDF", error);
            alert("Ein Fehler ist beim Erstellen des PDFs aufgetreten.");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    const observedDimensions = (details.teacherType === 'special'
        ? [SPECIAL_DIMENSION, ...DIMENSIONS.slice(1)]
        : DIMENSIONS
    ).filter(dim => dim.subdimensions.some(sub => subdimensions.find(s => s.id === sub.id)));

    return (
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-md border border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">Zusammenfassung der Beobachtung</h2>
                    <div className="text-gray-600 mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm">
                        <p><strong>Lehrperson:</strong> {details.teacherName}</p>
                        <p><strong>Klasse:</strong> {details.className}</p>
                        <p><strong>Klassengrösse:</strong> {details.classSize}</p>
                        <p><strong>Datum:</strong> {new Date(details.observationDate).toLocaleDateString('de-DE')}</p>
                        <p><strong>Fach:</strong> {details.subject}</p>
                        <p><strong>Schulhaus:</strong> {details.schoolBuilding}</p>
                        <p><strong>Dauer:</strong> {details.visitDuration}</p>
                        <p><strong>Lehrperson-Typ:</strong> {details.teacherType === 'special' ? 'SHP / DaZ LP' : 'LP mit Klassenleitungsfunktion'}</p>
                        <p><strong>Besonderheiten:</strong> {formatSpecialConditions(details.specialConditions)}</p>
                    </div>
                </div>
                <div className="flex space-x-2 mt-4 sm:mt-0">
                    <button
                        onClick={handleDownloadPdf}
                        disabled={isGeneratingPdf}
                        className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-wait"
                    >
                        {isGeneratingPdf ? 'Generiere...' : 'PDF Herunterladen'}
                    </button>
                    <button
                        onClick={onBackToDashboard}
                        className="px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 transition-colors"
                    >
                        Zum Dashboard
                    </button>
                </div>
            </div>
            
            {/* On-screen summary view */}
            <div>
                 <div className="mb-6 p-3 border-l-4 border-brand-red bg-red-50">
                    <h1 className="text-xl font-bold text-gray-800">Unterrichtsbesuch: {details.teacherName}</h1>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 text-sm text-gray-700">
                        <p><strong>Datum:</strong> {new Date(details.observationDate).toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <p><strong>Klasse:</strong> {details.className}</p>
                        <p><strong>Klassengrösse:</strong> {details.classSize}</p>
                        <p><strong>Fach:</strong> {details.subject}</p>
                        <p><strong>Schulhaus:</strong> {details.schoolBuilding}</p>
                        <p><strong>Dauer:</strong> {details.visitDuration}</p>
                        <p><strong>Lehrperson-Typ:</strong> {details.teacherType === 'special' ? 'SHP / DaZ LP' : 'LP mit Klassenleitungsfunktion'}</p>
                        <p className="col-span-2"><strong>Besonderheiten:</strong> {formatSpecialConditions(details.specialConditions)}</p>
                    </div>
                </div>
                <div className="space-y-6">
                    {observedDimensions.map(dim => (
                        <div key={dim.id}>
                            <div className={`p-2 rounded-t-md ${dim.color} ${dim.textColor}`}>
                                <h3 className="text-lg font-bold">{dim.title}</h3>
                            </div>
                            <div className="border rounded-b-md p-3 space-y-3">
                                {dim.subdimensions.filter(sub => observationData[sub.id]).map(sub => {
                                    const data = observationData[sub.id];
                                    return (
                                        <div key={sub.id} className="border-b last:border-b-0 pb-3 mb-3">
                                            <h4 className="text-base font-semibold text-gray-800">{sub.title}</h4>
                                            <div className="my-2 space-y-3">
                                                {data.notObserved ? (
                                                    <div>
                                                        <h5 className="font-semibold text-gray-700 mb-1 text-xs">Beurteilung:</h5>
                                                        <div className="p-2 bg-yellow-50 rounded-md text-xs text-gray-700 italic border border-yellow-200">Nicht beobachtet.</div>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <h5 className="font-semibold text-gray-700 mb-1 text-xs">Beurteilung und Indikatoren:</h5>
                                                        <div className="bg-gray-50 p-2 rounded-md border text-xs"><ul className="space-y-2">
                                                            {Object.entries(RATING_LEVEL_DETAILS).map(([level, details]) => {
                                                                const isSelected = data.rating === level;
                                                                const indicatorText = sub.indicators[level as keyof typeof sub.indicators];
                                                                const words = indicatorText.split(/(\s+)/);
                                                                const highlightedIndices = data.highlightedIndicators?.[level as RatingLevel] || [];
                                                                const strikethroughIndices = data.strikethroughIndicators?.[level as RatingLevel] || [];
                                                                let wordCounter = -1;
                                                                
                                                                return (
                                                                    <li key={level} className={`flex items-start p-1.5 rounded-md transition-all ${isSelected ? 'bg-yellow-100 ring-2 ring-yellow-300' : ''}`}>
                                                                        <div className="flex-shrink-0 w-28 font-bold flex items-center pt-0.5">
                                                                            <div className={`${details.color} h-2 w-2 rounded-full mr-1.5`}></div>{details.label}
                                                                        </div>
                                                                        <p className={`flex-1 ${isSelected ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>
                                                                            {words.map((segment, index) => {
                                                                                if (segment.trim() === '') return <span key={index}>{segment}</span>;
                                                                                wordCounter++;
                                                                                const isHighlighted = highlightedIndices.includes(wordCounter);
                                                                                const isStruck = strikethroughIndices.includes(wordCounter);
                                                                                
                                                                                const classes = [
                                                                                    isHighlighted ? 'bg-yellow-300 rounded px-0.5' : '',
                                                                                    isStruck ? 'line-through' : ''
                                                                                ].filter(Boolean).join(' ');

                                                                                if (classes) {
                                                                                     return <span key={index} className={classes}>{segment}</span>;
                                                                                }
                                                                                return <span key={index}>{segment}</span>;
                                                                            })}
                                                                        </p>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul></div>
                                                    </div>
                                                )}
                                                {data.notes && (
                                                    <div>
                                                        <h5 className="font-semibold text-gray-700 mb-1 text-xs">Notizen:</h5>
                                                        <p className="text-gray-600 whitespace-pre-wrap bg-white border p-2 rounded-md text-xs">{data.notes}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                 <div className="mt-3 p-2 bg-gray-100 rounded-md">
                                    <h5 className="font-bold text-gray-800 text-xs">Qualitätsanspruch ({dim.title})</h5>
                                    <p className="text-xs text-gray-700 mt-1 italic whitespace-pre-wrap">{dim.qualityStandard}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SummaryView;