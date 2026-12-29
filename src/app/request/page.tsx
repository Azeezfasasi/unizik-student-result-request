import { Suspense } from 'react';
import type { Metadata } from 'next';
import { api, ApiError, type DocumentOption } from '@/lib/api';
import { Alert, Loading, PageTitle } from '@/components/ui';
import { RequestForm } from './RequestForm';

export const metadata: Metadata = { title: 'Make a request' };

export default function RequestPage() {
  return (
    <>
      <PageTitle title="Request a document">Your request is submitted once your payment is complete.</PageTitle>
      <Suspense fallback={<Loading />}><Form /></Suspense>
    </>
  );
}

async function Form() {
  let documents: DocumentOption[];
  try {
    documents = await api<DocumentOption[]>('');
  } catch (e) {
    if (e instanceof ApiError) return <Alert tone="warning">{e.message}</Alert>;
    throw e;
  }
  if (documents.every((d) => !d.available)) {
    return <Alert tone="warning">{documents[0] && !documents[0].available ? documents[0].reason : 'Requests are not open yet.'}</Alert>;
  }
  return <RequestForm documents={documents} />;
}
