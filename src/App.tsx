import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import TodoList from "./modules/to-to/components/TodoList";
import MainMenu from "./components/MainMenu";
import SectionHeader from "./components/SectionHeader";
import "./App.css";





function App() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentSection, setCurrentSection] = useState<string | null>(null);

  useEffect(() => {
    // Obter estado inicial da janela
    const getInitialState = async () => {
      try {
        const initialState = await invoke<boolean>('get_window_state');
        setIsExpanded(initialState);
      } catch (error) {
        console.error('Erro ao obter estado inicial:', error);
      }
    };

    getInitialState();
  }, []);


  const toggleExpanded = async () => {
    try {
      const newState = await invoke<boolean>('toggle_window_position');
      setIsExpanded(newState);
    } catch (error) {
      console.error('Erro ao mover janela:', error);
    }
  };

  const handleSelectSection = (section: string) => {
    setCurrentSection(section);
  };

  const handleBackToMenu = () => {
    setCurrentSection(null);
  };

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 'tasks':
        return (
          <>
            <SectionHeader title="Tasks" onBack={handleBackToMenu} />
            <TodoList />
          </>
        );
      case 'timer':
        return (
          <>
            <SectionHeader title="Timer" onBack={handleBackToMenu} />
            <div className="flex-1 flex items-center justify-center">
              <p className="text-white/50">Timer section coming soon...</p>
            </div>
          </>
        );
      case 'notes':
        return (
          <>
            <SectionHeader title="Notes" onBack={handleBackToMenu} />
            <div className="flex-1 flex items-center justify-center">
              <p className="text-white/50">Notes section coming soon...</p>
            </div>
          </>
        );
      case 'settings':
        return (
          <>
            <SectionHeader title="Settings" onBack={handleBackToMenu} />
            <div className="flex-1 flex items-center justify-center">
              <p className="text-white/50">Settings section coming soon...</p>
            </div>
          </>
        );
      default:
        return <MainMenu onSelectSection={handleSelectSection} />;
    }
  };


  return (
    <div className="w-full h-full flex flex-row relative overflow-hidden bg-zinc-900/80">
        <div 
          className={`bg-zinc-900/80  h-full cursor-pointer flex items-center justify-center transition-all duration-200 ease-out z-50 ${isExpanded ? 'w-[60px] h-16 rounded-l-md' : 'w-[60px] h-20 rounded-l-lg'}`}
          onClick={toggleExpanded}
        >
          <div className="flex flex-col items-center gap-1 text-white font-semibold [writing-mode:vertical-lr] [text-orientation:mixed]">
           
           
          </div>
        </div>

      {/* Conteúdo da janela - apenas quando expandido */}
      <div className={`main-blur rounded-r-lg border-l border-white/20 min-w-0 transition-all duration-200 ease-in-out p-2 h-full ${isExpanded ? 'w-[450px] opacity-100 pointer-events-auto' : 'w-0 opacity-0 pointer-events-none'}`}>
        <div className="w-full h-[350px] cursor-move select-none app-container scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-white/10">
          {renderCurrentSection()}
        </div>
      </div>
    </div>
  );
}

export default App;
