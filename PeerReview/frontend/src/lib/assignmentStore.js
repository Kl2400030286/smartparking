// In-memory assignment store shared across components
let assignments = [
  {
    id: 'a1',
    subject_id: '1',
    title: 'Build a Neural Network from Scratch',
    description: 'Implement a simple feedforward neural network using Python. Include backpropagation and test on MNIST dataset.',
    due_date: '2026-04-20',
    questions_file: 'ML_Assignment1_Questions.pdf',
    questions_file_url: null,
    created_at: '2026-03-28T10:00:00Z',
  },
  {
    id: 'a2',
    subject_id: '2',
    title: 'Full Stack Todo App',
    description: 'Create a full-stack Todo application with React frontend and Node.js backend. Include authentication and database.',
    due_date: '2026-04-25',
    questions_file: null,
    questions_file_url: null,
    created_at: '2026-03-30T14:00:00Z',
  },
];

let listeners = [];

function notify() {
  listeners.forEach(fn => fn(getAssignments()));
}

export function getAssignments() {
  return [...assignments];
}

export function getAssignmentsBySubject(subjectId) {
  return assignments.filter(a => a.subject_id === subjectId);
}

export function addAssignment(assignment) {
  assignments = [assignment, ...assignments];
  notify();
}

export function subscribeAssignments(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}
