import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, ArrowLeft, FolderGit2, LogOut, User, Users, AlertCircle, Send, FileText, CheckCircle2 } from 'lucide-react';

export default function GroupProject() {
  const { id: subjectId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile, loading, signOut } = useAuth();
  const [subject, setSubject] = useState(null);
  const [userGroup, setUserGroup] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  const fetchData = async () => {
    try {
      const subRes = await apiFetch('/api/subjects');
      if (subRes.ok) {
        const subs = await subRes.json();
        setSubject(subs.find(s => s.id === subjectId));
      }

      const groupRes = await apiFetch(`/api/groups/subject/${subjectId}`);
      if (groupRes.ok) {
        const fetchedGroups = await groupRes.json();
        
        let foundGroup = null;
        for (const g of fetchedGroups) {
          const memRes = await apiFetch(`/api/groups/${g.id}/members`);
          if (memRes.ok) {
            const members = await memRes.json();
            if (members.some(m => m.userId === user?.id)) {
              foundGroup = g;
              setGroupMembers(members);
              break;
            }
          }
        }
        setUserGroup(foundGroup);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (user && subjectId) fetchData();
  }, [user, subjectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userGroup) return;
    
    setIsSubmitting(true);
    try {
      const response = await apiFetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          title,
          content: description,
          fileUrl,
          studentId: user?.id,
          studentName: profile?.full_name,
          groupId: userGroup.id,
          subjectId: subjectId,
          type: 'group'
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        toast({ title: 'Success!', description: 'Group project submitted successfully.' });
      } else {
        throw new Error('Failed to submit project');
      }
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center"><FolderGit2 className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Group Project</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>

        {!userGroup ? (
          <Card className="animate-fade-in">
            <CardContent className="py-12 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-amber-500" />
              <h3 className="text-lg font-display font-bold mb-2">No Group Yet</h3>
              <p className="text-muted-foreground mb-4">You need to join a group before you can submit group projects.</p>
              <Button onClick={() => navigate(`/subject/${subjectId}/groups`)} className="gap-2 gradient-primary"><Users className="w-4 h-4" />Join a Group</Button>
            </CardContent>
          </Card>
        ) : submitted ? (
          <Card className="max-w-2xl mx-auto animate-scale-in">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4 text-green-600"><CheckCircle2 className="w-10 h-10" /></div>
              <h3 className="text-2xl font-display font-bold mb-2">Project Submitted!</h3>
              <p className="text-muted-foreground mb-6">Your group project has been successfully uploaded and is ready for peer review.</p>
              <Button variant="outline" onClick={() => navigate(`/subject/${subjectId}`)}>Return to Subject</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="animate-fade-in">
                <CardHeader><CardTitle>Submit Project</CardTitle><CardDescription>Share your team's work with the class</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2"><Label htmlFor="title">Project Title</Label><Input id="title" placeholder="e.g. Advanced AI System" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
                    <div className="space-y-2"><Label htmlFor="desc">Project Description</Label><Textarea id="desc" placeholder="What is your project about?" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} required /></div>
                    <div className="space-y-2"><Label htmlFor="url">Project Link / File URL</Label><div className="relative"><FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input id="url" placeholder="https://github.com/..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="pl-10" required /></div></div>
                    <Button type="submit" className="w-full gap-2 gradient-primary py-6 text-lg" disabled={isSubmitting}><Send className="w-5 h-5" />{isSubmitting ? 'Submitting...' : 'Submit Final Project'}</Button>
                  </form>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              <Card className="animate-fade-in" style={{ animationDelay: '100ms' }}>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Users className="w-5 h-5 text-primary" />Your Team</CardTitle><CardDescription>{userGroup.name}</CardDescription></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {groupMembers.map(member => (
                      <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-4 h-4 text-primary" /></div>
                        <div><p className="text-sm font-medium">{member.user?.fullName || 'Student'}</p><p className="text-xs text-muted-foreground">Team Member</p></div>
                        {member.userId === user?.id && <Badge variant="secondary" className="ml-auto text-[10px]">You</Badge>}
                      </div>
                    ))}
                    <div className="pt-4 mt-4 border-t border-border"><p className="text-xs text-muted-foreground">Any team member can submit. The latest submission will be graded.</p></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

