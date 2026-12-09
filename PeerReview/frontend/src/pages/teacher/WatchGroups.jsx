import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { BookOpen, ArrowLeft, Users, LogOut, User, Plus } from 'lucide-react';

export default function WatchGroups() {
  const { id: subjectId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile, userRole, loading, signOut } = useAuth();
  const [subject, setSubject] = useState(null);
  const [groups, setGroups] = useState([]);
  const [groupMembers, setGroupMembers] = useState({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupLimit, setNewGroupLimit] = useState(4);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
    if (!loading && userRole !== 'teacher') navigate('/dashboard');
  }, [user, loading, navigate, userRole]);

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
        setGroups(fetchedGroups);
        
        const membersMap = {};
        for (const g of fetchedGroups) {
          const memRes = await apiFetch(`/api/groups/${g.id}/members`);
          if (memRes.ok) {
            const members = await memRes.json();
            membersMap[g.id] = members;
          }
        }
        setGroupMembers(membersMap);
      }
    } catch (err) {
      console.error('Failed to fetch group data:', err);
    }
  };

  useEffect(() => {
    if (user && subjectId) fetchData();
  }, [user, subjectId]);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    setIsCreating(true);
    try {
      const response = await apiFetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          name: newGroupName,
          maxMembers: parseInt(newGroupLimit),
          subjectId: subjectId
        }),
      });

      if (response.ok) {
        toast({ title: 'Success', description: 'Group created successfully!' });
        setNewGroupName('');
        setIsDialogOpen(false);
        fetchData();
      } else {
        throw new Error('Failed to create group');
      }
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
      setIsCreating(false);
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
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate(`/teacher/subject/${subjectId}`)} className="gap-2 hover:bg-secondary"><ArrowLeft className="w-4 h-4" />Back to {subject?.name}</Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 gradient-primary"><Plus className="w-4 h-4" /> Create Group</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Group</DialogTitle>
                <DialogDescription>Add a new study group for students to join.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateGroup}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Group Name</Label>
                    <Input id="name" placeholder="e.g. Alpha Team" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="limit">Group Limit (Max Members)</Label>
                    <Input id="limit" type="number" min="1" value={newGroupLimit} onChange={(e) => setNewGroupLimit(e.target.value)} required />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isCreating}>{isCreating ? 'Creating...' : 'Create Group'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center"><Users className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Watch Groups</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>
        {groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group, index) => {
              const members = groupMembers[group.id] || [];
              return (
              <Card key={group.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-display text-xl flex items-center gap-2"><Users className="w-5 h-5" />{group.name}</CardTitle>
                    <Badge variant="secondary">{members.length}/{group.maxMembers}</Badge>
                  </div>
                  <CardDescription>{members.length > 0 ? `${members.length} students joined` : 'No members yet'}</CardDescription>
                </CardHeader>
                <CardContent>
                  {members.length > 0 ? (
                    <div className="space-y-2">
                      {members.map(m => (
                        <div key={m.id} className="flex items-center gap-2 text-sm">
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center"><User className="w-3 h-3 text-muted-foreground" /></div>
                          <span>{m.user?.fullName || 'Student'}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No students have joined this group yet</p>
                  )}
                </CardContent>
              </Card>
            );})}
          </div>
        ) : (
          <Card><CardContent className="py-12 text-center text-muted-foreground"><Users className="w-12 h-12 mx-auto mb-3 opacity-50" /><p className="text-lg">No groups created</p><p className="text-sm">There are no groups for this subject yet</p></CardContent></Card>
        )}
      </main>
    </div>
  );
}

