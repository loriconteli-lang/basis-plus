
import React, { useState, useEffect } from 'react';
import { SingleStudentObservation, TimedNote } from '../types';
import { GoogleGenAI } from '@google/genai';

// Make sure jspdf is available on the window object
declare const jspdf: any;

// Simple UUID generator
const uuid = () => crypto.randomUUID();

interface SingleStudentViewProps {
    observation: SingleStudentObservation;
    onUpdate: (observation: SingleStudentObservation) => void;
    onBackToDashboard: () => void;
}

const ReportViewer = ({ reportContent }: { reportContent: string }) => {
    const lines = reportContent.split('\n');
    let htmlOutput = '';
    let inList = false;
    let inDetailsBlock = false;

    const closeBlocks = () => {
        if (inList) {
            htmlOutput += '</ul>';
            inList = false;
        }
        if (inDetailsBlock) {
            htmlOutput += '</div>';
            inDetailsBlock = false;
        }
    };

    for (const line of lines) {
        if (line.trim() === '') continue;

        if (line.startsWith('**') && line.includes(':**')) {
            if (!inDetailsBlock) {
                closeBlocks();
                htmlOutput += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mb-4 text-sm">';
                inDetailsBlock = true;
            }
            const parts = line.split(/:\s*/);
            const label = parts[0].replace(/\*\*/g, '');
            const value = parts.slice(1).join(': ');
            htmlOutput += `<div class="flex"><strong class="font-semibold text-gray-600 w-32 shrink-0">${label}:</strong><span class="text-gray-800">${value}</span></div>`;
        } else {
            closeBlocks(); 
            if (line.startsWith('- ')) {
                if (!inList) {
                    htmlOutput += '<ul class="list-disc list-inside space-y-2 text-gray-700 leading-relaxed mt-2 text-sm">';
                    inList = true;
                }
                htmlOutput += `<li>${line.substring(2)}</li>`;
            } else {
                if (line.startsWith('# ')) {
                    htmlOutput += `<h1 class="text-2xl font-bold text-gray-900 mt-4 mb-3 pb-2 border-b">${line.substring(2)}</h1>`;
                } else if (line.startsWith('## ')) {
                    htmlOutput += `<h2 class="text-xl font-semibold text-gray-800 mt-6 mb-2">${line.substring(3)}</h2>`;
                } else if (line.startsWith('**')) {
                    htmlOutput += `<h3 class="font-semibold text-gray-700 mt-4 mb-1">${line.replace(/\*\*/g, '')}</h3>`;
                } else if (line.startsWith('---')) {
                    htmlOutput += '<hr class="my-6 border-gray-200" />';
                } else {
                    htmlOutput += `<p class="text-gray-700 leading-relaxed text-sm">${line}</p>`;
                }
            }
        }
    }
    closeBlocks();

    return (
        <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: htmlOutput }} />
    );
};

const formatContextDetails = (details: SingleStudentObservation['details']): string[] => {
    const contextLines: string[] = [];
    const supports = [
        details.supportByAssistant && 'Assistenz',
        details.supportBySHP && 'SHP'
    ].filter(Boolean).join(', ');

    const classInfo = [
        details.halfClass && 'Halbklasse',
        details.vmKidsPresent && 'VM Kinder anwesend',
        details.diKidsPresent && 'DI Kinder anwesend'
    ].filter(Boolean).join(', ');
    
    const location = [
        details.locationClassroom && 'Klassenzimmer',
        details.locationGroupRoom && 'Gruppenraum'
    ].filter(Boolean).join(', ');

    const setting = [
        details.settingClass && 'Klassenverband',
        details.settingSmallGroup && 'Kleingruppe'
    ].filter(Boolean).join(', ');

    if (supports) contextLines.push(`**Unterstützung:** ${supports}`);
    if (classInfo) contextLines.push(`**Klassenkontext:** ${classInfo}`);
    if (location) contextLines.push(`**Ort:** ${location}`);
    if (setting) contextLines.push(`**Setting:** ${setting}`);

    return contextLines;
};

const SingleStudentView: React.FC<SingleStudentViewProps> = ({ observation, onUpdate, onBackToDashboard }) => {
    const [notes, setNotes] = useState<TimedNote[]>(observation.notes);
    const [report, setReport] = useState<string>(observation.report || '');
    const [pedagogicalAssessment, setPedagogicalAssessment] = useState<string>(observation.pedagogicalAssessment || '');
    const [recommendationsForTeacher, setRecommendationsForTeacher] = useState<string>(observation.recommendationsForTeacher || '');
    const [recommendationsForParents, setRecommendationsForParents] = useState<string>(observation.recommendationsForParents || '');
    
    const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
    const [isRecommendationsModalOpen, setIsRecommendationsModalOpen] = useState(false);

    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [isEditingReport, setIsEditingReport] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState('');
    
    const handleNoteChange = (id: string, field: 'timestamp' | 'note', value: string) => {
        const updatedNotes = notes.map(note => note.id === id ? { ...note, [field]: value } : note);
        setNotes(updatedNotes);
        onUpdate({ ...observation, notes: updatedNotes });
    };

    const addNote = () => {
        const newNote: TimedNote = {
            id: uuid(),
            timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
            note: ''
        };
        const updatedNotes = [...notes, newNote];
        setNotes(updatedNotes);
        onUpdate({ ...observation, notes: updatedNotes });
    };

    const deleteNote = (id: string) => {
        const updatedNotes = notes.filter(note => note.id !== id);
        setNotes(updatedNotes);
        onUpdate({ ...observation, notes: updatedNotes });
    };

    const handleCreateReport = () => {
        const notesString = notes.length > 0
            ? notes.map(n => `- ${n.timestamp}: ${n.note}`).join('\n')
            : 'Keine spezifischen Beobachtungen protokolliert.';
        
        const contextLines = formatContextDetails(observation.details);
        const contextString = contextLines.length > 0 ? '\n' + contextLines.join('\n') : '';

        let reportSections = [
`# Beobachtungsbericht: ${observation.details.studentName}

**Datum:** ${new Date(observation.details.date).toLocaleDateString('de-DE')}
**Klasse:** ${observation.details.className}
**Lehrperson(en):** ${observation.details.teacher}
**Schule:** ${observation.details.school}
**Beobachter/in:** ${observation.details.observer}

---

## 1. Ausgangslage & Beobachtungssituation

**Ausgangslage:**
${observation.details.initialSituation || 'Keine Angaben.'}

**Beobachtungssituation:**
${observation.details.observationSituation || 'Keine Angaben.'}${contextString}

---

## 2. Beobachtungsprotokoll

${notesString}`
        ];

        if (pedagogicalAssessment) {
            reportSections.push(
`---

## 3. Pädagogische Einschätzung

${pedagogicalAssessment}`
            );
        }

        if (recommendationsForTeacher || recommendationsForParents) {
            const teacherRec = recommendationsForTeacher ? `**Für die Lehrperson:**\n${recommendationsForTeacher}` : '';
            const parentRec = recommendationsForParents ? `**Für die Eltern:**\n${recommendationsForParents}` : '';
            reportSections.push(
`---

## 4. Empfehlungen und nächste Schritte

${teacherRec}
${teacherRec && parentRec ? '\n' : ''}
${parentRec}`
            );
        }
        
        const fullReport = reportSections.join('\n\n').trim();
        setReport(fullReport);
        onUpdate({ ...observation, report: fullReport });
        setIsEditingReport(false);
        alert("Bericht wurde erfolgreich erstellt und wird unten angezeigt.");
    };

    const handleAnalyzeWithAI = async () => {
        if (notes.length === 0) {
            alert("Bitte fügen Sie zuerst Beobachtungsnotizen hinzu.");
            return;
        }

        setIsAnalyzing(true);
        setAnalysisError('');

        const contextString = formatContextDetails(observation.details)
            .map(l => l.replace(/\*\*/g, ''))
            .join(', ');

        const notesString = notes.map(n => `- ${n.timestamp}: ${n.note}`).join('\n');

        const prompt = `
Du bist ein erfahrener Schulpsychologe und Experte für pädagogische Berichte in der Schweiz. Deine Aufgabe ist es, aus den folgenden Stichpunkten einen detaillierten und professionell formulierten Beobachtungsbericht für einen Schüler zu erstellen. Halte dich exakt an die vorgegebene Gliederung und den Stil eines professionellen Berichts. Formuliere die Sätze aus und präsentiere den Bericht in einem sachlichen, professionellen Ton.

**Hier sind die Informationen zur Beobachtung:**
*   **Schüler/in:** ${observation.details.studentName}
*   **Datum:** ${new Date(observation.details.date).toLocaleDateString('de-DE')}
*   **Klasse:** ${observation.details.className}
*   **Lehrperson(en):** ${observation.details.teacher}
*   **Schule:** ${observation.details.school}
*   **Beobachter/in:** ${observation.details.observer}
*   **Ausgangslage:** ${observation.details.initialSituation || 'Keine Angaben.'}
*   **Beobachtungssituation:** ${observation.details.observationSituation || 'Keine Angaben.'}
*   **Kontext:** ${contextString}

**Protokollierte Beobachtungen (Zeitstempel und Notiz):**
${notesString}

**Bestehende pädagogische Einschätzung (falls vorhanden, berücksichtigen und ausbauen):**
${pedagogicalAssessment || 'Noch keine.'}

**Bestehende Empfehlungen (falls vorhanden, berücksichtigen und ausbauen):**
${recommendationsForTeacher ? `Für Lehrperson: ${recommendationsForTeacher}\n` : ''}${recommendationsForParents ? `Für Eltern: ${recommendationsForParents}` : ''}

**AUFGABE:**
Erstelle nun den vollständigen Bericht als Markdown. Nutze die folgenden Überschriften und Gliederungspunkte. Fasse die stichpunktartigen Beobachtungen unter den passenden Überschriften zusammen und formuliere sie in ganzen Sätzen.

---

# Beobachtungsbericht: ${observation.details.studentName}

**Datum:** ${new Date(observation.details.date).toLocaleDateString('de-DE')}
**Klasse:** ${observation.details.className}
**Lehrpersonen:** ${observation.details.teacher}
**Schule:** ${observation.details.school}
**Beobachter:** ${observation.details.observer}

## Ausgangslage
[Hier die Ausgangslage ausformulieren.]

## Beobachtungssituation
[Hier die Beobachtungssituation und den Kontext beschreiben.]

## Beobachtungen

### Soziales Verhalten und Selbststeuerung
[Fasse hier relevante Notizen zusammen. Z.B. Interaktion mit Mitschülern, Lehrperson, Regelverständnis, Impulskontrolle.]

### Aufmerksamkeit und Konzentration
[Fasse hier relevante Notizen zusammen. Z.B. Ablenkbarkeit, Ausdauer bei Aufgaben, Fokus.]

### Motorik und Körperhaltung
[Fasse hier relevante Notizen zusammen. Z.B. Grob- und Feinmotorik, Sitzhaltung, Bewegungsdrang.]

### Emotionale Regulation
[Fasse hier relevante Notizen zusammen. Z.B. Umgang mit Frustration, emotionale Reaktionen, Stimmungsbild.]

### Arbeitsverhalten und Lernstand
[Fasse hier relevante Notizen zusammen. Z.B. Aufgabenverständnis, Selbstständigkeit, Herangehensweise an Aufgaben, erkennbare Stärken/Schwächen.]

## Pädagogische Einschätzung
[Formuliere hier eine zusammenfassende pädagogische Einschätzung basierend auf allen Beobachtungen. Integriere die bereits vorhandene Einschätzung, falls eine existiert.]

## Was wird bereits gemacht?
[Schlage basierend auf den Beobachtungen 2-3 bereits laufende, sinnvolle pädagogische Massnahmen im Unterricht vor, wie z.B. strukturierte Abläufe, feste Bezugspersonen, etc.]

## Empfehlung aus Sicht der Schulleitung
[Formuliere hier klare, handlungsorientierte Empfehlungen. Dies könnte weitere Abklärungen, spezifische Fördermassnahmen oder Gespräche beinhalten. Integriere die bereits vorhandenen Empfehlungen, falls welche existieren.]
`;

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const generatedReport = response.text;
            setReport(generatedReport);
            onUpdate({ ...observation, report: generatedReport });
            setIsEditingReport(false);
        } catch (e) {
            console.error(e);
            setAnalysisError("Ein Fehler ist bei der Analyse aufgetreten. Bitte versuchen Sie es erneut.");
        } finally {
            setIsAnalyzing(false);
        }
    };


    const handleReportChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newReport = e.target.value;
        setReport(newReport);
        onUpdate({ ...observation, report: newReport });
    };

    const copyReportToClipboard = () => {
        navigator.clipboard.writeText(report).then(() => {
            alert('Bericht in die Zwischenablage kopiert!');
        }, (err) => {
            alert('Fehler beim Kopieren des Berichts.');
            console.error('Could not copy text: ', err);
        });
    };
    
     const handleDownloadPdf = async () => {
        if (!report) {
            alert("Es gibt keinen Bericht zum Herunterladen. Bitte erstellen Sie zuerst den Bericht.");
            return;
        }
        setIsGeneratingPdf(true);

        try {
            const { jsPDF } = jspdf;
            const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

            const FONT_SIZES = { H1: 18, H2: 14, H3: 12, BODY: 10, SMALL: 8 };
            const MARGIN = 50;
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

            const lines = report.split('\n');
            
            for (const line of lines) {
                const lineHeightBody = FONT_SIZES.BODY * 1.25;
                const lineHeightH1 = FONT_SIZES.H1 * 1.25;
                const lineHeightH2 = FONT_SIZES.H2 * 1.25;
                
                if (line.trim() === '') {
                    y += lineHeightBody / 2;
                    continue;
                }

                if (line.startsWith('# ')) {
                    checkAndAddPage(lineHeightH1 + 10);
                    y += 10;
                    pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.H1);
                    pdf.text(line.substring(2), MARGIN, y);
                    y += lineHeightH1;
                    continue;
                }
                if (line.startsWith('## ')) {
                    checkAndAddPage(lineHeightH2 + 15);
                    y += 15;
                    pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.H2);
                    pdf.text(line.substring(3), MARGIN, y);
                    y += lineHeightH2;
                    continue;
                }
                 if (line.startsWith('**') && line.includes(':**')) {
                    checkAndAddPage(lineHeightBody);
                    const parts = line.split(/:\s*/);
                    const label = parts[0].replace(/\*\*/g, '') + ':';
                    const value = parts.slice(1).join(': ');
                    
                    pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.BODY);
                    pdf.text(label, MARGIN, y);

                    const labelWidth = pdf.getStringUnitWidth(label) * pdf.getFontSize() / pdf.internal.scaleFactor;
                    
                    pdf.setFont('helvetica', 'normal').setFontSize(FONT_SIZES.BODY);
                    const valueLines = pdf.splitTextToSize(value, CONTENT_WIDTH - labelWidth - 5);
                    pdf.text(valueLines, MARGIN + labelWidth + 5, y);
                    y += valueLines.length * lineHeightBody;
                    continue;
                }
                 if (line.startsWith('**')) {
                    checkAndAddPage(lineHeightBody + 5);
                    y += 5;
                    pdf.setFont('helvetica', 'bold').setFontSize(FONT_SIZES.BODY);
                    const textLines = pdf.splitTextToSize(line.replace(/\*\*/g, ''), CONTENT_WIDTH);
                    pdf.text(textLines, MARGIN, y);
                    y += textLines.length * lineHeightBody;
                    continue;
                }
                if (line.startsWith('---')) {
                    checkAndAddPage(20);
                    y += 5;
                    pdf.setDrawColor(200).line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
                    y += 15;
                    continue;
                }
                
                pdf.setFont('helvetica', 'normal').setFontSize(FONT_SIZES.BODY);
                const text = line.startsWith('- ') ? line.substring(2) : line;
                const prefix = line.startsWith('- ') ? '•  ' : '';
                const textLines = pdf.splitTextToSize(text, CONTENT_WIDTH - (prefix ? 15 : 0));
                
                checkAndAddPage(textLines.length * lineHeightBody);
                pdf.text(textLines.map((l, i) => (i === 0 ? prefix + l : l)), MARGIN + (prefix ? 15 : 0), y);
                y += textLines.length * lineHeightBody;
            }

            const pageCount = pdf.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                pdf.setPage(i);
                pdf.setFontSize(FONT_SIZES.SMALL).setTextColor(150);
                pdf.text(`Seite ${i} von ${pageCount}`, PAGE_WIDTH / 2, PAGE_HEIGHT - 20, { align: 'center' });
            }

            pdf.save(`Beobachtungsbericht_${observation.details.studentName.replace(/ /g, '_')}.pdf`);
        } catch (error) {
            console.error("Failed to generate PDF", error);
            alert("Ein Fehler ist beim Erstellen des PDFs aufgetreten.");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    const handleSaveAssessment = (newAssessment: string) => {
        setPedagogicalAssessment(newAssessment);
        onUpdate({ ...observation, pedagogicalAssessment: newAssessment });
        setIsAssessmentModalOpen(false);
    };

    const handleSaveRecommendations = (forTeacher: string, forParents: string) => {
        setRecommendationsForTeacher(forTeacher);
        setRecommendationsForParents(forParents);
        onUpdate({ ...observation, recommendationsForTeacher: forTeacher, recommendationsForParents: forParents });
        setIsRecommendationsModalOpen(false);
    };


    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-3xl font-bold text-gray-800">Verlaufsbeobachtung: {observation.details.studentName}</h2>
                    <button onClick={onBackToDashboard} className="px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700">
                        Zurück zum Dashboard
                    </button>
                </div>
                 <div className="text-gray-600 mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm border-t pt-4">
                    <p><strong>Datum:</strong> {new Date(observation.details.date).toLocaleDateString('de-DE')}</p>
                    <p><strong>Klasse:</strong> {observation.details.className}</p>
                    <p><strong>Lehrperson(en):</strong> {observation.details.teacher}</p>
                    <p><strong>Schule:</strong> {observation.details.school}</p>
                    <p><strong>Beobachter/in:</strong> {observation.details.observer}</p>
                    {formatContextDetails(observation.details).map((line, index) => {
                        const [label, ...valueParts] = line.replace(/\*\*/g, '').split(':');
                        const value = valueParts.join(':').trim();
                        if (!value) return null;
                        return (
                            <p key={index} className="col-span-1"><strong>{label}:</strong> {value}</p>
                        );
                    })}
                 </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h3 className="text-xl font-bold mb-4 text-gray-800">Beobachtungsprotokoll</h3>
                <div className="space-y-3">
                    {notes.map((note, index) => (
                        <div key={note.id} className="flex items-start space-x-3 p-2 rounded-md hover:bg-gray-50">
                            <input
                                type="text"
                                value={note.timestamp}
                                onChange={(e) => handleNoteChange(note.id, 'timestamp', e.target.value)}
                                className="w-20 px-2 py-1 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                            />
                            <textarea
                                value={note.note}
                                onChange={(e) => handleNoteChange(note.id, 'note', e.target.value)}
                                rows={2}
                                className="flex-grow p-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                                placeholder={`Notiz ${index + 1}...`}
                            />
                            <button onClick={() => deleteNote(note.id)} className="p-2 text-gray-400 hover:text-red-600" title="Notiz löschen">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={addNote} className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-blue-700">
                        + Neue Notiz
                    </button>
                    <button 
                        onClick={() => setIsAssessmentModalOpen(true)}
                        className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-green-700"
                    >
                        + Pädagogische Einschätzung
                    </button>
                    <button 
                        onClick={() => setIsRecommendationsModalOpen(true)}
                        className="px-4 py-2 bg-purple-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-purple-700"
                    >
                        + Empfehlungen
                    </button>
                </div>
            </div>
            
            {isAssessmentModalOpen && <AssessmentModal initialValue={pedagogicalAssessment} onSave={handleSaveAssessment} onClose={() => setIsAssessmentModalOpen(false)} />}
            {isRecommendationsModalOpen && <RecommendationsModal initialTeacherValue={recommendationsForTeacher} initialParentValue={recommendationsForParents} onSave={handleSaveRecommendations} onClose={() => setIsRecommendationsModalOpen(false)} />}

            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                     <div>
                        <h3 className="text-xl font-bold text-gray-800">Bericht</h3>
                        {!report && <p className="text-sm text-gray-500 mt-1">Erstellen Sie einen Bericht aus den oben erfassten Daten.</p>}
                    </div>
                     <div className="flex flex-wrap gap-2 justify-center sm:justify-end">
                        {report && !isEditingReport && (
                            <button 
                                onClick={() => setIsEditingReport(true)}
                                className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                            >
                                Bearbeiten
                            </button>
                        )}
                        {report && isEditingReport && (
                            <button 
                                onClick={() => setIsEditingReport(false)}
                                className="flex items-center justify-center px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors"
                            >
                                Speichern & Schliessen
                            </button>
                        )}
                        <button 
                            onClick={handleCreateReport} 
                            className="flex items-center justify-center px-4 py-2 bg-brand-red text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition-colors"
                        >
                             {report ? 'Bericht neu generieren' : 'Bericht erstellen'}
                        </button>
                         <button
                            onClick={handleAnalyzeWithAI}
                            disabled={isAnalyzing || notes.length === 0}
                            className="flex items-center justify-center px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors disabled:bg-green-400 disabled:cursor-not-allowed"
                            title={notes.length === 0 ? "Fügen Sie zuerst Notizen hinzu" : "Bericht mit künstlicher Intelligenz erstellen"}
                        >
                            {isAnalyzing ? (
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            )}
                            {isAnalyzing ? 'Analysiere...' : 'Bericht mit KI schreiben'}
                        </button>
                    </div>
                </div>
                 {analysisError && <p className="text-sm text-red-600 mt-2 text-center">{analysisError}</p>}


                {isEditingReport ? (
                    <textarea
                        value={report}
                        onChange={handleReportChange}
                        rows={25}
                        className="w-full p-4 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red font-mono text-sm bg-gray-50"
                        placeholder="Bericht bearbeiten..."
                    />
                ) : report ? (
                    <div className="p-6 sm:p-8 bg-gray-50 rounded-lg border border-gray-200">
                        <ReportViewer reportContent={report} />
                    </div>
                ) : (
                    <div className="text-center bg-gray-50 p-12 rounded-lg border border-dashed">
                        <p className="text-gray-600">Der generierte Bericht wird hier angezeigt.</p>
                    </div>
                )}
                
                 {report && !isEditingReport && (
                     <div className="flex items-center space-x-4 mt-4">
                        <button
                            onClick={handleDownloadPdf}
                            disabled={isGeneratingPdf}
                            className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-wait"
                        >
                            {isGeneratingPdf ? 'Generiere...' : 'PDF Herunterladen'}
                        </button>
                         <button
                            onClick={copyReportToClipboard}
                            className="px-4 py-2 bg-gray-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-gray-700"
                        >
                            Bericht in Zwischenablage kopieren
                        </button>
                     </div>
                 )}
            </div>
        </div>
    );
};


// MODAL COMPONENTS

interface AssessmentModalProps {
    initialValue: string;
    onSave: (value: string) => void;
    onClose: () => void;
}

const AssessmentModal: React.FC<AssessmentModalProps> = ({ initialValue, onSave, onClose }) => {
    const [value, setValue] = useState(initialValue);

    const handleSave = () => {
        onSave(value);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative space-y-4">
                 <h3 className="text-xl font-bold text-gray-800">Pädagogische Einschätzung</h3>
                <textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    rows={15}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                    placeholder="Analysieren Sie die Beobachtungen, stellen Sie Verbindungen her und identifizieren Sie Muster. Beleuchten Sie sowohl Stärken als auch Herausforderungen."
                />
                <div className="flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600">Abbrechen</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">Speichern & Schliessen</button>
                </div>
            </div>
        </div>
    );
};

interface RecommendationsModalProps {
    initialTeacherValue: string;
    initialParentValue: string;
    onSave: (forTeacher: string, forParents: string) => void;
    onClose: () => void;
}

const RecommendationsModal: React.FC<RecommendationsModalProps> = ({ initialTeacherValue, initialParentValue, onSave, onClose }) => {
    const [teacherValue, setTeacherValue] = useState(initialTeacherValue);
    const [parentValue, setParentValue] = useState(initialParentValue);

    const handleSave = () => {
        onSave(teacherValue, parentValue);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative space-y-4">
                <h3 className="text-xl font-bold text-gray-800">Empfehlungen und nächste Schritte</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Für die Lehrperson:</label>
                        <textarea
                            value={teacherValue}
                            onChange={(e) => setTeacherValue(e.target.value)}
                            rows={8}
                            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                            placeholder="Konkrete, umsetzbare Empfehlungen für die Lehrperson..."
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Für die Eltern:</label>
                        <textarea
                            value={parentValue}
                            onChange={(e) => setParentValue(e.target.value)}
                            rows={8}
                            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                            placeholder="Konkrete, umsetzbare Empfehlungen für die Eltern..."
                        />
                    </div>
                </div>
                <div className="flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600">Abbrechen</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700">Speichern & Schliessen</button>
                </div>
            </div>
        </div>
    );
};

export default SingleStudentView;
