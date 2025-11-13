
import React, { useState, FormEvent, useEffect, useMemo } from 'react';
import { SavedObservation, Folder, User, SingleStudentObservation } from '../types';

interface UserDashboardProps {
    observations: SavedObservation[];
    singleStudentObservations: SingleStudentObservation[];
    folders: Folder[];
    onNewObservation: () => void;
    onNewSingleStudentObservation: () => void;
    onEditObservation: (id: string) => void;
    onEditSingleStudentObservation: (id: string) => void;
    onDeleteObservation: (id: string) => void;
    onDeleteSingleStudentObservation: (id: string) => void;
    onNewFolder: (name: string, parentId: string | null) => void;
    onDeleteFolder: (id: string) => void;
    onMoveObservation: (observationId: string, folderId: string) => void;
    currentUser: User;
    allUsers: User[];
}

type SortKey = 'username' | 'expiry';

const UserDashboard: React.FC<UserDashboardProps> = ({
    observations,
    singleStudentObservations,
    folders,
    onNewObservation,
    onNewSingleStudentObservation,
    onEditObservation,
    onEditSingleStudentObservation,
    onDeleteObservation,
    onDeleteSingleStudentObservation,
    onNewFolder,
    onDeleteFolder,
    onMoveObservation,
    currentUser,
    allUsers
}) => {
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [newFolderName, setNewFolderName] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' }>({ key: 'username', direction: 'ascending' });

    useEffect(() => {
        if (folders.length > 0 && !selectedFolderId) {
            const defaultFolder = folders.find(f => f.name === 'Allgemein' && f.userId === currentUser.id) || folders[0];
            if (defaultFolder) {
                 setSelectedFolderId(defaultFolder.id);
            }
        }
    }, [folders, selectedFolderId, currentUser.id]);

    const expiryDate = (() => {
        if (!currentUser.validityInDays || !currentUser.createdAt) {
            return null;
        }
        const date = new Date(currentUser.createdAt);
        date.setDate(date.getDate() + currentUser.validityInDays);
        return date;
    })();

    const handleNewTopLevelFolder = (e: FormEvent) => {
        e.preventDefault();
        onNewFolder(newFolderName.trim(), null);
        setNewFolderName('');
    };
    
    const handleNewSubFolder = (parentId: string) => {
        const name = window.prompt("Name für den neuen Unterordner:");
        if (name) {
            onNewFolder(name.trim(), parentId);
        }
    };

    const filteredObservations = observations
        .filter(obs => obs.folderId === selectedFolderId)
        .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
    
    const sortedSingleStudentObservations = [...singleStudentObservations]
        .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
    
    const selectedFolder = folders.find(f => f.id === selectedFolderId);

    const sortedUsers = useMemo(() => {
        let sortableUsers = [...allUsers];
        if (sortConfig.key) {
            sortableUsers.sort((a, b) => {
                if (sortConfig.key === 'username') {
                    return a.username.localeCompare(b.username) * (sortConfig.direction === 'ascending' ? 1 : -1);
                }
                if (sortConfig.key === 'expiry') {
                    const getExpiryTimestamp = (user: User) => {
                        if (user.validityInDays && user.createdAt) {
                            const date = new Date(user.createdAt);
                            date.setDate(date.getDate() + user.validityInDays);
                            return date.getTime();
                        }
                        return Infinity; // Put unlimited users at the end
                    };
                    
                    const expiryA = getExpiryTimestamp(a);
                    const expiryB = getExpiryTimestamp(b);

                    if (expiryA < expiryB) {
                        return sortConfig.direction === 'ascending' ? -1 : 1;
                    }
                    if (expiryA > expiryB) {
                        return sortConfig.direction === 'ascending' ? 1 : -1;
                    }
                    return a.username.localeCompare(b.username); // Secondary sort by username
                }
                return 0;
            });
        }
        return sortableUsers;
    }, [allUsers, sortConfig]);

    const requestSort = (key: SortKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key: SortKey) => {
        if (sortConfig.key !== key) {
            return null;
        }
        return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
    };

    const renderFolderTree = (parentId: string | null = null, level = 0) => {
        const childFolders = folders
            .filter(f => f.parentId === parentId)
            .sort((a, b) => a.name.localeCompare(b.name));
        
        return childFolders.map(folder => (
            <div key={folder.id}>
                <div 
                    className="flex justify-between items-center group"
                    style={{ marginLeft: `${level * 20}px` }}
                >
                    <button
                        onClick={() => setSelectedFolderId(folder.id)}
                        className={`w-full text-left px-3 py-2 rounded-md transition-colors text-sm truncate ${selectedFolderId === folder.id ? 'bg-brand-red text-white font-semibold' : 'hover:bg-gray-100'}`}
                    >
                        {folder.name}
                    </button>
                    <div className="flex items-center space-x-1 shrink-0">
                         <button onClick={() => handleNewSubFolder(folder.id)} className="text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity p-1" title="Unterordner hinzufügen">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        </button>
                        {folder.name !== 'Allgemein' && (
                            <button onClick={() => onDeleteFolder(folder.id)} className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1" title="Ordner löschen">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        )}
                    </div>
                </div>
                {renderFolderTree(folder.id, level + 1)}
            </div>
        ));
    };
    
    // FIX: Changed return type from JSX.Element[] to React.ReactElement[] to resolve "Cannot find namespace 'JSX'" error.
    const generateFolderOptions = (parentId: string | null = null, level = 0): React.ReactElement[] => {
        const childFolders = folders
            .filter(f => f.parentId === parentId)
            .sort((a, b) => a.name.localeCompare(b.name));
            
        return childFolders.flatMap(folder => [
            <option key={folder.id} value={folder.id}>
                {'--'.repeat(level)} {folder.name}
            </option>,
            ...generateFolderOptions(folder.id, level + 1)
        ]);
    };

    const rootFolders = folders.filter(f => !f.parentId).sort((a,b) => a.name === 'Allgemein' ? -1 : b.name === 'Allgemein' ? 1 : a.name.localeCompare(b.name));

    return (
        <div className="flex flex-col md:flex-row gap-8">
            {/* Folder Navigation */}
            <aside className="w-full md:w-1/3 lg:w-1/4">
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 sticky top-8">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Ordner (Klassenbesuche)</h3>
                    <div className="space-y-1 mb-4">
                       {rootFolders.map(folder => (
                           <div key={folder.id}>
                                <div className="flex justify-between items-center group">
                                    <button
                                        onClick={() => setSelectedFolderId(folder.id)}
                                        className={`w-full text-left px-3 py-2 rounded-md transition-colors text-sm ${selectedFolderId === folder.id ? 'bg-brand-red text-white font-semibold' : 'hover:bg-gray-100'}`}
                                    >
                                        {folder.name}
                                    </button>
                                     <div className="flex items-center space-x-1 shrink-0">
                                         <button onClick={() => handleNewSubFolder(folder.id)} className="text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity p-1" title="Unterordner hinzufügen">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                        </button>
                                        {folder.name !== 'Allgemein' && (
                                            <button onClick={() => onDeleteFolder(folder.id)} className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1" title="Ordner löschen">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        )}
                                    </div>
                                </div>
                                {renderFolderTree(folder.id, 1)}
                           </div>
                       ))}
                    </div>
                    <form onSubmit={handleNewTopLevelFolder} className="flex space-x-2">
                        <input 
                            type="text"
                            value={newFolderName}
                            onChange={e => setNewFolderName(e.target.value)}
                            placeholder="Neuer Ordner..."
                            className="flex-grow block w-full px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                        />
                        <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700">+</button>
                    </form>
                </div>
            </aside>

            {/* Observations List & User List */}
            <main className="w-full md:w-2/3 lg:w-3/4 flex flex-col gap-8">
                 {expiryDate && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 text-blue-800 p-4 rounded-md shadow-sm" role="alert">
                        <div className="flex items-center">
                            <div className="py-1">
                                <svg className="fill-current h-6 w-6 text-blue-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-1 12H9V8h2v6zm0-7h-2V6h2v1z"/></svg>
                            </div>
                            <div>
                                <p className="font-bold">Gültigkeit Ihres Zugangs</p>
                                <p className="text-sm">Ihr Zugang ist gültig bis zum {expiryDate.toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}.</p>
                            </div>
                        </div>
                    </div>
                )}

                 <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                           Klassenbesuche in: <span className="text-brand-red">{selectedFolder?.name}</span>
                        </h2>
                        <button onClick={onNewObservation} className="px-5 py-2.5 bg-brand-red text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition-transform transform hover:scale-105 w-full sm:w-auto">
                            + Neuer Klassenbesuch
                        </button>
                    </div>

                    {filteredObservations.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {filteredObservations.map(obs => (
                                <div key={obs.id} className="bg-gray-50 p-5 rounded-lg border flex flex-col justify-between space-y-4">
                                    <div>
                                        <h4 className="text-xl font-bold text-gray-800">{obs.details.teacherName}</h4>
                                        <p className="text-sm text-gray-500">
                                            {new Date(obs.details.observationDate).toLocaleDateString('de-DE')}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Zuletzt geändert: {new Date(obs.lastModified).toLocaleString('de-DE')}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between border-t pt-4">
                                        <div className="flex items-center space-x-2">
                                            <label htmlFor={`move-${obs.id}`} className="text-sm">Verschieben:</label>
                                            <select
                                                id={`move-${obs.id}`}
                                                value={obs.folderId}
                                                onChange={(e) => onMoveObservation(obs.id, e.target.value)}
                                                className="text-sm border-gray-300 rounded-md shadow-sm focus:ring-brand-red focus:border-brand-red max-w-xs"
                                            >
                                                {generateFolderOptions(null)}
                                            </select>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button onClick={() => onEditObservation(obs.id)} className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Bearbeiten</button>
                                            <button onClick={() => onDeleteObservation(obs.id)} className="px-4 py-1.5 text-sm bg-gray-500 text-white rounded-md hover:bg-gray-600">Löschen</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center bg-gray-50 p-12 rounded-lg border border-dashed">
                            <p className="text-gray-600">In diesem Ordner sind keine Klassenbesuche vorhanden.</p>
                        </div>
                    )}
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                           Verlaufsbeobachtungen (Einzel-SuS)
                        </h2>
                        <button onClick={onNewSingleStudentObservation} className="px-5 py-2.5 bg-teal-600 text-white font-bold rounded-lg shadow-md hover:bg-teal-700 transition-transform transform hover:scale-105 w-full sm:w-auto">
                            + Neue Verlaufsbeobachtung
                        </button>
                    </div>

                    {sortedSingleStudentObservations.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {sortedSingleStudentObservations.map(obs => (
                                <div key={obs.id} className="bg-gray-50 p-5 rounded-lg border flex flex-col justify-between space-y-4">
                                    <div>
                                        <h4 className="text-xl font-bold text-gray-800">{obs.details.studentName}</h4>
                                        <p className="text-sm text-gray-500">
                                            {new Date(obs.details.date).toLocaleDateString('de-DE')} - {obs.details.className}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Zuletzt geändert: {new Date(obs.lastModified).toLocaleString('de-DE')}
                                        </p>
                                    </div>
                                    <div className="flex justify-end space-x-2 border-t pt-4">
                                        <button onClick={() => onEditSingleStudentObservation(obs.id)} className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Bearbeiten</button>
                                        <button onClick={() => onDeleteSingleStudentObservation(obs.id)} className="px-4 py-1.5 text-sm bg-gray-500 text-white rounded-md hover:bg-gray-600">Löschen</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center bg-gray-50 p-12 rounded-lg border border-dashed">
                            <p className="text-gray-600">Keine Verlaufsbeobachtungen vorhanden.</p>
                        </div>
                    )}
                </div>


                {/* User List for Lorenzo */}
                {currentUser.username === 'Lorenzo' && (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold mb-4 text-gray-800">Benutzerliste</h2>
                        <div className="overflow-x-auto border rounded-lg">
                            <div className="overflow-y-auto max-h-96">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th 
                                                scope="col" 
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                onClick={() => requestSort('username')}
                                            >
                                                Benutzername{getSortIndicator('username')}
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passwort</th>
                                            <th 
                                                scope="col" 
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                onClick={() => requestSort('expiry')}
                                            >
                                                Gültig bis{getSortIndicator('expiry')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {sortedUsers.map(user => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.password_plaintext_for_demo}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {user.validityInDays && user.createdAt ? (() => {
                                                        const createdAt = new Date(user.createdAt);
                                                        const expiryDate = new Date(createdAt);
                                                        expiryDate.setDate(expiryDate.getDate() + user.validityInDays);
                                                        return expiryDate.toLocaleDateString('de-DE');
                                                    })() : 'Unbegrenzt'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default UserDashboard;