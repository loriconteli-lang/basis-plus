
import React, { useState, useEffect } from 'react';
import { User, AppState, SavedObservation, Folder, Subdimension, ObservationDetails, Observation, SingleStudentObservation, SingleStudentObservationDetails } from './types';
import { INITIAL_USERS } from './constants';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import ObservationSetup from './components/ObservationSetup';
import ObservationView from './components/ObservationView';
import SummaryView from './components/SummaryView';
import SingleStudentSetup from './components/SingleStudentSetup';
import SingleStudentView from './components/SingleStudentView';


// Simple UUID generator
const uuid = () => crypto.randomUUID();

const App: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [observations, setObservations] = useState<SavedObservation[]>([]);
    const [singleStudentObservations, setSingleStudentObservations] = useState<SingleStudentObservation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [appState, setAppState] = useState<AppState>(AppState.Login);
    const [activeObservationId, setActiveObservationId] = useState<string | null>(null);
    const [activeSingleStudentObservationId, setActiveSingleStudentObservationId] = useState<string | null>(null);
    
    // Load initial data from localStorage or set defaults
    useEffect(() => {
        // Load users from localStorage.
        const savedUsersJSON = localStorage.getItem('users');
        const savedUsers: User[] = savedUsersJSON ? JSON.parse(savedUsersJSON) : [];

        // Always start with the list of users defined in the code (INITIAL_USERS).
        const codeUsers = new Map(INITIAL_USERS.map(u => [u.username.toLowerCase(), u]));

        // Create a map of users from localStorage for efficient lookup.
        const savedUsersMap = new Map(savedUsers.map(u => [u.username.toLowerCase(), u]));

        // Merge the two lists.
        // If a user exists in both places, the version from localStorage is preferred
        const finalUserMap = new Map([...codeUsers, ...savedUsersMap]);
        const now = new Date().toISOString();
        
        const finalUsers = Array.from(finalUserMap.values()).map(user => {
            const codeUser = codeUsers.get(user.username.toLowerCase());
            // Ensure properties from code (like validity) and essential fields (like createdAt) are correctly set.
            return {
                ...user,
                validityInDays: codeUser?.validityInDays, // Always take validity from code
                createdAt: user.createdAt || now, // Ensure createdAt exists
            };
        });
        
        setUsers(finalUsers);

        const savedFoldersJSON = localStorage.getItem('folders');
        const loadedFolders: Folder[] = savedFoldersJSON ? JSON.parse(savedFoldersJSON) : [];
        
        // Migration: Rename 'Unsortiert' to 'Allgemein'
        const migratedFolders = loadedFolders.map(folder => 
            folder.name === 'Unsortiert' ? { ...folder, name: 'Allgemein' } : folder
        );
        setFolders(migratedFolders);

        const savedObservations = localStorage.getItem('observations');
        setObservations(savedObservations ? JSON.parse(savedObservations) : []);

        const savedSingleStudentObservations = localStorage.getItem('singleStudentObservations');
        setSingleStudentObservations(savedSingleStudentObservations ? JSON.parse(savedSingleStudentObservations) : []);
        
        setIsLoading(false);
    }, []);

    // Persist state changes to localStorage
    useEffect(() => {
        if (isLoading) return;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('folders', JSON.stringify(folders));
        localStorage.setItem('observations', JSON.stringify(observations));
        localStorage.setItem('singleStudentObservations', JSON.stringify(singleStudentObservations));
    }, [users, folders, observations, singleStudentObservations, isLoading]);

    const handleLoginSuccess = (user: User) => {
        // Ensure user has a default folder
        const userHasDefaultFolder = folders.some(f => f.userId === user.id && f.name === 'Allgemein');
        if (!userHasDefaultFolder) {
            const newFolder: Folder = { id: uuid(), name: 'Allgemein', userId: user.id, parentId: null };
            setFolders(prev => [...prev, newFolder]);
        }
        setCurrentUser(user);
        setAppState(user.role === 'admin' ? AppState.AdminDashboard : AppState.UserDashboard);
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setAppState(AppState.Login);
        setActiveObservationId(null);
        setActiveSingleStudentObservationId(null);
    };

    // --- User Management (Admin) ---
    const handleAddUser = (user: Omit<User, 'id' | 'role' | 'createdAt' | 'validityInDays'>) => {
        const newUser: User = { ...user, id: uuid(), role: 'user', createdAt: new Date().toISOString() };
        setUsers(prev => [...prev, newUser]);
        // Create a default folder for the new user
        const newFolder: Folder = { id: uuid(), name: 'Allgemein', userId: newUser.id, parentId: null };
        setFolders(prev => [...prev, newFolder]);
    };

    const handleDeleteUser = (userId: string) => {
        setUsers(users.filter(u => u.id !== userId));
        // Also delete their folders and observations
        setFolders(folders.filter(f => f.userId !== userId));
        setObservations(observations.filter(o => o.userId !== userId));
        setSingleStudentObservations(singleStudentObservations.filter(o => o.userId !== userId));
    };

    // --- Folder Management ---
    const handleAddFolder = (name: string, parentId: string | null = null) => {
        if (!currentUser) return;
        const userFolders = folders.filter(f => f.userId === currentUser.id);
        if (name && !userFolders.some(f => f.name === name && f.parentId === parentId)) {
            const newFolder: Folder = { id: uuid(), name, userId: currentUser.id, parentId };
            setFolders([...folders, newFolder]);
        }
    };
    
    const handleDeleteFolder = (folderId: string) => {
        if (!currentUser) return;

        const folderToDelete = folders.find(f => f.id === folderId);
        if (!folderToDelete || folderToDelete.name === 'Allgemein') {
            alert('Der "Allgemein"-Ordner kann nicht gelöscht werden.');
            return;
        }

        const confirmDelete = window.confirm(`Möchten Sie den Ordner "${folderToDelete.name}" und alle seine Unterordner wirklich löschen? Alle enthaltenen Beobachtungen werden in den Ordner "Allgemein" verschoben.`);
        if (!confirmDelete) return;

        const userDefaultFolder = folders.find(f => f.userId === currentUser.id && f.name === 'Allgemein');
        if (!userDefaultFolder) {
            alert('Fehler: Standard-Ordner "Allgemein" nicht gefunden.');
            return;
        }
        
        const foldersToDeleteIds: string[] = [];
        const findSubfolders = (parentId: string) => {
            foldersToDeleteIds.push(parentId);
            const children = folders.filter(f => f.parentId === parentId);
            children.forEach(child => findSubfolders(child.id));
        };

        findSubfolders(folderId);

        // Move observations from all deleted folders to the default folder
        const updatedObservations = observations.map(obs => {
            if (foldersToDeleteIds.includes(obs.folderId)) {
                return { ...obs, folderId: userDefaultFolder.id };
            }
            return obs;
        });
        setObservations(updatedObservations);

        // Delete the folders
        const updatedFolders = folders.filter(f => !foldersToDeleteIds.includes(f.id));
        setFolders(updatedFolders);
    };

    // --- Observation Management ---
    const handleStartObservation = (subdimensions: Subdimension[], details: ObservationDetails) => {
        if (!currentUser) return;
        const userDefaultFolder = folders.find(f => f.userId === currentUser.id && f.name === 'Allgemein');
        if (!userDefaultFolder) return;

        const newObservation: SavedObservation = {
            id: uuid(),
            details,
            subdimensions,
            data: subdimensions.reduce((acc, sub) => {
                acc[sub.id] = { rating: null, notes: '', notObserved: false };
                return acc;
            }, {} as SavedObservation['data']),
            folderId: userDefaultFolder.id,
            lastModified: new Date().toISOString(),
            userId: currentUser.id,
        };
        setObservations([...observations, newObservation]);
        setActiveObservationId(newObservation.id);
        setAppState(AppState.Observing);
    };

    const handleUpdateObservation = (updatedObservation: SavedObservation) => {
        setObservations(observations.map(obs => obs.id === updatedObservation.id ? { ...updatedObservation, lastModified: new Date().toISOString() } : obs));
    };

    const handleDeleteObservation = (observationId: string) => {
        setObservations(observations.filter(obs => obs.id !== observationId));
    };

    const handleMoveObservation = (observationId: string, folderId: string) => {
         setObservations(observations.map(obs => obs.id === observationId ? { ...obs, folderId } : obs));
    };

    // --- Single Student Observation Management ---
    const handleStartSingleStudentObservation = (details: SingleStudentObservationDetails) => {
        if (!currentUser) return;
        const newObservation: SingleStudentObservation = {
            id: uuid(),
            details,
            notes: [],
            report: '',
            lastModified: new Date().toISOString(),
            userId: currentUser.id,
        };
        setSingleStudentObservations([...singleStudentObservations, newObservation]);
        setActiveSingleStudentObservationId(newObservation.id);
        setAppState(AppState.SingleStudentObserving);
    };

    const handleUpdateSingleStudentObservation = (updatedObservation: SingleStudentObservation) => {
        setSingleStudentObservations(
            singleStudentObservations.map(obs => 
                obs.id === updatedObservation.id 
                    ? { ...updatedObservation, lastModified: new Date().toISOString() } 
                    : obs
            )
        );
    };

    const handleDeleteSingleStudentObservation = (observationId: string) => {
        setSingleStudentObservations(singleStudentObservations.filter(obs => obs.id !== observationId));
    };


    const renderContent = () => {
        if (isLoading) {
            return <div className="text-center p-8">Lade...</div>;
        }

        if (!currentUser) {
            return <Login onLoginSuccess={handleLoginSuccess} users={users} />;
        }
        
        const activeObservation = observations.find(o => o.id === activeObservationId);
        const activeSingleStudentObservation = singleStudentObservations.find(o => o.id === activeSingleStudentObservationId);

        switch (appState) {
            case AppState.AdminDashboard:
                return <AdminDashboard users={users} onAddUser={handleAddUser} onDeleteUser={handleDeleteUser} />;
            
            case AppState.UserDashboard: {
                const userFolders = folders.filter(f => f.userId === currentUser.id);
                const userObservations = observations.filter(o => o.userId === currentUser.id);
                const userSingleStudentObservations = singleStudentObservations.filter(o => o.userId === currentUser.id);
                
                return <UserDashboard 
                    observations={userObservations}
                    singleStudentObservations={userSingleStudentObservations}
                    folders={userFolders}
                    onNewObservation={() => setAppState(AppState.Setup)}
                    onNewSingleStudentObservation={() => setAppState(AppState.SingleStudentSetup)}
                    onEditObservation={(id) => { setActiveObservationId(id); setAppState(AppState.Observing); }}
                    onEditSingleStudentObservation={(id) => { setActiveSingleStudentObservationId(id); setAppState(AppState.SingleStudentObserving); }}
                    onDeleteObservation={handleDeleteObservation}
                    onDeleteSingleStudentObservation={handleDeleteSingleStudentObservation}
                    onNewFolder={handleAddFolder}
                    onDeleteFolder={handleDeleteFolder}
                    onMoveObservation={handleMoveObservation}
                    currentUser={currentUser}
                    allUsers={users}
                />;
            }

            case AppState.Setup:
                return <ObservationSetup onStart={handleStartObservation} onCancel={() => setAppState(AppState.UserDashboard)} />;

            case AppState.Observing:
                if (!activeObservation) return <p>Beobachtung nicht gefunden.</p>;
                return (
                    <ObservationView
                        observation={activeObservation}
                        onUpdate={handleUpdateObservation}
                        onFinish={() => setAppState(AppState.Summary)}
                    />
                );

            case AppState.Summary:
                if (!activeObservation) return <p>Beobachtung nicht gefunden.</p>;
                return (
                    <SummaryView
                        observation={activeObservation}
                        onBackToDashboard={() => {
                            setActiveObservationId(null);
                            setAppState(AppState.UserDashboard);
                        }}
                    />
                );

            case AppState.SingleStudentSetup:
                return <SingleStudentSetup onStart={handleStartSingleStudentObservation} onCancel={() => setAppState(AppState.UserDashboard)} currentUser={currentUser} />;
            
            case AppState.SingleStudentObserving:
                if (!activeSingleStudentObservation) return <p>Beobachtung nicht gefunden.</p>;
                return (
                    <SingleStudentView
                        observation={activeSingleStudentObservation}
                        onUpdate={handleUpdateSingleStudentObservation}
                        onBackToDashboard={() => {
                            setActiveSingleStudentObservationId(null);
                            setAppState(AppState.UserDashboard);
                        }}
                    />
                );
            
            default:
                return <Login onLoginSuccess={handleLoginSuccess} users={users} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
            <header className="bg-white shadow-md">
                <div className="container mx-auto px-4 py-4 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
                    <div className="flex items-center space-x-3">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-brand-red" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
                        </svg>
                        <h1 className="text-2xl font-bold text-gray-700">BASIS Unterricht Plus</h1>
                    </div>
                    {currentUser && (
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600">
                                Angemeldet als: <span className="font-semibold">{currentUser.username}</span> ({currentUser.role})
                            </span>
                            <button onClick={handleLogout} className="text-sm text-brand-red hover:underline">
                                Abmelden
                            </button>
                        </div>
                    )}
                </div>
            </header>
            <main className="container mx-auto p-4 md:p-8 flex-grow">
                {renderContent()}
            </main>
            <footer className="text-center py-4 text-xs text-gray-500">
                <p>Die Dimensionen basieren auf dem Beobachtungsinstrument INSULA 2.0.</p>
            </footer>
        </div>
    );
};

export default App;