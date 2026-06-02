export type ViewState = 'portal' | 'videos' | 'plan' | 'chat' | 'vitals' | 'settings';

export interface UserProfile {
  name: string;
  familyName: string;
  idNumber: string;
  gender: string;
  age: string;
  chatServerUrl?: string; // Legacy
  astrbotApiUrl?: string;
  astrbotApiKey?: string;
  astrbotModel?: string;
}

export interface PlanTask {
  id: string;
  title: string;
  method: string;
  time: string;
  duration: string;
  progress: number;
  completed: boolean;
}

export interface CustomVideo {
  id: string;
  title: string;
  category: string;
  url: string;
  time: string;
  author: string;
  isCustom?: boolean;
}
