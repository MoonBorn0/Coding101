import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import { DndContext, closestCorners } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { DroppableList } from '../components/Board/DroppableList';
import { DraggableCard } from '../components/Board/DraggableCard';

// BoardView: Belirli bir panonun içeriğini (Listeler ve Kartlar) gösteren detay ekranı
const BoardView: React.FC = () => {
  // URL'den panonun kimliğini (id) alır (Örn: /board/5 ise id = "5")
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Global BoardStore'dan (Zustand) ihtiyaç duyduğumuz fonksiyonları çekiyoruz
  const { currentBoard, fetchBoard, createList, createCard, moveCardOptimistic, syncCardMove } = useBoardStore();
  
  // Yeni Liste eklemek için kullanılan yerel state
  const [newListTitle, setNewListTitle] = useState('');
  
  // Hangi liste içindeki "Yeni Kart Ekle" inputunda ne yazıldığını tutmak için Obje bazlı state
  // Örn: { 1: "Süt al", 2: "Faturayı öde" }
  const [newCardTitles, setNewCardTitles] = useState<{ [listId: number]: string }>({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login'); // Token yoksa Login'e at
    } else if (id) {
      // Token varsa URL'deki (id) numaralı panonun tüm listelerini/kartlarını sunucudan çekip State'e yükler.
      fetchBoard(parseInt(id));
    }
  }, [id, fetchBoard, navigate]);

  // @dnd-kit (Drag and Drop kütüphanesi) tarafından tetiklenen olay.
  // Bir kart (active) sürüklenip, bir hedefin (over) yani bir listenin üzerine bırakıldığında (DragEnd) çalışır.
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return; // Kart hiçbir listenin üzerine bırakılmadıysa işlemi iptal et

    const cardId = active.id as number;       // Sürüklenen kartın kimliği
    const targetListId = over.id as number;     // Kartın Bırakıldığı (hedeflenen) listenin kimliği
    
    // Normal şartlarda "over" edilen elemanın indeksini bularak araya ekleme yapabiliriz.
    // Ancak basitlik adına bu projede kartı her zaman hedef listenin en başına (index = 0) ekliyoruz.
    const newOrder = 0;
    
    // Kartın sürüklenmeden önceki (kaynak) listesinin kimliğini bulmamız gerekiyor.
    // Bunun için State'deki tüm listelere bakıp o kart hangi listedeyse onun id'sini buluyoruz.
    let sourceListId = -1;
    currentBoard?.lists.forEach(l => {
      if (l.cards.find(c => c.id === cardId)) sourceListId = l.id;
    });

    // Kaynak liste belli olduysa ve Kaynak ile Hedef liste farklıysa (Kart başka listeye geçmişse)
    if (sourceListId !== -1 && sourceListId !== targetListId) {
      // 1. Arayüzde bekleme olmadan, ışık hızında kartın anında yer değiştirmesi (Kullanıcı Deneyimi için)
      moveCardOptimistic(cardId, sourceListId, targetListId, newOrder);
      
      // 2. Arkadan asıl veritabanı kayıt (API) işleminin yapılması
      syncCardMove(cardId, sourceListId, targetListId, newOrder);
    }
  };

  // Eğer pano bilgisi sunucudan henüz inmemişse veya yoksa "Yükleniyor..." göster
  if (!currentBoard) return <div className="p-8">Yükleniyor...</div>;

  return (
    <div className="h-screen flex flex-col bg-blue-600">
      {/* Üst Kısım: Geri Tuşu ve Pano Adı */}
      <div className="p-4 bg-blue-800 text-white flex justify-between items-center shadow">
        <div className="flex items-center gap-4">
          <Link to="/" className="hover:underline font-bold text-lg">← Geri</Link>
          <h1 className="text-2xl font-bold">{currentBoard.title}</h1>
        </div>
      </div>

      {/* Alt Kısım: Listeler (Kanban Board Alanı) */}
      <div className="flex-1 overflow-x-auto p-4 flex gap-4 items-start">
        
        {/* Sürükle-bırak olaylarını kapsayan asıl "Alan" (DndContext). Tüm draggable nesneler bunun içinde olmalıdır. */}
        <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          
          {/* Panonun içerisindeki her bir listeyi (To Do, Doing vs.) dönüp render ediyoruz */}
          {currentBoard.lists.map((list) => (
            <div key={list.id} className="bg-gray-200 rounded-md w-72 flex-shrink-0 p-2 max-h-full flex flex-col">
              <h2 className="font-bold text-gray-800 px-2 py-1">{list.title}</h2>
              
              {/* Burası İçine Kart "Bırakılabilir" (Droppable) alandır. Sürüklenen kartların algılanmasını sağlar. */}
              <DroppableList id={list.id}>
                
                {/* O Listenin içindeki her bir kartı dönüp render ediyoruz */}
                {list.cards.map(card => (
                  // Burası "Sürüklenebilir" (Draggable) olan asıl kart kutusudur
                  <DraggableCard key={card.id} id={card.id} title={card.title} />
                ))}
              </DroppableList>
              
              {/* O listeye YENİ KART eklemek için minik bir Input ve Enter Tuşu (onKeyDown) dinleyicisi */}
              <div className="mt-2">
                <input 
                  type="text" 
                  placeholder="Kart ekle..." 
                  className="w-full p-2 text-sm rounded border"
                  value={newCardTitles[list.id] || ''}
                  onChange={(e) => setNewCardTitles({...newCardTitles, [list.id]: e.target.value})}
                  onKeyDown={(e) => {
                    // Enter'a basıldığında ve input boş değilse api çağrısı yap ve inputu temizle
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

        {/* Panoya YENİ LİSTE Eklemek için Input ve Form Alanı */}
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
