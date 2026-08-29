import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface DroppableListProps {
  id: number;
  children: React.ReactNode;
}

// DroppableList: Sürüklenen bir DraggableCard'ın ÜZERİNE BIRAKILABİLDİĞİ alandır (Liste)
export const DroppableList: React.FC<DroppableListProps> = ({ id, children }) => {
  // @dnd-kit hook'u. Bir alanı bırakılabilir hedef haline getirir.
  const { isOver, setNodeRef } = useDroppable({
    id: id,
  });

  // isOver (boolean): Şu an fareyle sürüklenen bir kart (Draggable), 
  // "BENİM (bu listenin) üzerimde mi?" sorusunun cevabıdır.
  // Eğer üzerindeyse arkaplan rengini hafifçe koyulaştırarak (d1d5db) kullanıcıya görsel bir geribildirim veriyoruz.
  const style = {
    backgroundColor: isOver ? '#d1d5db' : undefined,
  };

  return (
    // setNodeRef: Sınırların ve çarpışmaların hesaplanabilmesi için dnd-kit kütüphanesine bu div'i tanıtıyoruz.
    <div ref={setNodeRef} style={style} className="flex-1 overflow-y-auto mt-2 space-y-2 px-1 min-h-[50px]">
      {children}
    </div>
  );
};
