"use client";

import { useState, useEffect } from "react";

interface JoinFormProps {
  onJoin: (username: string, roomName: string) => void;
}

export default function JoinForm({ onJoin }: JoinFormProps) {
  const [username, setUsername] = useState("");
  const [roomName, setRoomName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUsername = localStorage.getItem('ably-chat-username');
    const savedRoomName = localStorage.getItem('ably-chat-room');
    if (savedUsername) setUsername(savedUsername);
    if (savedRoomName) setRoomName(savedRoomName);
  }, []);

  const handleJoin = () => {
    if (!username.trim() || !roomName.trim()) {
      setError("Please enter both name and room");
      return;
    }
    localStorage.setItem('ably-chat-username', username.trim());
    localStorage.setItem('ably-chat-room', roomName.trim());
    onJoin(username.trim(), roomName.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoin();
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-700 mb-2">💬 Ably Chat</h1>
          <p className="text-gray-600">Join a room to start chatting</p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter your name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="roomName" className="block text-sm font-medium text-gray-700 mb-1">
              Room Name
            </label>
            <input
              id="roomName"
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter room name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          <button
            onClick={handleJoin}
            className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Join Room
          </button>
        </div>
      </div>
    </main>
  );
}
