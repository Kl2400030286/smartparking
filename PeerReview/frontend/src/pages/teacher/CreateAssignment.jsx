import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { mockSubjects } from '@/lib/mockData';
import { addAssignment } from '@/lib/assignmentStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, ArrowLeft, LogOut, User, Upload, CalendarDays, FileUp, PlusCircle } from 'lucide-react';

export default function CreateAssignment() {
  const navigate = useNavigate();
  const { user, profile, userRole, loading, signOut } = useAuth();
  const { toast } = useToast();

  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
    if (!loading && userRole !== 'teacher') navigate('/dashboard');
  }, [user, loading, navigate, userRole]);

  const [fileUrl, setFileUrl] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileUrl(URL.createObjectURL(file));
    }
  };

  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await apiFetch('http://localhost:8080/api/subjects');
        if (response.ok) setSubjects(await response.json());
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      }
    };
    fetchSubjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subjectId) { toast({ variant: 'destructive', title: 'Error', description: 'Please select a subject.' }); return; }
    if (!title.trim()) { toast({ variant: 'destructive', title: 'Error', description: 'Please enter a title.' }); return; }
    if (!dueDate) { toast({ variant: 'destructive', title: 'Error', description: 'Please set a due date.' }); return; }

    setIsSubmitting(true);
    try {
      const response = await apiFetch('http://localhost:8080/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: subjectId,
          title: title.trim(),
          description: description.trim(),
          dueDate: new Date(dueDate).toISOString(),
        }),
      });
      if (response.ok) {
        toast({ title: 'Assignment Created!', description: `"${title.trim()}" has been published to students.` });
        setSubjectId(''); setTitle(''); setDescription(''); setDueDate(''); setFileName(''); setFileUrl(null);
      } else {
        throw new Error('Failed to create assignment');
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => { await signOut(); navigate('/auth'); };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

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
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate('/dashboard')} className="gap-2 mb-6 hover:bg-secondary"><ArrowLeft className="w-4 h-4" />Back to Dashboard</Button>
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center"><PlusCircle className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Create Assignment</h2><p className="text-muted-foreground">Publish a new assignment for students</p></div>
          </div>
        </div>
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2"><Upload className="w-5 h-5" />Assignment Details</CardTitle>
            <CardDescription>Fill in the details and publish the assignment</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Select value={subjectId} onValueChange={setSubjectId}>
                  <SelectTrigger><SelectValue placeholder="Select a subject" /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.code})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Assignment Title *</Label>
                <Input id="title" placeholder="e.g. Build a REST API" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description / Instructions</Label>
                <Textarea id="description" placeholder="Describe the assignment requirements..." value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate" className="flex items-center gap-1"><CalendarDays className="w-4 h-4" />Due Date *</Label>
                <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="questions" className="flex items-center gap-1"><FileUp className="w-4 h-4" />Upload Questions (PDF, DOCX, etc.)</Label>
                <Input id="questions" type="file" accept=".pdf,.doc,.docx,.txt,.png,.jpg" onChange={handleFileChange} className="cursor-pointer" />
                {fileName && <p className="text-sm text-muted-foreground">Selected: {fileName}</p>}
              </div>

              <Button type="submit" className="w-full gradient-primary gap-2" disabled={isSubmitting}>
                <PlusCircle className="w-4 h-4" />{isSubmitting ? 'Creating...' : 'Create & Publish Assignment'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

