import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import { DndContext, closestCorners } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { DroppableList } from '../components/Board/DroppableList';
import { DraggableCard } from '../components/Board/DraggableCard';

const BoardView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBoard, fetchBoard, createList, createCard, moveCardOptimistic, syncCardMove } = useBoardStore();
  
  const [newListTitle, setNewListTitle] = useState('');
  const [newCardTitles, setNewCardTitles] = useState<{ [listId: number]: string }>({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    } else if (id) {
      fetchBoard(parseInt(id));
    }
  }, [id, fetchBoard, navigate]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const cardId = active.id as number;
    const targetListId = over.id as number;
    
    // Geçici olarak en üste taşıdığımızı varsayıyoruz
    const newOrder = 0;
    
    // Gerçekte active.data.current ile sourceListId'yi bulmamız lazım, 
    // Basitlik adına burada tüm state üzerinden arayıp kaynağı bulabiliriz
    let sourceListId = -1;
    currentBoard?.lists.forEach(l => {
      if (l.cards.find(c => c.id === cardId)) sourceListId = l.id;
    });

    if (sourceListId !== -1 && sourceListId !== targetListId) {
      moveCardOptimistic(cardId, sourceListId, targetListId, newOrder);
      syncCardMove(cardId, sourceListId, targetListId, newOrder);
    }
  };

  if (!currentBoard) return <div className="p-8">Yükleniyor...</div>;

  return (
    <div className="h-screen flex flex-col bg-blue-600">
      <div className="p-4 bg-blue-800 text-white flex justify-between items-center shadow">
        <div className="flex items-center gap-4">
          <Link to="/" className="hover:underline font-bold text-lg">← Geri</Link>
          <h1 className="text-2xl font-bold">{currentBoard.title}</h1>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-4 flex gap-4 items-start">
        <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          {currentBoard.lists.map((list) => (
            <div key={list.id} className="bg-gray-200 rounded-md w-72 flex-shrink-0 p-2 max-h-full flex flex-col">
              <h2 className="font-bold text-gray-800 px-2 py-1">{list.title}</h2>
              
              <DroppableList id={list.id}>
                {list.cards.map(card => (
                  <DraggableCard key={card.id} id={card.id} title={card.title} />
                ))}
              </DroppableList>
              
              <div className="mt-2">
                <input 
                  type="text" 
                  placeholder="Kart ekle..." 
                  className="w-full p-2 text-sm rounded border"
                  value={newCardTitles[list.id] || ''}
                  onChange={(e) => setNewCardTitles({...newCardTitles, [list.id]: e.target.value})}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newCardTitles[list.id]) {
                      createCard(list.id, newCardTitles[list.id]);
                      setNewCardTitles({...newCardTitles, [list.id]: ''});
                    }
                  }}
                />
              </div>
            </div>
          ))}
        </DndContext>

        {/* Yeni Liste Ekle */}
        <div className="bg-white/20 rounded-md w-72 flex-shrink-0 p-2">
          <form onSubmit={(e) => { e.preventDefault(); if (newListTitle) { createList(currentBoard.id, newListTitle); setNewListTitle(''); } }}>
            <input
              type="text"
              placeholder="+ Başka bir liste ekle"
              className="w-full p-2 rounded bg-transparent text-white placeholder-white/80 focus:bg-white focus:text-gray-800"
              value={newListTitle}
              onChange={(e) => setNewListTitle(e.target.value)}
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default BoardView;
