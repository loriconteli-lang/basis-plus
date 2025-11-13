
import React, { useState, FormEvent } from 'react';
import { User } from '../types';

interface AdminDashboardProps {
    users: User[];
    onAddUser: (user: Omit<User, 'id' | 'role' | 'createdAt' | 'validityInDays'>) => void;
    onDeleteUser: (userId: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, onAddUser, onDeleteUser }) => {
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!newUsername || !newPassword) {
            setError('Benutzername und Passwort sind erforderlich.');
            return;
        }
        if (users.some(u => u.username.toLowerCase() === newUsername.toLowerCase())) {
            setError('Dieser Benutzername existiert bereits.');
            return;
        }
        onAddUser({ username: newUsername, password_plaintext_for_demo: newPassword });
        setNewUsername('');
        setNewPassword('');
        setError('');
    };

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Benutzerverwaltung</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* User List */}
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-gray-700">Vorhandene Benutzer</h3>
                        <div className="overflow-x-auto border rounded-lg">
                            <div className="overflow-y-auto max-h-96">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Benutzername</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rolle</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gültig bis</th>
                                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Löschen</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {user.validityInDays && user.createdAt ? (() => {
                                                        const createdAt = new Date(user.createdAt);
                                                        const expiryDate = new Date(createdAt);
                                                        expiryDate.setDate(expiryDate.getDate() + user.validityInDays);
                                                        return expiryDate.toLocaleDateString('de-DE');
                                                    })() : 'Unbegrenzt'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {user.role !== 'admin' && (
                                                        <button onClick={() => onDeleteUser(user.id)} className="text-red-600 hover:text-red-900">Löschen</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Add User Form */}
                    <div>
                         <h3 className="text-xl font-semibold mb-3 text-gray-700">Neuen Benutzer hinzufügen</h3>
                         <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-4 rounded-lg border">
                            <div>
                                <label htmlFor="newUsername" className="block text-sm font-medium text-gray-700">Benutzername / E-Mail</label>
                                <input
                                    id="newUsername"
                                    type="text"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                                />
                            </div>
                             <div>
                                <label htmlFor="newPassword"className="block text-sm font-medium text-gray-700">Passwort</label>
                                <input
                                    id="newPassword"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                                />
                            </div>
                            {error && <p className="text-sm text-red-600">{error}</p>}
                            <div>
                                <button type="submit" className="w-full justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                    Benutzer erstellen
                                </button>
                            </div>
                         </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;