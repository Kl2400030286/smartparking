export const mockSubjects = [
  { id: '1', name: 'Machine Learning', code: 'ML101', description: 'Introduction to machine learning algorithms and neural networks.' },
  { id: '2', name: 'Full Stack Development', code: 'FS201', description: 'Build modern web applications with React and Node.js.' },
  { id: '3', name: 'Cloud Infrastructure', code: 'CI301', description: 'Deploy and manage applications on cloud platforms.' },
  { id: '4', name: 'Operating Systems', code: 'OS101', description: 'Fundamentals of OS design, processes, and memory management.' },
  { id: '5', name: 'Computer Networks', code: 'CN201', description: 'Network protocols, architecture, and security.' },
];

export const mockGroups = {
  '1': [
    { id: 'g1', name: 'Alpha Team', max_members: 4, subject_id: '1' },
    { id: 'g2', name: 'Beta Team', max_members: 4, subject_id: '1' },
    { id: 'g3', name: 'Gamma Team', max_members: 3, subject_id: '1' },
  ],
  '2': [
    { id: 'g4', name: 'React Wizards', max_members: 4, subject_id: '2' },
    { id: 'g5', name: 'Node Ninjas', max_members: 4, subject_id: '2' },
  ],
  '3': [
    { id: 'g6', name: 'Cloud Crew', max_members: 4, subject_id: '3' },
  ],
  '4': [
    { id: 'g7', name: 'Kernel Kings', max_members: 4, subject_id: '4' },
  ],
  '5': [
    { id: 'g8', name: 'Net Squad', max_members: 4, subject_id: '5' },
  ],
};

export function getSubjectById(id) {
  return mockSubjects.find(s => s.id === id) || null;
}

export function getGroupsForSubject(subjectId) {
  return mockGroups[subjectId] || [];
}
