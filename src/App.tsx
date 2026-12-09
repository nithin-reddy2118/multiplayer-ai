/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { Header } from './components/layout/Header.tsx';
import { MultiplayerChatRoom } from './components/chat/MultiplayerChatRoom.tsx';
import { MainDashboard } from './components/dashboard/MainDashboard.tsx';
import { ModelDirectory } from './components/models/ModelDirectory.tsx';
import { ComparisonLab } from './components/compare/ComparisonLab.tsx';
import { AgentStudio } from './components/agents/AgentStudio.tsx';
import { TaskManager } from './components/tasks/TaskManager.tsx';
import { KnowledgeHub } from './components/files/KnowledgeHub.tsx';
import { ProviderHub } from './components/providers/ProviderHub.tsx';
import { RiskManagement } from './components/risks/RiskManagement.tsx';
import { UsageBilling } from './components/usage/UsageBilling.tsx';
import { AdminPanel } from './components/admin/AdminPanel.tsx';
import { SettingsView } from './components/settings/SettingsView.tsx';

// Modals
import { GlobalSearchModal } from './components/modals/GlobalSearchModal.tsx';
import { AuthModal } from './components/modals/AuthModal.tsx';
import { CreateRoomModal } from './components/modals/CreateRoomModal.tsx';
import { InviteModal } from './components/modals/InviteModal.tsx';
import { NotificationDrawer } from './components/modals/NotificationDrawer.tsx';
import { AddModelModal } from './components/modals/AddModelModal.tsx';
import { AddProviderModal } from './components/modals/AddProviderModal.tsx';
import { StudioWorkspace } from './components/studio/StudioWorkspace.tsx';

import { api } from './services/api.ts';
import type {
  User,
  ModelInfo,
  Agent,
  ChatRoom,
  ChatMessage,
  FileItem,
  TaskItem,
  RiskItem,
  ProviderConnection,
  DiscoveredFreeService,
  AITool,
} from './types/index.ts';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('chat');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [coinBalance, setCoinBalance] = useState<number>(86);

  const [models, setModels] = useState<ModelInfo[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string>('room_alpha');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [risks, setRisks] = useState<RiskItem[]>([]);
  const [providers, setProviders] = useState<ProviderConnection[]>([]);
  const [freeServices, setFreeServices] = useState<DiscoveredFreeService[]>([]);
  const [tools, setTools] = useState<AITool[]>([]);

  // Toggles
  const [isDark, setIsDark] = useState<boolean>(true);
  const [whisperMode, setWhisperMode] = useState<boolean>(false);
  const [humanApproval, setHumanApproval] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isStudioMode, setIsStudioMode] = useState<boolean>(() => {
    return localStorage.getItem('multiplayer_workspace_mode') !== 'full_app';
  });

  const toggleStudioMode = () => {
    setIsStudioMode((prev) => {
      const next = !prev;
      localStorage.setItem('multiplayer_workspace_mode', next ? 'studio' : 'full_app');
      return next;
    });
  };

  // Modals state
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [createRoomOpen, setCreateRoomOpen] = useState<boolean>(false);
  const [inviteModalOpen, setInviteModalOpen] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [addModelOpen, setAddModelOpen] = useState<boolean>(false);
  const [addProviderOpen, setAddProviderOpen] = useState<boolean>(false);

  // Compare lab preset model ids
  const [compareTargetModelIds, setCompareTargetModelIds] = useState<string[]>([
    'gemini-3.8-flash',
    'claude-3-5-sonnet',
    'gpt-4o',
  ]);

  // Sync theme with HTML class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Load initial state
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [meRes, modelsRes, roomsRes, agentsRes, filesRes, tasksRes, risksRes, provRes, freeRes, toolsRes] =
          await Promise.all([
            api.getMe(),
            api.getModels(),
            api.getRooms(),
            api.getAgents(),
            api.getFiles(),
            api.getTasks(),
            api.getRisks(),
            api.getProviders(),
            api.getFreeDiscovery(),
            api.getTools(),
          ]);

        setCurrentUser(meRes.user);
        setUsers(meRes.users);
        setCoinBalance(meRes.coinBalance);
        setModels(modelsRes.models);
        setRooms(roomsRes.rooms);
        setAgents(agentsRes.agents);
        setFiles(filesRes.files);
        setTasks(tasksRes.tasks);
        setRisks(risksRes.risks);
        setProviders(provRes.providers);
        setFreeServices(freeRes.freeServices);
        setTools(toolsRes.tools);

        const initialRoomId = roomsRes.rooms[0]?.id || 'room_alpha';
        setActiveRoomId(initialRoomId);

        const msgsRes = await api.getMessages(initialRoomId);
        setMessages(msgsRes.messages);
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    }
    loadInitialData();
  }, []);

  // When active room changes, load its messages
  useEffect(() => {
    if (!activeRoomId) return;
    api
      .getMessages(activeRoomId)
      .then((res) => setMessages(res.messages))
      .catch((err) => console.error('Failed to load messages for room:', err));
  }, [activeRoomId]);

  // Handlers
  const handleSendMessage = async (
    prompt: string,
    targetModelIds: string[],
    executionMode: 'real' | 'demo' = 'real',
    routerMode: string = 'manual',
    attachments?: any[]
  ) => {
    try {
      const res = await api.sendMessage(activeRoomId, prompt, targetModelIds, executionMode, routerMode, attachments);
      setMessages((prev) => [...prev, res.userMessage, ...res.modelResponses]);
      setCoinBalance(res.currentBalance);
      // Update room budget
      setRooms((prev) =>
        prev.map((r) => (r.id === activeRoomId ? { ...r, budget: res.roomBudget } : r))
      );
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleToggleFavoriteModel = async (id: string) => {
    try {
      const res = await api.toggleFavoriteModel(id);
      setModels((prev) => prev.map((m) => (m.id === id ? res.model : m)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateRoom = async (data: { name: string; subtitle?: string; selectedModelIds: string[] }) => {
    try {
      const res = await api.createRoom(data);
      setRooms((prev) => [res.room, ...prev]);
      setActiveRoomId(res.room.id);
      setCurrentTab('chat');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAgent = async (agentData: Partial<Agent>) => {
    try {
      const res = await api.createAgent(agentData);
      setAgents((prev) => [res.agent, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    try {
      await api.deleteAgent(id);
      setAgents((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (taskData: Partial<TaskItem>) => {
    try {
      const res = await api.createTask({ ...taskData, roomId: activeRoomId });
      setTasks((prev) => [res.task, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<TaskItem>) => {
    try {
      const res = await api.updateTask(id, updates);
      setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadFile = async (fileData: any) => {
    try {
      const res = await api.uploadFile(fileData);
      setFiles((prev) => [res.file, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFile = async (id: string) => {
    try {
      await api.deleteFile(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRisk = async (id: string) => {
    try {
      const res = await api.approveRisk(id);
      setRisks((prev) => prev.map((r) => (r.id === id ? res.risk : r)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectRisk = async (id: string) => {
    try {
      const res = await api.rejectRisk(id);
      setRisks((prev) => prev.map((r) => (r.id === id ? res.risk : r)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddModel = async (modelData: Partial<ModelInfo>) => {
    try {
      const res = await api.addModel(modelData);
      setModels((prev) => [...prev, res.model]);
    } catch (err) {
      console.error('Failed to add model:', err);
    }
  };

  const handleToggleEnableModel = async (id: string) => {
    try {
      const res = await api.toggleEnableModel(id);
      setModels((prev) => prev.map((m) => (m.id === id ? res.model : m)));
    } catch (err) {
      console.error('Failed to toggle enable model:', err);
    }
  };

  const handleDeleteModel = async (id: string) => {
    try {
      await api.deleteModel(id);
      setModels((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Failed to delete model:', err);
    }
  };

  const refreshModels = async () => {
    try {
      const modelsRes = await api.getModels();
      setModels(modelsRes.models);
    } catch (err) {
      console.error('Failed to refresh models:', err);
    }
  };

  const handleConnectProvider = async (
    id: string,
    data: { apiKey: string; baseUrl?: string; apiFormat?: string }
  ) => {
    const res = await api.connectProvider(id, data);
    setProviders((prev) => prev.map((p) => (p.id === id ? res.provider : p)));
    await refreshModels();
  };

  const handleDisconnectProvider = async (id: string) => {
    const res = await api.disconnectProvider(id);
    setProviders((prev) => prev.map((p) => (p.id === id ? res.provider : p)));
    await refreshModels();
  };

  const handleTestProvider = async (id: string) => {
    try {
      const res = await api.testProvider(id);
      if (res.provider) {
        setProviders((prev) => prev.map((p) => (p.id === id ? res.provider! : p)));
        await refreshModels();
      }
      return res;
    } catch (err: any) {
      // Refresh providers to capture verification failure message
      try {
        const provRes = await api.getProviders();
        setProviders(provRes.providers);
      } catch {}
      return { success: false, error: err.message || 'Verification failed' };
    }
  };

  const handleDiscoverModels = async (id: string) => {
    return await api.discoverModels(id);
  };

  const handleAddCustomProvider = async (data: any) => {
    try {
      const res = await api.addCustomProvider(data);
      setProviders((prev) => [...prev, res.provider]);
    } catch (err) {
      console.error('Failed to add custom provider:', err);
    }
  };

  const handleExportZip = () => {
    window.location.href = api.getProjectZipUrl();
  };

  const handleSwitchUser = async (userId: string) => {
    try {
      const res = await api.switchUser(userId);
      setCurrentUser(res.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginCustom = async (email: string) => {
    try {
      const res = await api.login(email);
      setCurrentUser(res.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignupCustom = async (name: string, email: string) => {
    try {
      const res = await api.signup(name, email);
      setCurrentUser(res.user);
      setUsers((prev) => [...prev, res.user]);
    } catch (err) {
      console.error(err);
    }
  };

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];

  const appContent = (
    <div className="flex h-full w-full overflow-hidden bg-slate-950 font-sans text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        currentUser={currentUser}
        rooms={rooms}
        activeRoomId={activeRoomId}
        onSelectRoom={setActiveRoomId}
        onOpenCreateRoom={() => setCreateRoomOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onSwitchUserModal={() => setAuthModalOpen(true)}
        whisperMode={whisperMode}
        onToggleWhisper={() => setWhisperMode(!whisperMode)}
        humanApproval={humanApproval}
        onToggleHumanApproval={() => setHumanApproval(!humanApproval)}
        coinBalance={coinBalance}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Viewport */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <Header
          currentTab={currentTab}
          activeRoom={activeRoom}
          currentUser={currentUser}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenInvite={() => setInviteModalOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          onExportZip={handleExportZip}
          onToggleStudioMode={toggleStudioMode}
          isStudioMode={isStudioMode}
        />

        {/* View Switcher */}
        <main className="flex flex-1 overflow-hidden">
          {currentTab === 'dashboard' && (
            <MainDashboard
              currentUser={currentUser}
              models={models}
              agents={agents}
              rooms={rooms}
              coinBalance={coinBalance}
              onNavigate={setCurrentTab}
              onSelectRoom={setActiveRoomId}
              onOpenCreateRoom={() => setCreateRoomOpen(true)}
              onOpenAddModel={() => setAddModelOpen(true)}
            />
          )}

          {currentTab === 'chat' && activeRoom && (
            <MultiplayerChatRoom
              room={activeRoom}
              messages={messages}
              models={models}
              risks={risks}
              files={files}
              coinBalance={coinBalance}
              onSendMessage={handleSendMessage}
              onNavigateCompare={() => setCurrentTab('compare')}
              onNavigateToProviders={() => setCurrentTab('providers')}
              onApproveRisk={handleApproveRisk}
              onRejectRisk={handleRejectRisk}
              onOpenInvite={() => setInviteModalOpen(true)}
            />
          )}

          {currentTab === 'models' && (
            <ModelDirectory
              models={models}
              onToggleFavorite={handleToggleFavoriteModel}
              onToggleEnable={handleToggleEnableModel}
              onDeleteModel={handleDeleteModel}
              onOpenAddModel={() => setAddModelOpen(true)}
              onNavigateToProvider={() => setCurrentTab('providers')}
              onNavigateToCompareWithModel={(id) => {
                setCompareTargetModelIds(['gemini-3.8-flash', id]);
                setCurrentTab('compare');
              }}
              onNavigateToChatWithModel={(id) => {
                setActiveRoomId('room_alpha');
                setCurrentTab('chat');
              }}
            />
          )}

          {currentTab === 'compare' && (
            <ComparisonLab
              models={models}
              defaultModelIds={compareTargetModelIds}
            />
          )}

          {currentTab === 'agents' && (
            <AgentStudio
              agents={agents}
              models={models}
              files={files}
              onCreateAgent={handleCreateAgent}
              onDeleteAgent={handleDeleteAgent}
              onAssignAgentToRoom={(agent) => {
                setActiveRoomId('room_alpha');
                setCurrentTab('chat');
              }}
            />
          )}

          {currentTab === 'tasks' && (
            <TaskManager
              tasks={tasks}
              agents={agents}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
            />
          )}

          {currentTab === 'files' && (
            <KnowledgeHub
              files={files}
              onUploadFile={handleUploadFile}
              onDeleteFile={handleDeleteFile}
            />
          )}

          {currentTab === 'providers' && (
            <ProviderHub
              providers={providers}
              freeServices={freeServices}
              tools={tools}
              onConnectProvider={handleConnectProvider}
              onDisconnectProvider={handleDisconnectProvider}
              onTestProvider={handleTestProvider}
              onDiscoverModels={handleDiscoverModels}
              onOpenAddModel={() => setAddModelOpen(true)}
              onOpenAddProvider={() => setAddProviderOpen(true)}
              onNavigateToChatWithModel={(modelId) => {
                setActiveRoomId('room_alpha');
                setCurrentTab('chat');
              }}
            />
          )}

          {currentTab === 'risks' && (
            <RiskManagement
              risks={risks}
              onApproveRisk={handleApproveRisk}
              onRejectRisk={handleRejectRisk}
            />
          )}

          {currentTab === 'usage' && (
            <UsageBilling
              coinBalance={coinBalance}
            />
          )}

          {currentTab === 'admin' && (
            <AdminPanel
              users={users}
              models={models}
              currentUser={currentUser}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              isDark={isDark}
              providers={providers}
              onToggleTheme={() => setIsDark(!isDark)}
              onExportZip={handleExportZip}
              onSwitchUser={() => setAuthModalOpen(true)}
              onConnectProvider={handleConnectProvider}
              onDisconnectProvider={handleDisconnectProvider}
              onTestProvider={handleTestProvider}
            />
          )}
        </main>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden">
      {isStudioMode ? (
        <StudioWorkspace
          activeTabName={currentTab}
          onExitStudioMode={() => toggleStudioMode()}
          isDark={isDark}
        >
          {appContent}
        </StudioWorkspace>
      ) : (
        appContent
      )}

      {/* Global Modals */}
      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        models={models}
        agents={agents}
        files={files}
        tasks={tasks}
        onSelectAction={(type, id) => {
          if (type === 'model') setCurrentTab('models');
          if (type === 'agent') setCurrentTab('agents');
          if (type === 'file') setCurrentTab('files');
          if (type === 'task') setCurrentTab('tasks');
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        users={users}
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
        onLoginCustom={handleLoginCustom}
        onSignupCustom={handleSignupCustom}
      />

      <CreateRoomModal
        isOpen={createRoomOpen}
        onClose={() => setCreateRoomOpen(false)}
        models={models}
        onCreateRoom={handleCreateRoom}
      />

      <InviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        roomName={activeRoom?.name || 'Project Alpha'}
      />

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onNavigateToRisk={() => setCurrentTab('risks')}
        onNavigateToUsage={() => setCurrentTab('usage')}
      />

      {/* Add AI Model Modal */}
      <AddModelModal
        isOpen={addModelOpen}
        onClose={() => setAddModelOpen(false)}
        providers={providers}
        onAddModel={handleAddModel}
      />

      {/* Add Custom Provider Modal */}
      <AddProviderModal
        isOpen={addProviderOpen}
        onClose={() => setAddProviderOpen(false)}
        onAddCustomProvider={handleAddCustomProvider}
      />
    </div>
  );
}
