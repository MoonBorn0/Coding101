import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';

const Dashboard: React.FC = () => {
  const { boards, fetchBoards, createBoard } = useBoardStore();
  const [newTitle, setNewTitle] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    } else {
      fetchBoards();
    }
  }, [fetchBoards, navigate]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      createBoard(newTitle);
      setNewTitle('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Panolarım</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded shadow hover:bg-red-600"
        >
          Çıkış Yap
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {boards.map((board) => (
          <Link
            key={board.id}
            to={`/board/${board.id}`}
            className="block h-32 bg-white rounded shadow hover:shadow-lg transition-shadow p-4 border-t-4 border-blue-500"
          >
            <h2 className="text-xl font-semibold text-gray-800">{board.title}</h2>
          </Link>
        ))}

        <div className="h-32 bg-gray-200 rounded shadow p-4 flex flex-col justify-center">
          <form onSubmit={handleCreate} className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Yeni Pano Adı..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="p-2 border rounded"
            />
            <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
              Oluştur
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
