import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { Code2 } from 'lucide-react';

export default function Home() {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const navigate = useNavigate();

  const handleCreateRoom = () => {
    if (!name.trim()) return alert('Lütfen bir isim girin!');
    const newRoomId = uuidv4();
    sessionStorage.setItem('username', name);
    navigate(`/room/${newRoomId}`);
  };

  const handleJoinRoom = () => {
    if (!name.trim()) return alert('Lütfen bir isim girin!');
    if (!roomId.trim()) return alert('Lütfen bir oda kimliği girin!');
    sessionStorage.setItem('username', name);
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-700">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="bg-indigo-500 p-3 rounded-lg">
            <Code2 size={32} />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            CodeCollab
          </h1>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Adınız</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Örn: Alperen..."
            />
          </div>

          <div className="border-t border-gray-700 my-6"></div>

          <button 
            onClick={handleCreateRoom}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Yeni Oda Oluştur
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-gray-700"></div>
            <span className="flex-shrink-0 mx-4 text-gray-500 text-sm">veya mevcut odaya katıl</span>
            <div className="flex-grow border-t border-gray-700"></div>
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              value={roomId} 
              onChange={(e) => setRoomId(e.target.value)}
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Oda Kimliği (Room ID)"
            />
            <button 
              onClick={handleJoinRoom}
              className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Katıl
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
