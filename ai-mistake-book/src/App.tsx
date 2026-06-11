import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { RequireAuth } from '@/components/RequireAuth';
import { UpgradeModal } from '@/components/UpgradeModal';
import { EveningReviewModal } from '@/components/EveningReviewModal';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { UploadPage } from '@/pages/UploadPage';
import { MistakesPage } from '@/pages/MistakesPage';
import { MistakeNotebookPage } from '@/pages/MistakeNotebookPage';
import { MistakeDetailPage } from '@/pages/MistakeDetailPage';
import { FlashcardPage } from '@/pages/FlashcardPage';
import { BlankPracticePage } from '@/pages/BlankPracticePage';
import { PushPage } from '@/pages/PushPage';
import { PushQuestionDetailPage } from '@/pages/PushQuestionDetailPage';
import { ProbePage } from '@/pages/ProbePage';
import { ProfilePage } from '@/pages/ProfilePage';
import { KnowledgeGraphPage } from '@/pages/KnowledgeGraphPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="mistakes" element={<MistakesPage />} />
            <Route path="mistakes/notebook/:notebookId" element={<MistakeNotebookPage />} />
            <Route path="mistake/:id" element={<MistakeDetailPage />} />
            <Route path="flashcard" element={<FlashcardPage />} />
            <Route path="blank/:id" element={<BlankPracticePage />} />
            <Route path="push" element={<PushPage />} />
            <Route path="push/:id" element={<PushQuestionDetailPage />} />
            <Route path="probe" element={<ProbePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="knowledge-graph" element={<KnowledgeGraphPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
      <UpgradeModal />
      <EveningReviewModal />
    </BrowserRouter>
  );
}
