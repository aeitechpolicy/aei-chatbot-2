import React, { useState, useEffect, useRef } from 'react';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import FileManager from './components/FileManager';
import SignIn from './components/SignIn';
import ModelTester from './components/ModelTester';
import UsageReport from './components/UsageReport';
import FeedbackInbox from './components/FeedbackInbox';
import AdminHandoff from './components/AdminHandoff';
import ArticleSearch from './components/ArticleSearch';
import DemoWalkthrough from './components/DemoWalkthrough';
import WhatsNew from './components/WhatsNew';
import InterfaceChanges from './components/InterfaceChanges';
import LegacyFrame from './components/LegacyFrame';
import LegacyFiles from './components/LegacyFiles';
import LegacySidebar from './components/LegacySidebar';
import { isDemoAccount } from './utils/accounts';
import TopicInbox from './components/TopicInbox';
import RecentUpdates from './components/RecentUpdates';
import { CircleHelp, Sparkles, Sun, Moon, Bell } from 'lucide-react';
import { API_BASE_URL, apiFetch, chatEndpoint, getSession, setSession, signOut } from './utils/api';
import './styles/App.css';
import './styles/Workspace.css';

function PrivateApp({ session }) {
  const isDemo = isDemoAccount(session.user.id);
  const isAdmin = session.user.id === 'owner';
  const releaseKey=`aei-updates-${session.user.id}-online-directions-20261119-v2`;
  const unseenRelease=()=>{try{return window.localStorage.getItem(releaseKey)!=='seen';}catch{return true;}};
  const [guide, setGuide] = useState(isDemo ? 'whats-new' : unseenRelease() ? 'recent' : null);
  const [hasNewUpdates,setHasNewUpdates]=useState(unseenRelease);
  const [theme,setTheme]=useState(()=>{try{return window.localStorage.getItem('aei-theme')==='dark'?'dark':'light';}catch{return 'light';}});
  const [webScope,setWebScope]=useState('web');
  const [feedbackUnread,setFeedbackUnread]=useState(0);
  const [topics,setTopics]=useState([]);
  const [checkingTopics,setCheckingTopics]=useState(false);
  const [topicError,setTopicError]=useState('');
  useEffect(()=>{document.body.dataset.theme=theme;try{window.localStorage.setItem('aei-theme',theme);}catch{}},[theme]);
  async function loadTopics(){try{const response=await apiFetch(`${API_BASE_URL}/api/inbox`);if(response.ok)setTopics((await response.json()).topics||[]);}catch{}}
  async function checkTopics(manual=false){setCheckingTopics(true);setTopicError('');try{const response=await apiFetch(`${API_BASE_URL}/api/inbox/check`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({manual})});if(!response.ok)throw new Error();setTopics((await response.json()).topics||[]);}catch{setTopicError('Topic updates could not be checked. Saved updates remain available.');}finally{setCheckingTopics(false);}}
  async function loadFeedbackStatus(){if(isDemo)return;try{const response=await apiFetch(`${API_BASE_URL}/api/feedback/status`);if(response.ok)setFeedbackUnread((await response.json()).unread||0);}catch{}}
  useEffect(()=>{checkTopics();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{if(isDemo)return undefined;loadFeedbackStatus();const timer=setInterval(loadFeedbackStatus,45000);window.addEventListener('focus',loadFeedbackStatus);return()=>{clearInterval(timer);window.removeEventListener('focus',loadFeedbackStatus);};},[]); // eslint-disable-line react-hooks/exhaustive-deps

  const [currentView, setCurrentView] = useState('chat');
  const [demoVersion, setDemoVersion] = useState(2);
  const legacy = isAdmin && demoVersion === 1;
  const chatView = currentView === 'chat' || currentView === 'web' || currentView === 'compare';
  const [currentChatId, setCurrentChatId] = useState(null);
  const [chatScope, setChatScope] = useState('General');
  const [chatDraft, setChatDraft] = useState({ version: 0, question: '' });
  const [chats, setChats] = useState([]);
  const [domains, setDomains] = useState({});
  const [archiveDomains, setArchiveDomains] = useState({});
  const [archiveError, setArchiveError] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState('General');
  const [loading, setLoading] = useState(false);
  const historyRequest = useRef(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.matchMedia?.('(max-width: 760px)').matches ?? false);

  // Load initial data
  useEffect(() => {
    loadDomains();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadChatHistory();
  }, [legacy]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!legacy) return undefined;
    const controller = new AbortController();
    setArchiveError(false);
    apiFetch(chatEndpoint('archive', true), { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Version 1.0 files unavailable');
        return response.json();
      })
      .then(data => { if (!controller.signal.aborted) setArchiveDomains(data.domains); })
      .catch(() => { if (!controller.signal.aborted) setArchiveError(true); });
    return () => controller.abort();
  }, [legacy]);

  const getHeaders = () => ({
    'Content-Type': 'application/json'
  });


  const loadDomains = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/files/domains`);
      if (response.ok) {
        const domainsData = await response.json();
        setDomains(domainsData);
      }
    } catch (error) {
      console.error('Error loading domains:', error);
    }
  };

  const loadChatHistory = async () => {
    const request = ++historyRequest.current;
    try {
      const response = await apiFetch(chatEndpoint('history', legacy), {
        headers: getHeaders()
      });
      if (response.ok) {
        const chatsData = await response.json();
        if (request === historyRequest.current) setChats(chatsData);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const handleNewChat = (question = '') => {
    if (loading) return;
    setCurrentChatId(null);
    if (!legacy) setChatScope('General');
    setChatDraft(draft => ({ version: draft.version + 1, question }));
    setCurrentView(view => !question && ['web', 'compare'].includes(view) ? view : 'chat');
  };

  const handleSelectChat = (chatId) => {
    if (loading) return;
    setCurrentChatId(chatId);
    if (legacy) setChatScope(chats.find(chat => chat.id === chatId)?.domainName || 'General');
    setChatDraft(draft => ({ version: draft.version + 1, question: '' }));
    setCurrentView(view => view === 'compare' && chats.find(chat => chat.id === chatId)?.domainName !== 'General' ? 'chat' : ['web', 'compare'].includes(view) ? view : 'chat');
  };

  const finishGuide = (next = null) => setGuide(!next && hasNewUpdates ? 'recent' : next);
  const finishRecent = () => {try{window.localStorage.setItem(releaseKey,'seen');}catch{}setHasNewUpdates(false);setGuide(null);};

  const handleDeleteChat = async (chatId) => {
    if (loading) return;
    try {
      const response = await apiFetch(chatEndpoint(chatId, legacy), {
        method: 'DELETE',
        headers: getHeaders()
      });

      if (response.ok) {
        setCurrentChatId(activeId => activeId === chatId ? null : activeId);
        await loadChatHistory();
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  };

  const handleSendMessage = async (message, mode = 'archive', options = {}) => {
    if (!message.trim()) return;
  
    let chatId = currentChatId;
    setLoading(true);
    try {
      if (!chatId) {
        const response = await apiFetch(chatEndpoint('new', legacy), {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ domainName: mode === 'compare' ? 'General' : chatScope }),
        });
        if (!response.ok) throw new Error('Failed to create new chat');
        const newChat = await response.json();
        chatId = newChat.id;
        setCurrentChatId(chatId);
        if (chatDraft.question) setChatDraft(draft => ({ ...draft, question: '' }));
      }

      const response = await apiFetch(chatEndpoint(`${chatId}/message`, legacy), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ message, mode, ...options }),
      });
  
      if (response.ok) {
        const data = await response.json();

        // Always reload chat history to update sidebar
        await loadChatHistory();

        return data;
      } else {
        const errorData = await response.json().catch(() => ({}));
        const sendError = new Error(errorData.error || 'Failed to send message');
        sendError.code = errorData.code;
        throw sendError;
      }
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files, domain) => {
    const formData = new FormData();
    
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/files/upload/${domain}`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        await loadDomains(); // Reload domains after upload
        return true;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Error uploading files:', error);
      return false;
    }
  };

  const handleDomainChange = (domain) => {
    setSelectedDomain(domain);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const handleSidebarCollapse = (collapsed) => {
    setSidebarCollapsed(collapsed);
  };

  const selectDemoVersion = version => {
    if (loading || version === demoVersion) return;
    ++historyRequest.current;
    setDemoVersion(version);
    setCurrentView('chat');
    setCurrentChatId(null);
    setChatScope('General');
    setSelectedDomain('General');
    setChatDraft(draft => ({ version: draft.version + 1, question: '' }));
    setChats([]);
  };

  const versionPicker = isAdmin && <nav className="demo-version-nav" aria-label="Chatbot version">
        <button type="button" aria-pressed={legacy} disabled={loading} onClick={() => selectDemoVersion(1)}>
          <strong>Version 1.0</strong><span>Pre-September 2026</span>
        </button>
        <button type="button" aria-pressed={!legacy} disabled={loading} onClick={() => selectDemoVersion(2)}>
          <strong>Version 2.0</strong><span>November 2026</span>
        </button>
      </nav>;

  const guideDialog = <>
    {guide === 'recent' && <RecentUpdates onClose={finishRecent} onTour={()=>{finishRecent();setGuide('tour');}} />}
    {guide === 'whats-new' && <WhatsNew onClose={() => { if (legacy) selectDemoVersion(2); finishGuide('tour'); }}
      onContinue={() => { if (legacy) selectDemoVersion(2); finishGuide('tour'); }} />}
    {guide === 'comparison' && <InterfaceChanges onClose={() => finishGuide('tour')} onStartTour={() => finishGuide('tour')}
      onBack={() => finishGuide('whats-new')} />}
    {guide === 'tour' && <DemoWalkthrough busy={loading} showWhatsNewLink={isDemo} onClose={() => finishGuide()}
      onTryQuestion={question => { finishGuide(); handleNewChat(question); }}
      onOpenSearch={() => { finishGuide(); setCurrentView('research'); }} />}
  </>;

  const sidebarActions = {
    chats, currentChatId, collapsed: sidebarCollapsed,
    onViewChange: handleViewChange, onNewChat: () => handleNewChat(),
    onSelectChat: handleSelectChat, onDeleteChat: handleDeleteChat, onCollapse: handleSidebarCollapse,
  };

  const chat = <ChatInterface theme={theme} webScope={webScope} onTopicSaved={loadTopics} onModeChoice={scope=>{if(loading)return;setCurrentView(scope==='library'?'chat':'web');if(scope!=='library')setWebScope(scope);}} key={chatDraft.version} active={chatView} web={currentView === 'web'} comparisonMode={currentView === 'compare'}
    legacy={legacy} hideUsage={isDemo} allowModelTest={session.user.id === 'owner'} chatId={currentChatId} initialQuestion={chatDraft.question}
    draftScope={chatScope} onScopeChange={setChatScope} loading={loading} onSendMessage={handleSendMessage} />;

  if (legacy) return (
    <div className="app legacy-workspace">
      {versionPicker}
      <div className="legacy-archive-note">
        <p>Version 1.0 uses the files saved on August 26, 2026. The newest recorded publication is July 15, 2026. For the current collection, switch to Version 2.0.</p>
        <div className="pilot-header-actions">
          <button type="button" onClick={() => setGuide('whats-new')}>What’s new</button>
          <button type="button" onClick={() => { signOut().catch(() => {}); }}>Sign out</button>
        </div>
      </div>
      {archiveError && <p role="alert">The Version 1.0 files could not be loaded.</p>}
      <LegacyFrame>
        <div className="app">
          <div className="app-header">
            <div className="header-content">
              <a className="logo-link" href="https://www.aei.org/" target="_blank" rel="noopener noreferrer">
                <img src="/aeilogo.jpg" alt="AEI Logo" className="logo" />
              </a>
              <h1>AEI Chatbot</h1><p>Chat with your Scholars!</p>
            </div>
          </div>
          <div className={`app-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <LegacySidebar {...sidebarActions} currentView={currentView} domains={archiveDomains}
              selectedDomain={currentView === 'files' ? selectedDomain : chatScope}
              onDomainChange={domain => {
                if (currentView === 'files') return handleDomainChange(domain);
                if (loading || domain === chatScope) return;
                handleNewChat();
                setChatScope(domain);
              }} />
            <div className="legacy-chat-panel" hidden={!chatView}>{chat}</div>
            {currentView === 'files' && <LegacyFiles domains={archiveDomains} domain={selectedDomain} onDomainChange={handleDomainChange} />}
          </div>
        </div>
      </LegacyFrame>
      {guideDialog}
    </div>
  );

  return (
    <div className="app article-workspace">
      {versionPicker}
      <div className="app-header">
        <div className="header-content">
          <div className="workspace-brand">
            <img src="/aeilogo.jpg" alt="AEI Logo" className="logo" />
            <h1>AEI Chatbot</h1>
          </div>
          <nav className="article-mode-switch" aria-label="Article mode">
            <button type="button" aria-pressed={currentView === 'chat'} onClick={() => setCurrentView('chat')}>Article Chat</button>
            <button type="button" disabled={loading} aria-pressed={currentView === 'compare'} onClick={() => {
              if (currentView !== 'compare') { setCurrentChatId(null); setChatScope('General'); setChatDraft(draft => ({ version: draft.version + 1, question: '' })); }
              setCurrentView('compare');
            }}>Compare Scholars</button>
            <button type="button" aria-pressed={currentView === 'research'} onClick={() => setCurrentView('research')}>AEI Article Search</button>
            <button type="button" aria-pressed={currentView === 'web'} onClick={() => setCurrentView('web')}>AEI + Web</button>
          </nav>
          <div className="pilot-header-actions"><span>{isAdmin ? 'Admin' : session.user.label}</span>
            <button type="button" className="theme-toggle" aria-label={theme==='light'?'Switch to dark mode':'Switch to light mode'} onClick={()=>setTheme(value=>value==='light'?'dark':'light')}>{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button>
            <button type="button" onClick={()=>setGuide('recent')}>Latest updates{hasNewUpdates&&<span className="notification-dot" aria-label="New features" />}</button>
            <button type="button" onClick={()=>setCurrentView('topics')}><Bell size={16} aria-hidden="true" />Topic inbox{topics.some(topic=>topic.updates?.some(update=>!topic.readAt||update.foundAt>topic.readAt))&&<span className="notification-dot" aria-label="Unread topic updates" />}</button>
            {isDemo && <>
              <button className="walkthrough-trigger" type="button" onClick={() => setGuide('whats-new')}>
                <Sparkles size={16} aria-hidden="true" /> What’s new
              </button>
            </>}
            <button type="button" onClick={() => setGuide('tour')}>
              <CircleHelp size={16} aria-hidden="true" className="walkthrough-help-icon" /> How to use
            </button>
            {!isDemo && <button onClick={() => setCurrentView('feedback')}>Feedback inbox{feedbackUnread>0&&<span className="notification-count" aria-label={`${feedbackUnread} unread reports`}>{feedbackUnread}</span>}</button>}
            {!isDemo && <button onClick={() => setCurrentView('usage')}>Usage and costs</button>}
            {isAdmin && <button type="button" onClick={() => setCurrentView('handoff')}>Admin guide</button>}
            <button onClick={() => { signOut().catch(() => {}); }}>Sign out</button>
          </div>
        </div>
      </div>
      
      <div className={`app-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Sidebar
          {...sidebarActions}
          currentView={['web', 'compare'].includes(currentView) ? 'chat' : currentView}
          domains={domains}
          selectedDomain={selectedDomain}
          showFileManager={!isDemo}
          chatBusy={loading}
          onDomainChange={handleDomainChange}
          onFileUpload={handleFileUpload}
          onDomainsUpdate={loadDomains}
        />
        
        <div className="workspace-panel" hidden={!chatView}>
          {chat}
        </div>
        <div className="workspace-panel" hidden={currentView !== 'research'}>
          <ArticleSearch showFileCounts={!isDemo} showRefreshDetails={session.user.id === 'owner'} active={currentView === 'research'} />
        </div>
        {currentView === 'usage' && <UsageReport />}
        {!isDemo && currentView === 'feedback' && <FeedbackInbox onRead={loadFeedbackStatus} />}
        {isAdmin && currentView === 'handoff' && <AdminHandoff onOpenFeedback={() => setCurrentView('feedback')} />}
        {currentView === 'topics' && <div className="workspace-panel">{topicError&&<p role="alert">{topicError}</p>}<TopicInbox showUsage={!isDemo} topics={topics} onRefresh={loadTopics} onCheck={()=>checkTopics(true)} checking={checkingTopics} onOpen={(item,update,scope)=>{if(loading)return;setCurrentChatId(item.chatId);setChatScope('General');setWebScope(scope==='library'?'web':scope);setCurrentView(scope==='library'?'chat':'web');setChatDraft(draft=>({version:draft.version+1,question:`How does “${update.title}” relate to ${item.topic}?`}));}} /></div>}
        {currentView === 'files' && (
          <FileManager
            domains={domains}
            selectedDomain={selectedDomain}
            onDomainsUpdate={loadDomains}
            onDomainChange={handleDomainChange}
            API_BASE_URL={API_BASE_URL}
          />
        )}
      </div>
      {guideDialog}
    </div>
  );
}

function App() {
  const [session, updateSession] = useState(getSession);
  const [checking, setChecking] = useState(Boolean(getSession()));
  const [error, setError] = useState('');
  useEffect(() => {
    const changed = () => { updateSession(getSession()); setError(''); };
    window.addEventListener('aei-session-changed', changed);
    if (getSession()) {
      apiFetch(`${API_BASE_URL}/api/auth/session`).then(response => {
        if (!response.ok) setSession(null);
      }).catch(() => { setSession(null); setError('The chatbot could not be reached. Please try again.'); })
        .finally(() => setChecking(false));
    }
    return () => window.removeEventListener('aei-session-changed', changed);
  }, []);
  if (checking) return <main className="sign-in-page"><p role="status">Checking session…</p></main>;
  if (!session) return <>{error && <p role="alert">{error}</p>}<SignIn /></>;
  if (session.user.id === 'tester') return <ModelTester key={session.user.id} session={session} />;
  return <PrivateApp key={session.user.id} session={session} />;
}

export default App;
