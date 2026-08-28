import React from 'react';
import { useDraggable } from '@dnd-kit/core';

interface DraggableCardProps {
  id: number;
  title: string;
}

export const DraggableCard: React.FC<DraggableCardProps> = ({ id, title }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999,
  } : undefined;

  return (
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
