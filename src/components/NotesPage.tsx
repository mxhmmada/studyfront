import { FileText, HelpCircle, GraduationCap, Clock } from 'lucide-react';

interface NotesPageProps {
  onSelectSection: (section: string) => void;
}

const sections = [
  {
    id: 'notes',
    title: 'Notes',
    description: 'Create and organize your notes',
    icon: FileText,
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'practice',
    title: 'Practice Questions',
    description: 'Test your knowledge',
    icon: HelpCircle,
    color: 'bg-green-500/10 text-green-600 dark:text-green-400',
  },
  {
    id: 'exams',
    title: 'Exams',
    description: 'Prepare for your exams',
    icon: GraduationCap,
    color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  {
    id: 'coming-soon',
    title: 'Coming Soon',
    description: 'More features on the way',
    icon: Clock,
    color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
];

export function NotesPage({ onSelectSection }: NotesPageProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-background">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-foreground mb-2 text-center">
          Notes
        </h1>
        <p className="text-muted-foreground text-center mb-8">
          Choose a section to get started
        </p>

        <div className="grid grid-cols-2 gap-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => onSelectSection(section.id)}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-border bg-card hover:bg-accent/50 hover:border-primary/20 transition-all group"
              >
                <div
                  className={`w-14 h-14 rounded-xl ${section.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  {section.title}
                </h3>
                <p className="text-sm text-muted-foreground text-center">
                  {section.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
