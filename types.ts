
export enum RatingLevel {
    Entwicklungsstufe = 'Entwicklungsstufe',
    Elementarstufe = 'Elementarstufe',
    Zielstufe = 'Zielstufe',
    Exzellenzstufe = 'Exzellenzstufe',
}

export const RATING_LEVEL_DETAILS = {
    [RatingLevel.Entwicklungsstufe]: { label: 'Entwicklungst.', description: 'mangelhaftes Niveau', color: 'bg-red-500', blocks: 1 },
    [RatingLevel.Elementarstufe]: { label: 'Elementarstufe', description: 'genügendes Niveau', color: 'bg-yellow-500', blocks: 2 },
    [RatingLevel.Zielstufe]: { label: 'Zielstufe', description: 'gutes Niveau', color: 'bg-green-500', blocks: 3 },
    [RatingLevel.Exzellenzstufe]: { label: 'Exzellenzstufe', description: 'überdurchschnittliches Niveau', color: 'bg-blue-700', blocks: 4 },
};

export type TeacherType = 'regular' | 'special';

export interface Subdimension {
    id: string;
    title: string;
    indicators: {
        [key in RatingLevel]: string;
    };
}

export interface Dimension {
    id:string;
    title: string;
    color: string;
    textColor: string;
    subdimensions: Subdimension[];
    qualityStandard: string;
}

export interface Observation {
    rating: RatingLevel | null;
    notes: string;
    notObserved?: boolean;
    highlightedIndicators?: {
        [key in RatingLevel]?: number[];
    };
    strikethroughIndicators?: {
        [key in RatingLevel]?: number[];
    };
}

export interface ObservationData {
    [subdimensionId: string]: Observation;
}

export interface SpecialConditions {
    halfClass: boolean;
    daz: boolean;
    shp: boolean;
    assistance: boolean;
    hasVmKids: boolean;
    vmKidsCount: string;
    hasDiKids: boolean;
    diKidsCount: string;
    noTeachingDiploma: boolean;
}

export interface ObservationDetails {
    teacherName: string;
    observationDate: string;
    subject: string;
    schoolBuilding: string;
    className: string;
    classSize: string;
    visitDuration: string;
    teacherType: TeacherType;
    specialConditions: SpecialConditions;
}

export enum AppState {
    Login = 'Login',
    UserDashboard = 'UserDashboard',
    AdminDashboard = 'AdminDashboard',
    Setup = 'Setup',
    Observing = 'Observing',
    Summary = 'Summary',
    SingleStudentSetup = 'SingleStudentSetup',
    SingleStudentObserving = 'SingleStudentObserving',
}

export interface User {
    id: string;
    username: string;
    password_plaintext_for_demo: string;
    role: 'user' | 'admin';
    validityInDays?: number;
    createdAt?: string;
}

export interface SavedObservation {
    id: string;
    details: ObservationDetails;
    subdimensions: Subdimension[];
    data: ObservationData;
    folderId: string;
    lastModified: string;
    userId: string;
}

export interface Folder {
    id: string;
    name: string;
    userId: string;
    parentId?: string | null;
}

export interface TimedNote {
    id: string;
    timestamp: string;
    note: string;
}

export interface SingleStudentObservationDetails {
    studentName: string;
    date: string;
    className: string;
    teacher: string;
    school: string;
    observer: string;
    initialSituation: string;
    observationSituation: string;
    supportByAssistant?: boolean;
    supportBySHP?: boolean;
    halfClass?: boolean;
    vmKidsPresent?: boolean;
    diKidsPresent?: boolean;
    locationClassroom?: boolean;
    locationGroupRoom?: boolean;
    settingClass?: boolean;
    settingSmallGroup?: boolean;
}

export interface SingleStudentObservation {
    id: string;
    details: SingleStudentObservationDetails;
    notes: TimedNote[];
    report?: string;
    pedagogicalAssessment?: string;
    recommendationsForTeacher?: string;
    recommendationsForParents?: string;
    lastModified: string;
    userId: string;
}