import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface DroppableListProps {
  id: number;
  children: React.ReactNode;
}

export const DroppableList: React.FC<DroppableListProps> = ({ id, children }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
  });

  const style = {
    backgroundColor: isOver ? '#d1d5db' : undefined, // Tailwind bg-gray-300
  };

  return (
    <div ref={setNodeRef} style={style} className="flex-1 overflow-y-auto mt-2 space-y-2 px-1 min-h-[50px]">
      {children}
    </div>
  );
};
