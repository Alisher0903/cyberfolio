'use client';
import { usePortfolioData } from '@/features/portfolio/PortfolioDataProvider';

export default function HomeReady() {
  const { loading, isRemote } = usePortfolioData();
  return <span hidden data-home-ready={!loading || isRemote ? 'true' : 'false'} />;
}
