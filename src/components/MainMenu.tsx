import React from 'react';
import { CheckSquare, Timer } from 'lucide-react';

interface MainMenuProps {
  onSelectSection: (section: string) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onSelectSection }) => {
  const menuItems = [
    {
      id: 'tasks',
      title: 'Tasks',
      icon: <CheckSquare size={18} />,
    },
    {
      id: 'timer',
      title: 'Timer',
      icon: <Timer size={18} />,
    },
  ];

  return (
    <div className="w-full h-full flex flex-col rounded-lg bg-zinc-900/80 border border-white/10 backdrop-blur-md text-zinc-100 overflow-hidden">
      {/* “Header/Dropzone” apenas estético para dar o mesmo ritmo de espaçamento */}
      <div className="m-2 rounded-lg border border-white/10 bg-white/5 h-24 flex items-center justify-center text-zinc-300 text-sm">
        ↑ Drag files here…
      </div>

      {/* Lista de itens (mesma lógica) */}
      <div className="px-2 pb-2">
        <ul className="rounded-lg overflow-hidden divide-y divide-white/10">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onSelectSection(item.id)}
                className="w-full flex items-center gap-3 px-3 h-11 text-sm hover:bg-white/5 active:bg-white/10 transition-colors"
              >
                <span className="text-zinc-300 shrink-0">{item.icon}</span>
                <div className="flex-1 text-left">
                  <h3 className="font-medium leading-none">{item.title}</h3>
                </div>
                {/* espaço para possível atalho/chevron — mantém alinhamento como na imagem */}
                <span className="text-xs text-zinc-400 tabular-nums" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MainMenu;
