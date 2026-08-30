import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import Editor from '@monaco-editor/react';
import { Copy, Users, LogOut, Code } from 'lucide-react';
import '../index.css';

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#f43f5e'];

export default function EditorRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef<any>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);
  const docRef = useRef<Y.Doc | null>(null);
  const bindingRef = useRef<MonacoBinding | null>(null);

  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
  const [language, setLanguage] = useState('typescript');

  const username = sessionStorage.getItem('username');

  useEffect(() => {
    if (!username) {
      navigate('/');
    }
  }, [username, navigate]);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Initialize Yjs
    const doc = new Y.Doc();
    docRef.current = doc;

    // Connect to WebSocket server
    const wsUrl = 'ws://localhost:1234';
    const provider = new WebsocketProvider(wsUrl, roomId as string, doc);
    providerRef.current = provider;

    // Get a shared text type
    const ytext = doc.getText('monaco');

    // Bind Yjs to Monaco
    const binding = new MonacoBinding(ytext, editorRef.current.getModel(), new Set([editorRef.current]), provider.awareness);
    bindingRef.current = binding;

    // Setup Awareness (Cursors and Usernames)
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    provider.awareness.setLocalStateField('user', {
      name: username,
      color: randomColor,
    });

    provider.awareness.on('change', () => {
      const states = Array.from(provider.awareness.getStates().values());
      const users = states.filter(state => state.user).map(state => state.user);
      setConnectedUsers(users);
    });
  };

  useEffect(() => {
    return () => {
      bindingRef.current?.destroy();
      providerRef.current?.disconnect();
      docRef.current?.destroy();
    };
  }, []);

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId || '');
    alert('Oda kimliği kopyalandı!');
  };

  if (!username) return null;

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <div className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-gray-900 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
            <Code size={24} /> CodeCollab
          </h1>
          <div className="h-6 w-px bg-gray-700 mx-2"></div>
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-800 px-3 py-1.5 rounded-md">
            <span>Oda: <span className="text-white font-mono">{roomId}</span></span>
            <button onClick={copyRoomId} className="hover:text-white transition-colors cursor-pointer" title="Kopyala">
              <Copy size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Dil:</span>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-sm rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
            >
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
            </select>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Users size={16} />
              <span>{connectedUsers.length} Çevrimiçi</span>
            </div>
            <div className="flex -space-x-2">
              {connectedUsers.map((u, i) => (
                <div 
                  key={i}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-gray-900 relative group cursor-pointer"
                  style={{ backgroundColor: u.color }}
                  title={u.name}
                >
                  {u.name.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors bg-red-400/10 hover:bg-red-400/20 px-3 py-1.5 rounded-md"
          >
            <LogOut size={16} /> Çıkış
          </button>
        </div>
      </div>

      {/* Editor Container */}
      <div className="flex-grow w-full relative">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            formatOnPaste: true,
          }}
          onMount={handleEditorDidMount}
        />
      </div>
    </div>
  );
}
