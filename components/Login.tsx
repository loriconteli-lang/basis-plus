import React, { useState, FormEvent } from 'react';
import { User } from '../types';

interface LoginProps {
    onLoginSuccess: (user: User) => void;
    users: User[];
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, users }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const foundUser = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password_plaintext_for_demo === password);

        if (foundUser) {
            if (foundUser.validityInDays && foundUser.createdAt) {
                const createdAt = new Date(foundUser.createdAt);
                const expiryDate = new Date(createdAt);
                expiryDate.setDate(expiryDate.getDate() + foundUser.validityInDays);
                const today = new Date();
                
                // To compare dates only, reset time part of today's date
                today.setHours(0, 0, 0, 0);

                if (today >= expiryDate) {
                    setError('Ihr Zugang ist abgelaufen. Bitte kontaktieren Sie den Administrator.');
                    return;
                }
            }
            
            setError('');
            onLoginSuccess(foundUser);
        } else {
            setError('Ungültiger Benutzername oder Passwort.');
        }
    };

    return (
        <>
            <div className="flex items-center justify-center py-12">
                <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-gray-200">
                    <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Anmeldung</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                Benutzername / E-Mail
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="password"className="block text-sm font-medium text-gray-700">
                                Passwort
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                        <div>
                            <button
                                type="submit"
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                            >
                                Anmelden
                            </button>
                        </div>
                    </form>

                    <div className="text-center mt-6">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-sm text-brand-red hover:underline focus:outline-none"
                        >
                            Zugang erhalten
                        </button>
                    </div>

                    <p className="mt-8 text-center text-xs text-gray-500">
                        Sämtliche Daten werden ausschliesslich auf dem eigenen, aktuell verwendeten Gerät gespeichert. Es werden keine Daten in einer Cloud gespeichert.
                    </p>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                            aria-label="Schliessen"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">Zugang erhalten</h3>
                        <div className="text-gray-700 space-y-1">
                            <p className="font-semibold">BASIS Unterricht Plus</p>
                            <p>Lorenzo Conte</p>
                            <p>Schützenhausstrasse 40</p>
                            <p>8750 Glarus</p>
                            <p>
                                <a href="mailto:lori@conte.li" className="text-brand-red hover:underline">
                                    lori@conte.li
                                </a>
                            </p>
                        </div>
                         <button
                            onClick={() => setIsModalOpen(false)}
                            className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                        >
                            Schliessen
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Login;