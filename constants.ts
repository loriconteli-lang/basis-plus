import { Dimension, User } from './types';

export const INITIAL_USERS: User[] = [
    { id: 'admin-1', username: 'admin', password_plaintext_for_demo: 'Ncc1701e', role: 'admin' },
    { id: 'user-1', username: 'Lorenzo', password_plaintext_for_demo: 'Ncc1701e', role: 'user' },
    { id: 'user-2', username: 'Dorothea', password_plaintext_for_demo: 'Suter', role: 'user' },
    { id: 'user-3', username: 'FSB', password_plaintext_for_demo: '8000', role: 'user', validityInDays: 365 },
    { id: 'user-4', username: 'Myrta', password_plaintext_for_demo: 'Neidhart', role: 'user', validityInDays: 365 },
    { id: 'user-5', username: 'Lori', password_plaintext_for_demo: 'Ncc1701e', role: 'user' },
    { id: 'user-6', username: 'Glarus', password_plaintext_for_demo: '8750', role: 'user' },
    { id: 'user-7', username: 'Marco', password_plaintext_for_demo: 'Schifferle', role: 'user' },
    { id: 'user-8', username: 'Eva', password_plaintext_for_demo: 'Egli', role: 'user' },
    { id: 'user-9', username: 'Alice', password_plaintext_for_demo: 'Dürst', role: 'user' },
    { id: 'user-10', username: 'Pascal', password_plaintext_for_demo: 'Nigg', role: 'user' },
    { id: 'user-11', username: 'Andreas', password_plaintext_for_demo: 'Brunner', role: 'user', validityInDays: 365 },
    { id: 'user-12', username: 'Ramona', password_plaintext_for_demo: 'Bolliger', role: 'user' },
    { id: 'user-13', username: 'Samuel', password_plaintext_for_demo: 'Zingg', role: 'user' },
    { id: 'user-14', username: 'Test', password_plaintext_for_demo: 'Test', role: 'user' },
    { id: 'user-15', username: 'Monica', password_plaintext_for_demo: 'Zweifel', role: 'user' },
    { id: 'user-16', username: 'Francois', password_plaintext_for_demo: 'Furer', role: 'user' },
    { id: 'user-17', username: 'Kathrin', password_plaintext_for_demo: 'Zürrer', role: 'user' },
    { id: 'user-18', username: 'Olivia', password_plaintext_for_demo: 'Galliker', role: 'user' },
    { id: 'user-19', username: 'Priska', password_plaintext_for_demo: 'Grünenfelder', role: 'user' },
    { id: 'user-20', username: 'Monika', password_plaintext_for_demo: 'Elmer', role: 'user' },
    { id: 'user-21', username: 'Judith', password_plaintext_for_demo: 'vonAllmen', role: 'user' },
    { id: 'user-22', username: 'Besim', password_plaintext_for_demo: 'Qehaja', role: 'user' },
    { id: 'user-23', username: 'Lucia', password_plaintext_for_demo: 'Golia', role: 'user' },
];

export const SPECIAL_DIMENSION: Dimension = {
    id: 'foerderdiagnostik',
    title: 'Förderdiagnostik und individuelle Lernbegleitung',
    color: 'bg-blue-800',
    textColor: 'text-white',
    qualityStandard: `Förderdiagnostische Einschätzung: SHP und DaZ-LP erfassen den Lern- und Sprachstand systematisch und mehrperspektivisch. Die Ergebnisse werden dokumentiert und bilden die Grundlage für Förderplanung und Standortgespräche.

Individuelle Förderplanung: SHP und DaZ-LP planen die Förderung anhand klarer, überprüfbarer Ziele, dokumentieren sie in individuellen Förderplänen und passen diese regelmässig an.

Kooperation und Beratung: SHP und DaZ-LP arbeiten eng mit KLP, Eltern und Fachstellen zusammen. Sie beraten und unterstützen bei der Umsetzung von Förderzielen und übernehmen Mitverantwortung in gemeinsamem Unterricht.`,
    subdimensions: [
        { 
            id: 'fd1', 
            title: 'Förderdiagnostische Einschätzung', 
            indicators: {
                'Entwicklungsstufe': 'Keine systematische Erfassung; Lern- oder Sprachstand bleibt unklar; Fördermassnahmen erfolgen unspezifisch.',
                'Elementarstufe': 'Lern- oder Sprachstand wird punktuell erfasst; Ergebnisse fliessen nur teilweise in die Förderung ein.',
                'Zielstufe': 'Systematische Erfassung (z. B. Sprachstand, Lernstandserhebung) wird regelmässig durchgeführt; Ergebnisse bilden Grundlage für Förderentscheidungen.',
                'Exzellenzstufe': 'Förderdiagnostik ist kontinuierlich, mehrperspektivisch (LP, Eltern, Fachstellen) und ermöglicht eine präzise, transparente Einschätzung des Entwicklungsstands.'
            }
        },
        { 
            id: 'fd2', 
            title: 'Individuelle Förderplanung', 
            indicators: {
                'Entwicklungsstufe': 'Förderziele fehlen oder sind nicht überprüfbar; individuelle Lernbedürfnisse werden kaum berücksichtigt.',
                'Elementarstufe': 'Förderziele sind allgemein formuliert; Anpassungen erfolgen nur punktuell.',
                'Zielstufe': 'Förderziele sind konkret, überprüfbar und abgestimmt auf ALZ/VM oder DaZ-Standards; Anpassungen erfolgen regelmässig.',
                'Exzellenzstufe': 'Förderplanung ist klar dokumentiert, zyklisch überprüft und flexibel anpassbar; Förderziele sind transparent für Lernende, Eltern und beteiligte Fachpersonen.'
            }
        },
        { 
            id: 'fd3', 
            title: 'Kooperation und Beratung', 
            indicators: {
                'Entwicklungsstufe': 'Kaum Austausch mit Klassenlehrpersonen, Eltern oder Fachstellen; Förderarbeit erfolgt isoliert.',
                'Elementarstufe': 'Zusammenarbeit mit KLP oder Eltern erfolgt punktuell; Beratungsfunktion wird selten wahrgenommen.',
                'Zielstufe': 'Regelmässige Kooperation (z. B. Teamteaching, gemeinsame Sequenzen); Beratung von KLP zu Differenzierung und Materialeinsatz; aktive Einbindung von Eltern.',
                'Exzellenzstufe': 'Kooperation ist verbindlich, abgestimmt und wirksam; Beratung unterstützt Unterrichtsentwicklung; SHP/DaZ-LP fungieren als Brückenbauer zwischen Schule, Elternhaus und Fachstellen.'
            }
        },
    ]
};

export const DIMENSIONS: Dimension[] = [
    {
        id: 'klassenfuehrung',
        title: 'Klassenführung',
        color: 'bg-blue-800',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen gewährleisten durch eine hohe Präsenz, verbindliche und transparente Regeln sowie eine sinnvolle Strukturierung und Rhythmisierung einen störungsarmen Unterricht und ermöglichen somit für die SuS einen hohen Anteil echter Lernzeit. Die zweckmässige Organisation von Raum und Ressourcen trägt zu einer guten Klassenführung bei.',
        subdimensions: [
            { id: 'kf1', title: 'Umgang mit Disziplinfragen', indicators: {
                'Entwicklungsstufe': 'Zahlreiche Störungen, wirkungslose Reaktionen/ Sanktionen sind unangemessen / Regeln nicht erkennbar',
                'Elementarstufe': 'Interventionen wirken nur kurzfristig oder erst nach mehrmaligem Wiederholen. Regelplakate vorhanden, werden aber nur vereinzelt respektiert.',
                'Zielstufe': 'funktionierende Regeln zu Arbeitsverhalten und Umgang miteinander, kleinere Disziplinarprobleme werden durch beiläufige Interventionen oder/und präventiv aufgefangen',
                'Exzellenzstufe': 'LP ist präsent, hat alle SuS im Blick/ gewünschtes Verhalten positiv verstärken / SuS weisen sich selbständig auf gemeinsam erarbeitete Abmachungen / Regeln hin'
            }},
            { id: 'kf2', title: 'Hoher Anteil Lernzeit', indicators: {
                'Entwicklungsstufe': 'fehlende Struktur und Zielorientierung lenken vom Lernen ab / Häufige oder längere Abschweifungen / viele Wartezeiten (z. B. Warteschlangen am Pult, beim Aufstrecken am Platz, fehlendes Material)',
                'Elementarstufe': 'Erkennbarer und nachvollziehbarer Aufbau des Unterrichts / Aufträge sind nicht klar, so dass Nachfragen den Unterrichtsfluss unterbrechen. Übergänge und Rituale funktionieren grundsätzlich',
                'Zielstufe': 'Zeitmanagement und Strukturen sind geplant, visualisiert und kommuniziert, Wartezeiten für die SuS sind vermieden. Rituale sind gezielt / vielfältig eingesetzt und gut eingespielt',
                'Exzellenzstufe': 'Die Arbeitsatmosphäre ist passend für konzentriertes Lernen und Arbeiten / Vorhandene Zeitressourcen werden von den SuS selbstständig und inhaltsbezogen genutzt / automatisierter Unterrichtsablauf'
            }},
            { id: 'kf3', title: 'Einsatz von Raum und Ressourcen', indicators: {
                'Entwicklungsstufe': 'Sicherheit von SuS nicht gegeben / Mangel an relevanten Lernmaterialien / Organisation von Raum und Material ist nicht ersichtlich.',
                'Elementarstufe': 'Sicherheit gewährleistet, Raum unterstützt teilweise selbstständiges Handeln und Lernen / Die SuS gehen mehrheitlich angemessen mit dem Material um.',
                'Zielstufe': 'Sichtbare / zuverlässige Einhaltung von Sicherheitsregeln / Kontrolle der Ressourcen und Raumnutzung. Angemessene Vorbereitung der Ressourcen ermöglicht selbstständiges Handeln und berücksichtigt unterschiedliche Sozialformen / Bedürfnisse.',
                'Exzellenzstufe': 'Flexible, selbstständige Ressourcen sind bei den SuS etabliert / Arbeiten in verschiedenen Sozialformen wird durch die Ressourcen passend ermöglicht; einschliesslich moderner Unterrichtskonzepte.'
            }},
        ]
    },
    {
        id: 'soziale_unterstuetzung',
        title: 'Soziale Unterstützung',
        color: 'bg-sky-600',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen sorgen durch Zuwendung und Unterstützung dafür, dass sich alle in der Klasse wohl und eingebunden fühlen. Sie schaffen ein positives Beziehungsklima, in welchem die SuS auch untereinander einen respektvollen Umgang pflegen.',
        subdimensions: [
            { id: 'su1', title: 'Positive Beziehung', indicators: {
                'Entwicklungsstufe': 'Beleidigungen von beiden Seiten / Gereizter, aggressiver Ton / Grosse Distanz, fehlender Blickkontakt / Angst / Klima des Misstrauens spürbar',
                'Elementarstufe': 'Kühler, aber nicht distanzierter Umgang / insgesamt angemessene Interaktion / Keine Diskriminierung',
                'Zielstufe': 'LP zeigen authentisches Interesse / LP behandelt alle SuS fair / Offene Kommunikation von SuS / Respektvoller Umgang',
                'Exzellenzstufe': 'LP zeigen proaktives Interesse an SuS / Spezifisches Nachfragen zu SuS / Herzlichkeit und humorvolle Interaktion'
            }},
            { id: 'su2', title: 'Respektvollen Umgang', indicators: {
                'Entwicklungsstufe': 'Verbale und körperliche Angriffe gegen einzelne SuS / Ausgrenzung von SuS / Respektlose Vorfälle ohne Aufarbeitung / humorloser Umgang',
                'Elementarstufe': 'SuS kommen miteinander aus, aber wenig Gemeinschaftssinn / Selbstfokus und begrenztes Interesse an der Klassengemeinschaft / Keine auffällig negativen sozialen Interaktionen.',
                'Zielstufe': 'Förderung respektvoller Interaktion (Z.B. in Gruppenarbeiten) / Kultur des Zuhörens und Austauschs / Wertschätzender Umgang und Zusammenhalt',
                'Exzellenzstufe': 'Konstruktives Peerfeedback wird gelebt / Selbstlösung von Konflikten / Gegenseitige uneigennützige Hilfe'
            }},
        ]
    },
    {
        id: 'eigenverantwortung',
        title: 'Unterstützung der Eigenverantwortung',
        color: 'bg-teal-600',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen übertragen in angemessenem Rahmen Autonomie und Verantwortung und unterstützen damit das eigenverantwortliche Lernen der SuS. Die Lehrpersonen verstärken Lernfortschritte und zeigen eine positive Erwartungshaltung.',
        subdimensions: [
            { id: 'ev1', title: 'Eigenverantwortung direkt fördern', indicators: {
                'Entwicklungsstufe': 'Keine Aufgaben für metakognitives Denken / Fehlende Dokumentationsmöglichkeiten / Keine Lernweg-Besprechung oder -Reflexion / Fokus auf "Was" des Lernens, nicht "Wie"',
                'Elementarstufe': 'Gelegentliche Selbstreflexion / Unbenutzte Dokumentationsmaterialien / Gelegentliche Lernstrategieübungen / Gelegentliche Ermutigung zum Durchhalten.',
                'Zielstufe': 'Diskussion über Lernmethoden und -strategien / Beschreibung und Erklärung des Lernprozesses / Nutzung verschiedener Mittel zur Reflexion / Ausdauernde Aufgabenbewältigung',
                'Exzellenzstufe': 'Metakognitives Lernen ist zentral / SuS optimieren Lernstrategien im Dialog / SuS zeigen und begründen ihre Lernwege / Ritualisierte Dokumentation und Reflexion.'
            }},
            { id: 'ev2', title: 'Eigenverantwortung indirekt fördern', indicators: {
                'Entwicklungsstufe': 'Abwertung von SuS-Lernfortschritten / gibt SuS Eindruck es nicht zu schaffen / Ungeduld bei SuS-Antworten / Ideen von SuS unterbunden / keine Wahl- und Entscheidungsmöglichkeiten / keine angemessene Förderung von Lernverantwortung / Unterricht nur für talentierte, motiviert SuS',
                'Elementarstufe': 'SuS hat nur kurz Zeit zum Nachdenken / Negative Selbstäusserungen von SuS entkräftet LP nicht / wenig Mitentscheidung / Ämtliplan vorhanden und umgesetzt / oft überfordernde Aufgaben / LP kommuniziert eigene positive Erwartungshaltung nicht',
                'Zielstufe': 'LP lobt Arbeits-, Lern- und Sozialverhalten / LP anerkennt gute Leistungen / Ausreichend Zeit für Nachdenken / LP vermittelt positive Erwartungshaltung / SuS können Unterrichtsplanung und Lernumgebung aktiv mitgestalten / SuS Präsentationen und Beteiligung aller wird gefördert / breites Angebot an Aufgaben und Sozialformen',
                'Exzellenzstufe': 'LP ermutigt zum konstruktiven Umgang mit Fehlern / SuS werden ermutigt, Gedanken auszuführen / SuS werden als Expertinnen eines bestimmten Themas hervorgehoben / SuS arbeiten an eigenen Projekten / mehrheitlich selbstgesteuertes Lernen / SuS übernehmen Expertinnen und Coachingrollen innerhalb der Klasse'
            }},
        ]
    },
    {
        id: 'auswahl_thematisierung',
        title: 'Auswahl und Thematisierung',
        color: 'bg-red-600',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen wählen fachlich bedeutsame und relevante Lerninhalte. Sie richten ihren Unterricht auf die anvisierten Kompetenzen aus, verdeutlichen den SuS die konkreten Lernziele und präsentieren die Lerninhalte strukturiert und korrekt.',
        subdimensions: [
            { id: 'at1', title: 'Auswahl', indicators: {
                'Entwicklungsstufe': 'Unter- oder Überforderung der SuS / Irrelevante Ziele / Nicht am Lehrplan 21 orientiert.',
                'Elementarstufe': 'Nur wenige SuS von Lerninhalten und -zielen angesprochen / Auswahl angemessen, wirkt veraltet',
                'Zielstufe': 'Passende Lernziele zu Lernstand aller SuS / Fokus auch auf überfachliche Kompetenzen.',
                'Exzellenzstufe': 'Fachlich relevant Lernziele, bauen auf Vorwissen auf / Ermöglicht allen SuS Unterricht zu folgen'
            }},
            { id: 'at2', title: 'Lernziel', indicators: {
                'Entwicklungsstufe': 'Lernziele schwer mit Sozialform und Methoden erreichbar, diese dienen nur Rhythmisierung / Mangelnder Bezug zu Lerninhalten',
                'Elementarstufe': 'Aufgaben passen zu Zielen / Methoden nur teilweise passend / Lernziel geht gelegentlich verloren',
                'Zielstufe': 'Lernziele zu Beginn erklärt / Passung zwischen Lernzielen und Methoden, Sozialformen',
                'Exzellenzstufe': 'LP erklärt, welche Lernziele wann im Fokus stehen / Schluss-Reflexion zu Erreichung der Lernziele'
            }},
            { id: 'at3', title: 'Relevanz', indicators: {
                'Entwicklungsstufe': 'SuS kennen Relevanz der Inhalte nicht / Kein Bezug zu Alltag oder anderen Schulthemen/-fächern',
                'Elementarstufe': 'SuS erschliesst sich teilweise Relevanz selbst / knappe Erklärungen zur Bedeutsamkeit und Inhalt / LPs präsentieren fesselnd.',
                'Zielstufe': 'Inhalte alltagsnah, verknüpft mit SuS-Lebenswelt / aktueller Bezug und individueller Nutzen für SuS aufgezeigt',
                'Exzellenzstufe': 'SuS verknüpfen Inhalte mit persönlichen Interessen, begeistert / Gemeinsame Erarbeitung und Reflexion der Relevanz'
            }},
            { id: 'at4', title: 'Strukturierung', indicators: {
                'Entwicklungsstufe': 'Aktuelles Thema SuS unbekannt / keine Einleitung, direkt zur Aufgabe / leise gesprochen und komplexe Sprache',
                'Elementarstufe': 'Geplante Struktur nicht transparent / roter Faden erkennbar / tw. Hervorhebung von Kerninhalten / tw. Verwirrende Beispiele.',
                'Zielstufe': 'Roter Faden aufgezeigt/ Übersicht Unterrichtsablauf / zwischendurch Zusammenfassung zentraler Inhalte / passende Sprache / passende Rhythmisierung',
                'Exzellenzstufe': 'Gemeinsames Fazit der Kernpunkte/ Klare, visuell unterstützte Anweisungen / Struktur abgestimmt auf Vorwissen.'
            }},
            { id: 'at5', title: 'Korrektheit', indicators: {
                'Entwicklungsstufe': 'LP stellt Inhalte fehlerhaft dar / LP ignoriert Verwechslungen und falsche Wortwahl von SuS / keine Erklärungen für unbekannte Begriffe / Standardsprache nicht verankert',
                'Elementarstufe': 'LP macht keine schwerwiegenden, fachlichen Fehler / oberflächliche Erklärung unbekannter Begriffe ohne Beispiele, präzise Sprache nicht thematisiert / Standardsprache meist angewendet',
                'Zielstufe': 'anschauliche Erklärung von Fremdwörtern und Fachbegriffen bei erster Verwendung / SuS werden ermutigt und unterstützt, sich mit Begriffen auseinanderzusetzen / Standardsprache konsequent angewendet',
                'Exzellenzstufe': 'LP fördert Nutzung und Anwendung von Fremdwörtern / setzen diese erfolgreich in neuen Kontexten ein / präzise Unterrichtssprache von SuS und LP / Standardsprache konsequent von allen immer angewendet'
            }},
        ]
    },
    {
        id: 'kognitive_aktivierung',
        title: 'Kognitive Aktivierung',
        color: 'bg-green-700',
        textColor: 'text-white',
        qualityStandard: 'Die Aufgaben sind herausfordernd, präzise formuliert und auf den individuellen Lernstand der SuS abgestimmt. Sie regen eine vertiefte Auseinandersetzung mit bedeutsamen Lerninhalten an. Die Lehrpersonen animieren die SuS, das eigene Lernen zu reflektieren, zu bewerten und sich mit Lernstrategien auseinanderzusetzen.',
        subdimensions: [
            { id: 'ka1', title: 'Gehaltvolle Aufgaben', indicators: {
                'Entwicklungsstufe': 'Oberflächliche Aufgaben / Schnelle Lösungen ohne Schwierigkeiten / Offensichtliche Lösungswege / Ja-Nein-Fragen',
                'Elementarstufe': 'Teils verschiedene Lösungswege möglich / Einzelne Aufgaben fördern vernetztes Denken / gelegentlich eigenes Nachdenken erforderlich.',
                'Zielstufe': 'Aufgaben erlauben verschiedene Lösungswege / Analyse, Reflexion und Vergleich gefordert / Transfer von Gelerntem auf neue Situationen',
                'Exzellenzstufe': 'Eigene Lösungswege möglich / Aufgaben sind kognitiv anspruchsvoll / Anregung zur Erklärung von erstaunlichen / widersprüchlichen Gegebenheiten'
            }},
            { id: 'ka2', title: 'Kognitive Aktivität', indicators: {
                'Entwicklungsstufe': 'LPs stellen keine anspruchsvollen, offenen Fragen / Keine Notwendigkeit, Arbeitsschritte zu begründen / Begrenzte Dialoge und Verknüpfungen',
                'Elementarstufe': 'LPs akzeptieren oberflächliche Antworten / SuS-Äusserungen werden schnell aufgelöst / Anforderungen werden reduziert, wenn SuS-Hilfe benötigen',
                'Zielstufe': 'Ermutigung zur Bewältigung von Herausforderungen / Aufgaben fordern forschendes, entdeckendes und handelndes Lernen / Vertiefter Austausch und Diskussionen',
                'Exzellenzstufe': 'SuS sollen Vorwissen in neuen Kontexten anwenden / Generieren und Prüfen von Hypothesen'
            }},
        ]
    },
    {
        id: 'konsolidierung',
        title: 'Unterstützung des Konsolidierens',
        color: 'bg-yellow-500',
        textColor: 'text-gray-800',
        qualityStandard: 'Unterschiedliche Aufgaben ermöglichen den SuS, praxisorientiert und in verschiedenen Situationen zu üben. Die Lehrpersonen unterstützen die SuS aktiv in der Konsolidierung des Erlernten.',
        subdimensions: [
            { id: 'ko1', title: 'Ausrichtung auf Konsolidierung', indicators: {
                'Entwicklungsstufe': 'Nicht auf den Lerninhalt abgestimmt / Fehlende Fokussierung auf zentrale Fertigkeiten / Alters- oder fachlich unangemessene Aufgaben',
                'Elementarstufe': 'Geringe Abwechslung und monotone Wiederholung / Wenige verschiedene Aufgaben vorhanden',
                'Zielstufe': 'Unterschiedliche Aufgaben und Formen / Erlauben Transfer auf ähnliche Aufgaben',
                'Exzellenzstufe': 'Aufgaben für unterschiedliche Leistungsniveaus / Transparente Zuordnung zu verschiedenen Kompetenzen / Festhalten von Bearbeitungs-schritten zur Metakognition'
            }},
            { id: 'ko2', title: 'Unterstützung der Konsolidierung', indicators: {
                'Entwicklungsstufe': 'Ignorieren von SuS bei Schwierigkeiten / Fehlende LPs Unterstützung in dieser Phase (LP arbeitet für sich am Pult)',
                'Elementarstufe': 'Angemessene Übungszeit im Unterricht / Viele repetitive, wenig anspruchsvolle Aufgaben / Korrektur von Fehlern ohne konstruktive Hinweise',
                'Zielstufe': 'Ansteigender Schwierigkeitsgrad / Erklärung notwendiger Schritte / Ansprechen von Schwierigkeiten, konstruktive Hinweise',
                'Exzellenzstufe': 'LPs weisen auf potenzielle Schwierigkeiten hin / SuS helfen einander bei Problemen / Festhalten von Bearbeitungsschritten zur Metakognition'
            }},
        ]
    },
    {
        id: 'beurteilung_feedback',
        title: 'Beurteilung und Feedback',
        color: 'bg-orange-500',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen beurteilen die Lernleistungen ihrer SuS aufgrund von transparenten Kriterien und Lernzielen, welche auf die zu erwerbenden Kompetenzen ausgerichtet sind. Die Beurteilungspraxis zielt darauf ab, Lernfortschritte sichtbar zu machen, und berücksichtigt sowohl Produkt- als auch Prozessleistungen. Das Feedback der Lehrpersonen ist aufgaben-, prozess- und selbstregulationsbezogen und erfolgt zeitnah und konstruktiv.',
        subdimensions: [
            { id: 'bf1', title: 'Ausrichtung auf Kompetenzen', indicators: {
                'Entwicklungsstufe': 'Beurteilungen nicht an Kompetenzen ausgerichtet / Fehlende oder intransparente Kriterien',
                'Elementarstufe': 'Beurteilungsformen, jedoch geringe Anpassung an Kompetenzen / Gelegentliche Hinweise auf orientierende Kompetenzen / Beurteilungskriterien kurz genannt, Zusammenhang unklar',
                'Zielstufe': 'Beurteilungen spiegeln Unterrichtsinhalte und -ziele wider / SuS kennen Beurteilungsformen und -kriterien',
                'Exzellenzstufe': 'Klare Kommunikation der beurteilten Kompetenzen / Detailliertes Kompetenzraster zeigt individuellen Lernzuwachs'
            }},
            { id: 'bf2', title: 'Überprüfung des Kompetenzerwerbs', indicators: {
                'Entwicklungsstufe': 'Keine Überprüfung der angestrebten Kompetenzen / Zu einfache oder zu schwierige Aufgaben',
                'Elementarstufe': 'LPs nutzen schnelle Tests für groben Überblick / Vertiefte, differenzierte Überprüfung fehlt',
                'Zielstufe': 'Überprüfung des inhaltlichen Verständnisses und der korrekten Bearbeitung der Aufgaben / Verschiedene Prüfformate / LPs nutzen Überprüfungsergebnisse für die Unterrichtsgestaltung',
                'Exzellenzstufe': 'Dokumentationen wie Portfolio einbezogen / Individuelle Wahl des Prüfungszeitpunkts durch SuS'
            }},
            { id: 'bf3', title: 'Feedback', indicators: {
                'Entwicklungsstufe': 'Fehlende Rückmeldung zum Lernstand / Unspezifisches Lob ohne Inhalt / Personenbezogene anstatt inhaltlicher Rückmeldungen',
                'Elementarstufe': 'LPs geben Feedback an die gesamte Klasse / Wenig detaillierte und zeitnahe Rückmeldungen / Selbstkorrektur durch SuS für Richtigkeit',
                'Zielstufe': 'Feedback enthält "feed up" und "feed forward" / individuell mit konkreten Verbesserungsvorschlägen / LPs zeigen differenziert auf, was richtig und was falsch ist',
                'Exzellenzstufe': 'Selbst- und Fremdbeurteilung in der Klasse / SuS geben sich konstruktives Feedback gegenseitig'
            }},
        ]
    },
    {
        id: 'adaptivitaet',
        title: 'Adaptivität',
        color: 'bg-purple-700',
        textColor: 'text-white',
        qualityStandard: 'Die Lehrpersonen richten ihre Unterrichtsgestaltung auf die unterschiedlichen Lernvoraussetzungen der SuS aus und begleiten und unterstützen sie in ihrem Lernprozess spezifisch.',
        subdimensions: [
            { id: 'ad1', title: 'Anpassung der Anforderungen', indicators: {
                'Entwicklungsstufe': 'Gleichzeitige Bearbeitung ohne individuelle Unterschiede / Fehlendes zusätzliches Material für schnelle SuS / Wartezeiten für starke und schwache SuS',
                'Elementarstufe': 'Unangemessene Anforderungen an SuS / Differenzierung oft nur in Menge und Zeit / Wenig differenziertes Material im Klassenzimmer',
                'Zielstufe': 'Mehrstufige Differenzierung nach Voraussetzungen / Unterschiedlicher Schwierigkeitsgrad und Lernziele erkennbar',
                'Exzellenzstufe': 'Spezifische Hilfsmittel für verschiedene SuS-Gruppen / Herausfordernde Zusatzaufgaben für schnelle SuS'
            }},
            { id: 'ad2', title: 'Anpassung der Lernprozessbegleitung', indicators: {
                'Entwicklungsstufe': 'SuS werden bei Problemen allein gelassen / LPs sitzen am Pult und ignorieren überforderte SuS',
                'Elementarstufe': 'Individuelle Lernbegleitung findet nicht statt / Fokus auf leistungsstarke SuS',
                'Zielstufe': 'LPs sind ansprechbar und helfen bei Verständnisschwierigkeiten / Hilfe erfolgt, wenn SuS explizit Unsicherheiten äussern',
                'Exzellenzstufe': 'LPs haben alle SuS im Blick / Proaktives Eingreifen bei Schwierigkeiten / Aktive und differenzierte Lernbegleitung mit variierenden Hilfestellungen'
            }},
        ]
    }
];