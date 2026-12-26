// Placeholder data only. Every value here is stand-in content for the UI
// and is structured so it can be swapped for real API/AI results later
// without touching component code — see src/utils/api.js for the seam.

export const communicationProfile = [
  { key: 'fluency', label: 'Fluency', value: 72 },
  { key: 'pronunciation', label: 'Pronunciation', value: 64 },
  { key: 'pace', label: 'Pace', value: 81 },
  { key: 'vocabulary', label: 'Vocabulary', value: 65 },
  { key: 'content', label: 'Content', value: 58 },
]

export const progressProfile = [
  { key: 'fluency', label: 'Fluency', value: 72 },
  { key: 'pronunciation', label: 'Pronunciation', value: 64 },
  { key: 'pace', label: 'Pace', value: 81 },
  { key: 'vocabulary', label: 'Vocabulary', value: 65 },
  { key: 'grammar', label: 'Grammar', value: 69 },
  { key: 'content', label: 'Content', value: 58 },
]

export const improvementStats = [
  { key: 'fillers', label: 'Filler words', from: 11, to: 6, unit: '', lowerIsBetter: true },
  { key: 'pace', label: 'Speaking speed', from: 156, to: 139, unit: ' WPM', lowerIsBetter: null },
  { key: 'fluency', label: 'Fluency score', from: 64, to: 72, unit: '', lowerIsBetter: false },
]

export const todaysFocus = {
  title: "Reduce filler words and improve answer structure.",
  ctaLabel: 'Start Practice',
}

export const newPracticeOptions = [
  { id: 'record', icon: 'Mic', title: 'Record Speech', description: 'Speak freely on a topic and get it analyzed.' },
  { id: 'upload', icon: 'Upload', title: 'Upload Audio', description: 'Analyze a recording you already have.' },
  { id: 'interview', icon: 'Briefcase', title: 'Interview', description: 'Practice a mock interview by role and type.' },
  { id: 'gd', icon: 'Users', title: 'Group Discussion', description: 'Simulate a GD on a live topic.' },
  { id: 'jam', icon: 'Zap', title: 'JAM', description: 'Just a minute — think on your feet.' },
  { id: 'speech', icon: 'Mic2', title: 'Speech', description: 'Prepare and deliver a timed speech.' },
  { id: 'writing', icon: 'PenLine', title: 'Writing', description: 'Practice written communication.' },
]

export const interviewTypes = ['HR', 'Technical', 'Behavioral', 'Project', 'Mixed']
export const interviewRoles = ['Software Developer', 'AIML Engineer', 'Data Analyst', 'Custom']
export const difficultyLevels = ['Beginner', 'Intermediate', 'Advanced']

export const onboardingLevels = [
  { id: 'beginner', label: 'Beginner', description: 'Still building the basics of confident speaking.' },
  { id: 'intermediate', label: 'Intermediate', description: 'Comfortable speaking, refining structure and clarity.' },
  { id: 'advanced', label: 'Advanced', description: 'Confident communicator, polishing the finer details.' },
  { id: 'unsure', label: "I'm not sure", description: "Let VoiCeRise figure it out from your baseline." },
]

export const onboardingGoals = [
  'Speaking', 'Interview', 'GD', 'JAM', 'Writing', 'Presentation', 'Vocabulary', 'Pronunciation',
]
