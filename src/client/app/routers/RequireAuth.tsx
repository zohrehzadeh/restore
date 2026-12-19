import { useTranslation } from 'react-i18next';
import { useUserInfoQuery } from '../api/accountApi'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

export default function RequireAuth({ roles }: { roles?: string[] }) {
  const {data: user, isLoading} = useUserInfoQuery();
  const { t } = useTranslation();
  const location = useLocation();
  if (isLoading) {
    return <div>{t('common.loading')}</div>;
  }
  if(!user){
    return <Navigate to="/login" state={{from: location}} replace />;
  }
  if (roles?.length && !roles.some(role => user.roles.includes(role))) {
    return <Navigate to="/" replace />;
  }
  return (
    <Outlet/>
  )
}
