import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ProgressProvider } from "./context/ProgressContext.jsx";
import Home from "./pages/Home.jsx";
import Courses from "./pages/Courses.jsx";
import CourseDetails from "./pages/CourseDetails.jsx";
import Lessons from "./pages/Lessons.jsx";
import MyLearning from "./pages/MyLearning.jsx";
import { ChatbotProvider } from "./components/chatbot/ChatbotContext.jsx";
import Chatbot from "./components/chatbot/Chatbot.jsx";

export default function App() {
  return (
    <AuthProvider>
      <ChatbotProvider>
        <ProgressProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Chatbot />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
              <Route path="/course-details" element={<ProtectedRoute><CourseDetails /></ProtectedRoute>} />
              <Route path="/lessons" element={<ProtectedRoute><Lessons /></ProtectedRoute>} />
              <Route path="/my-learning" element={<ProtectedRoute><MyLearning /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ProgressProvider>
      </ChatbotProvider>
    </AuthProvider>
  );
}
