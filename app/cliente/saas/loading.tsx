import { VisionDashboardSkeleton } from '@/components/saas/vision-skeletons';
import s from '@/components/saas/vision-saas.module.css';

export default function Loading() {
  return <div className={s.visionRoot}><div className={s.loadingContent}>
    <VisionDashboardSkeleton />
  </div></div>;
}
