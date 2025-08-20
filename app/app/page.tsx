import Chat from './components/Chat';
import ResultsPanel from './components/ResultsPanel';

export default function Home() {
  return (
    <main className="flex flex-1 h-screen">
      {/* Left side: chat */}
      <div className="w-full md:w-2/3 border-r border-gray-200 h-full overflow-y-auto">
        <Chat />
      </div>
      {/* Right side: test and results */}
      <div className="hidden md:block w-1/3 h-full overflow-y-auto p-4">
        <ResultsPanel />
      </div>
    </main>
  );
}
