import React, { useState, useRef, useEffect } from 'react';
import MessageList from './MessageList';
import LegacyMessageList from './LegacyMessageList';
import RelatedNews from './RelatedNews';
import AeiTechFeed from './AeiTechFeed';
import { ModeChoice, FollowTopicDialog } from './ResearchFlow';
import { Send, Bell } from 'lucide-react';
import { API_BASE_URL, apiFetch, chatEndpoint } from '../utils/api';
import { SCHOLARS, SCHOLAR_NAMES } from '../utils/scholars';
import '../styles/ChatInterface.css';

const ChatInterface = ({ 
  active,
  theme = 'light',
  web = false,
  webScope = 'web',
  onModeChoice,
  onTopicSaved,
  comparisonMode = false,
  allowModelTest = false,
  legacy = false,
  hideUsage = false,
  chatId,
  initialQuestion = '',
  draftScope,
  onScopeChange,
  loading, 
  onSendMessage 
}) => {
  const [inputValue, setInputValue] = useState(initialQuestion);
  const [currentChat, setCurrentChat] = useState(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [chatLoadError, setChatLoadError] = useState(false);
  const [comparisonScholars, setComparisonScholars] = useState(Object.keys(SCHOLARS));
  const [testModel, setTestModel] = useState('');
  const [followOpen,setFollowOpen]=useState(false);
  const [readAnswerKey,setReadAnswerKey]=useState(null);
  const [clarified,setClarified]=useState(false);
  const [webAvailable, setWebAvailable] = useState(null);
  const inputRef = useRef(null);
  const chatLoadVersion = useRef(0);

  // Load current chat when chatId changes
  useEffect(() => {
    if (chatId) {
      loadCurrentChat();
    } else {
      ++chatLoadVersion.current;
      setCurrentChat(null);
      setInputValue(initialQuestion);
      setSendError(null);
      setChatLoadError(false);
    }
  }, [chatId, initialQuestion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!web) return;
    let active = true;
    setWebAvailable(null);
    apiFetch(`${API_BASE_URL}/api/chat/capabilities`)
      .then(async response => response.ok && (await response.json()).webSearch === true)
      .then(available => { if (active) setWebAvailable(available); })
      .catch(() => { if (active) setWebAvailable(false); });
    return () => { active = false; };
  }, [web]);

  const loadCurrentChat = async () => {
    if (!chatId) return;
    const version = ++chatLoadVersion.current;
    
    try {
      const response = await apiFetch(chatEndpoint(chatId, legacy), {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const chat = await response.json();
        if (version === chatLoadVersion.current) setCurrentChat(chat);
        return;
      }
      if (version === chatLoadVersion.current) setChatLoadError(true);
    } catch (error) {
      if (version === chatLoadVersion.current) setChatLoadError(true);
      console.error('Error loading current chat:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inputValue.trim() && !composerDisabled && (!comparisonMode || comparisonScholars.length >= 2)) {
      setSendingMessage(true);
      setSendError(null);
      const messageToSend = inputValue;
      
      // Add the user message optimistically to the UI
      const userMessage = {
        role: 'user',
        content: messageToSend,
        timestamp: new Date().toISOString()
      };
      
      setCurrentChat(prev => ({
        ...prev,
        domainName: scope,
        messages: [...(prev?.messages || []), userMessage]
      }));
      
      setInputValue(''); // Clear input immediately for better UX
      
      try {
        const result = await onSendMessage(messageToSend, web ? 'web' : !legacy && comparisonMode ? 'compare' : 'archive', {
          ...(!legacy ? {interactive:true, ...(clarified ? {clarified:true} : {}), ...(web ? {webScope} : {})} : {}),
          ...(comparisonMode ? { comparisonScholars } : {}),
          ...(allowModelTest && testModel ? { modelId: testModel } : {})
        });
        
        setClarified(false);
        // The API response contains the AI response, so we can add it directly
        if (result && result.response) {
          ++chatLoadVersion.current;
          if (result.chat) {
            setCurrentChat(result.chat);
            return;
          }
          const aiMessage = {
            role: 'assistant',
            content: result.response,
            model: result.model, modelTest: result.modelTest, coverageNotice: result.coverageNotice,
            truncated: result.truncated,
            sources: result.sources || [],
            citationNotice: result.citationNotice,
            searchMode: result.searchMode, webScope:result.webScope, clarification:result.clarification,
            comparison: result.comparison,
            followUps: result.followUps,
            timestamp: new Date().toISOString()
          };
          
          setCurrentChat(prev => ({
            ...prev,
            id: result.chatId || chatId,
            messages: [...(prev?.messages || []), aiMessage]
          }));
        }
        
      } catch (error) {
        console.error('Error sending message:', error);
        // Remove the optimistic message and restore input on error
        setCurrentChat(prev => ({
          ...prev,
          messages: prev?.messages?.slice(0, -1) || []
        }));
        setInputValue(messageToSend);
        setSendError(
          hideUsage && /credits?|tokens?|costs?|usage report|budget|together/i.test(error.message || '')
            ? 'Answers are temporarily unavailable. Please try again later or let the team know.'
            : error.code === 'credit_limit'
            ? 'Together.ai credits exhausted - please contact admin.'
            : (error.message || 'The answer could not be completed. Please try again.')
        );
      } finally {
        setSendingMessage(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e) => {
    setClarified(false);
    setInputValue(e.target.value);
    if (sendError) setSendError(null);
  };

  const fillFollowUp = question => {
    setClarified(false);
    setInputValue(question);
    setSendError(null);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 140) + 'px';
  }, [inputValue, active]);

  useEffect(() => {
    if (active && inputRef.current && !sendingMessage && !loading) {
      inputRef.current.focus();
    }
  }, [active, currentChat, sendingMessage, loading]);

  useEffect(() => {
    if (!comparisonMode || !currentChat?.id) return;
    const previous = [...(currentChat.messages || [])].reverse().find(item => item.comparison?.length);
    if (previous) setComparisonScholars(previous.comparison.map(item => item.scholar.replace(/ /g, '_')));
  }, [comparisonMode, currentChat?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const scope = (chatId && currentChat?.domainName) || draftScope;
  const chatReady = !chatId || currentChat?.id === chatId;
  const composerDisabled = sendingMessage || loading || !chatReady || (web && !webAvailable);
  const empty = chatReady && !currentChat?.messages?.length && !sendingMessage && !loading;
  const home = empty && !chatId && !web && !legacy && !comparisonMode;
  const Messages = legacy ? LegacyMessageList : MessageList;
  const latestMessage=currentChat?.messages?.at(-1);
  const latestAnswerKey=`${currentChat?.id||chatId||'draft'}:${currentChat?.messages?.length||0}`;
  const answerRead=readAnswerKey===latestAnswerKey&&latestMessage?.role==='assistant'&&!sendingMessage&&!loading;

  return (
    <div className={`chat-interface ${empty && !legacy ? 'workspace-start' : ''} ${home ? 'article-chat-home' : ''}`}>
      {legacy && <div className="chat-header" />}
      {empty && !legacy ? (
        <div className="workspace-intro">
          <p className="workspace-kicker">{web ? 'Experimental' : 'AEI Chatbot'}</p>
          <h2>{web ? (webScope==='aei'?'Explore AEI online':'Research with AEI and the web') : comparisonMode ? 'Compare scholar perspectives' : 'Explore a policy question'}</h2>
          <p>{web ? (webScope==='aei'?'Brief online excerpts by additional AEI authors beyond the four scholars in the library.':'External sources beyond AEI alongside the AEI Scholar Library. Online excerpts are distinct from saved publications.') : comparisonMode ? 'Choose two to four scholars and ask one question. Compare perspectives and identify limits in the available evidence.' : 'Ask about work in the AEI Scholar Library.'}</p>
        </div>
      ) : (
        <div className="messages-container">
          {chatLoadError && !chatReady ? (
            <p className="workspace-meta" role="alert">This chat could not be opened. Select the conversation again from chat history or start a new chat.</p>
          ) : (
            <><Messages revealNext={answerRead} onAnswerRead={()=>setReadAnswerKey(latestAnswerKey)} messages={currentChat?.messages || []} loading={sendingMessage || loading || !chatReady} title={currentChat?.title} chatId={currentChat?.id} onFollowUp={composerDisabled ? undefined : fillFollowUp} onClarify={composerDisabled ? undefined : question=>{setClarified(true);setInputValue(question);inputRef.current?.focus();}} />      {!legacy && !comparisonMode && answerRead && !latestMessage?.clarification && <div className="research-flow-actions">
        <ModeChoice current={web?webScope:'library'} disabled={composerDisabled} onChoose={scope=>{const question=[...(currentChat?.messages||[])].reverse().find(message=>message.role==='user')?.content||'';const cleanQuestion=question.replace(/^(?:Find other AEI perspectives on this question:\s*)+/i,'');if(scope==='library'){onModeChoice?.('library','');if(inputValue.startsWith('Find other AEI perspectives on this question:'))fillFollowUp('');}else{onModeChoice?.(scope,cleanQuestion);fillFollowUp(scope==='aei'?`Find other AEI perspectives on this question: ${cleanQuestion}`:cleanQuestion);}}} />
        <button type="button" className="research-secondary" disabled={composerDisabled} onClick={()=>setFollowOpen(true)}><Bell size={17} aria-hidden="true" /> Follow this topic</button>
      </div>}
</>
          )}
        </div>
      )}

      {followOpen && <FollowTopicDialog showUsage={!hideUsage} chatId={currentChat?.id||chatId} initialScope={web?webScope:'library'} onClose={()=>setFollowOpen(false)} onSaved={()=>onTopicSaved?.()} />}
      <form className="chat-input-form" onSubmit={handleSubmit}>
        {!legacy && web && <fieldset className="web-scope-control"><legend>Online research scope</legend>
          <button type="button" aria-pressed={webScope==='aei'} disabled={sendingMessage || loading} onClick={()=>onModeChoice?.('aei','')}>AEI online</button>
          <button type="button" aria-pressed={webScope==='web'} disabled={sendingMessage || loading} onClick={()=>onModeChoice?.('web','')}>Wider web</button>
        </fieldset>}
        {sendError && (
          <div className="send-error-banner">
            <span>{sendError}</span>
            <button
              type="button"
              className="send-error-dismiss"
              onClick={() => setSendError(null)}
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}
        {!legacy && allowModelTest && <div className="intern-model-test">
          <label>Answer model <select aria-label="Answer model" value={testModel} disabled={composerDisabled}
            onChange={event => setTestModel(event.target.value)}>
            <option value="">Meta Muse Spark Open · Default</option>
            <option value="meta-models/Muse-Spark-Open-816B-A42B">Meta Muse Spark Open · Test</option>
          </select></label>
          <p className="workspace-meta">Intern account · App-level question and spending caps disabled. Output allowance: 16,384 tokens. Usage and costs remain recorded.</p>
          {testModel && <p className="workspace-meta">Intern-only trial · Low processing effort · $1.25 input / $4.25 output per million tokens.</p>}
        </div>}
        {!legacy && !comparisonMode && !chatId && !sendingMessage && (
          <fieldset className="chat-scope-picker">
            <legend>Search across</legend>
            {[['General', 'All 4 scholars'], ...Object.entries(SCHOLARS)].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={draftScope === value} onClick={() => onScopeChange(value)}>{label}</button>
            ))}
          </fieldset>
        )}
        {!legacy && comparisonMode && <fieldset className="chat-scope-picker">
          <legend>Choose scholars to compare ({comparisonScholars.length} selected)</legend>
          {Object.entries(SCHOLARS).map(([key, name]) => <button key={key} type="button" disabled={composerDisabled}
            aria-pressed={comparisonScholars.includes(key)} onClick={() => setComparisonScholars(previous => previous.includes(key) ? previous.filter(item => item !== key) : [...previous, key])}>{name}</button>)}
          <p className="workspace-meta" role="status">{comparisonScholars.length < 2 ? 'Select at least two scholars to continue.' : 'Only the selected scholars will be included.'}</p>
        </fieldset>}
        {!legacy && <div className="chat-research-options">
          {web ? <p className="workspace-meta" role="status">
            {webAvailable === null ? 'Checking web search availability…' : webAvailable
              ? 'The question is used to search the web.'
              : 'Web search is currently unavailable.'}
          </p> : null}
        </div>}
        <div className={legacy ? 'input-container' : 'input-container workspace-composer'}>
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            aria-label="Ask about the scholars’ work"
            placeholder={legacy
              ? (scope === 'General' ? 'Ask me anything...' : `Ask about ${(SCHOLARS[scope] || scope).toLowerCase()}...`)
              : web ? 'Ask a question for AEI and web research…' : comparisonMode ? 'Ask one question for the selected scholars…' : 'Ask about the scholars’ work…'}
            className="chat-input"
            rows="1"
            maxLength={6000}
            disabled={composerDisabled}
          />
          <button
            type="submit"
            className="send-button"
            disabled={composerDisabled || !inputValue.trim() || (comparisonMode && comparisonScholars.length < 2)}
            aria-label="Send message"
            title="Send message"
          >
            <Send size={20} />
          </button>
        </div>
        {!legacy && (chatReady || sendingMessage) && (chatId || sendingMessage) && (
          <p className="workspace-meta">
            {web ? `Library coverage: ${scope === 'General' ? SCHOLAR_NAMES : SCHOLARS[scope] || scope.replace(/_/g,' ')} · Online scope: ${webScope==='aei'?'AEI website':'Wider web'}` : comparisonMode ? `Comparing: ${comparisonScholars.map(key => SCHOLARS[key]).join(', ')}` : scope === 'General' ? <>All 4 scholars <span aria-hidden="true">·</span> {SCHOLAR_NAMES}</> : `Scholar: ${SCHOLARS[scope] || scope.replace(/_/g, ' ')}`}
          </p>
        )}
      </form>
      {home && active && <><RelatedNews /><AeiTechFeed theme={theme} /></>}
    </div>
  );
};

export default ChatInterface;
