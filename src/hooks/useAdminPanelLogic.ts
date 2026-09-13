import { useTranslation } from 'react-i18next';
import { Member } from '../types';
import { useData } from '../context/DataContext';
import { useNewsManagement } from './useNewsManagement';
import { useAdminUIState } from './useAdminUIState';
import { useAdminDashboard, handleRecoveryAction } from './useAdminDashboard';

export function useAdminPanelLogic(member: Member | null, userRole: string) {
  const { t } = useTranslation();
  const { membersList: members = [], stocks: stock = [], lessons = [], loading: contextLoading = true, vitrineConfig = null } = useData();

  const uiState = useAdminUIState();
  const dashboardState = useAdminDashboard(userRole);

  const {
    loading: newsLoading,
    newsSuccess,
    newsDraft,
    setNewsDraft,
    handlePublishNews
  } = useNewsManagement();

  const systemRoles: string[] = ['admin', 'manager', 'instructor', 'secretary', 'rider'];

  return {
    members,
    horses: [] as any[],
    stock,
    lessons,
    loading: contextLoading,
    vitrineConfig,
    roles: systemRoles,

    ...uiState,

    ...dashboardState,

    newsDraft, setNewsDraft,
    newsSuccess,
    handlePublishNews,
    handleRecoveryAction,
  };
}

export { handleRecoveryAction };
