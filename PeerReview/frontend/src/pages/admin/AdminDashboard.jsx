import { apiFetch } from "@/lib/api";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Checkbox } from '@/components/ui/checkbox';
import { mockSubjects } from '@/lib/mockData';
import {
  ShieldCheck,
  GraduationCap,
  BookOpen,
  LogOut,
  User,
  ArrowLeft,
  ChevronRight,
  UserPlus,
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { getAllUsers, adminCreateStudent, adminCreateFaculty } = useAuth();
  const { toast } = useToast();
  const [selected, setSelected] = useState(null); // null | 'students' | 'faculty'
  const [refreshKey, setRefreshKey] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [addFacultyOpen, setAddFacultyOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    registerNumber: '',
    username: '',
    email: '',
    password: '',
  });
  const [facultyForm, setFacultyForm] = useState({
    fullName: '',
    email: '',
    username: '',
    employeeNumber: '',
    section: '',
    password: '',
    subjectIds: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [addSubjectOpen, setAddSubjectOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '', description: '' });

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: crypto.randomUUID(), ...subjectForm })
      });
      if (res.ok) {
        toast({ title: 'Subject created' });
        setSubjectForm({ name: '', code: '', description: '' });
        setAddSubjectOpen(false);
        setRefreshKey(k => k + 1);
      }
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('admin_logged_in') !== 'true') {
      navigate('/admin', { replace: true });
    }
  }, [navigate]);

  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const fetchedUsers = await getAllUsers();
      setUsers(fetchedUsers);
      
      try {
        const res = await apiFetch('/api/subjects');
        if (res.ok) setSubjects(await res.json());
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      }
    };
    fetchData();
  }, [getAllUsers, refreshKey]);

  const adminEmail = sessionStorage.getItem('admin_email') || '';
  const loginAt = sessionStorage.getItem('admin_login_at') || '';

  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);
  const teachers = useMemo(() => users.filter((u) => u.role === 'teacher'), [users]);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_logged_in');
    sessionStorage.removeItem('admin_email');
    sessionStorage.removeItem('admin_login_at');
    sessionStorage.removeItem('admin_secret_ok');
    navigate('/admin');
  };

  const resetForm = () => {
    setForm({ fullName: '', registerNumber: '', username: '', email: '', password: '' });
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await adminCreateStudent({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      username: form.username.trim(),
      password: form.password,
      registerNumber: form.registerNumber.trim(),
    });
    setSubmitting(false);
    if (error) {
      toast({ title: 'Could not create student', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title: 'Student account created',
      description: `${form.fullName} can now log in with ${form.username.trim() ? `username "${form.username.trim()}"` : 'email'} and password.`,
    });
    resetForm();
    setAddOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const resetFacultyForm = () => {
    setFacultyForm({
      fullName: '',
      email: '',
      username: '',
      employeeNumber: '',
      section: '',
      password: '',
      subjectIds: [],
    });
  };

  const toggleFacultySubject = (id) => {
    setFacultyForm((f) => ({
      ...f,
      subjectIds: f.subjectIds.includes(id)
        ? f.subjectIds.filter((x) => x !== id)
        : [...f.subjectIds, id],
    }));
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    if (isEditing) {
      try {
        const res = await apiFetch(`/api/auth/users/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(facultyForm)
        });
        if (res.ok) {
          toast({ title: 'Faculty updated' });
          resetFacultyForm();
          setAddFacultyOpen(false);
          setIsEditing(false);
          setRefreshKey(k => k + 1);
        }
      } catch (err) {
        toast({ title: 'Update Failed', description: err.message, variant: 'destructive' });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const { error } = await adminCreateFaculty({
      fullName: facultyForm.fullName.trim(),
      email: facultyForm.email.trim(),
      username: facultyForm.username.trim(),
      password: facultyForm.password,
      employeeNumber: facultyForm.employeeNumber.trim(),
      section: facultyForm.section.trim(),
      subjectIds: facultyForm.subjectIds,
    });
    setSubmitting(false);
    if (error) {
      toast({ title: 'Could not create faculty', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title: 'Faculty account created',
      description: `${facultyForm.fullName} can now log in with ${facultyForm.username.trim() ? `username "${facultyForm.username.trim()}"` : 'email'} and password.`,
    });
    resetFacultyForm();
    setAddFacultyOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const subjectNamesFor = (ids = []) =>
    subjects
      .filter((s) => ids.includes(s.id))
      .map((s) => s.name)
      .join(', ');

  const renderStudentList = () => {
    if (students.length === 0) {
      return <p className="text-sm text-muted-foreground py-8 text-center">No students registered yet.</p>;
    }
    return (
      <div className="space-y-2">
        {students.map((u) => (
          <div
            key={u.email}
            className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm">{u.fullName || u.full_name}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
                {(u.username || u.user_name) && (
                  <p className="text-xs text-muted-foreground">Username: {u.username || u.user_name}</p>
                )}
                {(u.registerNumber || u.register_number) && (
                  <p className="text-xs text-muted-foreground">Reg No: {u.registerNumber || u.register_number}</p>
                )}
              </div>
            </div>
            <Badge variant="secondary" className="capitalize">{u.role}</Badge>
          </div>
        ))}
      </div>
    );
  };

  const renderTeacherList = () => {
    if (teachers.length === 0) {
      return <p className="text-sm text-muted-foreground py-8 text-center">No faculty registered yet.</p>;
    }
    return (
      <div className="space-y-2">
        {teachers.map((u) => (
          <div
            key={u.email}
            className="flex items-start justify-between p-3 rounded-lg border border-border bg-card gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm">{u.fullName || u.full_name}</p>
                <p className="text-xs text-muted-foreground break-all">{u.email}</p>
                {(u.username || u.user_name) && (
                  <p className="text-xs text-muted-foreground">Username: {u.username || u.user_name}</p>
                )}
                {(u.employeeNumber || u.employee_number) && (
                  <p className="text-xs text-muted-foreground">Emp No: {u.employeeNumber || u.employee_number}</p>
                )}
                {u.section && (
                  <p className="text-xs text-muted-foreground">Section: {u.section}</p>
                )}
                {(u.subjectIds || u.subject_ids) && (u.subjectIds || u.subject_ids).length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Subjects: {subjectNamesFor(u.subjectIds || u.subject_ids)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Badge variant="secondary" className="capitalize text-center">{u.role}</Badge>
              <Button 
                size="sm" 
                variant="outline" 
                className="text-xs h-7"
                onClick={() => {
                  setIsEditing(true);
                  setEditingId(u.id);
                  setFacultyForm({
                    fullName: u.fullName || u.full_name || '',
                    email: u.email || '',
                    username: u.username || u.user_name || '',
                    employeeNumber: u.employeeNumber || u.employee_number || '',
                    section: u.section || '',
                    password: u.password || '',
                    subjectIds: u.subjectIds || u.subject_ids || [],
                  });
                  setAddFacultyOpen(true);
                }}
              >
                Edit
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const optionCards = [
    {
      key: 'students',
      title: 'Students',
      description: 'View all registered student accounts',
      icon: GraduationCap,
      count: students.length,
    },
    {
      key: 'faculty',
      title: 'Faculty',
      description: 'View all registered faculty accounts',
      icon: BookOpen,
      count: teachers.length,
    },
    {
      key: 'subjects',
      title: 'Subjects',
      description: 'Manage all academic subjects',
      icon: BookOpen,
      count: subjects.length,
    },
  ];

  const handleDeleteSubject = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    try {
      const res = await apiFetch(`/api/subjects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Subject deleted' });
        setRefreshKey((k) => k + 1);
      } else {
        throw new Error('Failed to delete');
      }
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const renderSubjectList = () => {
    if (subjects.length === 0) {
      return <p className="text-sm text-muted-foreground py-8 text-center">No subjects created yet.</p>;
    }
    return (
      <div className="space-y-2">
        {subjects.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.code}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteSubject(s.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              Delete
            </Button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background:
                  'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))',
              }}
            >
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-none">Super Admin</h1>
              <p className="text-xs text-muted-foreground">Control Panel</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Login Details</CardTitle>
            <CardDescription>Current admin session information</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Logged in as</p>
              <p className="font-medium">{adminEmail}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Login time</p>
              <p className="font-medium">{loginAt ? new Date(loginAt).toLocaleString() : '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Role</p>
              <p className="font-medium">Super Administrator</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total users</p>
              <p className="font-medium">{users.length}</p>
            </div>
          </CardContent>
        </Card>

        {selected === null ? (
          <div>
            <h2 className="text-xl font-display font-semibold mb-4">Manage Users</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {optionCards.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setSelected(opt.key)}
                  className="text-left group rounded-xl border border-border bg-card p-6 hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        background:
                          'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))',
                      }}
                    >
                      <opt.icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="secondary">{opt.count}</Badge>
                  </div>
                  <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                    {opt.title}
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-sm text-muted-foreground">{opt.description}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <CardTitle className="text-lg capitalize">{selected}</CardTitle>
                  <CardDescription>
                    {selected === 'students'
                      ? `${students.length} registered student${students.length === 1 ? '' : 's'}`
                      : `${teachers.length} registered faculty member${teachers.length === 1 ? '' : 's'}`}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {selected === 'students' && (
                    <Button size="sm" onClick={() => setAddOpen(true)} className="gap-2">
                      <UserPlus className="w-4 h-4" /> Add Student
                    </Button>
                  )}
                  {selected === 'faculty' && (
                    <Button size="sm" onClick={() => setAddFacultyOpen(true)} className="gap-2">
                      <UserPlus className="w-4 h-4" /> Add Faculty
                    </Button>
                  )}
                  {selected === 'subjects' && (
                    <Button size="sm" onClick={() => setAddSubjectOpen(true)} className="gap-2">
                      <BookOpen className="w-4 h-4" /> Add Subject
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setSelected(null)} className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {selected === 'students' ? renderStudentList() : selected === 'faculty' ? renderTeacherList() : renderSubjectList()}
            </CardContent>
          </Card>
        )}
      </main>

      <Dialog
        open={addOpen}
        onOpenChange={(o) => {
          setAddOpen(o);
          if (!o) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>
              Create a student account. They can log in on the regular login page using the username or
              email and password you set here.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="Jane Doe"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registerNumber">Register number</Label>
              <Input
                id="registerNumber"
                value={form.registerNumber}
                onChange={(e) => setForm((f) => ({ ...f, registerNumber: e.target.value }))}
                placeholder="e.g. 21CS001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="student@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">Username (login credential)</Label>
              <Input
                id="username"
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                placeholder="e.g. jane.doe"
                required
              />
              <p className="text-xs text-muted-foreground">
                Student will use this username (or email) to login.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create student'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={addFacultyOpen}
        onOpenChange={(o) => {
          setAddFacultyOpen(o);
          if (!o) resetFacultyForm();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Faculty' : 'Add Faculty'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update assigned subjects and profile details.' : 'Create a faculty account and assign one or more subjects.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFaculty} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="facultyName">Faculty name</Label>
              <Input
                id="facultyName"
                value={facultyForm.fullName}
                onChange={(e) => setFacultyForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="John Smith"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="facultyEmail">Email</Label>
              <Input
                id="facultyEmail"
                type="email"
                value={facultyForm.email}
                onChange={(e) => setFacultyForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="faculty@example.com"
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeNumber">Employee number</Label>
                <Input
                  id="employeeNumber"
                  value={facultyForm.employeeNumber}
                  onChange={(e) =>
                    setFacultyForm((f) => ({ ...f, employeeNumber: e.target.value }))
                  }
                  placeholder="e.g. EMP1024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="section">Section number</Label>
                <Input
                  id="section"
                  value={facultyForm.section}
                  onChange={(e) => setFacultyForm((f) => ({ ...f, section: e.target.value }))}
                  placeholder="e.g. A1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subjects</Label>
              <p className="text-xs text-muted-foreground">
                Select one or more subjects to assign to this faculty.
              </p>
              <div className="rounded-md border border-border divide-y divide-border max-h-48 overflow-y-auto">
                {subjects.map((s) => {
                  const checked = facultyForm.subjectIds.includes(s.id);
                  return (
                    <label
                      key={s.id}
                      htmlFor={`subj-${s.id}`}
                      className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50"
                    >
                      <Checkbox
                        id={`subj-${s.id}`}
                        checked={checked}
                        onCheckedChange={() => toggleFacultySubject(s.id)}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.code}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="facultyUsername">Username (login credential)</Label>
              <Input
                id="facultyUsername"
                value={facultyForm.username}
                onChange={(e) => setFacultyForm((f) => ({ ...f, username: e.target.value }))}
                placeholder="e.g. j.smith"
                required
              />
              <p className="text-xs text-muted-foreground">
                Faculty will use this username (or email) to login.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="facultyPassword">Password</Label>
              <Input
                id="facultyPassword"
                type="password"
                value={facultyForm.password}
                onChange={(e) => setFacultyForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddFacultyOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Processing...' : isEditing ? 'Update Faculty' : 'Create Faculty'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={addSubjectOpen}
        onOpenChange={(o) => {
          setAddSubjectOpen(o);
          if (!o) setSubjectForm({ name: '', code: '', description: '' });
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Subject</DialogTitle>
            <DialogDescription>Create a new academic subject.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubject} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subjName">Subject Name</Label>
              <Input
                id="subjName"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Machine Learning"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subjCode">Subject Code</Label>
              <Input
                id="subjCode"
                value={subjectForm.code}
                onChange={(e) => setSubjectForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="e.g. ML101"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subjDesc">Description</Label>
              <Textarea
                id="subjDesc"
                value={subjectForm.description}
                onChange={(e) => setSubjectForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Brief description..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddSubjectOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Subject'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

