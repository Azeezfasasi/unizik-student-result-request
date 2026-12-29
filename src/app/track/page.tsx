import type { Metadata } from 'next';
import { PageTitle } from '@/components/ui';
import { TrackForm } from './TrackForm';

export const metadata: Metadata = { title: 'Track a request' };

export default function TrackPage() {
  return (
    <>
      <PageTitle title="Track a request">Enter the request number from your confirmation email.</PageTitle>
      <TrackForm />
    </>
  );
}
