import React from 'react';
import { useDraggable } from '@dnd-kit/core';

interface DraggableCardProps {
  id: number;
  title: string;
}

// DraggableCard: Fare ile tutulup SÜRÜKLENEBİLEN bir bileşendir (Kart)
export const DraggableCard: React.FC<DraggableCardProps> = ({ id, title }) => {
  // @dnd-kit hook'u. Bir bileşeni sürüklenebilir yapar. 
  // Benzersiz bir "id" zorunludur. DndContext bu id üzerinden kartı takip eder.
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: id,
  });

  // "transform" objesi, kart fareyle sürüklenirken x ve y düzleminde ne kadar kaydırıldığını anlık olarak verir.
  // Bu değerleri alıp CSS translate3d özelliğine (style) atıyoruz ki kart farenin ucunda ekranda gezebilsin.
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999, // Sürüklenirken her şeyin üstünde görünmesi için
  } : undefined;

  return (
    // setNodeRef: Dnd-kit'in bu HTML elemanını arka planda algılayabilmesini (ref) sağlar
    // listeners ve attributes: Tıklama, basılı tutma, sürükleme gibi olay (event) dinleyicilerini div'e ekler
    <div 
      ref={setNodeRef} 
      style={style} 
      {...listeners} 
      {...attributes}
      className="bg-white p-2 rounded shadow text-sm cursor-grab active:cursor-grabbing"
    >
      {title}
    </div>
  );
};
