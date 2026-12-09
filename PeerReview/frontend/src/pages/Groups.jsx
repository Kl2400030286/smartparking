import { apiFetch } from "@/lib/api";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, ArrowLeft, Users, LogOut, User, UserPlus, UserMinus, CheckCircle } from 'lucide-react';

export default function Groups() {
  const { id: subjectId } = useParams();
  const navigate = useNavigate();
  const { user, profile, loading, signOut } = useAuth();
  const { toast } = useToast();
  const [groups, setGroups] = useState([]);
  const [subject, setSubject] = useState(null);
  const [groupMembers, setGroupMembers] = useState({});
  const [userGroup, setUserGroup] = useState(null);
  const [isJoining, setIsJoining] = useState(null);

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
        setGroups(fetchedGroups);
        
        const membersMap = {};
        let foundUserGroup = null;
        for (const g of fetchedGroups) {
          const memRes = await apiFetch(`/api/groups/${g.id}/members`);
          if (memRes.ok) {
            const members = await memRes.json();
            membersMap[g.id] = members;
            if (members.some(m => m.userId === user?.id)) {
              foundUserGroup = g.id;
            }
          }
        }
        setGroupMembers(membersMap);
        setUserGroup(foundUserGroup);
      }
    } catch (err) {
      console.error('Failed to fetch group data:', err);
    }
  };

  useEffect(() => {
    if (user && subjectId) fetchData();
  }, [user, subjectId]);

  const handleJoinGroup = async (groupId) => {
    if (!user) return;
    if (userGroup) {
      toast({ variant: 'destructive', title: 'Already in a group', description: 'Please leave your current group before joining another.' });
      return;
    }
    setIsJoining(groupId);
    try {
      const response = await apiFetch(`/api/groups/${groupId}/join?userId=${user.id}`, {
        method: 'POST'
      });
      if (response.ok) {
        toast({ title: 'Joined Group!', description: 'You have successfully joined the group.' });
        fetchData();
      } else {
        const err = await response.text();
        toast({ variant: 'destructive', title: 'Error', description: err });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsJoining(null);
    }
  };

  const handleLeaveGroup = async () => {
    if (!user || !userGroup) return;
    try {
      const response = await apiFetch(`/api/groups/${userGroup}/leave?userId=${user.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        toast({ title: 'Left Group', description: 'You have left the group.' });
        fetchData();
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleLogout = async () => { await signOut(); navigate('/auth'); };

  if (loading || !subject) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center"><Users className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Join Groups</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((group, index) => {
            const members = groupMembers[group.id] || [];
            const max = group.maxMembers || group.max_members || 4;
            const isFull = members.length >= max;
            const isUserInGroup = userGroup === group.id;
            return (
              <Card key={group.id} className={`transition-all duration-300 animate-fade-in ${isUserInGroup ? 'ring-2 ring-primary shadow-medium' : ''}`} style={{ animationDelay: `${index * 100}ms` }}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-display text-xl flex items-center gap-2">{group.name}{isUserInGroup && <Badge variant="default" className="gradient-primary text-xs ml-2"><CheckCircle className="w-3 h-3 mr-1" />Your Group</Badge>}</CardTitle>
                    <Badge variant={isFull ? 'destructive' : 'secondary'}>{members.length}/{max}</Badge>
                  </div>
                  <CardDescription>{isFull ? 'This group is full' : `${max - members.length} spots available`}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2"><p className="text-sm font-medium">Members:</p><span className="text-sm text-muted-foreground">{max - members.length} slots left</span></div>
                    <div className="w-full bg-secondary rounded-full h-2 mb-3"><div className="bg-green-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(members.length / max) * 100}%` }} /></div>
                    {members.length > 0 ? (
                      <div className="space-y-1">{members.map(member => (<div key={member.id} className="flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-green-500" /><span>{member.user?.fullName || member.profile?.full_name || 'Student'}</span>{member.userId === user?.id && <span className="text-green-600 font-medium">(You)</span>}</div>))}</div>
                    ) : <p className="text-sm text-muted-foreground text-center py-2">No members yet</p>}
                  </div>
                  {isUserInGroup ? (
                    <Button variant="destructive" className="w-full gap-2" onClick={handleLeaveGroup}><UserMinus className="w-4 h-4" />Leave Group</Button>
                  ) : (
                    <Button className="w-full gap-2 gradient-primary" disabled={isFull || isJoining === group.id} onClick={() => handleJoinGroup(group.id)}><UserPlus className="w-4 h-4" />{isJoining === group.id ? 'Joining...' : 'Join Group'}</Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        {groups.length === 0 && (
           <Card><CardContent className="py-12 text-center text-muted-foreground"><Users className="w-12 h-12 mx-auto mb-3 opacity-50" /><p className="text-lg">No groups available</p><p className="text-sm">Wait for your teacher to create groups for this subject.</p></CardContent></Card>
        )}
      </main>
    </div>
  );
}

