import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getSubjectById } from '@/lib/mockData';
import { getAssignmentsBySubject, subscribeAssignments } from '@/lib/assignmentStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { validateUrl, getSafeUrl } from '@/lib/validation';
import { BookOpen, ArrowLeft, Upload, LogOut, User, Link, FileText, Send, CheckCircle, CalendarDays, Clock, AlertCircle } from 'lucide-react';

export default function SubmitAssignment() {
  const { id: subjectId } = useParams();
  const navigate = useNavigate();
  const { user, profile, loading, signOut } = useAuth();
  const { toast } = useToast();
  const subject = subjectId ? getSubjectById(subjectId) : null;

  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);

  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const assRes = await apiFetch(`http://localhost:8080/api/assignments/subject/${subjectId}`);
        if (assRes.ok) {
          const assData = await assRes.json();
          setAssignments(assData);
          
          // Fetch submissions for each assignment
          const subMap = {};
          for (const a of assData) {
            const res = await apiFetch(`http://localhost:8080/api/submissions/assignment/${a.id}`);
            if (res.ok) {
              const subData = await res.json();
              subMap[a.id] = subData.filter(s => s.studentId === user?.id);
            }
          }
          setSubmissions(subMap);
        }
      } catch (err) {
        console.error('Failed to fetch assignments/submissions:', err);
      } finally {
        setFetchingData(false);
      }
    };
    if (user && subjectId) fetchData();
  }, [user, subjectId]);

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAssignment) { toast({ variant: 'destructive', title: 'Error', description: 'Please select an assignment first.' }); return; }
    if (!title.trim()) { toast({ variant: 'destructive', title: 'Error', description: 'Please enter a title.' }); return; }
    
    setIsSubmitting(true);
    try {
      const response = await apiFetch('http://localhost:8080/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          studentId: user.id,
          content: JSON.stringify({ title: title.trim(), description: description.trim(), linkUrl: linkUrl.trim() }),
          status: 'submitted'
        }),
      });
      if (response.ok) {
        toast({ title: 'Submitted!', description: `Your submission for "${selectedAssignment.title}" has been recorded.` });
        setTitle(''); setDescription(''); setLinkUrl('');
        window.location.reload();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => { await signOut(); navigate('/auth'); };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

  const currentSubmissions = selectedAssignment ? (submissions[selectedAssignment.id] || []) : [];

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
        <Button variant="ghost" onClick={() => navigate(`/subject/${subjectId}`)} className="gap-2 mb-6 hover:bg-secondary"><ArrowLeft className="w-4 h-4" />Back to {subject?.name}</Button>
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center"><Upload className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Submit Assignment</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>

        {/* Assignment list */}
        <div className="mb-8">
          <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5" />Available Assignments</h3>
          {assignments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map(a => {
                const overdue = isOverdue(a.due_date);
                const isSelected = selectedAssignment?.id === a.id;
                const subCount = (submissions[a.id] || []).length;
                return (
                  <Card
                    key={a.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${isSelected ? 'ring-2 ring-primary shadow-md' : ''}`}
                    onClick={() => setSelectedAssignment(a)}
                  >
                    <CardContent className="pt-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-base truncate">{a.title}</h4>
                          {a.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.description}</p>}
                          <div className="flex items-center gap-3 mt-3 flex-wrap">
                            <span className={`text-xs flex items-center gap-1 px-2 py-1 rounded-full ${overdue ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-600'}`}>
                              {overdue ? <AlertCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                              Due: {new Date(a.due_date).toLocaleDateString()}
                            </span>
                            {a.questions_file && (
                              a.questions_file_url ? (
                                <a href={a.questions_file_url} download={a.questions_file} target="_blank" rel="noopener noreferrer" className="text-xs flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors cursor-pointer">
                                  <FileText className="w-3 h-3" />{a.questions_file}
                                </a>
                              ) : (
                                <span className="text-xs flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 text-blue-600">
                                  <FileText className="w-3 h-3" />{a.questions_file}
                                </span>
                              )
                            )}
                            {subCount > 0 && (
                              <span className="text-xs flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary">
                                <CheckCircle className="w-3 h-3" />Submitted ({subCount})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card><CardContent className="py-8 text-center text-muted-foreground"><CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>No assignments posted yet</p><p className="text-sm">Check back later for new assignments from your teacher</p></CardContent></Card>
          )}
        </div>

        {/* Submission form + previous submissions (only when assignment selected) */}
        {selectedAssignment && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            <Card>
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2"><Send className="w-5 h-5" />Submit for: {selectedAssignment.title}</CardTitle>
                <CardDescription>Upload your work with a link and description</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="title">Title *</Label><Input id="title" placeholder="Your submission title" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="link">Link (GitHub, Drive, etc.)</Label><div className="relative"><Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input id="link" placeholder="https://..." value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="pl-10" /></div></div>
                  <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" placeholder="Describe your submission..." value={description} onChange={(e) => setDescription(e.target.value)} rows={4} /></div>
                  <Button type="submit" className="w-full gradient-primary gap-2" disabled={isSubmitting}><Send className="w-4 h-4" />{isSubmitting ? 'Submitting...' : 'Submit Assignment'}</Button>
                </form>
              </CardContent>
            </Card>

            <div>
              <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2"><FileText className="w-5 h-5" />Your Submissions</h3>
              {currentSubmissions.length > 0 ? (
                <div className="space-y-4">
                   {currentSubmissions.map(s => {
                     let parsedContent = {};
                     try { parsedContent = JSON.parse(s.content); } catch { parsedContent = { title: s.content }; }
                     return (
                     <Card key={s.id}>
                       <CardContent className="pt-4">
                         <div className="flex items-start gap-3">
                           <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-accent/20"><CheckCircle className="w-4 h-4 text-accent" /></div>
                           <div className="flex-1 min-w-0">
                             <h4 className="font-medium truncate">{parsedContent.title || 'Untitled'}</h4>
                             {parsedContent.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{parsedContent.description}</p>}
                             {getSafeUrl(parsedContent.linkUrl) && <a href={getSafeUrl(parsedContent.linkUrl)} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1 mt-2"><Link className="w-3 h-3" />View Link</a>}
                             <p className="text-xs text-muted-foreground mt-2">Submitted {new Date(s.submittedAt).toLocaleDateString()}</p>
                           </div>
                         </div>
                       </CardContent>
                     </Card>
                   );})}
                </div>
              ) : (
                <Card><CardContent className="py-8 text-center text-muted-foreground"><FileText className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>No submissions yet</p><p className="text-sm">Submit your work using the form</p></CardContent></Card>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

