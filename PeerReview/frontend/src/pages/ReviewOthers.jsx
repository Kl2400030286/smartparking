import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, ArrowLeft, MessageSquare, LogOut, User, FileText, ExternalLink } from 'lucide-react';

export default function ReviewOthers() {
  const { id: subjectId } = useParams();
  const navigate = useNavigate();
  const { user, profile, loading, signOut } = useAuth();
  const [subject, setSubject] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const subRes = await apiFetch('/api/subjects');
        if (subRes.ok) {
          const subs = await subRes.json();
          setSubject(subs.find(s => s.id === subjectId));
        }

        const subRes2 = await apiFetch(`/api/submissions`);
        if (subRes2.ok) {
          const allSubs = await subRes2.json();
          // Filter out user's own submissions and filter by subject if possible
          // Assuming submission has subjectId or we can filter by group's subject
          setSubmissions(allSubs.filter(s => s.studentId !== user?.id));
        }
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setIsFetching(false);
      }
    };
    if (user && subjectId) fetchData();
  }, [user, subjectId]);

  const handleLogout = async () => { await signOut(); navigate('/auth'); };

  if (loading || isFetching) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card shadow-soft">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center"><BookOpen className="w-5 h-5 text-primary-foreground" /></div>
            <div><h1 className="font-display font-bold text-lg">PeerReview</h1><p className="text-xs text-muted-foreground capitalize">{profile?.role} Portal</p></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm"><div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"><User className="w-4 h-4 text-muted-foreground" /></div><span className="hidden sm:inline font-medium">{profile?.full_name}</span></div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2"><LogOut className="w-4 h-4" /><span className="hidden sm:inline">Logout</span></Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(`/subject/${subjectId}`)} className="gap-2 mb-6 hover:bg-secondary"><ArrowLeft className="w-4 h-4" />Back to {subject?.name || 'Subject'}</Button>
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center"><MessageSquare className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Review Others</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>

        {submissions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {submissions.map((sub, index) => (
              <Card key={sub.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Submission #{sub.id.substring(0, 8)}</CardTitle>
                  <CardDescription>From: {sub.studentName || 'Peer'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">{sub.content || 'No content provided'}</p>
                    <Button variant="outline" className="w-full gap-2" asChild>
                      <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4" /> View Work</a>
                    </Button>
                    <Button className="w-full gradient-primary">Review Work</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card><CardContent className="py-12 text-center text-muted-foreground"><MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" /><p className="text-lg">No submissions to review yet</p><p className="text-sm">Check back later when other students submit their work</p></CardContent></Card>
        )}
      </main>
    </div>
  );
}

