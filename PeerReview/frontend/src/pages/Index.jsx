import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BookOpen, GraduationCap, Users, MessageSquare, ArrowRight } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, hsl(222, 47%, 11%) 0%, hsl(217, 32%, 18%) 100%)' }}>
      <div className="container mx-auto px-4 py-8 flex-1 flex flex-col">
        <header className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))' }}>
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-white" style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}>PeerReview</span>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/auth')}
            className="border-white/30 text-white hover:bg-white/10 bg-transparent"
          >
            Sign In
          </Button>
        </header>

        <div className="max-w-4xl mx-auto text-center py-16 flex-1 flex flex-col items-center justify-center">
          <h1
            className="text-4xl md:text-6xl font-bold text-white mb-6"
            style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
          >
            Collaborate, Review,<br />
            <span style={{ background: 'linear-gradient(to right, #22d3ee, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Excel Together
            </span>
          </h1>
          <p className="text-xl text-white/70 mb-8 max-w-2xl mx-auto">
            A peer review platform where students collaborate on projects, review each other's work, and grow together through constructive feedback.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate('/auth?tab=signup')}
              className="text-lg gap-2 text-white border-0"
              style={{ background: 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))' }}
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/auth')}
              className="border-white/30 text-white hover:bg-white/10 text-lg bg-transparent"
            >
              Sign In
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-8 pb-16">
          {[
            { icon: Users, title: 'Group Collaboration', desc: 'Join study groups and work on projects together' },
            { icon: MessageSquare, title: 'Peer Reviews', desc: 'Give and receive constructive feedback' },
            { icon: GraduationCap, title: '5 Subjects', desc: 'ML, Full Stack, Cloud, OS & Networks' },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl p-6 text-center border border-white/10"
              style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}
            >
              <div
                className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))' }}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}>{feature.title}</h3>
              <p className="text-white/60 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Index;
